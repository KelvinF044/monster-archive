import type { CSSProperties } from "react";

import { IconCheck, IconClose, IconDance, IconRap, IconVocal, type IconComponent, type IconProps } from "../icons";
import type { DailySpot, Mark } from "./rules";

/** Light and icon of each place. The three colours are the lanes of the Stage, away from the green, yellow and grey of the answers. */
export const SPOT_LOOK: Record<DailySpot, { colour: string; Icon: IconComponent }> = {
  vocal: { colour: "#ff5fa2", Icon: IconVocal },
  dance: { colour: "#35d0ff", Icon: IconDance },
  rap: { colour: "#b394ff", Icon: IconRap },
};

/** Two arrows crossing: she is in the trio, in another place. */
function IconSwap({ size = 24, strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      <path d="M4 8.5h14M14.5 5 18 8.5 14.5 12M20 15.5H6M9.5 12 6 15.5 9.5 19" />
    </svg>
  );
}

/** Colour, sign and tone of each answer: never the colour alone. */
export const MARK_LOOK: Record<Mark, { colour: string; chip: string; Icon: (p: IconProps) => React.ReactNode }> = {
  right: { colour: "#34d27f", chip: "bg-[#1c9c58] text-white", Icon: IconCheck },
  near: { colour: "#ffc93c", chip: "bg-[#ffc93c] text-[#3a2600]", Icon: IconSwap },
  out: { colour: "#77718c", chip: "bg-[#4a4560] text-[#e7e3f2]", Icon: IconClose },
};

export const light = (colour: string) => ({ "--c": colour }) as CSSProperties;
export const faceUrl = (face: number, cutout = false) => `/games/monster-stage/${cutout ? "cutouts" : "faces"}/f${String(face + 1).padStart(2, "0")}.webp`;
