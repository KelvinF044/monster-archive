import type { CSSProperties } from "react";

import type { Concept } from "../../debut";
import type { Expression } from "../../expressions";
import { FACE_BOX } from "../../face-box";
import Portrait from "../../portrait";
import { lookOf } from "../phone/data";

/** Where the middle of her face really is, as a CSS length from the top (see `Person`). */
export const faceTop = (face: number, y: number, half: string) => {
  const [, fy, chin] = FACE_BOX[face] ?? FACE_BOX[0];
  return `max(${y}cqh, calc(100cqh - ${half} * ${((600 - fy) / (chin - fy)).toFixed(3)}))`;
};

/**
 * One of us in a scene, measured by her head, so everybody has the same size whatever the framing of her illustration.
 * The parent is a size container. `x`, `y`: middle of the face in percent; `half`: half of its height, a CSS length.
 * She always runs out of the picture at the bottom, unless `loose`.
 */
export default function Person({ face, expression = "normal", x = 50, y = 42, half = "min(13cqh, 17cqw)", className = "", move = "", loose = false, name, style, outfit }: {
  face: number; expression?: Expression; x?: number; y?: number; half?: string; className?: string; move?: string; loose?: boolean; name?: string; style?: CSSProperties; /** Fase 2: in the stage clothes of this concept. */ outfit?: Concept;
}) {
  const [fx, fy, chin] = FACE_BOX[face] ?? FACE_BOX[0], k = 1 / (chin - fy);
  const top = `calc(${y}cqh - var(--h) * ${(fy * k).toFixed(3)})`;
  return (
    <span className={`absolute block ${className}`} style={{ "--h": half, width: `calc(var(--h) * ${(448 * k).toFixed(3)})`, aspectRatio: "448 / 608", left: `calc(${x}cqw - var(--h) * ${(fx * k).toFixed(3)})`, top: loose ? top : `max(${top}, calc(100cqh - var(--h) * ${(600 * k).toFixed(3)}))`, ...style } as CSSProperties}>
      <span className={`block h-full w-full ${move}`}><Portrait look={lookOf(face)} crop="full" cutout outfit={outfit} expression={expression} title={name} className="ms-soft-sides h-full w-full !object-contain !object-bottom" /></span>
    </span>
  );
}
