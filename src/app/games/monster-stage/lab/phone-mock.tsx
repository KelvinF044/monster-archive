"use client";

import { useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import Building from "../building";
import { formatDate, formatWon, type getCopy } from "../copy";
import { dateOf, type GameState } from "../engine";
import { CurrentResources, CurrentTabBar, CurrentTraineeCard } from "./current";
import { ResourceBar } from "./resource-bar";
import { LAB_DAY, LAB_RESOURCES, LAB_TRAINEES } from "./sample";
import type { LabWords } from "./strings";
import { TabBar } from "./tab-bar";
import { TraineeCard } from "./trainee-card";
import type { TabIconKey } from "../icons";

type Copy = ReturnType<typeof getCopy>;

/**
 * A phone-sized frame (390 × 844) with the agency screen, today's version or the proposal.
 * The frame works like the phone screen: the panel scrolls, the tab bar stays at the bottom.
 */
export function PhoneMock({ kind, game, copy, words, locale }: { kind: "current" | "proposal"; game: GameState; copy: Copy; words: LabWords; locale: Locale }) {
  const [tab, setTab] = useState<TabIconKey>("trainees");
  const [selected, setSelected] = useState<string | null>(null);
  const r = LAB_RESOURCES;
  const won = formatWon(r.money, locale);
  const labels = {
    office: copy.rooms.office, practice: copy.rooms.practice, rest: copy.rooms.rest, studio: copy.rooms.studio,
    entrance: copy.rooms.entrance, locked: copy.rooms.locked, away: copy.rooms.away, vocalRoom: copy.rooms.vocalRoom, rapRoom: copy.rooms.rapRoom,
    dorm: copy.rooms.dorm, cafe: copy.rooms.cafe, attrs: copy.attrs,
  };

  return (
    <div className="relative mx-auto flex h-[844px] w-full max-w-[390px] flex-col overflow-hidden border-y border-white/15 sm:rounded-[2rem] sm:border bg-[#0b0814] text-zinc-100 shadow-2xl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(255,46,136,0.12),transparent_55%)]" />

      <header className="relative z-10 flex h-11 shrink-0 items-center gap-2 border-b border-white/10 bg-black/40 px-2 text-xs">
        {kind === "current"
          ? <span className="rounded-full border border-white/15 px-2.5 py-1 text-zinc-300">←</span>
          : <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-zinc-300">←</span>}
        {kind === "current" ? (
          <CurrentResources items={[
            { icon: "₩", label: copy.money, value: won },
            { icon: "★", label: copy.fame, value: String(r.fame) },
            { icon: "♥", label: copy.fans, value: r.fans.toLocaleString(locale) },
            { icon: "👥", label: "Trainees", value: `${r.members}/7` },
          ]} />
        ) : (
          <ResourceBar className="flex-1" items={[
            { id: "money", label: copy.money, value: won.replace(/^₩/, "") },
            { id: "fame", label: copy.fame, value: String(r.fame) },
            { id: "fans", label: copy.fans, value: r.fans.toLocaleString(locale) },
            { id: "members", label: words.members, value: `${r.members}/${r.maxMembers}`, steps: { filled: r.members, total: r.maxMembers } },
          ]} />
        )}
        {kind === "current" ? <Lang locale={locale} /> : null}
      </header>

      <Strip copy={copy} locale={locale} game={game} />

      <div className="relative z-10 shrink-0 p-2">
        <Building game={game} labels={labels} selectedId={selected} onSelect={setSelected} dayMs={0} />
      </div>

      <section className="relative z-10 min-h-0 flex-1 overflow-y-auto border-t border-white/10 bg-[#100b1c]/90 p-3">
        {kind === "current" ? (
          <>
            <p className="mb-2 text-xs text-zinc-400">{copy.buildingHint}</p>
            <Sort copy={copy} />
            <ul className="space-y-2">
              {LAB_TRAINEES.map((t) => <li key={t.id}><CurrentTraineeCard trainee={t} copy={copy} day={LAB_DAY} open={selected === t.id} /></li>)}
            </ul>
          </>
        ) : (
          <>
            <Sort copy={copy} />
            <ul className="space-y-2 pb-2">
              {LAB_TRAINEES.map((t) => <li key={t.id}><TraineeCard trainee={t} copy={copy} words={words} day={LAB_DAY} selected={selected === t.id} /></li>)}
            </ul>
          </>
        )}
      </section>

      {kind === "current"
        ? <div className="relative z-10 shrink-0"><CurrentTabBar copy={copy} active="trainees" jobs={3} /></div>
        : <TabBar className="relative z-10 shrink-0" copy={copy} active={tab} onChange={setTab} jobs={3} goalsDot />}
    </div>
  );
}

function Lang({ locale }: { locale: Locale }) {
  return (
    <span className="flex shrink-0 rounded-full border border-white/15 p-0.5">
      {(["pt-BR", "en"] as const).map((l) => (
        <span key={l} className={`rounded-full px-2 py-0.5 font-semibold ${locale === l ? "bg-violet-600 text-white" : "text-zinc-400"}`}>{l === "pt-BR" ? "PT" : "EN"}</span>
      ))}
    </span>
  );
}

function Strip({ copy, locale, game }: { copy: Copy; locale: Locale; game: GameState }) {
  return (
    <div className="relative z-10 flex shrink-0 items-center gap-2 border-b border-white/10 bg-black/50 px-2 py-1.5 text-xs">
      <div className="min-w-0">
        <p className="truncate font-semibold text-violet-200">{game.agencyName}</p>
        <p className="text-zinc-400">{formatDate(dateOf(game.day), locale)} · {copy.day} {game.day + 1}</p>
      </div>
      <div className="flex items-center gap-1">
        {["❚❚", "▶", "▶▶", "▶▶▶"].map((g, i) => (
          <span key={g} className={`grid h-8 min-w-8 place-items-center rounded-lg px-1.5 text-xs font-bold ${i === 1 ? "bg-violet-600 text-white" : "bg-white/10 text-zinc-300"}`}>{g}</span>
        ))}
      </div>
      <span className="shrink-0 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-1 text-emerald-200">🔔</span>
    </div>
  );
}

function Sort({ copy }: { copy: Copy }) {
  return (
    <div className="mb-2 flex items-center gap-1 text-xs">
      <span className="mr-1 text-zinc-500">{copy.sortBy}:</span>
      {(["default", "rank", "energy"] as const).map((k, i) => (
        <span key={k} className={`rounded-full px-2.5 py-0.5 ${i === 0 ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-300"}`}>{copy.sorts[k]}</span>
      ))}
    </div>
  );
}

/** Small frame label shown above each phone. */
export function FrameLabel({ children, tone }: { children: ReactNode; tone: "current" | "proposal" }) {
  return (
    <p className={`mb-2 text-center text-xs font-bold uppercase tracking-widest ${tone === "current" ? "text-zinc-400" : "text-[#ff7ab8]"}`}>{children}</p>
  );
}
