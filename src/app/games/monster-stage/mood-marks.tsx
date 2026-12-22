import type { CSSProperties, ReactNode } from "react";

import type { Look } from "./engine";
import type { Expression } from "./expressions";
import { FACE_BOX } from "./face-box";
import { sparklePath } from "./icons";
import { faceOf } from "./portrait";

/**
 * Small comic marks beside the head (package P3): hearts, sparkles, a drop with a sleepy z, a little rain
 * cloud. Ink line and flat colour, like the icons. For big pictures only: under about 8rem of height they
 * are noise. Put it in a box with the shape of the whole portrait (448x608), over a `crop="full"` one.
 *
 * Each mark is a box that moves with a still drawing inside (transform and opacity only, game.css).
 */
const INK = "#2a1636";

type Mark = { /** From the middle of the face, in half faces. */ x: number; y: number; size: number; move: string; delay?: number; tilt?: number; view: string; art: ReactNode };

const Z = <path d="M7 8H17L7 18H17" fill="none" stroke={INK} strokeWidth="6.4" strokeLinejoin="round" strokeLinecap="round" />;
const MARKS: Record<Exclude<Expression, "normal">, Mark[]> = {
  happy: [
    { x: 1.32, y: -0.72, size: 0.62, tilt: 14, move: "ms-comic-beat", view: "0 0 24 24", art: <><path d="M12 20.5C4 14.5 2.6 10.6 3.6 7.6 4.8 4.2 9.4 3.8 12 7.6 14.6 3.8 19.2 4.2 20.4 7.6 21.4 10.6 20 14.5 12 20.5Z" fill="#ff5fa2" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" /><path d="M6.6 8.6Q7.2 6.9 8.8 6.8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></> },
    { x: 1.72, y: -1.22, size: 0.34, tilt: -10, delay: 0.5, move: "ms-comic-beat", view: "0 0 24 24", art: <path d="M12 20.5C4 14.5 2.6 10.6 3.6 7.6 4.8 4.2 9.4 3.8 12 7.6 14.6 3.8 19.2 4.2 20.4 7.6 21.4 10.6 20 14.5 12 20.5Z" fill="#ff8fc0" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" /> },
  ],
  excited: [
    { x: 1.38, y: -0.86, size: 0.78, move: "ms-comic-glow", view: "0 0 24 24", art: <path d={sparklePath(12, 12, 10.4)} fill="#ffe27a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" /> },
    { x: 1.78, y: -0.32, size: 0.4, delay: 0.7, move: "ms-comic-glow", view: "0 0 24 24", art: <path d={sparklePath(12, 12, 10)} fill="#ffb3d6" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /> },
    { x: -1.42, y: -0.98, size: 0.52, delay: 1.2, move: "ms-comic-glow", view: "0 0 24 24", art: <path d={sparklePath(12, 12, 10.2)} fill="#fff6cf" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /> },
  ],
  tired: [
    { x: 1.02, y: -0.5, size: 0.5, move: "ms-comic-drop", view: "0 0 24 24", art: <><path d="M12 2.6C15.6 8 18.4 11.6 18.4 15.4A6.4 6.4 0 0 1 5.6 15.4C5.6 11.6 8.4 8 12 2.6Z" fill="#8fd8ff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /><path d="M8.6 15.4Q8.8 18 11 18.7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></> },
    { x: 1.36, y: -1, size: 0.44, tilt: -8, move: "ms-comic-puff", view: "2 3 20 20", art: <>{Z}<path d="M7 8H17L7 18H17" fill="none" stroke="#cfc3ff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></> },
    { x: 1.72, y: -1.34, size: 0.6, tilt: 6, delay: 0.9, move: "ms-comic-puff", view: "2 3 20 20", art: <>{Z}<path d="M7 8H17L7 18H17" fill="none" stroke="#e9e2ff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></> },
  ],
  sad: [
    { x: 1.3, y: -1.02, size: 1.05, move: "ms-comic-hang", view: "0 0 32 30", art: <><path d="M8.6 18.4A5.6 5.6 0 0 1 8.4 7.4 7.4 7.4 0 0 1 22 5.8 6.4 6.4 0 0 1 24.6 18.4Z" fill="#8d93b8" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" /><path d="M8.2 11.2Q9 9.2 11 9.4M13 7.6Q15 5.2 17.8 6.2" fill="none" stroke="#d3d8f2" strokeWidth="1.6" strokeLinecap="round" /></> },
    { x: 1.3, y: -0.42, size: 0.72, move: "ms-comic-rain", view: "0 0 24 14", art: <path d="M5 2 3.6 7.4M12 3.4 10.6 9.4M19 2 17.6 7.4" fill="none" stroke="#7cc8ff" strokeWidth="2.4" strokeLinecap="round" /> },
  ],
};

export default function MoodMarks({ look, expression, className = "" }: { look: Look; expression: Expression; className?: string }) {
  if (expression === "normal") return null;
  const [x, y, chin] = FACE_BOX[faceOf(look)], r = chin - y;
  return (
    <span aria-hidden="true" data-mark={expression} className={`pointer-events-none absolute inset-0 ${className}`}>
      {MARKS[expression].map((k, i) => {
        // Never outside the picture: some heads are close to the top.
        const w = (k.size * r) / 448, left = Math.min(1 - w * 0.6, Math.max(w * 0.6, (x + k.x * r) / 448)), top = Math.max(0.06, (y + k.y * r) / 608);
        return (
          <i key={i} className="absolute" style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${w * 100}%`, translate: "-50% -50%", rotate: `${k.tilt ?? 0}deg` }}>
            <i className={`block ${k.move}`} style={{ "--d": k.delay ?? 0 } as CSSProperties}><svg viewBox={k.view} className="block h-auto w-full overflow-visible drop-shadow-[0_1px_1px_rgba(255,255,255,0.55)]">{k.art}</svg></i>
          </i>
        );
      })}
    </span>
  );
}
