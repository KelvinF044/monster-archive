import type { SongStyle } from "../contract.ts";
import { buildSong } from "./song.ts";

/** Placeholder of the Visual branch: no sound, only the time of the chorus. The one made by the Programming team wins at the merge. */
export function playDemo(style: SongStyle, seed: number, options: { muted: boolean; volume: number; onEnd?: () => void }): { stop: () => void; progress: () => number } {
  const chorus = buildSong(style, seed).sections.find((s) => s.id === "chorus")!, length = chorus.end - chorus.start, from = performance.now();
  let over = false;
  const id = setTimeout(() => { over = true; options.onEnd?.(); }, length * 1000);
  return { stop: () => { over = true; clearTimeout(id); }, progress: () => (over ? 1 : Math.min(1, (performance.now() - from) / 1000 / length)) };
}
