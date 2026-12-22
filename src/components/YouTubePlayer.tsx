"use client";

import { useEffect, useRef, useState } from "react";
import { useSitePath } from "@/lib/i18n/navigation";
import { queueHistoryWrite } from "@/lib/history/client";
import { maxPositionSeconds } from "@/lib/history/model";
import { thumbnailSources } from "@/lib/watch/thumbnails";

type YouTubePlayerProps = {
  videoId: string;
  title: string;
  expectedPath: string;
  origin?: string;
  startSeconds?: number;
  autoPlayMuted?: boolean;
  history?: { videoId: string; version: number };
  /** Called once when the video plays to the end (not on a stale "ended" state). */
  onEnded?: () => void;
  /** Called when playback starts or resumes. */
  onPlaying?: () => void;
  /** Start playing as soon as the player is ready (used by marathon mode after a user tap). */
  autoStart?: boolean;
  className?: string;
};

type Player = { getCurrentTime: () => number; getPlayerState: () => number };
type PlayerEvent = { target: Player };
type YouTubeApi = {
  Player: new (iframe: HTMLIFrameElement, config: {
    events: {
      onReady: (event: PlayerEvent) => void;
      onStateChange: (event: PlayerEvent & { data: number }) => void;
    };
  }) => Player;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
};

const YOUTUBE_ORIGIN = "https://www.youtube-nocookie.com";
const HISTORY_INTERVAL_MS = 15_000;
let loader: Promise<YouTubeApi> | undefined;

function loadYouTubeApi() {
  const browser = window as Window & { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void };
  if (browser.YT?.Player) return Promise.resolve(browser.YT);
  if (loader) return loader;

  loader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const previous = browser.onYouTubeIframeAPIReady;
    browser.onYouTubeIframeAPIReady = () => {
      if (browser.YT) resolve(browser.YT);
      previous?.();
    };
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      browser.onYouTubeIframeAPIReady = previous;
      script.remove();
      loader = undefined;
      reject(new Error("YouTube player API unavailable"));
    };
    document.head.appendChild(script);
  });
  return loader;
}

export default function YouTubePlayer({
  videoId, title, expectedPath, origin, startSeconds = 0, autoPlayMuted = false, history, onEnded, onPlaying, autoStart = false, className = "rounded-xl border border-white/10",
}: YouTubePlayerProps) {
  const onEndedRef = useRef(onEnded);
  const onPlayingRef = useRef(onPlaying);
  useEffect(() => { onEndedRef.current = onEnded; onPlayingRef.current = onPlaying; }, [onEnded, onPlaying]);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const connectionRef = useRef<{ iframe: HTMLIFrameElement; readyPlayer?: Player }>(null);
  const onPlayerStateRef = useRef<((player: Player, state: number) => void) | null>(null);
  const [initialStart] = useState(startSeconds);
  const pathname = useSitePath();
  const trackedVideo = history?.videoId;
  const version = history?.version;

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !trackedVideo || version === undefined || pathname !== expectedPath) return;

    let player: Player | undefined;
    let watched = false;
    let completed = false;
    let disposed = false;
    let inactive = false;
    let lastRecord = "";
    let lastPosition: number | undefined;

    function report() {
      if (!player || !watched || inactive) return;
      const position = Math.floor(player.getCurrentTime());
      if (Number.isFinite(position) && position >= 0 && position <= maxPositionSeconds) {
        lastPosition = position;
      }
      if (lastPosition === undefined) return;
      const record = `${lastPosition}:${completed}`;
      if (record === lastRecord) return;
      lastRecord = record;

      const body = JSON.stringify({ videoId: trackedVideo, version, position: lastPosition, completed });
      queueHistoryWrite(async () => {
        if (inactive) return;
        try {
          const response = await fetch("/api/history", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
          });
          if (response.status === 401 || response.status === 409) {
            inactive = true;
            clearInterval(timer);
          } else if (!response.ok && lastRecord === record) {
            lastRecord = "";
          }
        } catch {
          if (lastRecord === record) lastRecord = "";
        }
      });
    }

    function flushWhenHidden() {
      if (document.visibilityState === "hidden") report();
    }

    const timer = setInterval(report, HISTORY_INTERVAL_MS);
    void loadYouTubeApi().then((api) => {
      if (disposed) return;
      const { PLAYING, PAUSED, ENDED } = api.PlayerState;
      onPlayerStateRef.current = (target, state) => {
        player = target;
        if (state === PLAYING) {
          watched = true;
          completed = false;
          report();
        } else if (state === ENDED && watched) {
          completed = true;
          report();
        } else if (state === PAUSED) {
          report();
        }
      };

      // Next.js can hide and restore the same iframe during client navigation.
      // Keep one IFrame API binding per element and reconnect its listeners.
      const existing = connectionRef.current;
      if (existing?.iframe === iframe) {
        const readyPlayer = existing.readyPlayer;
        if (readyPlayer?.getPlayerState) onPlayerStateRef.current(readyPlayer, readyPlayer.getPlayerState());
        return;
      }

      const binding: { iframe: HTMLIFrameElement; readyPlayer?: Player } = { iframe };
      connectionRef.current = binding;
      new api.Player(iframe, {
        events: {
          onReady: ({ target }) => {
            binding.readyPlayer = target;
            if (connectionRef.current === binding) onPlayerStateRef.current?.(target, target.getPlayerState());
          },
          onStateChange: ({ data, target }) => {
            binding.readyPlayer = target;
            if (connectionRef.current === binding) onPlayerStateRef.current?.(target, data);
          },
        },
      });
    }).catch(() => { /* Playback works independently of history. */ });

    window.addEventListener("pagehide", report);
    document.addEventListener("visibilitychange", flushWhenHidden);
    return () => {
      report();
      disposed = true;
      onPlayerStateRef.current = null;
      clearInterval(timer);
      window.removeEventListener("pagehide", report);
      document.removeEventListener("visibilitychange", flushWhenHidden);
    };
  }, [expectedPath, pathname, trackedVideo, version]);

  // Passive listener for the embed's own state messages: works with or without the history binding.
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    // Only a real ending counts: the player was seen playing, then reached the last seconds and stopped.
    let lastState: number | undefined;
    let sawPlaying = false;
    let currentTime = 0;
    let duration = 0;
    let ended = false;
    const send = (message: object) => iframe.contentWindow?.postMessage(JSON.stringify(message), YOUTUBE_ORIGIN);
    const listen = () => {
      send({ event: "listening", id: "monster-archive" });
      if (autoStart) send({ event: "command", func: "playVideo", args: [] });
    };
    function onMessage(event: MessageEvent) {
      if (event.source !== iframe?.contentWindow) return;
      let data: { event?: string; info?: unknown } | null = null;
      try { data = typeof event.data === "string" ? JSON.parse(event.data) : event.data; } catch { return; }
      let state: number | undefined;
      if (data?.event === "onStateChange" && typeof data.info === "number") state = data.info;
      if (data?.event === "infoDelivery" && data.info && typeof data.info === "object") {
        const info = data.info as { playerState?: number; currentTime?: number; duration?: number };
        if (typeof info.currentTime === "number") currentTime = info.currentTime;
        if (typeof info.duration === "number" && info.duration > 0) duration = info.duration;
        if (typeof info.playerState === "number") state = info.playerState;
      }
      if (state === undefined || state === lastState) return;
      const previous = lastState;
      lastState = state;
      if (state === 1) {
        sawPlaying = true;
        ended = false;
        onPlayingRef.current?.();
        return;
      }
      const nearEnd = duration <= 0 || currentTime >= duration - 3;
      if (state === 0 && sawPlaying && (previous === 1 || previous === 3) && nearEnd && !ended) {
        ended = true;
        onEndedRef.current?.();
      }
    }
    window.addEventListener("message", onMessage);
    iframe.addEventListener("load", listen);
    const timers = [400, 1500, 3000].map((delay) => window.setTimeout(listen, delay));
    return () => {
      window.removeEventListener("message", onMessage);
      iframe.removeEventListener("load", listen);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [autoStart, videoId]);

  useEffect(() => {
    const iframe = iframeRef.current;
    function stop() {
      iframe?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "stopVideo", args: [] }),
        YOUTUBE_ORIGIN,
      );
    }

    if (pathname !== expectedPath) stop();
    return stop;
  }, [expectedPath, pathname]);

  const params = new URLSearchParams({ enablejsapi: "1" });
  if (origin) params.set("origin", origin);
  if (initialStart > 0) params.set("start", String(initialStart));
  if (autoPlayMuted) {
    params.set("autoplay", "1");
    params.set("mute", "1");
    params.set("playsinline", "1");
  }

  const [cover] = thumbnailSources(videoId);

  return (
    <div className={`relative aspect-video overflow-hidden bg-black ${className}`}>
      {/* The video's cover, seen while the YouTube player loads on top of it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cover.src} srcSet={cover.srcSet} sizes="(max-width: 1151px) 100vw, 1104px" alt="" fetchPriority="high" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
      <iframe
        ref={iframeRef}
        src={`${YOUTUBE_ORIGIN}/embed/${encodeURIComponent(videoId)}?${params}`}
        title={title}
        className="relative h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
