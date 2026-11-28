"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAdminText } from "@/components/useAdminText";
import type { PlaybackAlert } from "@/lib/watch/playback-checks";

const endpoint = "/api/admin/videos/playback-alerts";

const reasons: Record<PlaybackAlert["reason"], string> = {
  unavailable: "Video removed, private, or unavailable on YouTube.",
  embedding_disabled: "YouTube playback is disabled on external websites.",
  blocked_in_brazil: "YouTube reports a restriction in Brazil.",
  regional_restriction: "YouTube reports restrictions in some countries.",
};

type AlertList = { alerts: PlaybackAlert[]; total: number };

export default function AdminPlaybackAlerts() {
  const t = useAdminText();
  const menu = useRef<HTMLDetailsElement>(null);
  const button = useRef<HTMLElement>(null);
  const [data, setData] = useState<AlertList>();
  const [message, setMessage] = useState("");
  const [scanning, setScanning] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const total = data?.total ?? 0;

  useEffect(() => {
    const controller = new AbortController();
    void fetch(endpoint, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setData(await response.json());
      })
      .catch(() => {
        if (!controller.signal.aborted) setMessage("Could not load playback alerts.");
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const details = menu.current;
    if (!details) return;

    function dismissOutside(event: PointerEvent) {
      if (details?.open && !event.composedPath().includes(details)) {
        details.open = false;
      }
    }

    document.addEventListener("pointerdown", dismissOutside, true);
    return () => document.removeEventListener("pointerdown", dismissOutside, true);
  }, []);

  async function checkVideos() {
    setScanning(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, { method: "POST" });
      if (!response.ok) throw new Error();
      const result = await response.json() as AlertList & { complete: boolean };
      setData(result);
      setMessage(result.complete ? "Playback check complete." : "YouTube check incomplete. The previous alerts were kept where verification failed.");
    } catch {
      setMessage("Could not check playback right now.");
    } finally {
      setScanning(false);
    }
  }

  async function loadMore(offset: number) {
    setLoadingMore(true);
    setMessage("");
    try {
      const response = await fetch(`${endpoint}?offset=${offset}`);
      if (!response.ok) throw new Error();
      const next = await response.json() as AlertList;
      setData((current) => ({
        total: next.total,
        alerts: [...new Map([...(current?.alerts ?? []), ...next.alerts]
          .map((alert) => [alert.video_id, alert])).values()],
      }));
    } catch {
      setMessage("Could not load playback alerts.");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <details
      ref={menu}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          menu.current.open = false;
          button.current?.focus();
        }
      }}
    >
      <summary
        ref={button}
        aria-label={total ? `${t("Playback alerts")} (${total})` : t("Playback alerts")}
        title={t("Playback alerts")}
        className="relative grid size-10 cursor-pointer scroll-mt-24 list-none place-items-center rounded-full border border-purple-400/25 text-purple-200 transition hover:bg-purple-400/10 focus-visible:outline-2 focus-visible:outline-purple-400 [&::-webkit-details-marker]:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0" />
        </svg>
        {total > 0 && (
          <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-5 rounded-full bg-purple-600 px-1 text-center text-[10px] font-bold leading-5 text-white">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </summary>

      <div className="absolute right-0 top-full z-30 mt-2 w-[min(25rem,calc(100vw-6rem))] rounded-xl border border-white/15 bg-[#171820] shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4">
          <h3 className="text-sm font-bold">{t("Playback alerts")}</h3>
          <button
            type="button"
            onClick={() => void checkVideos()}
            disabled={scanning || loadingMore}
            className="rounded-lg border border-purple-400/30 px-2.5 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-400/15 disabled:opacity-50"
          >
            {t(scanning ? "Checking videos…" : "Check now")}
          </button>
        </div>

        {message && <p role="status" className="px-4 pt-3 text-xs text-zinc-300">{t(message)}</p>}
        {data?.alerts.length ? (
          <ul className="max-h-[min(55vh,26rem)] divide-y divide-white/10 overflow-y-auto">
            {data.alerts.map(({ video_id, title, reason }) => (
              <li key={video_id}>
                <Link
                  href={`/admin/videos/${video_id}/edit`}
                  onClick={() => { if (menu.current) menu.current.open = false; }}
                  className="block px-4 py-3 text-sm hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-purple-400"
                >
                  <span className="block text-xs font-semibold text-amber-300">{t("Video playback error")}</span>
                  <span className="mt-1 block line-clamp-2 font-semibold text-white">{title}</span>
                  <span className="mt-1 block text-xs text-zinc-400">{t(reasons[reason])}</span>
                  <span className="mt-2 block text-xs font-semibold text-purple-200">{t("Edit and review link")} ↗</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : data ? (
          <p className="p-4 text-sm text-zinc-300">{t("No playback alerts.")}</p>
        ) : !message && (
          <p className="p-4 text-sm text-zinc-300">{t("Loading playback alerts…")}</p>
        )}
        {data && data.total > data.alerts.length && (
          <button
            type="button"
            onClick={() => void loadMore(data.alerts.length)}
            disabled={loadingMore || scanning}
            className="w-full border-t border-white/10 p-3 text-xs font-semibold text-purple-200 hover:bg-white/5 disabled:opacity-50"
          >
            {t(loadingMore ? "Loading playback alerts…" : "Load more alerts")}
          </button>
        )}
      </div>
    </details>
  );
}
