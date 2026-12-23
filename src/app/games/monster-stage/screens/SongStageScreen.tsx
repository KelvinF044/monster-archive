import { useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import type { GameState, Trainee } from "../engine";
import { expressionOf } from "../expressions";
import { IconMic, IconSparkle } from "../icons";
import Portrait from "../portrait";
import { fanTones, releaseSong, roadOf, songAway, songMembers } from "../road";
import { givenName } from "../stage/cast";
import { ownSongView } from "../stage/own-song";
import { getP4StageCopy } from "../stage/p4-stage-copy";
import type { SongPart, SongRole } from "../stage/RhythmStage";
import SingleCover from "../stage/SingleCover";
import StageFlow from "../stage/StageFlow";
import type { Copy } from "../ui/shared";
import StageRoom from "./StageRoom";

const ROLES: SongRole[] = ["verse", "chorus", "killing"];

/**
 * The first stage of the group's own song (step "song-stage"): who sings each part, the words of the chorus,
 * then the Stage itself. Nothing is written in the save before the end of the song: leaving or reloading
 * comes back here, as many times as it takes.
 */
export default function SongStageScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale }) {
  const { stage: t, studio } = getP4Copy(locale), x = getP4StageCopy(locale);
  const [onStage, setOnStage] = useState(false);
  const view = ownSongView(game, locale, true), song = roadOf(game).song, members = songMembers(game), away = songAway(game);
  const leave = () => setGame({ ...game, step: "hub" });
  // With one or two people left, the most important parts are the ones that are sung.
  const parts: SongPart[] = members.map((m, i) => { const role = ROLES[i + ROLES.length - members.length]; return { id: m.id, role, label: studio.voices[ROLES.indexOf(role)] }; });
  /** Who left and had this part. */
  const before = (i: number) => { const id = song?.voices[i]; return members.length === 3 && id !== members[i].id ? song?.cast.find((p) => p.id === id)?.name : undefined; };
  // Left, center, right: the same places as on the Stage, the killing part in the middle.
  const places = members.length === 3 ? [0, 2, 1] : members.map((_, i) => i);
  const ready = view !== null && members.length > 0 && !away.length;

  return (
    <StageRoom venue="hall" style={view?.style ?? "dance"} lights={!onStage} testId="song-stage">
      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col">
          <header className="ms-rise flex items-center gap-3 px-3 pt-3 lg:px-8 lg:pt-7">
            {view ? <SingleCover genre={view.style} theme={view.theme} title={view.title} group={view.group} faces={view.faces} className="w-20 shrink-0 rounded-xl shadow-[0_0_2rem_-0.4rem_var(--ms-c1)] lg:hidden" /> : null}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#ffb3d6]">{t.title}</p>
              <h1 className="text-balance font-display text-2xl leading-tight text-white drop-shadow-lg lg:text-5xl">{view?.title}</h1>
              <p className="truncate text-sm text-zinc-100 drop-shadow lg:text-lg">{view ? t.by(view.group) : null}</p>
            </div>
          </header>
          <div className="relative mt-1 min-h-40 flex-1">
            <i aria-hidden="true" className="ms-floor" />
            <ul className="absolute inset-0 flex items-end justify-center px-2 lg:px-6">
              {places.map((i) => <Singer key={members[i].id} trainee={members[i]} part={parts[i]} instead={before(i)} insteadOf={x.instead} />)}
            </ul>
            <i aria-hidden="true" className="ms-floor-edge" />
          </div>
        </div>

        <div className="flex max-h-[52%] shrink-0 flex-col border-t border-white/10 bg-[#0d0817]/85 lg:max-h-none lg:w-[29rem] lg:border-l lg:border-t-0">
          <div className="min-h-0 flex-1 overflow-y-auto p-3 lg:flex lg:flex-col lg:justify-center lg:gap-5 lg:p-6">
            {view ? <SingleCover genre={view.style} theme={view.theme} title={view.title} group={view.group} faces={view.faces} className="ms-rise mx-auto hidden w-64 rounded-2xl shadow-[0_0_3rem_-0.6rem_var(--ms-c1)] lg:block" /> : null}
            {view ? (
              <figure className="text-center">
                <blockquote data-testid="song-stage-words" className="font-display text-base leading-relaxed text-zinc-100 lg:text-xl">
                  {view.chorus.map((line, i) => <p key={line} className={i === 3 ? "text-amber-200" : ""}>{line}</p>)}
                </blockquote>
                <figcaption className="mt-1 text-xs text-zinc-300 lg:text-sm">{view.mood}</figcaption>
              </figure>
            ) : null}
          </div>
          <footer className="shrink-0 border-t border-white/10 bg-black/40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:px-5 lg:pb-5">
            {away.length || !members.length ? (
              <p role="status" data-testid="song-stage-wait" className="text-sm text-amber-200">{members.length ? x.away(new Intl.ListFormat(locale, { type: "conjunction" }).format(away.map(givenName)), away.length) : x.nobody}</p>
            ) : <p className="text-sm text-zinc-200">{t.hint} <span className="text-zinc-300">{x.bar}</span></p>}
            <div className="mt-2.5 flex gap-2">
              <button type="button" data-testid="song-stage-later" onClick={leave} className="h-12 shrink-0 rounded-full border border-white/25 px-5 font-semibold hover:bg-white/10">{t.later}</button>
              <button type="button" data-testid="song-stage-go" disabled={!ready} onClick={() => setOnStage(true)}
                className={`flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#ff2e88] font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:bg-white/10 disabled:text-zinc-400 ${ready ? "ms-ready" : ""}`}><IconMic size={18} />{t.go}</button>
            </div>
          </footer>
        </div>
      </div>
      {onStage && view ? (
        <StageFlow trainees={members} style={view.style} seed={view.seed} venue="hall" own={view} sticks={fanTones(game)} parts={parts} onBack={() => setOnStage(false)}
          onDone={(performance) => { const next = releaseSong(game, performance); if (next === game) leave(); else setGame(next); }} />
      ) : null}
    </StageRoom>
  );
}

/** One singer on her mark, with her part. The killing part stands in front. */
function Singer({ trainee: t, part, instead, insteadOf }: { trainee: Trainee; part: SongPart; instead?: string; insteadOf: (name: string) => string }) {
  const star = part.role === "killing";
  return (
    <li data-testid={`song-stage-${part.role}`} data-trainee-id={t.id} className={`relative flex h-full min-w-0 items-end justify-center ${star ? "z-10 -mx-[3%] w-[40%] max-w-[26rem]" : "w-[34%] max-w-[22rem]"}`}>
      <i aria-hidden="true" data-on="" className="ms-mark" />
      <span className={`absolute inset-x-0 bottom-0 flex justify-center ${star ? "h-[97%]" : "h-[86%]"}`}>
        <span className="ms-live-idle flex h-full items-end" style={{ "--k": star ? 0.9 : 1.1 } as CSSProperties}>
          <Portrait look={t.look} crop="full" cutout title={t.name} expression={expressionOf(t)} className="ms-rimlight aspect-[448/608] h-full max-w-none" />
        </span>
      </span>
      <span className={`relative z-10 mb-2 flex max-w-full flex-col items-center rounded-2xl border px-3 py-1 text-center text-xs leading-tight ${star ? "border-amber-200/70 bg-[#2a1a08]/90 text-amber-100" : "border-white/20 bg-black/80 text-white"}`}>
        <span className="flex max-w-full items-center gap-1 text-[0.7rem]">{star ? <IconSparkle size={12} duo={false} className="shrink-0" /> : null}<span className="truncate">{part.label}</span></span>
        <b className="max-w-full truncate text-sm">{givenName(t)}</b>
        {instead ? <span className="max-w-full truncate text-[0.7rem] text-zinc-300">{insteadOf(instead)}</span> : null}
      </span>
    </li>
  );
}
