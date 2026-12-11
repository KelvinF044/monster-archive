export type GapTab = "links" | "members" | "eras" | "status";

export const isGapTab = (value: unknown): value is GapTab =>
  value === "links" || value === "members" || value === "eras" || value === "status";
