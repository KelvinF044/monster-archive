"use client";

import { haptic } from "@/lib/app/native";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

const OPTIONS = [
  { key: "love", emoji: "💜", pt: "Amei", en: "Love" },
  { key: "fire", emoji: "🔥", pt: "Incrível", en: "Fire" },
  { key: "cry", emoji: "😭", pt: "Emocionante", en: "Crying" },
] as const;
type Key = (typeof OPTIONS)[number]["key"];

/** Quick reactions under a video (one per fan). Totals for everyone; signed-in fans can react. Hidden if unavailable. */
export default function VideoReactions({ videoId, loginHref }: { videoId: string; loginHref: string }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [state, setState] = useState<{ counts: Record<Key, number>; mine: Key[]; signedIn: boolean } | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [popped, setPopped] = useState<Key | null>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/reactions?video=${encodeURIComponent(videoId)}`)
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((body) => {
        if (!alive) return;
        if (body) setState(body);
        else setUnavailable(true);
      });
    return () => { alive = false; };
  }, [videoId]);

  if (unavailable) return null;
  // Same height as the buttons, so the page below does not move when they arrive.
  if (!state) return <div aria-hidden="true" className="flex gap-2">{OPTIONS.map(({ key }) => <span key={key} className="h-10 w-[4.25rem] animate-pulse rounded-full bg-white/5" />)}</div>;

  async function toggle(key: Key) {
    if (!state) return;
    if (!state.signedIn) { setHint(true); return; }
    const on = !state.mine.includes(key);
    const previous = state;
    // Only one reaction per video: picking another one moves your vote.
    const counts = { ...state.counts };
    for (const item of state.mine) counts[item] = Math.max(0, counts[item] - 1);
    if (on) counts[key] += 1;
    setState({ ...state, mine: on ? [key] : [], counts });
    if (on) { setPopped(key); window.setTimeout(() => setPopped(null), 600); }
    const response = await fetch("/api/reactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ videoId, reaction: key, on }) }).catch(() => null);
    if (!response?.ok) setState(previous);
  }

  return (
    <div>
      <div role="group" aria-label={pt ? "Reações (escolha uma)" : "Reactions (pick one)"} className="flex flex-wrap gap-2">
        {OPTIONS.map((option) => {
          const chosen = state.mine.includes(option.key);
          return (
            <button key={option.key} type="button" aria-pressed={chosen} onClick={() => { haptic(); toggle(option.key); }} title={pt ? option.pt : option.en}
              className={`tap-target inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-bold transition ${chosen ? "border-violet-300/60 bg-violet-500/25 text-white" : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/30 hover:text-white"}`}>
              <span aria-hidden="true" className={`inline-block transition-transform duration-300 ${popped === option.key ? "scale-150 -rotate-12" : ""}`}>{option.emoji}</span>
              <span className="tabular-nums">{state.counts[option.key]}</span>
              <span className="sr-only">{pt ? option.pt : option.en}</span>
            </button>
          );
        })}
      </div>
      {hint && (
        <p className="mt-2 text-xs text-zinc-400">
          {pt ? "Entre na sua conta para reagir. " : "Sign in to react. "}
          <Link href={loginHref} prefetch={false} className="font-bold text-violet-300 underline-offset-4 hover:underline">{pt ? "Entrar" : "Sign in"}</Link>
        </p>
      )}
    </div>
  );
}
