import { useEffect, useState } from "react";

import type { Concept } from "./debut";
import type { Look, TeacherRole } from "./engine";
import { expressionSrc, NO_EXPRESSION, type Expression } from "./expressions";
import { faceOf } from "./face";

export { faceOf };

/**
 * Anime-style portraits: original illustrations made for this game (fictional people), stored in
 * /public/games/monster-stage/faces. Each trainee keeps the same picture for the whole save.
 * The colour lists below are still used for small details (badges, dots in the building).
 */

export const SKIN = ["#fde3d0", "#f6d1b5", "#eebf9c", "#d9a27c", "#b97c58"];
export const HAIR = ["#1c1820", "#3a2a24", "#6b4630", "#a8714a", "#e7c27d", "#f1e3c8", "#7d4ca8", "#d75a8e", "#3f6fb5", "#c2343c"];

/** Fixed look for the mentor character (former singer, now the agency's adviser). */
export const MENTOR_LOOK: Look = { skin: 1, hair: 0, hairStyle: 4, bangs: 1, eyes: 1, outfit: 2, accessory: 2 };

/** `outfit` (Fase 2): the same picture in the stage clothes of a concept, always without background. Only the trainees have it. */
export function portraitSrc(look: Look | "mentor" | "rival" | TeacherRole, cutout = false, outfit?: Concept) {
  if (outfit && typeof look !== "string") return `/games/monster-stage/outfits/${outfit}/f${String(faceOf(look) + 1).padStart(2, "0")}.webp`;
  const dir = `/games/monster-stage/${cutout ? "cutouts" : "faces"}`;
  if (look === "mentor") return `${dir}/mentor.webp`;
  if (look === "rival") return `${dir}/rival.webp`;
  if (typeof look === "string") return `${dir}/t-${look}.webp`;
  return `${dir}/f${String(faceOf(look) + 1).padStart(2, "0")}.webp`;
}

type Props = {
  look: Look | "mentor" | "rival" | TeacherRole;
  className?: string;
  title?: string;
  /** "bust" crops to head and shoulders (lists); "full" shows the whole picture (cards, scenes). */
  crop?: "bust" | "full";
  /** Transparent background version, for standees inside the building. */
  cutout?: boolean;
  /** How she looks today (trainees only). Without it: the picture as it was painted. */
  expression?: Expression;
  /** Fase 2: in the stage clothes of this concept (transparent, like `cutout`). The expressions still fit. */
  outfit?: Concept;
};

export default function Portrait({ expression, ...props }: Props) {
  const { look, className = "", title, crop = "bust", cutout = false, outfit } = props;
  if (expression && typeof look !== "string") return <Face {...props} face={faceOf(look)} expression={expression} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small local illustrations, many per screen
    <img
      src={portraitSrc(look, cutout, outfit)}
      alt={title ?? ""}
      title={title}
      draggable={false}
      decoding="async"
      className={`object-cover ${crop === "bust" ? "object-[50%_22%]" : "object-top"} ${className}`}
    />
  );
}

/** Pictures already in the browser: their expression can come at once. */
const LOADED = new Set<string>();

/**
 * One element, two pictures: the face is the background and never changes, the expression is the image over
 * it. So a new mood never flashes (while it loads she keeps her usual face), and masks, filters and sizes
 * given in `className` count for both. The expression waits for the face: no eyes floating on nothing.
 */
function Face({ look, className = "", title, crop = "bust", cutout = false, outfit, face, expression }: Props & { face: number; expression: Expression }) {
  const src = portraitSrc(look, cutout, outfit);
  const [ready, setReady] = useState<string | null>(LOADED.has(src) ? src : null);
  useEffect(() => {
    if (ready === src) return;
    let gone = false;
    const img = new Image();
    img.onload = () => { LOADED.add(src); if (!gone) setReady(src); };
    img.src = src;
    return () => { gone = true; };
  }, [ready, src]);
  const whole = className.includes("!object-contain"), low = className.includes("!object-bottom");
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small local illustrations, many per screen
    <img
      src={ready === src ? expressionSrc(face, expression) : NO_EXPRESSION}
      alt={title ?? ""}
      title={title}
      data-expression={expression}
      draggable={false}
      decoding="sync"
      onError={(e) => { e.currentTarget.src = NO_EXPRESSION; }}
      style={{ backgroundImage: `url(${src})`, backgroundRepeat: "no-repeat", backgroundSize: whole ? "contain" : "cover", backgroundPosition: low ? "50% 100%" : crop === "bust" ? "50% 22%" : "50% 0" }}
      className={`object-cover ${crop === "bust" ? "object-[50%_22%]" : "object-top"} ${className}`}
    />
  );
}
