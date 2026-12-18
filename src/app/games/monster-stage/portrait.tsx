import { FACE_COUNT, type Look, type TeacherRole } from "./engine";

/**
 * Anime-style portraits: original illustrations made for this game (fictional people), stored in
 * /public/games/monster-stage/faces. Each trainee keeps the same picture for the whole save.
 * The colour lists below are still used for small details (badges, dots in the building).
 */

export const SKIN = ["#fde3d0", "#f6d1b5", "#eebf9c", "#d9a27c", "#b97c58"];
export const HAIR = ["#1c1820", "#3a2a24", "#6b4630", "#a8714a", "#e7c27d", "#f1e3c8", "#7d4ca8", "#d75a8e", "#3f6fb5", "#c2343c"];

/** Fixed look for the mentor character (former singer, now the agency's adviser). */
export const MENTOR_LOOK: Look = { skin: 1, hair: 0, hairStyle: 4, bangs: 1, eyes: 1, outfit: 2, accessory: 2 };

/** Saves made before the illustrated portraits get a stable picture from their old look. */
export function faceOf(look: Look) {
  if (look.face !== undefined) return look.face % FACE_COUNT;
  return (look.skin * 131 + look.hair * 31 + look.hairStyle * 7 + look.outfit * 3 + look.eyes) % FACE_COUNT;
}

export function portraitSrc(look: Look | "mentor" | "rival" | TeacherRole, cutout = false) {
  const dir = `/games/monster-stage/${cutout ? "cutouts" : "faces"}`;
  if (look === "mentor") return `${dir}/mentor.webp`;
  if (look === "rival") return "/games/monster-stage/faces/rival.webp";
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
};

export default function Portrait({ look, className = "", title, crop = "bust", cutout = false }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small local illustrations, many per screen
    <img
      src={portraitSrc(look, cutout)}
      alt={title ?? ""}
      title={title}
      draggable={false}
      decoding="async"
      className={`object-cover ${crop === "bust" ? "object-[50%_22%]" : "object-top"} ${className}`}
    />
  );
}
