/**
 * The words of the group's song on the Stage (package P4): which line is on screen and when each word is
 * sung, read from the melody of the song. Pure. Three lines in the chorus, the fourth in the killing part;
 * the last chorus sings the first lines again.
 */

import type { OwnSong, SongData } from "./contract.ts";

export type LyricWord = { text: string; t: number };
export type LyricLine = {
  /** The seats sing it too. */
  fans?: boolean; start: number; end: number; killing: boolean; words: LyricWord[] };

/** Bars of music that one line needs to be read without hurry. */
const BARS_PER_LINE = 4 / 3;
/** A line may start this many beats before or after its even share, where the singer breathes. */
const REACH = 1.5;

/** When each word is sung: the words shared among the notes of the line, in order. */
export function wordsOf(text: string, notes: number[], start: number, end: number): LyricWord[] {
  const words = text.split(/\s+/).filter(Boolean), at = notes.length ? notes : [start];
  return words.map((word, i) => {
    const place = (i * at.length) / words.length, k = Math.floor(place), from = at[k], to = at[k + 1] ?? Math.min(end, from + (end - from) * 0.6);
    // Fewer notes than words: the ones in between are spoken on the way to the next note.
    return { text: word, t: at.length >= words.length ? from : from + (place - k) * (to - from) };
  });
}

export function lyricLines(song: SongData, chorus: OwnSong["chorus"]): LyricLine[] {
  const bar = song.beat * 4, melody = song.cues.filter((c) => c.kind === "melody");
  return song.sections.flatMap((section): LyricLine[] => {
    if (section.id !== "chorus" && section.id !== "killing") return [];
    const killing = section.id === "killing", length = section.end - section.start;
    const texts = killing ? [chorus[3]] : chorus.slice(0, Math.max(1, Math.min(3, Math.round(length / bar / BARS_PER_LINE))));
    const notes = melody.filter((c) => c.t >= section.start - 1e-6 && c.t < section.end - 1e-6);
    // Each line starts on the note that comes after the longest breath near its even share of the section.
    const starts = texts.map((_, i) => {
      const even = section.start + (length * i) / texts.length;
      if (!i) return section.start;
      let best = even, most = -1;
      notes.forEach((n, k) => {
        if (!k || Math.abs(n.t - even) > REACH * song.beat) return;
        const breath = n.t - (notes[k - 1].t + (notes[k - 1].dur ?? 0)) - Math.abs(n.t - even) * 0.4;
        if (breath > most) { most = breath; best = n.t; }
      });
      return best;
    });
    return texts.map((text, i) => {
      const start = starts[i], end = starts[i + 1] ?? section.end;
      return { start, end, killing, words: wordsOf(text, notes.map((n) => n.t).filter((t) => t >= start - 1e-6 && t < end - 1e-6), start, end) };
    });
  });
}

/** The line on screen: it comes a moment before it is sung, once the one before is over. -1: none. */
export const LYRIC_EARLY = 0.7;
export function lineAt(lines: LyricLine[], time: number): number {
  const on = lines.findIndex((l) => time >= l.start && time < l.end);
  return on >= 0 ? on : lines.findIndex((l) => time < l.start && time >= l.start - LYRIC_EARLY);
}
