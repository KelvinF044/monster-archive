import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Concept, Extra, Part } from "../../debut";
import { useSfx } from "../../sfx/useSfx";
import type { SongStyle, StagePlayer } from "../../stage/contract";
import { createStagePlayer } from "../../stage/music/player";
import { buildSong } from "../../stage/music/song";
import { PART_OF } from "../../stage/seven";

/** What is heard at a moment of the single: the part, how far it went (0 to 1), and the second voice that comes in. */
export type Now = { part: Part | null; extra: Extra | null; line: number };
const QUIET: Now = { part: null, extra: null, line: -1 };

/**
 * The whole single, played in the room: who sings now comes from the sections of the music. `onFrame` runs on every frame
 * with the part and its progress, so the needles move without a render; `now` changes only when the voice changes.
 */
export function useSong(style: SongStyle, seed: number, concept: Concept, onFrame?: (part: Part | null, progress: number, whole: number) => void) {
  const { muted, volume } = useSfx();
  const song = useMemo(() => buildSong(style, seed, "single", concept), [style, seed, concept]);
  const player = useRef<StagePlayer | null>(null), frame = useRef(onFrame);
  const [on, setOn] = useState(false), [now, setNow] = useState<Now>(QUIET);
  useEffect(() => { frame.current = onFrame; });
  const stop = useCallback(() => { player.current?.stop(); player.current = null; setOn(false); setNow(QUIET); frame.current?.(null, 0, 0); }, []);
  const start = useCallback(() => {
    player.current?.stop();
    player.current = createStagePlayer(song, { muted, volume, countIn: 0 });
    void player.current.start();
    setOn(true);
  }, [song, muted, volume]);
  // Another song, or the window closes: silence.
  useEffect(() => () => { player.current?.stop(); player.current = null; }, []);
  useEffect(() => { const hide = () => { if (document.hidden) stop(); }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, [stop]);
  useEffect(() => {
    if (!on) return;
    let id = 0, last = "";
    const tick = () => {
      id = requestAnimationFrame(tick);
      const t = player.current?.time() ?? 0, at = song.sections.find((s) => t >= s.start && t < s.end);
      if (t >= song.duration) { stop(); return; }
      const part = at ? PART_OF[at.id] ?? null : null, k = at ? (t - at.start) / (at.end - at.start) : 0;
      const extra: Extra | null = at?.id === "verse" && k > 0.55 ? "echo" : at?.id === "chorus" ? "harmony" : at?.id === "outro" ? "final" : null;
      const line = at?.lines?.findIndex((l) => t >= l.start - 0.15 && t < l.end) ?? -1, key = `${part}/${extra}/${line}`;
      frame.current?.(part, k, t / song.duration);
      if (key !== last) { last = key; setNow({ part, extra, line }); }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [on, song, stop]);
  return { song, on, now, start, stop, toggle: on ? stop : start };
}
