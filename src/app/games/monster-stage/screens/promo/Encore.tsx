import * as m from "motion/react-m";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { getPromoCopy } from "../../content/promo-copy";
import { PARTS } from "../../debut";
import type { GameState } from "../../engine";
import { SPRING } from "../../motion-tokens";
import { FILM_LOOK } from "../../mv/scene/look";
import type { ShowId } from "../../promo";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { single as singleOf } from "../../sheets/debut/data";
import type { Performer, StagePlayer, StageSceneHandle } from "../../stage/contract";
import { cutSingle } from "../../stage/music/cut";
import { createStagePlayer } from "../../stage/music/player";
import { buildSong } from "../../stage/music/song";
import StageScene from "../../stage/scene/StageScene";
import { sevenShow, type SevenShow } from "../../stage/seven";
import { PaperRain, SKIP } from "../debut/night-parts";
import { getPromoExtra } from "./extra-copy";
import { Trophy } from "./promo-parts";

/** They won, so they sing again: the same stage, the chorus, paper everywhere and nobody counting points. It ends by itself. */
export default function Encore({ game, locale, show, backup, line, onClose }: { game: GameState; locale: Locale; show: ShowId; backup: string[]; line: string; onClose: () => void }) {
  const { muted, volume } = useSfx(), scene = useRef<StageSceneHandle>(null), player = useRef<StagePlayer | null>(null), out = useRef(onClose), c = getPromoCopy(locale).result, button = useRef<HTMLButtonElement>(null);
  const [on] = useState(() => {
    const made = singleOf(game, locale), { parts } = getDebutCopy(locale).single;
    return made && { single: made.single, concept: made.concept, stage: sevenShow(game, made.sheet, Object.fromEntries(PARTS.map((p) => [p, parts[p].name])) as SevenShow["parts"], false) };
  });
  const song = useMemo(() => (on ? cutSingle(buildSong(on.single.style, on.single.seed, "single", on.concept), ["chorus"]).song : null), [on]);
  const dancers = useMemo<Performer[]>(() => game.trainees.filter((t) => backup.includes(t.id)).map((t) => ({ id: t.id, name: t.name, look: t.look, energy: t.energy, mood: t.mood })), [game, backup]);
  useEffect(() => { out.current = onClose; });
  const time = useCallback(() => Math.max(0, player.current?.time() ?? 0), []);
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
    if (!song) { out.current(); return; }
    const p = createStagePlayer(song, { muted, volume, countIn: 0 });
    player.current = p;
    void p.start();
    scene.current?.setSection("chorus"); scene.current?.setHype(1); p.setCrowd(1);
    let ended = false;
    const id = window.setInterval(() => { const t = p.time(); if (t > song.duration - 1.2 && !ended) { ended = true; scene.current?.finale(true); } if (t > song.duration + 1.6) { window.clearInterval(id); out.current(); } }, 150);
    const hide = () => { if (document.hidden) p.pause(); else void p.resume(); };
    document.addEventListener("visibilitychange", hide);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", hide); p.stop(); player.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one song, from the beginning to the end
  }, [song]);
  useEffect(() => { player.current?.setMuted(muted); player.current?.setVolume(volume); }, [muted, volume]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === "Escape") out.current(); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, []);
  if (!on?.stage || !song) return null;
  const s = on.stage;
  return (
    <m.div role="dialog" aria-modal="true" aria-label={c.encore} data-testid="show-encore-stage" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.4 } }} className="absolute inset-0 z-40 bg-[#07040f]" onClick={onClose}>
      <StageScene ref={scene} venue={show} style={on.single.style} beat={song.beat} performers={s.performers} laneOf={s.fronts.chorus ?? [0, 1, 2]} killing={s.fronts.killing?.[1] ?? 0} fronts={s.fronts} concept={s.concept} sticks={fanTones(game)} backup={dancers} time={time} paused={false} />
      <PaperRain colors={["#ffd45c", ...FILM_LOOK[on.concept].pop, "#ffffff"]} rain={16} n={140} />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2.5 bg-[linear-gradient(transparent,rgba(10,4,26,0.88)_45%)] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-16 lg:flex-row lg:justify-between lg:px-6 lg:pb-5">
        <m.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { ...SPRING.modal, delay: 0.5 } }} className="flex items-center gap-3"><Trophy show={show} shine className="h-20 shrink-0 lg:h-28" /><span className="min-w-0 max-w-[36rem]"><b className="block font-display text-2xl font-normal leading-tight text-[#ffe27a] [text-shadow:0_2px_0_#160c28] lg:text-4xl">{c.trophy}</b><span className="block text-sm font-semibold leading-snug [text-shadow:0_1px_4px_#000] lg:text-lg lg:leading-snug">{line}</span></span></m.div>
        <button ref={button} type="button" data-testid="show-encore-done" onClick={(e) => { e.stopPropagation(); onClose(); }} className={`${SKIP} w-full lg:w-auto`}>{getPromoExtra(locale).go}</button>
      </div>
    </m.div>
  );
}
