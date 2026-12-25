"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Concept } from "../../debut";
import type { Look } from "../../engine";
import type { Fronts, Lane, NoteFrame, Performer, SectionId, SongStyle, StageSceneHandle, Venue } from "../../stage/contract";
import { LANES } from "../../stage/contract";
import { buildSong } from "../../stage/music/song";
import { drawNote, drawRing } from "../../stage/scene/notes";
import { STAGE_LAB } from "../../stage/scene/render";
import StageScene from "../../stage/scene/StageScene";
import { notePosition, stageLayout } from "../../stage/stage-layout";

/**
 * The seven on stage without playing. From the address: concept (or "none"), style, venue, n (3 or 7), section, t (seconds),
 * hype, cast (faces), empty, light, notes=0, bare=1 (no buttons), still=1 (window.__palco moves it frame by frame).
 */
const LOOK: Look = { skin: 0, hair: 0, hairStyle: 0, bangs: 0, eyes: 0, outfit: 0, accessory: 0 };
const FACES = [16, 8, 24, 12, 1, 28, 18];
const FRONTS: Fronts = { intro: [6, 0, 1], verse: [0, 1, 2], rap: [1, 2, 3], pre: [2, 3, 4], chorus: [3, 4, 5], bridge: [4, 5, 6], killing: [5, 6, 4], outro: [4, 3, 6] };
const SECTIONS: SectionId[] = ["intro", "verse", "rap", "pre", "chorus", "bridge", "killing", "outro"];

export default function StageView({ concept, place, backup = 0 }: { concept: Concept | null; /** Package 4: the set of a show, and how many reserves dance behind. */ place?: string; backup?: number }) {
  const [q] = useState(() => new URLSearchParams(window.location.search));
  const n = Number(q.get("n") ?? 7), style = (q.get("style") ?? "dance") as SongStyle, venue = (place ?? q.get("venue") ?? "hall") as Venue;
  const still = q.get("still") === "1", bare = q.get("bare") === "1", notes = q.get("notes") !== "0", hold = q.get("section") as SectionId | null;
  const [round, setRound] = useState(0);
  const faces = useMemo(() => (q.get("cast")?.split(",").map(Number) ?? FACES).slice(0, n), [q, n]);
  const performers = useMemo<Performer[]>(() => faces.map((face, i) => ({ id: `lab-${i}-${face}`, name: `Lab ${i + 1}`, look: { ...LOOK, face }, energy: 80, mood: 70 })), [faces]);
  const [behind] = useState<Performer[]>(() => [21, 5, 30, 10].slice(0, backup).map((face, i) => ({ id: `lab-b-${i}`, name: `Reserve ${i + 1}`, look: { ...LOOK, face }, energy: 80, mood: 70 })));
  const song = useMemo(() => (n > 3 ? buildSong(style, 5, "single", concept ?? undefined) : buildSong(style, 5)), [style, n, concept]);
  const scene = useRef<StageSceneHandle>(null), over = useRef<HTMLCanvasElement>(null);
  const clock = useRef<{ from: number; held: number | null }>({ from: 0, held: 0 });
  const time = useCallback(() => clock.current.held ?? performance.now() / 1000 - clock.current.from, []);
  const seek = useCallback((t: number) => { clock.current = { from: performance.now() / 1000 - t, held: null }; }, []);

  useEffect(() => {
    STAGE_LAB.lockQuality = still || q.get("lock") === "1"; STAGE_LAB.manual = still; STAGE_LAB.quality = Number(q.get("quality") ?? 0);
    seek(hold ? song.sections.find((s) => s.id === hold)?.start ?? 0 : Number(q.get("t") ?? 0));
    (window as unknown as { __palco?: object }).__palco = { lab: STAGE_LAB, scene, song, seek, hold: (t: number) => { clock.current.held = t; } };
    return () => { STAGE_LAB.manual = false; STAGE_LAB.lockQuality = false; STAGE_LAB.times = null; STAGE_LAB.quality = 0; };
  }, [q, still, seek, hold, song, round]);

  useEffect(() => {
    scene.current?.setHype(Number(q.get("hype") ?? 0.75));
    const el = over.current!, ctx = el.getContext("2d")!, press: [number, number, number] = [0, 0, 0], done = new Set<number>();
    let raf = 0, over2 = false, last: SectionId | null = null;
    const chart = song.cues.filter((c) => c.kind === "melody").filter((_, i) => i % 2 === 0).map((c, i) => ({ t: c.t, lane: ([1, 0, 2, 1, 2, 0][i % 6]) as Lane, kind: (i % 16 === 7 ? "star" : "tap") as NoteFrame["kind"] }));
    const draw = () => {
      const t = time(), now = hold ?? song.sections.findLast((s) => s.start <= t)?.id;
      if (now && now !== last) { last = now; scene.current?.setSection(now); }
      if (!hold && t > song.duration && !over2) { over2 = true; scene.current?.finale(true); }
      if (!hold && t > song.duration + 6) { setRound((v) => v + 1); return; }
      if (!notes) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1), l = stageLayout(el.clientWidth, el.clientHeight);
      if (el.width !== Math.round(l.width * dpr)) { el.width = Math.round(l.width * dpr); el.height = Math.round(l.height * dpr); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, el.width, el.height);
      for (const lane of LANES) { press[lane] *= 0.86; drawRing(ctx, lane, l.x[lane] * dpr, l.y * dpr, l.r * dpr, press[lane], Math.exp(-5 * ((((t / song.beat) % 1) + 1) % 1))); }
      for (let i = chart.length - 1; i >= 0; i--) {
        const c = chart[i], k = 1 - (c.t - t) / 1.7;
        if (k < 0 || k > 1.2) continue;
        if (k >= 1 && !done.has(i)) { done.add(i); press[c.lane] = 1; scene.current?.hit(c.lane, i % 3 ? "perfect" : "good", i); }
        if (k > 1) continue;
        const p = notePosition(l, c.lane, k);
        drawNote(ctx, { kind: c.kind, lane: c.lane, x: p.x * dpr, y: p.y * dpr, r: p.r * dpr, progress: k, time: t });
      }
    };
    (window as unknown as { __notes?: () => void }).__notes = draw;
    const loop = () => { raf = requestAnimationFrame(loop); if (!still) draw(); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [q, song, hold, notes, still, time, round]);

  return (
    <div className="absolute inset-0 overflow-hidden" data-testid="lab-stage">
      <StageScene key={round} ref={scene} venue={venue} style={style} beat={song.beat} performers={performers} laneOf={n > 3 ? FRONTS.intro! : [0, 1, 2]} killing={n > 3 ? 6 : 1} time={time} paused={false}
        {...(n > 3 ? { fronts: FRONTS } : {})} {...(concept ? { concept } : {})} light={q.get("light") === "1"} empty={q.get("empty") === "1"} backup={behind} />
      <canvas ref={over} className="pointer-events-none absolute inset-0 h-full w-full" />
      {bare ? null : (
        <div className="absolute inset-x-0 top-0 z-10 flex flex-wrap gap-1.5 bg-gradient-to-b from-black/80 to-transparent p-2">
          {SECTIONS.map((s) => <button key={s} type="button" className="min-h-11 rounded-full border border-white/25 bg-black/50 px-3 text-xs" onClick={() => seek(song.sections.find((v) => v.id === s)?.start ?? 0)}>{s}</button>)}
          <button type="button" className="min-h-11 rounded-full border border-white/25 bg-black/50 px-3 text-xs" onClick={() => scene.current?.finale(true)}>finale</button>
        </div>
      )}
    </div>
  );
}
