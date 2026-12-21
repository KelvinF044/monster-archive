import "server-only";

import { sendNotification, setVapidDetails } from "web-push";

import { describePushError, pushTopicHeader } from "@/lib/push/push-errors";
import type { PushMessage } from "@/lib/push/topics";

export type PushTarget = { endpoint: string; p256dh: string; auth: string };

let configured = false;

/** VAPID keys identify the site to the browsers' push services (free, no account needed). */
export function pushConfigured() {
  if (configured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return false;
  setVapidDetails(process.env.VAPID_SUBJECT || "https://www.themonsterarchive.com", publicKey, privateKey);
  configured = true;
  return true;
}

/** Push services the browsers use. Anything else is refused, so the site can't be used to call other servers. */
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com|web\.push\.apple\.com)$/;

export function isPushEndpoint(endpoint: string) {
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && PUSH_HOSTS.test(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Sends one message to many subscriptions, a few at a time.
 * `reasons[i]` says why `failed[i]` failed (status and the push service's reason, never the address).
 */
export async function sendPush(targets: PushTarget[], message: PushMessage) {
  const ok: string[] = [];
  const gone: string[] = [];
  const failed: string[] = [];
  const reasons: string[] = [];
  const payload = JSON.stringify(message);
  const queue = targets.filter((target) => isPushEndpoint(target.endpoint));
  const workers = Array.from({ length: Math.min(10, queue.length) }, async () => {
    for (let target = queue.shift(); target; target = queue.shift()) {
      try {
        await sendNotification(
          { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
          payload,
          { TTL: 6 * 3600, urgency: "normal", topic: message.tag ? pushTopicHeader(message.tag) : undefined, timeout: 10_000 },
        );
        ok.push(target.endpoint);
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          gone.push(target.endpoint);
        } else {
          failed.push(target.endpoint);
          reasons.push(describePushError(error));
        }
      }
    }
  });
  await Promise.all(workers);
  if (failed.length) console.warn(`push "${message.tag}": ${failed.length} failed`, [...new Set(reasons)].join(", "));
  return { ok, gone, failed, reasons };
}
