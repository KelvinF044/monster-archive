/**
 * Turns a song into the notes the player hits. Pure and seeded: the same song and level always give
 * the same chart. Notes always sit on cues of the music.
 *
 * It is played with two thumbs, so the builder follows both of them while it writes: a note is only
 * placed in a lane that a free thumb can reach in time. What comes out is playable by construction.
 */

import type { Lane, SectionId, SongCue, SongData, StageLevel, StageNote } from "./contract.ts";
import { LANES } from "./contract.ts";

/** First note at least this long after the start: time to look at the stage. */
export const FIRST_NOTE = 2;
/** Nothing in the last moments of the song, so the final pose has room. */
export const LAST_NOTE_REST = 0.35;

export type ChartRules = {
  /** Smallest time between two different moments. */
  gap: number;
  /** Smallest time between the end of a note and the next one in the same lane. */
  lane: number;
  /** Time a thumb needs to move to another lane. */
  move: number;
  /** Notes per second each section aims for. */
  density: Record<SectionId, number>;
  /** Two notes at once on the strongest beats of the loud sections. */
  doubles: boolean;
  /** Shortest melody cue that becomes a hold, and the longest a hold can last. */
  hold: { min: number; max: number };
  /** Bars between two holds. */
  holdEvery: number;
};

export const CHART_RULES: Record<StageLevel, ChartRules> = {
  easy: {
    gap: 0.42, lane: 0.5, move: 0.55, doubles: false, hold: { min: 0.7, max: 2.2 }, holdEvery: 2,
    density: { intro: 0.7, verse: 0.9, rap: 1, pre: 1, chorus: 1.4, bridge: 0.9, killing: 1.25, outro: 0.7 },
  },
  normal: {
    gap: 0.22, lane: 0.3, move: 0.42, doubles: true, hold: { min: 0.6, max: 2.2 }, holdEvery: 1,
    density: { intro: 1.1, verse: 1.7, rap: 2.1, pre: 1.9, chorus: 2.6, bridge: 1.6, killing: 2.2, outro: 1.1 },
  },
};

/** Cues closer than this are the same moment. */
const SAME = 0.03;

type Moment = { t: number; weight: number; strength: number; hold: number; pitch?: number; section: number; bar: number; step: number };

export function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How long the hands rest before a new section starts. */
export const breathOf = (song: Pick<SongData, "beat">) => Math.min(0.8, Math.max(0.5, song.beat));

/** Cues at the same instant become one moment; the ones nobody could or should play are left out. */
function momentsOf(song: SongData): Moment[] {
  const breath = breathOf(song);
  const cues = [...song.cues].sort((a, b) => a.t - b.t);
  const out: Moment[] = [];
  let group: SongCue[] = [];
  const close = () => {
    if (!group.length) return;
    // The strongest cue gives the time, so the note is exactly on something the ear hears.
    const lead = group.reduce((a, b) => (b.strength > a.strength ? b : a));
    const melody = group.find((c) => c.kind === "melody");
    const t = lead.t;
    const section = song.sections.findIndex((s) => t >= s.start - 1e-6 && t < s.end - 1e-6);
    group = [];
    if (section < 0 || t < FIRST_NOTE || t > song.duration - LAST_NOTE_REST) return;
    if (inBreath(song, section, t, breath)) return;
    const beats = t / song.beat;
    const onBeat = Math.abs(beats - Math.round(beats)) < 0.06;
    out.push({
      t, section,
      strength: lead.strength,
      weight: lead.strength + (onBeat ? 0.15 : 0) + (melody ? 0.1 : 0) + (lead.kind === "accent" ? 0.1 : 0),
      hold: melody && Math.abs(melody.t - t) < SAME ? melody.dur ?? 0 : 0,
      pitch: melody?.pitch,
      bar: Math.floor(beats / 4 + 1e-6),
      step: Math.round(((beats / 4) % 1) * 8) % 8,
    });
  };
  for (const c of cues) {
    if (group.length && c.t - group[0].t > SAME) close();
    group.push(c);
  }
  close();
  return out;
}

/** The end of every section is silent for the hands (except when the song itself ends there). */
function inBreath(song: SongData, section: number, t: number, breath: number) {
  const s = song.sections[section];
  return section < song.sections.length - 1 && s.end - s.start > breath * 2 && t > s.end - breath;
}

/** Keeps the strongest moments of each bar, as many as the section's density allows. */
function pickMoments(song: SongData, all: Moment[], rules: ChartRules): Moment[] {
  const bar = song.beat * 4;
  const kept: Moment[] = [];
  const bars = new Map<string, Moment[]>();
  for (const m of all) {
    const key = `${m.section}:${m.bar}`;
    bars.set(key, [...(bars.get(key) ?? []), m]);
  }
  for (const list of bars.values()) {
    const room = Math.max(1, Math.round(rules.density[song.sections[list[0].section].id] * bar));
    const chosen: Moment[] = [];
    // Ties go to the earlier moment: every bar with the same cues gets the same rhythm.
    for (const m of [...list].sort((a, b) => b.weight - a.weight || a.t - b.t)) {
      if (chosen.length >= room) break;
      if ([...chosen, ...kept.slice(-1)].every((c) => Math.abs(c.t - m.t) >= rules.gap)) chosen.push(m);
    }
    kept.push(...chosen.sort((a, b) => a.t - b.t));
  }
  return kept;
}

type Thumb = { side: 0 | 1; lane: Lane; free: number };

/**
 * @param starLane lane of the performer with the killing part: the star notes go there.
 */
export function buildChart(song: SongData, level: StageLevel, starLane: Lane = 1): StageNote[] {
  const rules = CHART_RULES[level];
  // The easy chart is made of the strongest moments of the normal one: a level only changes how many notes there are.
  let moments = pickMoments(song, momentsOf(song), CHART_RULES.normal);
  if (level === "easy") moments = pickMoments(song, moments, rules);

  const random = rand(song.seed * 7919 + song.style.length * 104729 + 17);
  const breath = breathOf(song);
  const pitches = moments.flatMap((m) => (m.pitch === undefined ? [] : [m.pitch])).sort((a, b) => a - b);
  const low = pitches[Math.floor(pitches.length / 3)];
  const high = pitches[Math.floor((pitches.length * 2) / 3)];
  // Each kind of section has its own little pattern of lanes, repeated bar after bar so it can be learned.
  const motifs = new Map<string, Lane[]>();
  const motifOf = (id: string) => {
    let m = motifs.get(id);
    if (!m) { m = Array.from({ length: 8 }, () => Math.floor(random() * 3) as Lane); motifs.set(id, m); }
    return m;
  };

  const thumbs: Thumb[] = [{ side: 0, lane: 0, free: -9 }, { side: 1, lane: 2, free: -9 }];
  const laneFree = [-9, -9, -9];
  const used = [0, 0, 0];
  const notes: StageNote[] = [];
  let lastLane: Lane | null = null;
  let repeats = 0;
  let lastHoldBar = -9;
  let lastDoubleBar = -9;
  let holdEnd = -9;

  /** The thumb that can be on this lane at this time, or null. Left never goes past the center, nor right. */
  const reach = (lane: Lane, t: number, not?: Thumb): Thumb | null => {
    if (laneFree[lane] + rules.lane > t + 1e-6) return null;
    const able = thumbs.filter((th) => th !== not && (th.side === 0 ? lane <= 1 : lane >= 1)
      && th.free + (th.lane === lane ? rules.lane : rules.move) <= t + 1e-6);
    // The one already there, otherwise the one that has rested longer.
    return able.sort((a, b) => Number(b.lane === lane) - Number(a.lane === lane) || a.free - b.free)[0] ?? null;
  };
  const put = (m: Moment, lane: Lane, thumb: Thumb, kind: StageNote["kind"], dur?: number) => {
    const end = m.t + (dur ?? 0);
    notes.push({ id: notes.length, t: m.t, lane, kind, ...(dur ? { dur } : {}) });
    thumb.lane = lane; thumb.free = end; laneFree[lane] = end; used[lane] += 1;
  };

  moments.forEach((m, i) => {
    const section = song.sections[m.section];
    const killing = section.id === "killing";
    const motif = motifOf(section.id);
    // Every second bar mirrors the pattern: same idea, other hand.
    const wanted = m.pitch !== undefined && low !== high
      ? (m.pitch <= low ? 0 : m.pitch >= high ? 2 : 1) as Lane
      : m.bar % 2 ? ((2 - motif[m.step]) as Lane) : motif[m.step];
    // Stars: the strong half of the killing part, always for the performer who owns it.
    const star = killing && m.strength >= 0.5 && (m.step % 4 === 0 || m.step % 4 === 2);

    let best: { lane: Lane; thumb: Thumb; value: number } | null = null;
    for (const lane of LANES) {
      const thumb = reach(lane, m.t);
      if (!thumb) continue;
      const mean = (used[0] + used[1] + used[2]) / 3;
      const value = (lane === wanted ? 1 : 0) + (star && lane === starLane ? 5 : 0) - (killing && !star && lane === starLane ? 2 : 0)
        - (lane === lastLane ? 0.45 * repeats : 0) - (used[lane] - mean) * 0.12 + random() * 0.05;
      if (!best || value > best.value) best = { lane, thumb, value };
    }
    if (!best) return;

    const next = moments[i + 1];
    // While one thumb holds, the easy level asks for nothing else.
    if (level === "easy" && m.t < holdEnd + rules.gap) return;
    const onStar = star && best.lane === starLane;
    let dur = 0;
    if (!onStar && m.hold >= rules.hold.min && m.bar - lastHoldBar >= rules.holdEvery && m.t >= holdEnd) {
      const limit = m.section < song.sections.length - 1 ? section.end - breath : song.duration - LAST_NOTE_REST;
      dur = Math.min(m.hold, rules.hold.max, limit - m.t);
      if (dur < rules.hold.min) dur = 0;
    }
    put(m, best.lane, best.thumb, onStar ? "star" : dur ? "hold" : "tap", dur || undefined);
    if (dur) { lastHoldBar = m.bar; holdEnd = m.t + dur; }
    repeats = best.lane === lastLane ? repeats + 1 : 1;
    lastLane = best.lane;

    // A second note for the other hand on the biggest beats, when it has room to breathe after it.
    const loud = section.id === "chorus" || killing;
    if (rules.doubles && loud && !dur && m.t > holdEnd && m.strength >= 0.8 && m.step === 0 && m.bar - lastDoubleBar >= 2
      && (!next || next.t - m.t >= rules.lane)) {
      const other = LANES.filter((l) => l !== best.lane)
        .map((lane) => ({ lane, thumb: reach(lane, m.t, best.thumb) }))
        .filter((o): o is { lane: Lane; thumb: Thumb } => o.thumb !== null)
        // The farthest lane reads best as "both hands".
        .sort((a, b) => Math.abs(b.lane - best.lane) - Math.abs(a.lane - best.lane))[0];
      if (other) { put(m, other.lane, other.thumb, "tap"); lastDoubleBar = m.bar; }
    }
  });
  return notes;
}

/* ------------------------------------------------------------------ */
/* Street stage: only the first part of the song                       */
/* ------------------------------------------------------------------ */

export const STREET_SECONDS = 20;

/**
 * The first part of a song, up to about `seconds`: verse and the start of the first chorus, cut on
 * a bar line. The times stay the same, so the same player can play it.
 */
export function firstPart(song: SongData, seconds = STREET_SECONDS): SongData {
  const bar = song.beat * 4;
  const chorus = song.sections.find((s) => s.id === "chorus");
  // At least two bars of the chorus, never past its end.
  const min = chorus ? Math.min(chorus.end, chorus.start + bar * 2) : 0;
  const max = chorus ? chorus.end : song.duration;
  const end = Math.min(max, song.duration, Math.max(min, Math.round(seconds / bar) * bar));
  return {
    ...song,
    duration: end,
    sections: song.sections.filter((s) => s.start < end - 1e-6).map((s) => ({ ...s, end: Math.min(s.end, end) })),
    cues: song.cues.filter((c) => c.t < end - 1e-6),
  };
}
