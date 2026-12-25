import { useEffect, useRef } from "react";

import { theSeven, type Concept } from "../../debut";
import type { GameState } from "../../engine";
import { FACE_BOX } from "../../face-box";
import { faceOf } from "../../face";
import { FILM_LOOK } from "../../mv/scene/look";
import { paintBack } from "../../mv/scene/back";
import { INK } from "./mv-parts";

/** The seven in their seats, seen from behind. `happy`: the film just ended and nobody sits still. */
export default function Audience({ game, concept, rows, happy = false, className = "" }: { game: GameState; concept: Concept; rows: number[]; happy?: boolean; className?: string }) {
  const seven = theSeven(game), p = FILM_LOOK[concept];
  const from = rows.map((_, r) => rows.slice(0, r).reduce((a, b) => a + b, 0));
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      {rows.map((n, r) => (
        <div key={r} className="absolute inset-x-0 flex justify-center [container-type:size]" style={{ bottom: `${(rows.length - 1 - r) * 34 - 6}%`, height: rows.length > 1 ? "66%" : "100%", zIndex: r, padding: rows.length > 1 && r === 0 ? "0 9%" : undefined }}>
          {seven.slice(from[r], from[r] + n).map((t, i) => (
            <span key={t.id} className="relative block h-full min-w-0 flex-1">
              <span className={`absolute inset-x-0 bottom-0 top-0 block ${happy ? "ms-hop" : "ms-breathe"}`} style={{ animationDelay: `${-((i * 0.37 + r * 0.6) % 2)}s` }}><Back face={faceOf(t.look)} concept={concept} /></span>
              <svg viewBox="0 0 120 110" preserveAspectRatio="none" className="absolute inset-x-[1%] bottom-0 h-[54%] w-[98%]" strokeLinejoin="round"><path d="M6 110V36C6 12 22 4 60 4S114 12 114 36V110Z" fill="#241038" stroke={INK} strokeWidth="5" vectorEffect="non-scaling-stroke" /><path d="M16 110V40C16 22 30 14 60 14S104 22 104 40V110Z" fill={p.shade} opacity="0.75" /><path d="M12 32C16 14 30 8 60 8S104 14 108 32" fill="none" stroke={p.light} strokeWidth="3" opacity="0.75" vectorEffect="non-scaling-stroke" /><path d="M40 20V110M60 16V110M80 20V110" stroke={INK} strokeWidth="2.500" opacity="0.4" vectorEffect="non-scaling-stroke" /></svg>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
export function Back({ face, concept }: { face: number; concept: Concept }) {
  const ref = useRef<HTMLCanvasElement>(null), [fx, fy, chin] = FACE_BOX[face] ?? FACE_BOX[0], k = 17 / (chin - fy);
  useEffect(() => { let gone = false; if (ref.current) void paintBack(ref.current, face, concept, () => gone); return () => { gone = true; }; }, [face, concept]);
  // Everybody by the size of the head, never by the size of the picture.
  return <canvas ref={ref} width={2} height={2} className="absolute left-1/2 block max-w-none" style={{ width: `${448 * k}cqh`, height: `${608 * k}cqh`, marginLeft: `${-fx * k}cqh`, top: `${36 - fy * k}cqh` }} />;
}
