export const rooms = ["office", "studio"] as const;
export type StageRoom = typeof rooms[number];

export const roomBackgrounds = {
  office: "/monster-stage/office-pixel.webp",
  studio: "/monster-stage/recording-studio.webp",
} satisfies Record<StageRoom, string>;
