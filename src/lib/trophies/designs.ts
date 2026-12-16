/**
 * The site's own trophy drawings. They are stylised, game-like objects that
 * evoke each award (shape and colours) without copying the official trophy.
 */
export type TrophyShape = "cup" | "figure" | "cube" | "disc" | "crystal" | "star" | "record" | "pillar" | "play" | "gem";
export type TrophyKind = "music_show" | "award" | "certification" | "honor";

export type TrophyDesign = {
  key: string;
  label: string;
  kind: TrophyKind;
  shape: TrophyShape;
  /** Main metal: light, mid and dark tones. */
  metal: [string, string, string];
  /** Accent colour for the emblem or gem. */
  accent: string;
  /** Up to 3 characters engraved on the trophy. */
  mark: string;
};

const GOLD: [string, string, string] = ["#fff3b0", "#f3c34c", "#a86b12"];
const SILVER: [string, string, string] = ["#ffffff", "#c9ced8", "#6b7280"];
const PLATINUM: [string, string, string] = ["#f5f7ff", "#b9c3e0", "#5b6788"];
const ROSE: [string, string, string] = ["#ffe1ec", "#f58fb5", "#9d2f63"];
const CRYSTAL: [string, string, string] = ["#f2fbff", "#9fdcf5", "#3a7ea6"];

export const TROPHY_DESIGNS: TrophyDesign[] = [
  { key: "m_countdown", label: "M Countdown", kind: "music_show", shape: "cup", metal: GOLD, accent: "#8b5cf6", mark: "M" },
  { key: "music_bank", label: "Music Bank", kind: "music_show", shape: "cup", metal: SILVER, accent: "#38bdf8", mark: "MB" },
  { key: "inkigayo", label: "Inkigayo", kind: "music_show", shape: "crystal", metal: CRYSTAL, accent: "#facc15", mark: "SBS" },
  { key: "music_core", label: "Music Core", kind: "music_show", shape: "cup", metal: ROSE, accent: "#f97316", mark: "MC" },
  { key: "show_champion", label: "Show Champion", kind: "music_show", shape: "star", metal: GOLD, accent: "#ef4444", mark: "SC" },
  { key: "the_show", label: "The Show", kind: "music_show", shape: "pillar", metal: SILVER, accent: "#ec4899", mark: "TS" },
  { key: "kpop_up", label: "K-POP UP (ENA)", kind: "music_show", shape: "cup", metal: SILVER, accent: "#22c55e", mark: "UP" },
  { key: "music_show", label: "Music show (other)", kind: "music_show", shape: "cup", metal: GOLD, accent: "#a855f7", mark: "1" },
  { key: "mama", label: "MAMA Awards", kind: "award", shape: "cube", metal: GOLD, accent: "#7a4b0c", mark: "MA" },
  { key: "mma", label: "Melon Music Awards", kind: "award", shape: "crystal", metal: CRYSTAL, accent: "#22c55e", mark: "MMA" },
  { key: "gda", label: "Golden Disc Awards", kind: "award", shape: "disc", metal: GOLD, accent: "#78350f", mark: "GD" },
  { key: "sma", label: "Seoul Music Awards", kind: "award", shape: "crystal", metal: CRYSTAL, accent: "#8b5cf6", mark: "SMA" },
  { key: "circle", label: "Circle Chart Music Awards", kind: "award", shape: "disc", metal: SILVER, accent: "#0ea5e9", mark: "C" },
  { key: "kgma", label: "Korea Grand Music Awards", kind: "award", shape: "pillar", metal: GOLD, accent: "#dc2626", mark: "KG" },
  { key: "asian_pop", label: "Asian Pop Music Awards", kind: "award", shape: "star", metal: SILVER, accent: "#f43f5e", mark: "AP" },
  { key: "d_awards", label: "D Awards", kind: "award", shape: "pillar", metal: SILVER, accent: "#a3a3a3", mark: "D" },
  { key: "brand", label: "Brand awards", kind: "award", shape: "star", metal: GOLD, accent: "#7c3aed", mark: "★" },
  { key: "award", label: "Award (other)", kind: "award", shape: "star", metal: GOLD, accent: "#8b5cf6", mark: "" },
  { key: "circle_platinum", label: "Circle Chart – Platinum", kind: "certification", shape: "record", metal: PLATINUM, accent: "#cbd5e1", mark: "P" },
  { key: "circle_double_platinum", label: "Circle Chart – 2x Platinum", kind: "certification", shape: "record", metal: PLATINUM, accent: "#e0e7ff", mark: "2xP" },
  { key: "riaj_gold", label: "RIAJ – Gold (Japan)", kind: "certification", shape: "record", metal: GOLD, accent: "#fde68a", mark: "G" },
  { key: "riaj_platinum", label: "RIAJ – Platinum (Japan)", kind: "certification", shape: "record", metal: PLATINUM, accent: "#e0e7ff", mark: "P" },
  { key: "certification", label: "Certification (other)", kind: "certification", shape: "record", metal: GOLD, accent: "#fde68a", mark: "" },
  { key: "yt_silver", label: "YouTube – 100K (Silver)", kind: "honor", shape: "play", metal: SILVER, accent: "#ff0033", mark: "" },
  { key: "yt_gold", label: "YouTube – 1M (Gold)", kind: "honor", shape: "play", metal: GOLD, accent: "#ff0033", mark: "" },
  { key: "yt_diamond", label: "YouTube – 10M (Diamond)", kind: "honor", shape: "gem", metal: CRYSTAL, accent: "#ff0033", mark: "" },
  { key: "sales_million", label: "Million seller", kind: "honor", shape: "record", metal: GOLD, accent: "#fde68a", mark: "1M" },
  { key: "honor", label: "Milestone (other)", kind: "honor", shape: "star", metal: SILVER, accent: "#8b5cf6", mark: "" },
];

const BY_KEY = new Map(TROPHY_DESIGNS.map((design) => [design.key, design]));
const FALLBACK: Record<TrophyKind, string> = { music_show: "music_show", award: "award", certification: "certification", honor: "honor" };

export function trophyDesign(key: string, kind: TrophyKind): TrophyDesign {
  return BY_KEY.get(key) ?? BY_KEY.get(FALLBACK[kind])!;
}

export const isTrophyKind = (value: unknown): value is TrophyKind =>
  value === "music_show" || value === "award" || value === "certification" || value === "honor";
