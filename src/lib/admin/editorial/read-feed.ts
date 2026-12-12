import "server-only";
import type { LookupAddress } from "node:dns";
import { lookup } from "node:dns/promises";
import type { IncomingMessage } from "node:http";
import { request } from "node:https";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import ipaddr from "ipaddr.js";
import { feedUrl } from "./model";
import { parseFeed } from "./parse-feed";

const MAX_BYTES = 1024 * 1024;
const MAX_FETCH_MS = 7000;

function isPublicAddress(address: string) {
  const ip = ipaddr.parse(address);
  if (ip.kind() === "ipv4") return ip.range() === "unicast";
  // Accept only global unicast. IPv4-mapped, special-purpose and local IPv6
  // addresses are outside this prefix or excluded by their classified range.
  return ip.range() === "unicast" && (ip.toByteArray()[0] & 0xe0) === 0x20;
}

const MAX_REDIRECTS = 3;

/** Error with the HTTP status a publisher answered, shown in the source health panel. */
export class SourceResponseError extends Error {
  constructor(readonly status: number, detail = "") {
    super(`Unexpected source response (HTTP ${status}${detail ? `, ${detail}` : ""})`);
  }
}

function decoded(response: IncomingMessage) {
  const encoding = String(response.headers["content-encoding"] ?? "identity").toLowerCase();
  if (encoding === "identity") return response;
  if (encoding === "gzip" || encoding === "x-gzip") return response.pipe(createGunzip());
  if (encoding === "deflate") return response.pipe(createInflate());
  if (encoding === "br") return response.pipe(createBrotliDecompress());
  return null;
}

type Fetched = { bytes: Buffer } | { redirect: string };

async function readOnce(url: URL, accept: string, maxBytes: number, signal: AbortSignal): Promise<Fetched> {
  const addresses = await new Promise<LookupAddress[]>((resolveAddresses, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    lookup(url.hostname, { all: true }).then(resolveAddresses, reject).finally(() => signal.removeEventListener("abort", abort));
  });
  if (!addresses.length || addresses.some(address => !isPublicAddress(address.address))) throw new Error("Source host is not public");
  const chosen = addresses.find(address => address.family === 4) ?? addresses[0];
  return new Promise<Fetched>((resolveBytes, reject) => {
    const outgoing = request(url, {
      method: "GET", agent: false, family: chosen.family, signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MonsterArchive/1.0; +https://www.themonsterarchive.com)",
        "Accept": accept,
        "Accept-Encoding": "gzip, deflate, br",
      },
      // Pin the connection to the checked address, while retaining the
      // configured hostname for Host, SNI and TLS certificate validation.
      lookup: (_hostname, _options, callback) => callback(null, chosen.address, chosen.family),
    }, response => {
      const status = response.statusCode ?? 0;
      const location = response.headers.location;
      if ([301, 302, 303, 307, 308].includes(status) && typeof location === "string") {
        response.destroy();
        resolveBytes({ redirect: location });
        return;
      }
      const body = status === 200 ? decoded(response) : null;
      if (!body) {
        reject(new SourceResponseError(status, status === 200 ? "unsupported encoding" : ""));
        response.destroy();
        return;
      }
      let size = 0;
      const chunks: Buffer[] = [];
      body.on("data", (chunk: Buffer) => {
        size += chunk.length;
        if (size > maxBytes) {
          reject(new Error("Response exceeds size limit"));
          response.destroy();
        } else chunks.push(chunk);
      });
      body.on("error", reject);
      body.on("end", () => resolveBytes({ bytes: Buffer.concat(chunks) }));
    });
    outgoing.on("error", reject);
    outgoing.end();
  });
}

export async function readPublicBytes(value: string, accept: string, maxBytes = MAX_BYTES) {
  const signal = AbortSignal.timeout(MAX_FETCH_MS);
  let current = value;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    // Every hop is checked again: public HTTPS only, public addresses only.
    const safe = feedUrl(current);
    if (!safe) throw new Error("Invalid public HTTPS URL");
    const result = await readOnce(new URL(safe), accept, maxBytes, signal);
    if ("bytes" in result) return result.bytes;
    current = new URL(result.redirect, safe).href;
  }
  throw new Error("Too many redirects");
}

export async function readFeed(value: string) {
  const url = feedUrl(value);
  if (!url) throw new Error("Invalid feed URL");
  const bytes = await readPublicBytes(url, "application/rss+xml, application/atom+xml, application/xml, text/xml");
  return parseFeed(new TextDecoder("utf-8", { fatal: true }).decode(bytes), url);
}
