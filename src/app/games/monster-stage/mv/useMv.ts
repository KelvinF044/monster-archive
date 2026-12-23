import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import { prefersReducedMotion } from "../fx/reduced";
import { useSfx } from "../sfx/useSfx";
import type { StagePlayer } from "../stage/contract";
import { createStagePlayer } from "../stage/music/player";
import type { CreateMvPainter, Film, MvPainter, MvPlayback } from "./contract";
import { recordFilm, videoType, type Recording } from "./record";

/** Real pixels for each one of the page: more than this nobody sees in something that moves. */
const DENSITY = 2;
/** A device that can't keep up gets fewer pixels, never a slower film: looked at every so many frames. The saved file always has its full size. */
const PACE = { frames: 24, slow: 30, step: 0.75, least: 0.5 } as const;
type Show = { on: boolean; paused: boolean; done: boolean };
const OFF: Show = { on: false, paused: false, done: false };

/**
 * Plays a film on a canvas with its music. The clock is the one of the song, so muted works the same; a hidden tab
 * pauses; leaving the screen silences everything and forgets a recording that was going on. The canvas can come and go:
 * it is looked for when something has to be painted. `film` and `createPainter` have to be stable (useMemo).
 */
export function useMv(film: Film | null, canvasRef: RefObject<HTMLCanvasElement | null>, createPainter: CreateMvPainter): MvPlayback {
  const { muted, volume } = useSfx();
  const [show, setShow] = useState<Show>(OFF), [progress, setProgress] = useState(0), [saving, setSaving] = useState(false), [type] = useState(videoType);
  const painter = useRef<{ canvas: HTMLCanvasElement; film: Film; made: MvPainter; watch: ResizeObserver; fit: () => void } | null>(null), player = useRef<StagePlayer | null>(null), job = useRef<Recording | null>(null);
  const at = useRef(0), frame = useRef(0), sharp = useRef(1), sound = useRef({ muted, volume });

  const forget = useCallback(() => { painter.current?.watch.disconnect(); painter.current?.made.destroy(); painter.current = null; }, []);
  /** The painter of the canvas that is on the screen now. */
  const open = useCallback(() => {
    const canvas = canvasRef.current, now = painter.current;
    if (!canvas || !film) return null;
    if (now?.canvas === canvas && now.film === film) return now.made;
    forget();
    const made = createPainter(canvas, film, { reduced: prefersReducedMotion() });
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = canvas, k = Math.min(DENSITY, window.devicePixelRatio || 1) * sharp.current;
      if (!w || !h) return;
      made.resize(Math.round(w * k), Math.round(h * k));
      if (!job.current) made.draw(at.current);
    };
    const watch = new ResizeObserver(fit);
    watch.observe(canvas);
    painter.current = { canvas, film, made, watch, fit };
    fit();
    void made.ready.then(() => { if (painter.current?.made === made && !job.current) made.draw(at.current); }).catch(() => {});
    return made;
  }, [film, canvasRef, createPainter, forget]);

  const move = useCallback((t: number, whole: number) => { at.current = t; setProgress((k) => { const n = Math.min(1, t / whole); return n === 0 || n === 1 || Math.abs(n - k) >= 0.004 ? n : k; }); }, []);
  const silence = useCallback(() => { cancelAnimationFrame(frame.current); player.current?.stop(); player.current = null; job.current?.cancel(); job.current = null; }, []);
  const stop = useCallback(() => { silence(); at.current = 0; setShow(OFF); setProgress(0); painter.current?.made.draw(0); }, [silence]);

  const roll = useCallback(() => {
    if (!film) return;
    cancelAnimationFrame(frame.current);
    let since = performance.now(), count = 0;
    const tick = () => {
      const t = Math.max(0, player.current?.time() ?? 0), over = t >= film.duration;
      // Only while it plays: before that, the pictures are still being prepared.
      if (t <= 0) { since = performance.now(); count = 0; } else if ((count += 1) >= PACE.frames) {
        const now = performance.now();
        if ((now - since) / count > PACE.slow && sharp.current > PACE.least) { sharp.current = Math.max(PACE.least, sharp.current * PACE.step); painter.current?.fit(); }
        since = now; count = 0;
      }
      open()?.draw(Math.min(t, film.duration));
      move(Math.min(t, film.duration), film.duration);
      if (over) { player.current?.stop(); player.current = null; setShow({ on: false, paused: false, done: true }); return; }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [film, move, open]);
  /** From the start. It runs inside the tap: that is what unlocks the sound. */
  const restart = useCallback(() => {
    if (!film || job.current) return;
    silence();
    const made = open();
    move(0, film.duration);
    player.current = createStagePlayer(film.song, { ...sound.current, countIn: 0, after: made?.ready });
    void player.current.start();
    setShow({ on: true, paused: false, done: false });
    roll();
  }, [film, move, open, roll, silence]);
  const play = useCallback(() => {
    if (job.current) return;
    if (!player.current) { restart(); return; }
    void player.current.resume();
    setShow({ on: true, paused: false, done: false });
    roll();
  }, [restart, roll]);
  const pause = useCallback(() => {
    if (!player.current) return;
    player.current.pause();
    cancelAnimationFrame(frame.current);
    setShow({ on: true, paused: true, done: false });
  }, []);

  const save = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!film || !type || job.current) return null;
    silence();
    // The file stands like the device, whatever the shape of the small screen of the room.
    const made = open(), tall = window.innerHeight > window.innerWidth;
    setShow(OFF); setSaving(true); move(0, film.duration);
    let mine: Recording | null = null;
    try {
      mine = recordFilm(film, createPainter, { type, tall, mirror: canvas, volume: sound.current.muted ? 0 : sound.current.volume, reduced: prefersReducedMotion(), onProgress: (k) => move(k * film.duration, film.duration) });
      job.current = mine;
      return await mine.done;
    } catch { return null; } finally {
      if (job.current === mine) job.current = null;
      setSaving(false);
      if (!player.current) { move(0, film.duration); if (painter.current?.made === made) made?.draw(0); }
    }
  }, [film, type, canvasRef, createPainter, move, open, silence]);

  useEffect(() => { sound.current = { muted, volume }; player.current?.setMuted(muted); player.current?.setVolume(volume); }, [muted, volume]);
  // The first picture, before anybody presses anything.
  useEffect(() => { open(); });
  useEffect(() => { const hide = () => { if (document.hidden) pause(); }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, [pause]);
  // Another film, or the screen closes: silence.
  useEffect(() => () => { silence(); forget(); at.current = 0; setShow(OFF); setProgress(0); }, [film, createPainter, silence, forget]);

  return { ...show, progress, play, pause, restart, stop, save: type && film ? save : null, saving };
}
