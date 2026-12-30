import { unstable_cache } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { LOCALE_COOKIE } from "@/lib/i18n/config";
import { LIVE_QUERY, READY_HEADER, readyTarget, worthKeeping } from "@/lib/ready-pages";

// Previews ask for a Vercel sign-in: the copy is made with the visitor's. The published site never needs it.
const PREVIEW_COOKIE = "_vercel_jwt";

// A copy points to the scripts of its own deployment.
const DEPLOYMENT = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "local";

/** What the page answered when it is not one to keep (a video that does not exist, for example). */
class NotReady extends Error {
  constructor(readonly status: number, readonly html: string) {
    super(`The page answered ${status}`);
  }
}

function copyOf(url: string, path: string, lang: string, seconds: number, pass?: string) {
  return unstable_cache(async () => {
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
      headers: {
        accept: "text/html",
        // Next.js puts the title and the share image in the <head> from the start for link previews; the copy serves them too.
        "user-agent": "MonsterArchive/1.0 (ready pages; as Slackbot)",
        cookie: `${LOCALE_COOKIE}=${lang}${pass ? `; ${PREVIEW_COOKIE}=${pass}` : ""}`,
        [READY_HEADER]: "1",
      },
    });
    const html = await response.text();
    if (response.status !== 200 || !worthKeeping(path, html)) throw new NotReady(response.status, html);
    return html;
  }, ["ready-page-v1", DEPLOYMENT, url, lang], { revalidate: seconds })();
}

const html = { "Content-Type": "text/html; charset=utf-8" };

/** A page as everybody who is not signed in sees it. Opened by src/proxy.ts, never by its own address. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ lang: string; path: string[] }> }) {
  const { lang, path } = await params;
  const target = readyTarget(lang, path);
  if (!target) return new NextResponse(null, { status: 404 });

  const url = new URL(target.address, request.nextUrl.origin);
  const pass = process.env.VERCEL_ENV === "preview" ? request.cookies.get(PREVIEW_COOKIE)?.value : undefined;
  try {
    const copy = await copyOf(url.href, target.path, target.lang, target.seconds, pass);
    return new NextResponse(copy, {
      headers: {
        ...html,
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Vercel-CDN-Cache-Control": `public, s-maxage=${target.seconds / 6}, stale-while-revalidate=${target.seconds}`,
      },
    });
  } catch (error) {
    if (error instanceof NotReady && (error.status === 200 || error.status === 404)) return new NextResponse(error.html, { status: error.status, headers: { ...html, "Cache-Control": "no-store" } });
    console.error(`No ready copy of ${target.address}, opening the page itself:`, error);
    url.searchParams.set(LIVE_QUERY, "1");
    return NextResponse.redirect(url, { status: 307, headers: { "Cache-Control": "no-store" } });
  }
}
