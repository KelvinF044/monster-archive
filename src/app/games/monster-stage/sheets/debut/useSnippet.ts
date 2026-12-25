import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Concept } from "../../debut";
import { useSfx } from "../../sfx/useSfx";
import type { SongStyle, StagePlayer } from "../../stage/contract";
import { cutSingle } from "../../stage/music/cut";
import { createStagePlayer } from "../../stage/music/player";
import { buildSong } from "../../stage/music/song";

/** The few seconds of the song that a teaser may show: the chorus. `heard`: 0 to 1 while it plays, or null. */
export function useSnippet(song: { style: SongStyle; seed: number; concept: Concept } | null) {
  const { muted, volume } = useSfx(), player = useRef<StagePlayer | null>(null), [heard, setHeard] = useState<number | null>(null), on = heard !== null;
  const style = song?.style, seed = song?.seed, concept = song?.concept;
  const piece = useMemo(() => (style && concept && seed !== undefined ? cutSingle(buildSong(style, seed, "single", concept), ["chorus"]).song : null), [style, seed, concept]);
  const stop = useCallback(() => { player.current?.stop(); player.current = null; setHeard(null); }, []);
  const start = useCallback(() => { if (!piece) return; player.current?.stop(); player.current = createStagePlayer(piece, { muted, volume, countIn: 0 }); void player.current.start(); setHeard(0); }, [piece, muted, volume]);
  useEffect(() => { player.current?.setMuted(muted); player.current?.setVolume(volume); }, [muted, volume]);
  useEffect(() => () => { player.current?.stop(); player.current = null; }, []);
  useEffect(() => { const hide = () => { if (document.hidden) stop(); }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, [stop]);
  useEffect(() => {
    if (!on || !piece) return;
    // Forty-four bars on the billboard: ten steps a second are enough.
    const id = window.setInterval(() => { const k = Math.max(0, player.current?.time() ?? 0) / piece.duration; if (k >= 1) stop(); else setHeard(k); }, 90);
    return () => window.clearInterval(id);
  }, [on, piece, stop]);
  return { heard, ready: Boolean(piece), toggle: on ? stop : start, stop };
}
