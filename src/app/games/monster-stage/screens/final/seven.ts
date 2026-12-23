import { IconDance, IconFame, IconRap, IconSparkle, IconTrophy, IconVisual, IconVocal, type IconComponent } from "../../icons";
import type { Position } from "../../final";

/** Look of the seven positions, the same on the lineup stage, in the confirmation, on the last screen and on the poster (package P5). */
export const POSITION_LOOK: Record<Position, { Icon: IconComponent; tone: string }> = {
  leader: { Icon: IconTrophy, tone: "#c2410c" }, vocal: { Icon: IconVocal, tone: "#0f766e" }, dance: { Icon: IconDance, tone: "#b4361e" }, rap: { Icon: IconRap, tone: "#15803d" },
  visual: { Icon: IconVisual, tone: "#a21caf" }, center: { Icon: IconFame, tone: "#d81b78" }, maknae: { Icon: IconSparkle, tone: "#4f46e5" },
};
/** Where each one stands, in percent of the stage: phone (2-3-2) and computer (four behind, three in front). `s`: size. */
export const FORMATION: Record<Position, { phone: [x: number, y: number, s: number]; pc: [x: number, y: number, s: number]; front: number }> = {
  rap: { phone: [28, 17, 0.9], pc: [13, 27, 0.92], front: 1 }, dance: { phone: [72, 17, 0.9], pc: [87, 27, 0.92], front: 1 },
  vocal: { phone: [15, 49, 0.95], pc: [38, 25, 0.92], front: 2 }, maknae: { phone: [85, 49, 0.95], pc: [62, 25, 0.92], front: 2 },
  center: { phone: [50, 48, 1.14], pc: [50, 71, 1.12], front: 4 },
  leader: { phone: [29, 82, 0.98], pc: [25, 70, 1], front: 3 }, visual: { phone: [71, 82, 0.98], pc: [75, 70, 1], front: 3 },
};
