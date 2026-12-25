/**
 * "O Palco" (The Stage): shared types between its parts.
 *
 *   music/   songs written as data and played with the Web Audio API (no audio files, 100% ours)
 *   scene/   what the stage looks like: lights, crowd, performers, how the notes are drawn
 *   (root)   the rhythm play: chart, input, judgement, score, screens
 *
 * The song clock is the only clock: everything on stage reads `StagePlayer.time()`.
 * All times are in seconds from the start of the song.
 */

import type { Look } from "../engine.ts";
import type { Song } from "../phase0.ts";

export type SongStyle = Song;

/** Three lanes, one per performer: 0 left, 1 center, 2 right. */
export type Lane = 0 | 1 | 2;
export const LANES: Lane[] = [0, 1, 2];

/** "killing" is the killing part: the chorus moment that belongs to one performer. */
export type SectionId = "intro" | "verse" | "rap" | "pre" | "chorus" | "bridge" | "killing" | "outro";
/** Fase 2: "single" songs have every section, one for each of the seven (debut.ts PARTS); "short" are the ones of before. */
export type SongForm = "short" | "single";
/**
 * Fase 2: seven on stage and three lanes. Who is in front in each section, as indexes of `performers`: left, center
 * (whoever sings that part), right. The other four dance behind. A section that is missing keeps the trio of before.
 */
export type Fronts = Partial<Record<SectionId, [number, number, number]>>;
/** `lines` (single only): when each written line of the part is sung, one for each line of its words. */
export type SongSection = { id: SectionId; start: number; end: number; lines?: { start: number; end: number }[] };

/** Something in the music a note can sit on. `strength` 0..1: stronger cues are kept on easy charts. */
export type SongCue = { t: number; kind: "kick" | "snare" | "melody" | "accent"; strength: number; dur?: number; pitch?: number };

export type SongData = {
  style: SongStyle;
  seed: number;
  bpm: number;
  /** Seconds per beat (60 / bpm). Bars have 4 beats; the first beat is at t = 0. */
  beat: number;
  duration: number;
  sections: SongSection[];
  /** Sorted by time. */
  cues: SongCue[];
};

export type StagePlayer = {
  /** Must be called from a tap or key press (browsers only unlock sound then). */
  start: () => Promise<void>;
  /** Song position in seconds, as heard. Negative during the count-in, keeps running when muted. */
  time: () => number;
  pause: () => void;
  resume: () => Promise<void>;
  /** Fades out and frees everything. Safe to call twice. */
  stop: () => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  /** Short sound for a hit, on top of the song (follows mute and volume). */
  hit: (judgement: Judgement, lane: Lane) => void;
  /** Crowd noise 0..1. */
  setCrowd: (level: number) => void;
};

export type NoteKind = "tap" | "hold" | "star";
export type StageNote = { id: number; t: number; lane: Lane; kind: NoteKind; /** hold only */ dur?: number };
export type Judgement = "perfect" | "good" | "miss";

export type StageMode = "play" | "auto";
export type StageLevel = "easy" | "normal";

export type StagePerformance = {
  mode: StageMode;
  level: StageLevel;
  /** 0..1. */
  accuracy: number;
  maxCombo: number;
  perfect: number;
  good: number;
  miss: number;
};

/** The last ones: the music shows of the promotion weeks (promo.ts, SHOWS), and the theatre of the fan club meeting. */
export type Venue = "street" | "showcase" | "hall" | "votes" | "plays" | "live" | "grand" | "meeting";

/** P4: the group's own song on stage. The words of the chorus show up as they are sung; the fourth line is the killing part. */
export type OwnSong = { title: string; mood: string; chorus: [string, string, string, string] };

export type Performer = { id: string; name: string; look: Look; /** 0..100 */ energy: number; /** 0..100 */ mood: number };

export type StageSceneProps = {
  venue: Venue;
  style: SongStyle;
  beat: number;
  /** One to three performers. With fewer than three, `laneOf` says who answers for each lane. */
  performers: Performer[];
  laneOf: [number, number, number];
  /** Index of the performer with the killing part. */
  killing: number;
  /** Song clock; the scene has its own requestAnimationFrame loop and reads it every frame. */
  time: () => number;
  paused: boolean;
  /** P4: lightsticks in the colours of our own fan club (FAN_TONES), instead of the ones of the song. */
  sticks?: [string, string, string];
  /** Fase 2: more than three performers; then `laneOf` and `killing` are the ones of the first section. */
  fronts?: Fronts;
  /** Fase 2: colours, wall and clothes of the concept of the group (debut.ts), instead of the ones of the song. */
  concept?: import("../debut.ts").Concept;
  /** Fase 2: a rehearsal, with nobody in the seats. */
  empty?: boolean;
  /** Fase 2: up to four reserves who dance behind the seven. They have no lane and no name on screen. */
  backup?: Performer[];
  /** Fewer lights and a simpler picture from the start, for computers and phones that stutter. */
  light?: boolean;
};

/** What the rhythm play tells the scene while the song runs (imperative: no React render per hit). */
export type StageSceneHandle = {
  hit: (lane: Lane, judgement: Judgement, combo: number) => void;
  /** Audience excitement 0..1: more lightsticks, more light, louder movement. */
  setHype: (level: number) => void;
  setSection: (section: SectionId) => void;
  /** Last pose and light burst when the song ends. */
  finale: (good: boolean) => void;
};

/** Everything the note painter needs for one note in one frame. The painter only draws. */
export type NoteFrame = {
  kind: NoteKind;
  lane: Lane;
  /** Center of the head of the note, in canvas pixels (already multiplied by the pixel ratio). */
  x: number;
  y: number;
  r: number;
  /** 0 when it appears, 1 on the hit ring, above 1 when late. */
  progress: number;
  /** hold: where the tail ends, in the same space; `held` while the player is holding it. */
  tail?: { x: number; y: number };
  held?: boolean;
  /** Seconds since the start of the song, for shimmer. */
  time: number;
};
