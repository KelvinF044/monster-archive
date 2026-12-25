import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { CSSProperties } from "react";

import type { Expression } from "../../expressions";
import { EASE } from "../../motion-tokens";
import { BodyArt, reachOf, type Body } from "./body";

/**
 * The people on stage in a scene: who speaks comes forward, the others wait a little in the dark, whoever arrives
 * walks in from a side and whoever leaves walks out. Everybody is measured by the head. Two layouts at once, one for
 * the phone and one for the computer (variables read by .ms-actor in game.css), so nothing is measured by script.
 */
export type Standing = { body: Body; /** Main people of the moment, or the rest of the house behind. */ row: "front" | "back"; expression: Expression; lit: boolean; speaks: boolean };
type Spot = { x: number; y: number; s: number };

/** Places in a row, left to right, in percent of the width. */
const spread = (n: number, i: number, from: number, to: number) => (n === 1 ? 50 : from + ((to - from) * i) / (n - 1));

/** `line`: the seven side by side, everybody the same size (the night they are chosen). */
export function spotsOf(front: number, back: number, phone: boolean, line = false): { front: Spot[]; back: Spot[] } {
  if (line) {
    // Two rows on the phone, one on the computer, and Han Seol closer to us, with her back to the light. `front` = she speaks.
    const at = (n: number): Spot[] => Array.from({ length: n }, (_, i) => {
      const top = Math.ceil(n / 2);
      if (!phone) return { x: spread(n, i, 8, 92), y: front && i === (n - 1) / 2 ? 41 : 44 + (i % 2 ? 6 : 0), s: 0.84 };
      return i < top ? { x: spread(top, i, 13, 87), y: front ? 29 : 35.5, s: front ? 0.46 : 0.5 } : { x: spread(n - top, i - top, 19, 81), y: front ? 44.5 : 55, s: front ? 0.56 : 0.66 };
    });
    return { back: at(back), front: Array.from({ length: front }, () => ({ x: 50, y: phone ? 73 : 74, s: phone ? 0.66 : 0.72 })) };
  }
  const f = Math.max(1, front), size = phone ? (f === 1 ? 1.08 : f === 2 ? 0.92 : f === 3 ? 0.74 : 0.62) : f > 4 ? 0.88 : 1;
  const edge = phone ? (f === 2 ? 26 : f === 3 ? 18 : 14) : f === 2 ? 33 : f === 3 ? 24 : f === 4 ? 17 : 12;
  return {
    front: Array.from({ length: front }, (_, i) => ({ x: spread(f, i, edge, 100 - edge), y: (phone ? 58 : 50) + (f > 3 && i % 2 ? (phone ? -13 : -3) : 0), s: size })),
    back: Array.from({ length: back }, (_, i) => ({ x: phone && f === 1 && back === 3 ? [12, 88, 50][i] : spread(back, i, back === 2 ? 24 : back === 3 ? 15 : 9, back === 2 ? 76 : back === 3 ? 85 : 91), y: (phone ? 34 : 33) + (i % 2 ? 2.5 : 0), s: phone ? (f === 1 ? 0.64 : 0.5) : 0.64 })),
  };
}

export default function Company({ people, line = false, solid = false, dark = false, marks = false }: { people: Standing[]; line?: boolean; /** Nothing to see under Han Seol: no audience stands there. */ solid?: boolean; dark?: boolean; /** Comic marks beside the head of whoever speaks. */ marks?: boolean }) {
  const front = people.filter((p) => p.row === "front"), back = people.filter((p) => p.row === "back");
  const pc = spotsOf(front.length, back.length, false, line), phone = spotsOf(front.length, line ? back.length : Math.min(3, back.length), true, line);
  return (
    <div aria-hidden="true" className="absolute inset-0 [container-type:size]">
      <AnimatePresence>
        {[...back, ...front].map((p) => {
          const list = p.row === "front" ? front : back, i = list.indexOf(p), b = (p.row === "front" ? pc.front : pc.back)[i], a = (p.row === "front" ? phone.front : phone.back)[i] ?? b;
          const right = b.x > 50, grow = p.speaks ? 1.12 : 1, own = reachOf(p.body).toFixed(2);
          // In line the places are free: the crowd, or the row in front, hides where a picture ends.
          const free = line && front.length > 0, k = free ? 40 : own, mk = free || (line && i < Math.ceil(back.length / 2)) ? 40 : own;
          const vars = { "--mx": a.x, "--my": a.y, "--ms": (a.s * grow).toFixed(3), "--x": b.x, "--y": b.y, "--s": (b.s * (p.speaks ? 1.08 : 1)).toFixed(3), "--reach": k, "--mreach": mk } as CSSProperties;
          return (
            <m.span key={p.body.key} data-actor={p.body.key} initial={{ opacity: 0, x: right ? "26vw" : "-26vw" }} animate={{ opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE.out, delay: p.row === "back" ? 0.05 * i : 0 } }} exit={{ opacity: 0, x: right ? "26vw" : "-26vw", transition: { duration: 0.4, ease: EASE.in } }}
              className={`absolute inset-0 block ${!line && p.row === "back" && i > 2 ? "max-sm:hidden" : ""}`} style={{ zIndex: line ? (p.row === "front" ? 5 : i < Math.ceil(back.length / 2) ? 1 : p.speaks ? 4 : i === Math.floor((back.length + Math.ceil(back.length / 2)) / 2) ? 3 : 2) : p.speaks ? 5 : p.row === "front" ? 3 : 1 }}>
              <span className="ms-actor" data-row={p.row} style={vars}>
                <span key={p.speaks ? "speaks" : "waits"} className={`block ${p.speaks ? "ms-stepup" : ""}`}>
                  <span className={`block ${p.speaks ? "ms-breathe" : ""}`} style={{ filter: p.lit ? `brightness(${dark ? 0.94 : 1.03}) drop-shadow(0 0 0.7rem rgba(20,6,50,0.55))` : `brightness(${dark ? 0.5 : 0.6}) saturate(0.9)`, transition: "filter 0.3s" }}>
                    <BodyArt body={p.body} expression={p.expression} marks={marks && p.speaks} />
                  </span>
                </span>
              </span>
            </m.span>
          );
        })}
      </AnimatePresence>
      {/* On the phone each row comes out of the dark, so no picture shows where it ends. */}
      {line && !front.length ? <i className="absolute inset-x-0 bottom-0 top-[42%] z-[1] bg-[linear-gradient(transparent,rgba(12,14,44,0.95)_26%)] lg:hidden" /> : null}
      {line && front.length ? <><i className="absolute inset-x-0 bottom-0 top-[33%] z-[1] bg-[linear-gradient(transparent,rgba(20,9,44,0.94)_18%,rgba(20,9,44,0.94)_40%,transparent_60%)] lg:hidden" /><i className="absolute inset-x-0 bottom-0 top-[50%] z-[2] bg-[linear-gradient(transparent,rgba(20,9,44,0.97)_17%,rgba(20,9,44,0.9)_30%,transparent_46%)] lg:hidden" />{solid ? <i className="absolute inset-x-0 bottom-0 top-[62%] z-[2] bg-[linear-gradient(transparent,rgba(20,9,44,0.96)_14%)] lg:hidden" /> : null}</> : null}
    </div>
  );
}
