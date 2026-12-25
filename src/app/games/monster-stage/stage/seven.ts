/**
 * Fase 2: the seven on the three lanes of the Stage. Who sings each section stands in the middle, with whoever sang
 * before on one side and whoever sings next on the other. Pure, no text.
 */

import type { SingleSheet } from "../content/debut-songs.ts";
import { EXTRAS, PARTS, debutWork, partScore, theSeven, voiceSeconds, type Concept, type Part, type Voices } from "../debut.ts";
import type { GameState, Trainee } from "../engine.ts";
import { songStrength } from "../phase0.ts";
import { givenName, type StagePerformer } from "./cast.ts";
import type { Fronts, Lane, Performer, SectionId, SongData, SongStyle, StageNote } from "./contract.ts";
import { LANES } from "./contract.ts";
import { hitWindow, type HitWindow } from "./judge.ts";
import { wordsOf, type LyricLine } from "./lyrics.ts";

/** The part that is sung in each section. The end has no words: the last second voice stands there. */
export const PART_OF: Partial<Record<SectionId, Part>> = { intro: "opening", verse: "verse", rap: "rap", pre: "pre", chorus: "chorus", bridge: "bridge", killing: "killing" };
/** Left, center, right. The center sings; index i is whoever sings PARTS[i]. */
const TRIOS: Record<SectionId, [number, number, number]> = {
  intro: [6, 0, 1], verse: [0, 1, 2], rap: [1, 2, 3], pre: [2, 3, 4], chorus: [3, 4, 5], bridge: [4, 5, 6], killing: [5, 6, 4], outro: [4, 3, 6],
};
/** Training on this stage: her part first, then the style of the song. Same weights in the score and in the hit window. */
export const PART_WEIGHT = 0.6;
export const partStrength = (t: Trainee, part: Part, style: SongStyle) => partScore(t, part) * PART_WEIGHT + songStrength(t, style) * (1 - PART_WEIGHT);

/**
 * The voices with somebody in every hole: nobody of the seven can leave today, but a part never stays silent.
 * Whoever sings less covers for the one who is gone.
 */
export function coveredVoices(s: GameState, voices: Voices): Voices {
  const here = theSeven(s).map((t) => t.id), gone = (id: string) => !here.includes(id);
  if (!here.length || ![...Object.values(voices.parts), ...Object.values(voices.extras)].some(gone)) return voices;
  const out: Voices = { parts: { ...voices.parts }, extras: { ...voices.extras } };
  const least = () => { const all = voiceSeconds(out); return here.reduce((a, b) => ((all[b] ?? 0) < (all[a] ?? 0) ? b : a)); };
  for (const p of PARTS) if (gone(out.parts[p])) out.parts[p] = least();
  for (const e of EXTRAS) if (gone(out.extras[e])) out.extras[e] = least();
  return out;
}

/** In the order of PARTS, so performers[i] sings PARTS[i] (each person once, in case somebody covers for another). */
export function singlePerformers(s: GameState): StagePerformer[] {
  const { single } = debutWork(s);
  if (!single) return [];
  const { parts } = coveredVoices(s, single.voices), seen = new Set<string>();
  return PARTS.flatMap((part) => {
    const t = s.trainees.find((x) => x.id === parts[part]);
    if (!t || seen.has(t.id)) return [];
    seen.add(t.id);
    return [{ id: t.id, name: t.name, given: givenName(t), look: t.look, energy: t.energy, mood: t.mood, strength: partStrength(t, part, single.style) }];
  });
}

/** Who is in front in each section, as indexes of singlePerformers. Give the voices of coveredVoices. */
export function frontsOf(voices: Voices): Fronts {
  const cast = [...new Set(PARTS.map((p) => voices.parts[p]))], at = (part: number) => cast.indexOf(voices.parts[PARTS[part]]);
  return Object.fromEntries((Object.keys(TRIOS) as SectionId[]).map((section) => {
    const [left, center, right] = TRIOS[section], middle = section === "outro" ? cast.indexOf(voices.extras.final) : at(center);
    // Nobody stands in two lanes: the place goes to the next one in the order of the song.
    const trio = [middle];
    for (const side of [left, right]) {
      let who = at(side);
      for (let k = 0; k < cast.length && trio.includes(who); k += 1) who = (who + 1) % cast.length;
      trio.push(who);
    }
    return [section, [trio[1], trio[0], trio[2]]];
  }));
}

/** Everything the Stage needs to play the single. */
export type SevenShow = {
  concept: Concept;
  fronts: Fronts;
  performers: StagePerformer[];
  /** Who sings each of PARTS, as indexes of `performers`: 0 to 6, unless somebody covers for another. */
  sings: number[];
  title: string; mood: string;
  /** The words, one text for each written line of each part. */
  lines: SingleSheet["lines"];
  /** Name of each part, for the callouts and the start window. */
  parts: Record<Part, string>;
  /** Nobody in the seats: a rehearsal. */
  empty?: boolean;
  /** The reserves behind them, on a music show. */
  backup?: Performer[];
  /** The fans sing the chorus with them (the meeting of the fan club). */
  crowd?: boolean;
};

export const sectionAt = (song: Pick<SongData, "sections">, t: number) => song.sections.find((x) => t >= x.start - 1e-6 && t < x.end - 1e-6);

/**
 * The window of each note is the one of whoever is on that lane when the note comes, even if the player hits it a
 * moment later, when the places are already changing.
 */
export function sevenWindows(song: Pick<SongData, "sections">, show: Pick<SevenShow, "fronts" | "performers">, touch: boolean): (note: Pick<StageNote, "t" | "lane">) => HitWindow {
  const all = show.performers.map((p) => hitWindow(p, touch)), usual = hitWindow({ strength: 40, energy: 100 }, touch);
  return (note) => all[show.fronts[sectionAt(song, note.t)?.id ?? "intro"]?.[note.lane] ?? -1] ?? usual;
}

/** Who answers for each lane in a section. */
export const trioOf = (show: Pick<SevenShow, "fronts">, section: SectionId): [number, number, number] => show.fronts[section] ?? show.fronts.intro ?? (LANES as [Lane, Lane, Lane]);

/** The words of the whole single: the music says when each written line is sung (SongSection.lines), and each word waits for its note. */
export function singleLyrics(song: SongData, lines: SingleSheet["lines"], crowd = false): LyricLine[] {
  const melody = song.cues.filter((c) => c.kind === "melody").map((c) => c.t);
  return song.sections.flatMap((section): LyricLine[] => {
    const part = PART_OF[section.id], texts: string[] = part ? lines[part] : [];
    return texts.flatMap((text, i) => {
      const at = section.lines?.[i];
      if (!at) return [];
      return [{ start: at.start, end: at.end, killing: section.id === "killing", ...(crowd && section.id === "chorus" ? { fans: true } : {}), words: wordsOf(text, melody.filter((t) => t >= at.start - 1e-6 && t < at.end - 1e-6), at.start, at.end) }];
    });
  });
}

/** The whole show, ready for StageFlow. Null before the recording. */
export function sevenShow(s: GameState, sheet: Pick<SingleSheet, "title" | "mood" | "lines">, parts: Record<Part, string>, empty = false): SevenShow | null {
  const { concept, single } = debutWork(s), performers = singlePerformers(s);
  if (!concept || !single || !performers.length) return null;
  const voices = coveredVoices(s, single.voices);
  return { concept, fronts: frontsOf(voices), performers, sings: PARTS.map((p) => performers.findIndex((x) => x.id === voices.parts[p])), title: sheet.title, mood: sheet.mood, lines: sheet.lines, parts, ...(empty ? { empty } : {}) };
}
