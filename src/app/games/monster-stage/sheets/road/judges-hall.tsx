import * as m from "motion/react-m";

import { ANY_LIGHT, type Tones } from "../../agency/fans";
import { songSheet } from "../../content/road-copy";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import type { Locale } from "@/lib/i18n/config";
import { getCopy } from "../../copy";
import { SPRING } from "../../motion-tokens";
import type { EvalRecord } from "../../phase1";
import { RankTag } from "../../proposal";
import { fanTones, ownSong } from "../../road";
import { getP4ExtraCopy } from "../p4-extra-copy";
import { bgUrl } from "./IdeaSet";
import Person from "./person";

/** The hall of the judges on the night of the monthly evaluation: the lamps swing, and one of them follows whoever is called. */
export function JudgesHall({ gold }: { gold: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#0d1024]">
      <i className="absolute inset-0 scale-[1.04] bg-cover bg-[62%_50%]" style={{ backgroundImage: bgUrl("hall") }} />
      <i className="absolute inset-0 bg-[linear-gradient(rgba(12,8,34,0.5),rgba(20,8,44,0.28)_45%,rgba(10,4,26,0.82))]" />
      {[["14%", "#8fd0ff", 0], ["38%", "#ff9fcb", -3], ["84%", "#c9b6ff", -5.5]].map(([left, tone, delay]) => <i key={left} className="ms-beam absolute -top-[8%] h-[118%] w-[24%] origin-top [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)]" style={{ left: `calc(${left} - 12%)`, background: `linear-gradient(${tone}66, transparent 78%)`, animationDelay: `${delay}s` }} />)}
      {/* The one that stays on her. */}
      <i className={`absolute -top-[4%] left-1/2 h-[96%] w-[min(90vw,44rem)] -translate-x-1/2 transition-opacity duration-700 [clip-path:polygon(43%_0,57%_0,100%_100%,0_100%)] lg:left-[64%] ${gold ? "bg-[linear-gradient(rgba(255,214,107,0.75),rgba(255,214,107,0.12))]" : "bg-[linear-gradient(rgba(255,246,214,0.6),rgba(255,246,214,0.06))]"}`} />
      <i className={`ms-softlight absolute bottom-[4%] left-1/2 h-[16%] w-[min(94vw,46rem)] -translate-x-1/2 rounded-[50%] lg:left-[64%] ${gold ? "bg-[radial-gradient(closest-side,rgba(255,214,107,0.6),transparent)]" : "bg-[radial-gradient(closest-side,rgba(255,246,214,0.5),transparent)]"}`} />
      {Array.from({ length: 12 }, (_, i) => <i key={i} className="ms-mote absolute h-1.5 w-1.5 rounded-full bg-[#fff0c4]" style={{ left: `${34 + ((i * 37) % 60)}%`, top: `${30 + ((i * 23) % 55)}%`, animationDelay: `${-i * 0.7}s` }} />)}
    </div>
  );
}

/** The song three of them sang before the scores: a small stage with its result and the clip that leaked. */
export function EvalSong({ record, game, locale }: { record: EvalRecord; game: GameState; locale: Locale }) {
  const s = record.stage;
  if (!s) return null;
  const x = getP4ExtraCopy(locale).evaluation, own = s.own ? ownSong(game) : null, tones: Tones = fanTones(game) ?? ANY_LIGHT;
  const title = own ? `“${songSheet(locale, own.style, own.theme, own.killing).title}”` : getCopy(locale).songs[s.song];
  const trio = s.trio.flatMap((id) => game.trainees.filter((t) => t.id === id));
  return (
    <m.div data-testid="eval-stage" initial={{ opacity: 0, y: -26 }} animate={{ opacity: 1, y: 0, transition: SPRING.modal }} className="relative w-full max-w-[40rem] shrink-0 overflow-hidden rounded-2xl border-2 border-white/60 bg-[linear-gradient(100deg,#2a0f5c,#7a1f7e)] text-left">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 block w-[46%] overflow-hidden [container-type:size]">
        {[0, 1, 2].map((i) => <i key={i} className="ms-beam absolute -top-[10%] h-[130%] w-[44%] origin-top [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" style={{ left: `${i * 28}%`, background: `linear-gradient(${tones[i]}cc, transparent)`, animationDelay: `${-i * 2}s` }} />)}
        {trio.map((t, i) => <Person key={t.id} face={faceOf(t.look)} expression={i === 2 ? "excited" : "happy"} x={[18, 82, 50][i]} y={i === 2 ? 50 : 46} half={i === 2 ? "min(27cqh, 15cqw)" : "min(23cqh, 14cqw)"} move="ms-live-sing" />)}
      </span>
      <span className="relative ml-[46%] flex min-h-[5.6rem] flex-col justify-center gap-0.5 px-3 py-2 lg:min-h-[8rem] lg:px-5 short:min-h-[5.6rem]">
        <span className="text-xs font-bold text-[#ffd0e6] lg:text-sm">{x.stage}</span>
        <b className="font-display text-lg font-normal leading-tight text-white lg:text-2xl">{title}</b>
        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-sm font-extrabold text-white lg:text-lg">{s.score}<RankTag rank={s.grade} />{s.hype > 0 ? <span className="rounded-full bg-[#ffe27a] px-2.5 py-0.5 text-xs font-extrabold text-[#3a2400] lg:text-sm">{x.leaked} +{s.hype}</span> : null}</span>
      </span>
    </m.div>
  );
}
