"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Look } from "../../engine";
import { LANES, type Judgement, type Lane, type NoteFrame, type Performer, type SectionId, type SongStyle, type StageSceneHandle, type Venue } from "../../stage/contract";
import { buildSong } from "../../stage/music/song";
import { drawBurst, drawNote, drawRing } from "../../stage/scene/notes";
import { STAGE_LAB } from "../../stage/scene/render";
import StageScene from "../../stage/scene/StageScene";

const VENUES: Venue[] = ["street", "showcase", "hall"];
const STYLES: SongStyle[] = ["ballad", "dance", "hiphop"];
const SECTIONS: SectionId[] = ["intro", "verse", "pre", "chorus", "killing", "outro"];
const LOOK: Look = { skin: 0, hair: 0, hairStyle: 0, bangs: 0, eyes: 0, outfit: 0, accessory: 0 };
const NAMES = ["Mirae", "Dahyeon", "Luiza"];

/** Everything can also come from the address, for screenshots: ?venue=hall&style=dance&hype=1&section=chorus&cast=17,9,25&n=3&bare=1&still=1 */
function useQuery() {
  const [q, setQ] = useState<URLSearchParams | null>(null);
  useEffect(() => { const id = requestAnimationFrame(() => setQ(new URLSearchParams(window.location.search))); return () => cancelAnimationFrame(id); }, []);
  return q;
}

export default function PalcoVisualLab() {
  const q = useQuery();
  return q ? <Lab q={q} /> : null;
}

function Lab({ q }: { q: URLSearchParams }) {
  const pick = <T extends string>(list: T[], key: string, or: T) => (list.includes(q.get(key) as T) ? (q.get(key) as T) : or);
  const bare = q.get("bare") === "1", still = q.get("still") === "1";
  const [venue, setVenue] = useState<Venue>(pick(VENUES, "venue", "hall"));
  const [style, setStyle] = useState<SongStyle>(pick(STYLES, "style", "dance"));
  const [hype, setHype] = useState(Number(q.get("hype") ?? 0.7));
  const [section, setSection] = useState<SectionId | "song">(q.get("section") ? pick(SECTIONS, "section", "chorus") : "song");
  const [n, setN] = useState(Number(q.get("n") ?? 3));
  const [killing, setKilling] = useState(Number(q.get("killing") ?? 1));
  const [notes, setNotes] = useState(q.get("notes") !== "0");
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const [fps, setFps] = useState("");
  const faces = useMemo(() => (q.get("cast") ?? "16,8,24").split(",").map((v) => Number(v)), [q]);

  const song = useMemo(() => buildSong(style), [style]);
  const performers = useMemo<Performer[]>(() => faces.slice(0, n).map((face, i) => ({ id: `lab-${face}`, name: NAMES[i % 3], look: { ...LOOK, face }, energy: 80, mood: 70 })), [faces, n]);
  const laneOf = useMemo<[number, number, number]>(() => (n === 1 ? [0, 0, 0] : n === 2 ? [0, 0, 1] : [0, 1, 2]), [n]);
  const scene = useRef<StageSceneHandle>(null);

  // Fake clock: runs, loops at the end of the song, can be held for pictures.
  const base = useRef<{ from: number; held: number | null }>({ from: 0, held: 0 });
  const time = useCallback(() => (base.current.held !== null ? base.current.held : performance.now() / 1000 - base.current.from), []);
  const seek = useCallback((t: number) => { base.current = { from: performance.now() / 1000 - t, held: null }; }, []);
  useEffect(() => { seek(Number(q.get("t") ?? 0)); }, [seek, q, round]);

  const hit = useCallback((lane: Lane, j: Judgement, combo = 12) => { scene.current?.hit(lane, j, combo); bursts.current.push({ lane, j, at: time() }); }, [time]);
  const bursts = useRef<{ lane: Lane; j: Judgement; at: number }[]>([]);
  const press = useRef<[number, number, number]>([0, 0, 0]);

  useEffect(() => { scene.current?.setHype(hype); }, [hype, round, venue, style, n]);
  useEffect(() => { if (section !== "song") scene.current?.setSection(section); }, [section, round, venue, style, n]);

  // Sections of the song and automatic hits on the cues.
  useEffect(() => {
    if (section !== "song") return;
    let last = -1;
    const id = window.setInterval(() => {
      const t = time();
      if (t > song.duration + 6) { setRound((v) => v + 1); return; }
      const now = song.sections.findLast((s) => s.start <= t);
      if (now) scene.current?.setSection(now.id);
      if (t > song.duration && last <= song.duration) scene.current?.finale(true);
      last = t;
    }, 60);
    return () => window.clearInterval(id);
  }, [section, song, time, round, venue]);

  useEffect(() => {
    STAGE_LAB.lockQuality = still || q.get("lock") === "1";
    STAGE_LAB.manual = still;
    const w = window as unknown as { __palco?: object };
    w.__palco = { lab: STAGE_LAB, scene, seek, hold: (t: number) => { base.current.held = t; }, hit, setHype, setSection, bursts };
    if (still) return;
    STAGE_LAB.times = [];
    const id = window.setInterval(() => {
      const list = STAGE_LAB.times ?? [];
      const ms = list.filter((_, i) => i % 2 === 0), js = list.filter((_, i) => i % 2 === 1);
      const avg = (l: number[]) => (l.length ? l.reduce((s, v) => s + v, 0) / l.length : 0);
      setFps(`${(1000 / (avg(ms) || 1)).toFixed(0)} fps · ${avg(js).toFixed(1)} ms`);
      STAGE_LAB.times = [];
    }, 1000);
    return () => { window.clearInterval(id); STAGE_LAB.times = null; STAGE_LAB.manual = false; STAGE_LAB.lockQuality = false; };
  }, [still, q, seek, hit]);

  // Notes: a simple falling lane view, only to judge how they read over the scene.
  const over = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = over.current;
    if (!el || !notes) return;
    const ctx = el.getContext("2d")!;
    let raf = 0;
    const lead = 1.7, chart = song.cues.map((c, i) => ({ t: c.t, lane: ([1, 0, 2, 1, 2, 0][i % 6]) as Lane, kind: (i % 16 === 7 ? "star" : i % 8 === 4 ? "hold" : "tap") as NoteFrame["kind"], dur: song.beat * 1.5 }));
    const done = new Set<number>();
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight;
      if (el.width !== Math.round(W * dpr)) { el.width = Math.round(W * dpr); el.height = Math.round(H * dpr); }
      ctx.clearRect(0, 0, el.width, el.height);
      const t = time(), tall = W / H < 0.86, y1 = H * 0.86 * dpr, y0 = H * (tall ? 0.5 : 0.48) * dpr, r = (tall ? 27 : 34) * dpr, gap = (tall ? W * 0.29 : 150) * dpr;
      const X = (l: number, k: number) => el.width / 2 + (l - 1) * gap * (0.62 + 0.38 * Math.min(1.1, k));
      const pulse = Math.exp(-5 * ((((t / song.beat) % 1) + 1) % 1));
      for (const l of LANES) { press.current[l] *= 0.86; drawRing(ctx, l, X(l, 1), y1, r, press.current[l], pulse); }
      for (let i = chart.length - 1; i >= 0; i--) {
        const c = chart[i], k = 1 - (c.t - t) / lead;
        const held = c.kind === "hold" && t >= c.t && t < c.t + c.dur;
        if (k < 0) continue;
        if (t >= c.t && !done.has(i) && t - c.t < 0.3 && section === "song") { done.add(i); press.current[c.lane] = 1; hit(c.lane, i % 9 === 8 ? "miss" : i % 3 ? "perfect" : "good", i); }
        if (held) press.current[c.lane] = 1;
        if ((k > 1 && !held) || (c.kind === "hold" && t > c.t + c.dur)) continue;
        const at = Math.min(k, held ? 1 : 2), end = Math.max(0, 1 - (c.t + c.dur - t) / lead);
        const n: NoteFrame = { kind: c.kind, lane: c.lane, x: X(c.lane, at), y: y0 + (y1 - y0) * at, r: r * (0.6 + 0.4 * at), progress: k, time: t };
        if (c.kind === "hold") { n.tail = { x: X(c.lane, end), y: y0 + (y1 - y0) * end }; n.held = held; }
        drawNote(ctx, n);
      }
      bursts.current = bursts.current.filter((b) => t - b.at < 0.5 && t >= b.at);
      for (const b of bursts.current) drawBurst(ctx, b.lane, X(b.lane, 1), y1, r, (t - b.at) / 0.5, b.j);
    };
    const loop = () => { raf = requestAnimationFrame(loop); if (!still) draw(); };
    (window as unknown as { __palcoNotes?: () => void }).__palcoNotes = draw;
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [notes, song, time, hit, still, section, round]);

  const btn = (on: boolean) => `rounded-full border px-2.5 py-1 text-xs ${on ? "border-[#ff2e88] bg-[#ff2e88]/30 text-white" : "border-white/25 bg-black/50 text-zinc-200"}`;
  return (
    <main className="fixed inset-0 z-[70] overflow-hidden bg-black text-white" data-testid="palco-visual-lab">
      <StageScene key={`${venue}-${style}-${n}-${round}-${killing}`} ref={scene} venue={venue} style={style} beat={song.beat} performers={performers} laneOf={laneOf} killing={killing} time={time} paused={paused} />
      {notes ? <canvas ref={over} className="pointer-events-none absolute inset-0 h-full w-full" /> : null}
      {bare ? null : (
        <div className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center gap-1.5 bg-gradient-to-b from-black/80 to-transparent p-2">
          {VENUES.map((v) => <button key={v} className={btn(v === venue)} onClick={() => setVenue(v)}>{v}</button>)}
          <span className="w-1" />
          {STYLES.map((v) => <button key={v} className={btn(v === style)} onClick={() => setStyle(v)}>{v}</button>)}
          <span className="w-1" />
          {(["song", ...SECTIONS] as const).map((v) => <button key={v} className={btn(v === section)} onClick={() => { setSection(v); if (v === "song") setRound(round + 1); }}>{v}</button>)}
          <span className="w-1" />
          {[1, 2, 3].map((v) => <button key={v} className={btn(v === n)} onClick={() => { setN(v); setKilling(Math.min(killing, v - 1)); }}>{v}</button>)}
          <label className="flex items-center gap-1 text-xs">hype <input type="range" min={0} max={1} step={0.05} value={hype} onChange={(e) => setHype(Number(e.target.value))} /></label>
          {LANES.map((l) => <span key={l} className="flex gap-0.5">
            <button className={btn(false)} onClick={() => hit(l, "perfect")}>{l + 1} ★</button><button className={btn(false)} onClick={() => hit(l, "miss")}>✕</button>
          </span>)}
          <button className={btn(false)} onClick={() => scene.current?.finale(true)}>finale</button>
          <button className={btn(false)} onClick={() => scene.current?.finale(false)}>finale fraco</button>
          <button className={btn(notes)} onClick={() => setNotes(!notes)}>notas</button>
          <button className={btn(paused)} onClick={() => setPaused(!paused)}>pausa</button>
          <button className={btn(false)} onClick={() => setRound(round + 1)}>recomeçar</button>
          <span className="text-xs tabular-nums text-zinc-300">{fps}</span>
        </div>
      )}
    </main>
  );
}
