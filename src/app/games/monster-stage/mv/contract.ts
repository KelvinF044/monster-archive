/**
 * Fase 2, package 2: the finished music video. mv/film.ts (Programação) turns the save into a Film: every shot with its
 * times, cut on the beat. mv/scene/ (Visual) paints one moment of a Film on a canvas. mv/useMv.ts (Programação) plays the
 * music, and records the canvas with the music when the player saves the video. The clock is the one of the song.
 */

import type { Concept } from "../debut.ts";
import type { Expression } from "../expressions.ts";
import type { Camera, Moment, MvBudget, MvSet } from "../mv.ts";
import type { SongData } from "../stage/contract.ts";

export type FilmPerson = { id: string; /** Short name, for the credits. */ name: string; face: number; /** On the good moment of her take. */ expression: Expression; /** She sings in this shot: the mouth moves. */ sings: boolean };
/**
 * One shot, from cut to cut. `size`: how close (a close-up shows one face, wide shows everybody of the scene).
 * `people`: who is in it, whoever matters most first. `scene`: 0 to 3, all the shots of a scene share place, camera and take.
 */
export type Shot = { start: number; end: number; scene: number; moment: Moment; set: MvSet; camera: Camera; size: "close" | "medium" | "wide"; people: FilmPerson[]; /** 1 to 3. */ energy: number; /** How this shot comes in. */ cut: "cut" | "flash" | "whip" | "fade" };
export type FilmLine = { start: number; end: number; text: string; name: string };
export type Film = {
  concept: Concept; title: string; group: string; budget: MvBudget;
  title_: { start: number; end: number }; credits: { start: number; end: number };
  /** They follow each other from 0 to `duration` with no hole: the title is over the first one, the credits over the last one. */
  shots: Shot[]; lines: FilmLine[];
  /** The music of the video: the song cut to about 30 seconds. */
  song: SongData; duration: number;
  /** Written on the last card: the address of the game. */
  site: string;
};

/** What the painter gives back. `draw` paints the moment `t` whole (no memory between frames, so it can jump). */
export type MvPainter = {
  /** Every picture is loaded: until then draw() paints the title card. */
  ready: Promise<void>;
  draw: (t: number) => void;
  /** Size of the canvas in real pixels: wide, tall or square. */
  resize: (width: number, height: number) => void;
  destroy: () => void;
};
export type CreateMvPainter = (canvas: HTMLCanvasElement, film: Film, options?: { reduced?: boolean; quality?: 0 | 1 | 2 }) => MvPainter;

/** What useMv gives to the screen. */
export type MvPlayback = {
  on: boolean; paused: boolean; done: boolean; progress: number;
  play: () => void; pause: () => void; restart: () => void; stop: () => void;
  /** null when this browser can't record. Plays the whole video once and gives a file (mp4 or webm). */
  save: null | (() => Promise<{ file: File } | null>); saving: boolean;
};
