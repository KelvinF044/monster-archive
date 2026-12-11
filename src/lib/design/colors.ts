/**
 * Accent colors used by the site design. These are Monster Archive's own visual
 * choices (not official colors from YG or BABYMONSTER). Eras without an entry get a stable
 * color from the fallback palette.
 */
export const MEMBER_ACCENTS: Record<string, string> = {
  // "Representative Color" listed for each member on Kprofiles (BABYMONSTER members profile).
  ruka: "#3fae6e", // Forest Green
  pharita: "#ff4f7b", // Red-Pink
  asa: "#9d6bff", // Verve Violet
  ahyeon: "#ff8a1f", // Bright Orange
  rami: "#5ec8ff", // Sky Blue
  rora: "#f5e34a", // Lemon Yellow
  chiquita: "#ff3fb4", // Magenta-Pink
};

// Taken from the main visual of each era (official M/V key image), brightened for the dark theme.
export const ERA_ACCENTS: Record<string, string> = {
  "pre-debut": "#7cc4f0",
  "batter-up": "#3b82f6",
  "stuck-in-the-middle": "#8b7fd6",
  sheesh: "#5f9fd6",
  forever: "#e6c48f",
  "clik-clak": "#e5e5e5",
  drip: "#e04fd8",
  "love-in-my-heart": "#d6a77a",
  "really-like-you": "#b799f0",
  "hot-sauce": "#ff4f6d",
  "we-go-up": "#3fb8af",
  psycho: "#e11d48",
  "supa-dupa-luv": "#b8e0f5",
  "really-like-you-2026": "#b799f0",
  choom: "#f472b6",
  "sugar-honey-ice-tea": "#a3c49a",
  "i-like-it": "#ffa45c",
  moon: "#9db7d5",
  deserve: "#f5a524",
};
const FALLBACK = ["#a78bfa", "#f472b6", "#38bdf8", "#34d399", "#fbbf24", "#fb923c", "#e879f9", "#22d3ee"];

export function memberAccent(slug: string | null | undefined) {
  return (slug && MEMBER_ACCENTS[slug]) || "#a78bfa";
}

export function eraAccent(slug: string | null | undefined) {
  if (!slug) return "#a78bfa";
  if (ERA_ACCENTS[slug]) return ERA_ACCENTS[slug];
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return FALLBACK[hash % FALLBACK.length];
}
