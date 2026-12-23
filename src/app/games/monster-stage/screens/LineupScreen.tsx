import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getP4Copy } from "../content/p4-copy";
import type { Attr, Trainee } from "../engine";
import { ACTIVITY_ICONS, IconCheck, IconEnergy, IconMood, IconSparkle } from "../icons";
import { SPRING } from "../motion-tokens";
import { SONG_ATTRS, stageScore, type Song } from "../phase0";
import Portrait from "../portrait";
import { useSfx } from "../sfx/useSfx";
import { givenName } from "../stage/cast";
import type { Venue } from "../stage/contract";
import type { OwnSongView } from "../stage/own-song";
import { getP4StageCopy } from "../stage/p4-stage-copy";
import SingleCover from "../stage/SingleCover";
import SongCover from "../stage/SongCover";
import { getStageCopy, songCard } from "../stage/stage-copy";
import { getStageExtraCopy } from "../stage/stage-ui-copy";
import type { Copy } from "../ui/shared";
import StageRoom from "./StageRoom";

export const SONGS: Song[] = ["ballad", "dance", "hiphop"];

/** The strongest ones for a song, best first. */
const strongest = (trainees: Trainee[], song: Song, n: number) => [...trainees].sort((a, b) => stageScore(b, song) - stageScore(a, song)).slice(0, n);
const average = (members: Trainee[], song: Song) => (members.length ? Math.round(members.reduce((sum, t) => sum + stageScore(t, song), 0) / members.length) : 0);

/**
 * Song and line-up, shared by the showcase and the street stage: the place of the show under the lights of
 * the chosen song, and the picked trainees walking to their marks. The first one stands in the center.
 */
export default function LineupScreen({ prefix, venue, copy, title, hint, seed, trainees, max, song, onSong, own, picked, onPicked, status, start, onStart, ready, back, onBack, empty, children }: {
  /** Start of the test ids: "showcase", "street" or "eval-stage". */
  prefix: string; venue: Venue; copy: Copy; title: string; hint: ReactNode;
  /** Song seed of the day, for the titles and covers. */
  seed: number;
  trainees: Trainee[]; max: number;
  song: Song; onSong: (s: Song) => void;
  /** P4: the group's own song, once it is out. `on`: it is the chosen one (and `song` is its style). */
  own?: { view: OwnSongView; on: boolean; onPick: () => void } | null;
  picked: string[]; onPicked: (ids: string[]) => void;
  status: string; start: string; onStart: () => void; ready: boolean;
  back?: string; onBack?: () => void;
  /** Said when nobody can go. */
  empty?: ReactNode;
  /** The Stage itself, once it opens. */
  children?: ReactNode;
}) {
  const { locale } = useLanguage();
  const { play } = useSfx();
  const x = getStageExtraCopy(locale).lineup;
  const attrs = SONG_ATTRS[song];
  const spots = Math.min(max, 3);
  const members = picked.flatMap((id) => trainees.filter((t) => t.id === id));
  const power = average(members, song);
  const top = strongest(trainees, song, spots).map((t) => t.id);
  const toggle = (id: string) => {
    const on = picked.includes(id);
    if (!on && picked.length >= spots) return;
    if (!on) play("reveal");
    onPicked(on ? picked.filter((p) => p !== id) : [...picked, id]);
  };
  // Left mark, center mark, right mark.
  const marks = spots === 1 ? [members[0]] : spots === 2 ? [members[1], members[0]] : [members[1], members[0], members[2]];

  return (
    <StageRoom venue={venue} style={song} lights={!children} testId={`${prefix}-setup`}>
      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex shrink-0 flex-col lg:min-h-0 lg:min-w-0 lg:flex-1">
          <header className="ms-rise px-3 pt-3 lg:px-6 lg:pt-5">
            <h1 className="font-display text-2xl text-white drop-shadow-lg lg:text-4xl">{title}</h1>
            <div className="max-w-[44rem] text-xs text-zinc-200 drop-shadow lg:mt-1 lg:text-sm">{hint}</div>
          </header>
          <div role="group" aria-label={x.stage} data-testid={`${prefix}-spots`} className="relative mt-1 h-[27dvh] max-h-64 min-h-36 lg:mt-0 lg:h-auto lg:max-h-none lg:flex-1">
            <i aria-hidden="true" data-venue={venue} className="ms-floor" />
            <div className="absolute inset-0 flex items-end justify-center px-2 lg:px-6">
              {marks.map((t, i) => <Mark key={i} trainee={t} center={spots === 1 || i === 1} song={song} label={t ? x.remove(t.name) : x.free} onRemove={() => { if (t) toggle(t.id); }} />)}
            </div>
            <i aria-hidden="true" className="ms-floor-edge" />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col border-t border-white/10 bg-[#0d0817]/85 lg:w-[29rem] lg:flex-none lg:border-l lg:border-t-0">
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 lg:p-4">
            {own ? (
              <button type="button" data-testid={`${prefix}-song-own`} aria-pressed={own.on} onClick={own.onPick}
                className={`ms-rise group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border-2 bg-gradient-to-r from-[#ff2e88]/35 to-violet-600/25 p-1.5 pr-3 text-left transition-colors ${own.on ? "border-white shadow-[0_0_1.6rem_-0.2rem_var(--ms-c1)]" : "border-white/15 hover:border-white/50"}`}>
                <SingleCover genre={own.view.style} theme={own.view.theme} title={own.view.title} group={own.view.group} faces={own.view.faces} className={`w-16 shrink-0 rounded-lg lg:w-20 ${own.on ? "" : "brightness-75"}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-[#ffb3d6]">{getP4Copy(locale).studio.ours}</span>
                  <span className="block truncate font-display text-lg leading-tight text-white">{own.view.title}</span>
                  <span className="block truncate text-xs text-zinc-200">{getP4StageCopy(locale).by(own.view.group)} · {copy.songs[own.view.style]}</span>
                </span>
                {own.on ? <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-black"><IconCheck size={15} strokeWidth={3} /></span> : null}
              </button>
            ) : null}
            <div className="grid grid-cols-3 gap-2" role="group" aria-label={getStageCopy(locale).start.song}>
              {SONGS.map((sg, i) => {
                const on = song === sg && !own?.on;
                return (
                  <button key={sg} type="button" data-testid={`${prefix}-song-${sg}`} onClick={() => onSong(sg)} aria-pressed={on} style={{ animationDelay: `${0.08 + i * 0.07}s` }}
                    className={`ms-rise group relative overflow-hidden rounded-xl border-2 text-left transition-colors ${on ? "border-white shadow-[0_0_1.6rem_-0.2rem_var(--ms-c1)]" : "border-transparent hover:border-white/40"}`}>
                    <SongCover style={sg} seed={seed} className={`aspect-[5/4] w-full transition-[filter] duration-300 lg:aspect-square ${on ? "" : "brightness-[0.55] group-hover:brightness-75"}`} />
                    {on ? <span aria-hidden="true" className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-black"><IconCheck size={15} strokeWidth={3} /></span> : null}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent px-2 pb-1.5 pt-6">
                      <span className="block text-sm font-bold leading-tight text-white">{copy.songs[sg]}</span>
                      <span className="block truncate text-[0.7rem] leading-tight text-zinc-200">{songCard(locale, sg, seed).title}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 text-xs text-zinc-300"><b className="block text-sm text-white">{copy.songAttrs[song]}</b>{x.powerHint}</p>
              {trainees.length > 1 ? (
                <button type="button" data-testid={`${prefix}-best`} onClick={() => { play("reveal"); onPicked(top); }}
                  className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-amber-200/50 bg-amber-200/10 px-3.5 text-xs font-semibold text-amber-100 hover:bg-amber-200/20">
                  <IconSparkle size={15} />{x.best(top.length)}
                </button>
              ) : null}
            </div>
            {empty}
            <div className="grid grid-cols-2 gap-2">
              {trainees.map((t, i) => {
                const on = picked.includes(t.id), score = Math.round(stageScore(t, song)), full = !on && picked.length >= spots;
                return (
                  <button key={t.id} type="button" data-testid={`${prefix}-trainee`} data-trainee-id={t.id} onClick={() => toggle(t.id)} aria-pressed={on} style={{ animationDelay: `${0.2 + i * 0.05}s` }}
                    aria-label={`${t.name}. ${attrs.map((a) => `${copy.attrs[a]} ${Math.floor(t.attrs[a])}`).join(", ")}. ${copy.energy} ${Math.round(t.energy)}, ${copy.mood} ${Math.round(t.mood)}. ${copy.stagePower} ${score}`}
                    className={`ms-rise relative flex items-center gap-2 overflow-hidden rounded-xl border p-1.5 pb-2.5 text-left transition-colors ${on ? "border-white bg-white/15" : full ? "border-white/5 bg-white/5 opacity-60" : "border-white/10 bg-white/5 hover:border-white/40"}`}>
                    <Portrait look={t.look} className="h-11 w-11 shrink-0 rounded-lg lg:h-[3.25rem] lg:w-[3.25rem]" />
                    <span className="min-w-0 flex-1 text-[0.7rem] leading-snug">
                      <span className="block truncate text-[0.8rem] font-semibold text-white">{t.name}</span>
                      <span className="flex gap-2 text-zinc-200">{attrs.map((a) => <Stat key={a} attr={a} value={t.attrs[a]} />)}</span>
                      <span className="flex gap-2 text-zinc-400">
                        <span className={`flex items-center gap-0.5 ${t.energy < 40 ? "font-semibold text-red-300" : ""}`}><IconEnergy size={12} duo={false} />{Math.round(t.energy)}</span>
                        <span className={`flex items-center gap-0.5 ${t.mood < 40 ? "font-semibold text-red-300" : ""}`}><IconMood size={12} duo={false} />{Math.round(t.mood)}</span>
                      </span>
                    </span>
                    <span className="shrink-0 self-center text-center font-display text-xl leading-none tabular-nums text-amber-200 lg:pr-1 lg:text-2xl">{score}</span>
                    {top.includes(t.id) ? <IconSparkle aria-hidden="true" size={13} className="absolute right-1 top-1 text-amber-200" /> : null}
                    <i aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-white/10"><i className="ms-power block h-full origin-left bg-amber-200" style={{ transform: `scaleX(${Math.min(1, score / 100)})` }} /></i>
                  </button>
                );
              })}
            </div>
          </div>
          <footer className="shrink-0 border-t border-white/10 bg-black/40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:px-4">
            <div className="flex items-center gap-3 text-xs">
              <span className="min-w-0 flex-1 truncate text-zinc-200">{status}</span>
              <span className="text-zinc-300">{copy.stagePower}</span><b className="font-display text-2xl leading-none tabular-nums text-amber-200" data-testid={`${prefix}-power`}>{members.length ? power : "–"}</b>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10"><i className="ms-power block h-full origin-left rounded-full bg-[linear-gradient(90deg,var(--ms-c2),var(--ms-c1))]" style={{ transform: `scaleX(${power / 100})` }} /></div>
            <div className="mt-2.5 flex gap-2">
              {onBack ? <button type="button" data-testid={`${prefix}-back`} onClick={onBack} className="h-12 shrink-0 rounded-full border border-white/25 px-5 font-semibold hover:bg-white/10">{back}</button> : null}
              <button type="button" data-testid={`${prefix}-start`} disabled={!ready} onClick={onStart}
                className={`h-12 min-w-0 flex-1 rounded-full bg-[#ff2e88] font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:bg-white/10 disabled:text-zinc-400 ${ready ? "ms-ready" : ""}`}>{start}</button>
            </div>
          </footer>
        </div>
      </div>
      {children}
    </StageRoom>
  );
}

function Stat({ attr, value }: { attr: Attr; value: number }) {
  const Icon = ACTIVITY_ICONS[attr];
  return <span className="flex items-center gap-0.5"><Icon size={12} duo={false} />{Math.floor(value)}</span>;
}

/** One mark on the floor: a light waiting for someone, or the trainee standing in it (tap to send her back). */
function Mark({ trainee: t, center, song, label, onRemove }: { trainee?: Trainee; center: boolean; song: Song; label: string; onRemove: () => void }) {
  return (
    <button type="button" disabled={!t} onClick={onRemove} aria-label={label} title={label}
      className={`relative flex h-full min-w-0 items-end justify-center ${center ? "z-10 -mx-[3%] w-[38%] max-w-[23rem]" : "w-[34%] max-w-[20rem]"}`}>
      <i aria-hidden="true" data-on={t ? "" : undefined} className="ms-mark" />
      <AnimatePresence initial={false}>
        {t ? (
          <m.span key={t.id} initial={{ opacity: 0, y: 46, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.modal }} exit={{ opacity: 0, y: 30, transition: { duration: 0.18 } }}
            className={`absolute inset-x-0 bottom-0 flex justify-center ${center ? "h-[96%]" : "h-[87%]"}`}>
            <span className="ms-live-idle flex h-full items-end" style={{ "--k": center ? 0.9 : 1.1 } as React.CSSProperties}>
              <Portrait look={t.look} crop="full" cutout className="ms-rimlight h-full w-auto max-w-none !object-contain !object-bottom" />
            </span>
          </m.span>
        ) : (
          <m.svg key="free" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} viewBox="0 0 100 110" aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 mx-auto w-auto text-white ${center ? "h-[78%]" : "h-[68%]"}`}>
            <path d="M50 14C35 14 28 26 29 42C30 58 38 68 50 68S70 58 71 42C72 26 65 14 50 14ZM8 110C8 86 24 76 40 72H60C76 76 92 86 92 110Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 5" />
          </m.svg>
        )}
      </AnimatePresence>
      {t ? (
        <span className="relative z-10 mb-2 flex max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-xs font-semibold text-white">
          <span className="truncate">{givenName(t)}</span><span className="tabular-nums text-amber-200">{Math.round(stageScore(t, song))}</span>
        </span>
      ) : null}
    </button>
  );
}
