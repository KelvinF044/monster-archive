"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import type { Concept } from "../../debut";
import { MV_BUDGETS, type MvBudget } from "../../mv";
import type { MvPainter } from "../../mv/contract";
import { mvPainterOf } from "../../mv/scene";
import type { SongStyle } from "../../stage/contract";
import { sampleFilm } from "./sample";

/**
 * The film without music: a scrubber, and the contact sheet (one frame every `step` seconds). From the address: concept, tall=1,
 * style, budget, shift (another set of places), t (stays there), step, reduced=1, quality. window.__mv has the painter for the robot.
 */
export default function FilmView({ sheet = false }: { sheet?: boolean }) {
  const { locale } = useLanguage(), [q] = useState(() => new URLSearchParams(window.location.search));
  const [concept, setConcept] = useState((q.get("concept") ?? "dreamy") as Concept), [tall, setTall] = useState(q.get("tall") === "1"), [budget, setBudget] = useState((q.get("budget") ?? "full") as MvBudget), [shift, setShift] = useState(Number(q.get("shift") ?? 0));
  const film = useMemo(() => sampleFilm(concept, locale, { budget, shift, style: (q.get("style") as SongStyle) ?? undefined, long: q.get("long") === "1" }), [concept, locale, budget, shift, q]);
  const ref = useRef<HTMLCanvasElement>(null), painter = useRef<MvPainter | null>(null), grid = useRef<HTMLDivElement>(null), at = useRef(Number(q.get("t") ?? 0)), [play, setPlay] = useState(!q.get("t")), bar = useRef<HTMLInputElement>(null);
  const step = Number(q.get("step") ?? 1.5), size: [number, number] = tall ? [720, 1280] : [1280, 720];
  const playing = useRef(play);
  useEffect(() => { playing.current = play; });
  useEffect(() => {
    if (!film || !ref.current) return;
    const p = mvPainterOf(locale)(ref.current, film, { reduced: q.get("reduced") === "1", quality: Number(q.get("quality") ?? 2) as 0 | 1 | 2 });
    painter.current = p; p.resize(size[0], size[1]); p.draw(at.current);
    let raf = 0, last = performance.now(), dead = false;
    void p.ready.then(() => {
      if (dead) return;
      (window as unknown as { __mv: object }).__mv = { painter: p, film };
      if (sheet && grid.current) {
        grid.current.replaceChildren();
        for (let t = 0.35; t < film.duration; t += step) { const c = document.createElement("canvas"); c.width = tall ? 216 : 384; c.height = tall ? 384 : 216; p.draw(t); const o = c.getContext("2d")!; o.imageSmoothingQuality = "high"; o.drawImage(ref.current!, 0, 0, c.width, c.height); grid.current.append(c); }
        grid.current.dataset.ready = "1";
        return;
      }
      const loop = (now: number) => { if (playing.current) at.current = (at.current + (now - last) / 1000) % film.duration; last = now; p.draw(at.current); if (bar.current && playing.current) bar.current.value = String(at.current); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    });
    return () => { dead = true; cancelAnimationFrame(raf); p.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- size follows `tall`
  }, [film, tall, sheet, q, step]);
  const bare = q.get("bare") === "1", chip = (on: boolean) => `min-h-11 rounded-full px-3 text-sm font-bold ${on ? "bg-violet-600" : "bg-white/10"}`;
  return (
    <div data-testid="lab-film" className="absolute inset-0 flex flex-col items-center gap-2 overflow-auto bg-black p-2 text-zinc-100">
      {bare ? null : <div className="flex flex-wrap items-center gap-1.5">
        {(["elegant", "rebel", "colorful", "retro", "dreamy"] as Concept[]).map((c) => <button key={c} type="button" className={chip(c === concept)} onClick={() => setConcept(c)}>{c}</button>)}
        <button type="button" className={chip(tall)} onClick={() => setTall(!tall)}>9:16</button>{MV_BUDGETS.map((b) => <button key={b} type="button" className={chip(b === budget)} onClick={() => setBudget(b)}>{b}</button>)}
        <button type="button" className={chip(false)} onClick={() => setShift((shift + 1) % 5)}>places {shift + 1}</button><button type="button" className={chip(play)} onClick={() => setPlay(!play)}>{play ? "❚❚" : "▶"}</button>
      </div>}
      {film ? null : <p>no film</p>}
      <canvas ref={ref} className={sheet ? "hidden" : bare ? "absolute inset-0 m-auto max-h-full max-w-full" : "min-h-0 max-w-full flex-1 object-contain"} />
      {sheet ? <div ref={grid} data-testid="lab-sheet" className="flex flex-wrap justify-center gap-1" /> : bare ? null : <input ref={bar} type="range" min={0} max={film?.duration ?? 1} step={0.02} className="h-11 w-full max-w-4xl" onInput={(e) => { setPlay(false); at.current = Number(e.currentTarget.value); }} />}
    </div>
  );
}
