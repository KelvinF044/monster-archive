"use client";

import { useState, type CSSProperties } from "react";

import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";
import ItemPicture, { type Photos } from "@/components/fan-image/ItemPicture";
import RankingResult from "@/components/ranking/RankingResult";
import Link from "@/components/SiteLink";
import { haptic } from "@/lib/app/native";
import { useMemberImages } from "@/lib/design/useMemberImages";
import { SONG_LIMIT, SONG_PLACES, type RankingItem, type RankingKind } from "@/lib/ranking/items";
import { rankingState, shuffled } from "@/lib/ranking/sorter";

import "./ranking.css";

/** Time the winner stays on the screen before the next duel. */
const PAUSE = 320;
const main = "inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 text-[15px] font-bold text-white shadow-lg shadow-violet-900/40 transition hover:brightness-115 disabled:opacity-45 disabled:hover:brightness-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400";
const quiet = "inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-purple-400";

/** Duels between two members or two songs until the fan's ranking is ready. Everything stays in the browser. */
export default function RankingGame({ kind, items }: { kind: RankingKind; items: RankingItem[] }) {
  const { t } = useLanguage();
  const photos = useMemberImages();
  const [picked, setPicked] = useState<string[]>([]);
  const [order, setOrder] = useState<RankingItem[] | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const songs = kind === "songs";
  const state = order ? rankingState(order, answers, songs ? SONG_PLACES : order.length) : null;

  function start(list: RankingItem[]) {
    haptic();
    setAnswers([]);
    setOrder(shuffled(list));
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className={`mx-auto max-w-5xl px-4 pb-16 sm:px-6 ${PAGE_TOP}`}>
        <PageHeader
          eyebrow={<Link href="/ranking" className="hover:text-white">← {t("Rankings", "Rankings")}</Link>}
          title={songs ? t("Top 5 de músicas", "Top 5 songs") : t("Ranking de integrantes", "Member ranking")}
        />
        {state?.duel ? (
          <Duel
            key={state.done} photos={photos} sides={[state.duel.challenger, state.duel.rival]} flip={state.done % 2 === 1} done={state.done} left={state.left} songs={songs}
            onAnswer={(challengerWon) => setAnswers((now) => [...now, challengerWon])}
            onUndo={state.done ? () => setAnswers((now) => now.slice(0, -1)) : null}
          />
        ) : state ? (
          <RankingResult kind={kind} ranked={state.ranked} photos={photos} onRestart={() => { setOrder(null); setAnswers([]); }} />
        ) : songs ? (
          <SongPicker items={items} photos={photos} picked={picked} onChange={setPicked} onStart={() => start(items.filter((item) => picked.includes(item.slug)))} />
        ) : (
          <section className="mt-6">
            <div className="flex h-64 overflow-hidden rounded-3xl border border-white/10 sm:h-96">
              {items.map((item) => <span key={item.slug} className="relative flex-1 overflow-hidden"><ItemPicture item={item} photos={photos} width={256} lettering={false} /></span>)}
            </div>
            <p className="mt-5 max-w-xl text-[15px] leading-6 text-zinc-300">{t("Aparecem duas integrantes de cada vez. Toque na sua preferida até o ranking ficar pronto. São no máximo {count} duelos.", "Two members show up at a time. Tap your favorite until the ranking is ready. It takes {count} duels at most.", { count: rankingState(items, []).left })}</p>
            <button type="button" className={`${main} mt-6 w-full sm:w-auto`} onClick={() => start(items)}>{t("Começar", "Start")}</button>
          </section>
        )}
      </div>
    </main>
  );
}

function Duel({ sides, flip, photos, songs, done, left, onAnswer, onUndo }: {
  sides: [RankingItem, RankingItem]; flip: boolean; photos: Photos; songs: boolean; done: number; left: number;
  onAnswer: (challengerWon: boolean) => void; onUndo: (() => void) | null;
}) {
  const { t } = useLanguage();
  const [winner, setWinner] = useState<string | null>(null);
  const shown = flip ? [sides[1], sides[0]] : sides;

  function choose(item: RankingItem) {
    if (winner) return;
    haptic();
    setWinner(item.slug);
    window.setTimeout(() => onAnswer(item === sides[0]), PAUSE);
  }

  return (
    <section className="mt-5">
      <div className="flex items-center gap-4">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-hot transition-[width]" style={{ width: `${Math.max(4, (done / (done + left)) * 100)}%` }} /></div>
        <p className="shrink-0 text-xs font-bold text-zinc-300">{t("Duelo {count}", "Duel {count}", { count: done + 1 })}</p>
      </div>
      <h2 aria-live="polite" className="mt-5 text-center text-2xl sm:text-3xl">{songs ? t("De qual você gosta mais?", "Which one do you like more?") : t("Quem você escolhe?", "Who do you choose?")}</h2>
      <div className={`relative mt-4 grid gap-3 sm:gap-5 ${songs ? "sm:grid-cols-2" : "mx-auto max-w-2xl grid-cols-2"}`}>
        {shown.map((item, index) => (
          <button key={item.slug} type="button" data-testid="ranking-side" onClick={() => choose(item)} style={{ "--accent": item.accent } as CSSProperties}
            className={`ranking-side group relative block overflow-hidden rounded-3xl border-2 text-left ${index ? "ranking-side-right" : ""} ${songs ? "aspect-video max-sm:aspect-[2/1]" : "aspect-[3/4.4] sm:aspect-[4/5]"} ${winner === item.slug ? "is-winner" : winner ? "is-loser" : ""}`}>
            <ItemPicture item={item} photos={photos} width={songs ? 480 : 640} lettering={false} />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-3.5 font-display text-3xl uppercase leading-none text-white sm:p-6 sm:text-5xl">{item.name}</span>
          </button>
        ))}
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-night font-display text-lg text-white shadow-xl sm:size-16 sm:text-2xl">VS</span>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" className={quiet} disabled={!onUndo || Boolean(winner)} onClick={() => onUndo?.()}>← {t("Voltar um", "Go back one")}</button>
        <button type="button" className={quiet} disabled={Boolean(winner)} onClick={() => choose(sides[Math.random() < 0.5 ? 0 : 1])}>{t("Não consigo! Sorteie", "Too hard! Pick for me")}</button>
      </div>
    </section>
  );
}

function SongPicker({ items, photos, picked, onChange, onStart }: { items: RankingItem[]; photos: Photos; picked: string[]; onChange: (slugs: string[]) => void; onStart: () => void }) {
  const { t } = useLanguage();
  const missing = SONG_PLACES - picked.length;
  const full = picked.length >= SONG_LIMIT;

  return (
    <section className="mt-3">
      <p className="max-w-2xl text-[15px] leading-6 text-zinc-300">{t("Marque de {min} a {max} músicas de que você gosta. Depois, os duelos decidem o seu top 5.", "Mark {min} to {max} songs you like. Then the duels decide your top 5.", { min: SONG_PLACES, max: SONG_LIMIT })}</p>
      <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {items.map((item) => {
          const on = picked.includes(item.slug);
          return (
            <li key={item.slug}>
              <button type="button" aria-pressed={on} disabled={full && !on} data-testid="ranking-song" style={{ "--accent": item.accent } as CSSProperties}
                onClick={() => { haptic(); onChange(on ? picked.filter((slug) => slug !== item.slug) : [...picked, item.slug]); }}
                className={`relative block aspect-video w-full overflow-hidden rounded-2xl border-2 text-left transition disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${on ? "border-[var(--accent)]" : "border-white/10"}`}>
                <ItemPicture item={item} photos={photos} width={320} lettering={false} />
                <span aria-hidden="true" className={`absolute inset-0 bg-gradient-to-t from-black/90 to-black/10 ${on ? "" : "bg-black/25"}`} />
                <span className="absolute inset-x-0 bottom-0 p-2.5 text-[13px] font-bold leading-tight text-white sm:text-sm">{item.name}</span>
                {on && <span aria-hidden="true" className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white text-night"><Icon name="check" className="size-4" /></span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 mt-5 flex justify-center lg:bottom-6">
        <button type="button" disabled={missing > 0} onClick={onStart} className={`${main} w-full max-w-md disabled:bg-none disabled:bg-night-700 disabled:text-zinc-300 disabled:opacity-100`}>
          {missing > 1 ? t("Faltam {count} músicas", "{count} songs to go", { count: missing }) : missing === 1 ? t("Falta 1 música", "1 song to go") : t("Começar com {count} músicas", "Start with {count} songs", { count: picked.length })}
        </button>
      </div>
    </section>
  );
}
