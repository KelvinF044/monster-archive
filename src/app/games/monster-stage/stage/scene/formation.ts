import type { Fronts, SectionId } from "../contract.ts";

/**
 * Where the seven stand and how they travel (Fase 2). Three in front, one for each lane; four behind, higher and
 * smaller. Every part of the song has its own drawing on the floor and some change it half way: pairs that cross, a fan
 * that opens in the chorus, a triangle in the killing part, one line in the bridge.
 *
 * `x`: 1 is the distance between two people in front. `d`: depth, 0 in front, 1 at the back.
 */
export type Spot = { x: number; d: number };
type Drawing = { front: [Spot, Spot, Spot]; back: [Spot, Spot, Spot, Spot]; /** Who goes where at the back, from left to right. */ who?: [number, number, number, number]; };

const s = (x: number, d: number): Spot => ({ x, d });
const trio = (x: number, d = 0, mid = 0): [Spot, Spot, Spot] => [s(-x, d), s(0, mid), s(x, d)];
const row = (outer: number, inner: number, dOut: number, dIn = 1): [Spot, Spot, Spot, Spot] => [s(-outer, dOut), s(-inner, dIn), s(inner, dIn), s(outer, dOut)];

const DRAWINGS: Record<SectionId | "end", Drawing[]> = {
  intro: [{ front: trio(0.94), back: row(1.48, 0.5, 1) }],
  verse: [{ front: trio(1), back: row(1.55, 0.52, 0.72) }, { front: trio(1), back: row(1.55, 0.52, 0.72), who: [1, 0, 3, 2] }],
  rap: [{ front: trio(0.94), back: [s(-1.5, 1), s(-0.56, 0.86), s(0.5, 1), s(1.42, 0.7)] }, { front: trio(0.94), back: [s(-1.42, 0.7), s(-0.5, 1), s(0.56, 0.86), s(1.5, 1)], who: [2, 3, 0, 1] }],
  pre: [{ front: trio(0.86), back: row(1.22, 0.44, 0.92) }],
  chorus: [{ front: trio(1.06), back: row(2, 0.6, 0.55) }, { front: trio(1), back: row(1.55, 0.52, 0.85), who: [1, 2, 3, 0] }, { front: trio(1.06), back: row(2, 0.6, 0.55), who: [3, 1, 2, 0] }],
  bridge: [{ front: trio(0.7), back: [s(-2.1, 0.24), s(-1.4, 0.2), s(1.4, 0.2), s(2.1, 0.24)] }],
  killing: [{ front: trio(1.02, 0.34, -0.06), back: row(1.56, 0.52, 0.9) }],
  outro: [{ front: trio(0.96), back: row(1.52, 0.5, 0.8) }],
  end: [{ front: trio(1), back: row(1.62, 0.52, 0.8, 1) }],
};
/** Beats that each drawing of a part lasts. */
const TURN = 8;

export type Walker = { x: number; d: number; fromX: number; fromD: number; toX: number; toD: number; at: number; dur: number; /** 0 still, 1 in the middle of the way. */ busy: number };

export function createFormation(count: number, fronts: Fronts, first: [number, number, number], beat: number) {
  const walkers: Walker[] = Array.from({ length: count }, () => ({ x: NaN, d: 1, fromX: 0, fromD: 1, toX: 0, toD: 1, at: 0, dur: 1, busy: 0 }));
  let trioNow = first, key = "";
  const trioOf = (section: SectionId) => fronts[section] ?? first;
  return {
    walkers,
    front: () => trioNow,
    lane: (i: number) => trioNow.indexOf(i),
    /** Call once per frame. `since`: beats since the part began; `tall`: phone, where the four at the back need their own room. */
    step(section: SectionId, since: number, ended: boolean, t: number, tall: boolean, calm: boolean) {
      const list = DRAWINGS[ended ? "end" : section], turn = Math.floor(Math.max(0, since) / TURN) % list.length, now = `${ended ? "end" : section}:${turn}`;
      if (now !== key) {
        const start = key === "";
        key = now;
        if (!ended) trioNow = trioOf(section);
        const plan = list[turn], behind = walkers.map((w, i) => ({ w, i })).filter(({ i }) => !trioNow.includes(i));
        behind.sort((a, b) => (Number.isNaN(a.w.x) ? a.i - b.i : a.w.x - b.w.x));
        const send = (w: Walker, to: Spot, wait: number) => {
          // On a phone the row at the back is narrower, and always all the way behind: every face has its own window.
          let x = to.x, d = to.d;
          if (tall && d > 0.1 && !(section === "killing" && !ended && d < 0.5)) { x = Math.sign(x) * (Math.abs(x) > 1 ? 1.12 : 0.38); d = 1; }
          else if (tall) x = Math.max(-1, Math.min(1, x));
          if (start || calm || Number.isNaN(w.x)) { w.x = w.fromX = w.toX = x; w.d = w.fromD = w.toD = d; w.at = t; w.dur = 0.001; return; }
          const far = Math.abs(x - w.x) + Math.abs(d - w.d);
          w.fromX = w.x; w.fromD = w.d; w.toX = x; w.toD = d; w.at = t + wait * beat; w.dur = Math.max(0.7, Math.min(3.6, 1.7 + far * 0.7) * beat);
        };
        trioNow.forEach((i, l) => { const w = walkers[i]; if (w) send(w, plan.front[l], l === 1 ? 0 : 0.12); });
        // One after the other, like a wave.
        behind.forEach(({ w }, i) => send(w, plan.back[(plan.who ?? [0, 1, 2, 3])[i % 4]], 0.15 + i * 0.16));
      }
      for (const w of walkers) {
        const k = Math.max(0, Math.min(1, (t - w.at) / w.dur)), e = k * k * (3 - 2 * k), bow = Math.sin(k * Math.PI), change = w.toD - w.fromD;
        w.busy = k >= 1 ? 0 : bow;
        // Whoever comes to the front goes around, and whoever leaves steps back first: nobody walks through anybody.
        const side = Math.abs(change) > 0.3 ? Math.sign(w.toX - w.fromX || w.fromX || 1) * (change < 0 ? -0.16 : 0.16) : 0;
        w.x = w.fromX + (w.toX - w.fromX) * e + side * bow;
        w.d = w.fromD + change * (change > 0 ? Math.min(1, e * 1.25) : e) + (Math.abs(change) < 0.3 && Math.abs(w.toX - w.fromX) > 0.7 ? bow * (w.toX > w.fromX ? 0.12 : -0.08) : 0);
      }
    },
  };
}
export type Formation = ReturnType<typeof createFormation>;
