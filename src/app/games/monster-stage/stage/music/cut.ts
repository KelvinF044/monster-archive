/**
 * The single cut for the music video (Fase 2, package 2): 28 to 34 seconds with the four moments of the film. It is
 * made in the score, not in the sound: whole bars are taken from the single, moved together, and played by the same
 * band, so the hall and the echoes run over each cut and nothing is heard. The single itself is only read.
 *
 *   intro > (pre) > chorus > end of the bridge > (killing) > end of the last chorus > outro, with half a bar to ring
 */

import type { Moment } from "../../mv.ts";
import type { SectionId, SongSection } from "../contract.ts";
import type { ScoreNote, StageSong, SweepPoint } from "./sheet.ts";
import { mod12 } from "./theory.ts";

/** Some bars of one section. `lines`: which written lines of the part are sung there. */
export type CutPiece = { moment: Moment; id: SectionId; start: number; end: number; lines: number[] };
/** `pieces` follow each other; `song.sections` are the same pieces. */
export type SongCut = { song: StageSong; pieces: CutPiece[] };

export const CUT_SECONDS = { min: 28, max: 34 } as const;
/** Bars after the last hit, for it to ring. */
const RING = 0.5;
const EPS = 1e-4;

type Block = { moment: Moment; section: number; /** Bars inside the section. */ from: number; bars: number };
/** Where things are in every single: intro 0, verse 1, rap 2, pre 3, chorus 4, bridge 5, killing 6, chorus 7, outro 8. */
function blocksOf(song: StageSong, full: boolean): Block[] {
  const bar = song.beat * 4, size = Math.round((song.sections[4].end - song.sections[4].start) / bar), fast = size === 8;
  return [
    { moment: "opening", section: 0, from: 0, bars: 2 }, ...(full && fast ? [{ moment: "opening", section: 3, from: 0, bars: 2 } as const] : []),
    { moment: "chorus", section: 4, from: 0, bars: 4 },
    { moment: "bridge", section: 5, from: 2, bars: 2 }, ...(full || fast ? [{ moment: "bridge", section: 6, from: 0, bars: 2 } as const] : []),
    { moment: "finale", section: 7, from: fast ? 4 : 2, bars: fast ? 4 : 2 }, { moment: "finale", section: 8, from: 0, bars: 1 },
  ];
}
const secondsOf = (blocks: Block[], bar: number) => (blocks.reduce((n, b) => n + b.bars, 0) + RING) * bar;

/** The filter of the synths at a moment (it moves by equal ratios between points). */
function sweepAt(points: readonly SweepPoint[], t: number) {
  const i = points.findIndex((p) => p.t > t + EPS), a = points[i < 0 ? points.length - 1 : i - 1], b = i < 0 ? null : points[i];
  if (!a) return points[0]?.hz ?? 16000;
  return b ? a.hz * (b.hz / a.hz) ** ((t - a.t) / Math.max(EPS, b.t - a.t)) : a.hz;
}

/** `moments`: only these ones (the preview of one scene). */
export function cutSingle(single: StageSong, moments?: readonly Moment[]): SongCut {
  const bar = single.beat * 4, long = blocksOf(single, true), all = secondsOf(long, bar) <= CUT_SECONDS.max ? long : blocksOf(single, false);
  const blocks = moments ? all.filter((b) => moments.includes(b.moment)) : all, { score } = single;
  // Without the killing part nobody carries the ear to the new key: the end stays in the one of before.
  const home = score.keys[0], raised = score.keys.at(-1)!.tonic - home.tonic, down = blocks.some((b) => b.section === 6) || !blocks.some((b) => b.section < 7) ? 0 : raised;
  const notes: ScoreNote[] = [], cues: StageSong["cues"] = [], ducks: number[] = [], sweeps: SweepPoint[] = [], chords: StageSong["score"]["chords"] = [], keys: StageSong["score"]["keys"] = [], sections: SongSection[] = [], pieces: CutPiece[] = [];
  let at = 0;
  blocks.forEach((b, i) => {
    const section = single.sections[b.section], from = section.start + b.from * bar, to = from + b.bars * bar, shift = at - from, last = i === blocks.length - 1, end = at + b.bars * bar;
    const inside = (t: number) => t >= from - EPS && t < to - EPS, lower = b.section >= 7 ? down : 0;
    // Uncut on that side: the next bars are the ones that follow in the single.
    const next = blocks[i + 1], follows = next && Math.abs(single.sections[next.section].start + next.from * bar - to) < EPS;
    const mine = score.notes.filter((n) => inside(n.t)).map((n): ScoreNote => {
      const pitched = lower && n.midi && n.inst !== "tom", move = (m: number) => (pitched ? m - lower : m);
      return {
        ...n, t: Math.max(at, n.t + shift), midi: move(n.midi), ...(n.from ? { from: move(n.from) } : {}), ...(n.to ? { to: move(n.to) } : {}),
        // What is held stops where the bars stop, with the little overlap of any chord change.
        dur: follows || last ? n.dur : Math.min(n.dur, to - n.t + 0.03),
      };
    });
    // Every moment that opens loud needs its crash, also in the middle of a chorus.
    if (section.id === "chorus") {
      const crash = mine.find((n) => n.inst === "crash" && n.t < at + EPS);
      if (crash) crash.vel = Math.max(crash.vel, 0.8); else mine.push({ t: at, dur: single.beat * 2, inst: "crash", midi: 0, vel: 0.8 });
      if (!mine.some((n) => n.inst === "impact" && n.t < at + EPS)) mine.push({ t: at, dur: single.beat * 2, inst: "impact", midi: 0, vel: 0.5 });
    }
    notes.push(...mine);
    cues.push(...single.cues.filter((c) => inside(c.t)).map((c) => ({ ...c, t: c.t + shift, ...(c.pitch && lower ? { pitch: c.pitch - lower } : {}) })));
    ducks.push(...score.ducks.filter(inside).map((t) => t + shift));
    if (score.sweeps.length) {
      sweeps.push({ t: at, hz: sweepAt(score.sweeps, from) }, ...score.sweeps.filter((p) => p.t > from + EPS && p.t < to - EPS).map((p) => ({ t: p.t + shift, hz: p.hz })));
      if (!follows && !last) sweeps.push({ t: end - single.beat / 8, hz: sweepAt(score.sweeps, to - single.beat / 8) });
    }
    chords.push(...score.chords.filter((c) => c.end > from + EPS && c.start < to - EPS).map((c) => ({ start: Math.max(from, c.start) + shift, end: Math.min(to, c.end) + shift, pcs: lower ? c.pcs.map((pc) => mod12(pc - lower)) : c.pcs })));
    // The key of the moment, and the one it moves to inside the piece.
    const key = score.keys.findLast((k) => k.start <= from + EPS)!, own = [{ ...key, start: at }, ...score.keys.filter((k) => k.start > from + EPS && k.start < to - EPS).map((k) => ({ ...k, start: k.start + shift }))];
    for (const k of own) { const tonic = k.tonic - lower; if (keys.at(-1)?.tonic !== tonic) keys.push({ ...k, tonic }); }

    const lines = (section.lines ?? []).flatMap((l, k) => (l.start > from - single.beat * 1.6 && l.start < to - EPS ? [{ k, start: Math.max(from, l.start) + shift, end: Math.min(to, l.end) + shift }] : []));
    const over = last ? end + RING * bar : end;
    sections.push({ id: section.id, start: at, end: over, ...(section.lines ? { lines: lines.map(({ start, end: stop }) => ({ start, end: stop })) } : {}) });
    pieces.push({ moment: b.moment, id: section.id, start: at, end: over, lines: lines.map((l) => l.k) });
    at = end;
  });
  notes.sort((a, b) => a.t - b.t);
  return { pieces, song: { ...single, duration: at + RING * bar, sections, cues, score: { notes, ducks, sweeps, chords, keys } } };
}
