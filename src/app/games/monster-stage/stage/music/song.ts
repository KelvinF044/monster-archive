import type { SectionId, SongCue, SongData, SongStyle } from "../contract.ts";

/** STUB (being composed): right shape and timing, placeholder cues. */
export function buildSong(style: SongStyle, seed = 1): SongData {
  const bpm = { ballad: 84, dance: 124, hiphop: 96 }[style];
  const beat = 60 / bpm;
  const bars: [SectionId, number][] = style === "ballad"
    ? [["intro", 1], ["verse", 4], ["chorus", 4], ["killing", 2], ["outro", 1]]
    : [["intro", 2], ["verse", 4], ["pre", 2], ["chorus", 4], ["killing", 2], ["chorus", 2], ["outro", 1]];
  let bar = 0;
  const sections = bars.map(([id, n]) => { const s = { id, start: bar * 4 * beat, end: (bar + n) * 4 * beat }; bar += n; return s; });
  const cues: SongCue[] = [];
  for (let b = 0; b < bar * 4; b += 1) cues.push({ t: b * beat, kind: b % 4 === 0 ? "kick" : b % 2 ? "snare" : "melody", strength: b % 4 === 0 ? 1 : 0.5 });
  return { style, seed, bpm, beat, duration: bar * 4 * beat, sections, cues };
}
