/**
 * One performance in progress: which notes were hit, held or lost. Pure, driven by the song clock:
 * the screen calls press / release when the player touches a lane and tick once per frame.
 */

import type { Judgement, Lane, StageLevel, StageMode, StageNote, StagePerformance } from "./contract.ts";
import { count, judge, judgeRelease, newTally, performanceOf, type HitWindow, type Tally } from "./judge.ts";

export type NoteState = "coming" | "held" | "hit" | "missed";
export type RunNote = StageNote & { state: NoteState };
/** Something the screen has to show: a judgement on a lane. `tail` = the end of a hold. */
export type RunHit = { lane: Lane; judgement: Judgement; combo: number; kind: StageNote["kind"]; tail?: boolean; auto?: boolean };

export type Run = {
  notes: RunNote[];
  tally: Tally;
  auto: boolean;
  press: (lane: Lane, t: number) => RunHit | null;
  release: (lane: Lane, t: number) => RunHit | null;
  tick: (t: number) => RunHit[];
  /** From here on the notes play themselves and the result is the automatic one. */
  goAuto: () => void;
  result: () => StagePerformance;
};

export function createRun(chart: StageNote[], windows: [HitWindow, HitWindow, HitWindow], mode: StageMode, level: StageLevel): Run {
  const notes: RunNote[] = chart.map((n) => ({ ...n, state: "coming" }));
  const tally = newTally();
  const endOf = (n: RunNote) => n.t + (n.dur ?? 0);

  const land = (n: RunNote, judgement: Judgement, tail = false): RunHit => {
    if (!run.auto) count(tally, judgement);
    return { lane: n.lane, judgement, combo: tally.combo, kind: n.kind, ...(tail ? { tail } : {}), ...(run.auto ? { auto: true } : {}) };
  };
  /** A hold whose head was lost has nothing left to win: its end is lost with it. */
  const lose = (n: RunNote) => {
    n.state = "missed";
    const hit = land(n, "miss");
    if (n.dur) count(tally, "miss");
    return hit;
  };

  const run: Run = {
    notes, tally, auto: mode === "auto",
    press(lane, t) {
      if (run.auto) return null;
      // Always the oldest note still open in the lane.
      const n = notes.find((x) => x.lane === lane && x.state === "coming" && t - x.t <= windows[lane].good);
      const j = n ? judge(t - n.t, windows[lane]) : null;
      if (!n || !j) return null;
      n.state = n.dur ? "held" : "hit";
      return land(n, j);
    },
    release(lane, t) {
      const n = notes.find((x) => x.lane === lane && x.state === "held");
      if (!n || run.auto) return null;
      const j = judgeRelease(t - endOf(n), windows[lane]);
      n.state = j === "miss" ? "missed" : "hit";
      return land(n, j, true);
    },
    tick(t) {
      const hits: RunHit[] = [];
      for (const n of notes) {
        if (n.t > t + 0.001) break;
        if (n.state === "held" && t >= endOf(n)) { n.state = "hit"; hits.push(land(n, "perfect", true)); }
        if (n.state !== "coming") continue;
        if (run.auto) { n.state = n.dur ? "held" : "hit"; hits.push(land(n, "perfect")); }
        else if (t - n.t > windows[n.lane].good) hits.push(lose(n));
      }
      return hits;
    },
    goAuto() { run.auto = true; },
    result: () => performanceOf(tally, run.auto ? "auto" : "play", level),
  };
  return run;
}
