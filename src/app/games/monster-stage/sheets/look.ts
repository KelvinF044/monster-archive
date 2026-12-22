import type { RoomKey } from "../agency/room-life";
import type { Attr, TeacherRole } from "../engine";
import type { StaffRole, WorkId } from "../facilities";
import { ACTIVITY_ICONS, IconBoard, IconFaders, IconHanger, IconJobs, IconPhone, IconRest, IconTrainees, IconWhistle, type IconComponent } from "../icons";
import type { PlanBlock } from "../routine";

/** Pictures, colours and icons shared by the windows of package P2. */

const DIR = "/games/monster-stage/rooms";
export const roomUrl = (name: string) => `url(${DIR}/${name}.webp)`;

/** The picture behind each practice room and each renovation. */
export const ROOM_PICTURE: Record<TeacherRole, RoomKey> = { dance: "practice", vocal: "vocal", rap: "rap" };
export const WORK_PICTURE: Record<WorkId, RoomKey> = { cafe: "cafe", dorm: "dorm", studio: "studio", "practice-dance": "practice", "practice-vocal": "vocal", "practice-rap": "rap" };

/** One colour per trainee, the same in every window (map of harmony, waves, planner). */
const COLOURS = ["#ff5fa2", "#ffb648", "#5fd4ff", "#b394ff", "#7ee787", "#ff8a5c", "#f7e463", "#63e6d0", "#ee8bff", "#9ab6ff"];
export const colourOf = (index: number) => COLOURS[((index % COLOURS.length) + COLOURS.length) % COLOURS.length];

export type BlockKind = PlanBlock["kind"];
export const BLOCK_KINDS: BlockKind[] = ["train", "group", "class", "job", "rest"];
/** Stickers on paper: light card, dark ink, always with an icon and a word (never colour alone). */
export const BLOCK_LOOK: Record<BlockKind, { paper: string; ink: string; edge: string; Icon: IconComponent }> = {
  train: { paper: "#ddd0ff", ink: "#4a1d96", edge: "#a98bff", Icon: ACTIVITY_ICONS.vocal },
  group: { paper: "#ffc6df", ink: "#970f4f", edge: "#ff6fae", Icon: IconTrainees },
  class: { paper: "#bfe5ff", ink: "#0a4f7d", edge: "#54b6ee", Icon: IconBoard },
  job: { paper: "#ffe08f", ink: "#7a4300", edge: "#f0ab1e", Icon: IconJobs },
  rest: { paper: "#c5f2d7", ink: "#0f5b36", edge: "#4fc98a", Icon: IconRest },
};
/** The picture on a sticker: the skill she works on, or the block itself. */
export const blockIcon = (b: PlanBlock): IconComponent => ("attr" in b ? ACTIVITY_ICONS[b.attr as Attr] : BLOCK_LOOK[b.kind].Icon);

export const ROLE_LOOK: Record<StaffRole, { colour: string; deep: string; Icon: IconComponent }> = {
  choreographer: { colour: "#ff6fae", deep: "#5a1140", Icon: IconWhistle },
  producer: { colour: "#9d8bff", deep: "#2a1a6e", Icon: IconFaders },
  stylist: { colour: "#ffb648", deep: "#6b3a0c", Icon: IconHanger },
  social: { colour: "#4fd3ec", deep: "#0d4a63", Icon: IconPhone },
};
