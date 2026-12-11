/**
 * Accent colors used by the site design. These are Monster Archive's own visual
 * choices (not official colors from YG or BABYMONSTER). Member accents follow the
 * gradient family each profile already used; eras without an entry get a stable
 * color from the fallback palette.
 */
export const MEMBER_ACCENTS: Record<string, string> = {
  ruka: "#a78bfa",
  pharita: "#fb7185",
  asa: "#818cf8",
  ahyeon: "#f87171",
  rami: "#34d399",
  rora: "#fbbf24",
  chiquita: "#e879f9",
};

export const ERA_ACCENTS: Record<string, string> = {
  "pre-debut": "#a1a1aa",
  "batter-up": "#facc15",
  "stuck-in-the-middle": "#93c5fd",
  sheesh: "#f43f5e",
  forever: "#38bdf8",
  "clik-clak": "#a3e635",
  drip: "#c084fc",
  "love-in-my-heart": "#f9a8d4",
  "really-like-you": "#fda4af",
  "hot-sauce": "#fb923c",
  "we-go-up": "#22d3ee",
  psycho: "#ef4444",
  "supa-dupa-luv": "#f472b6",
  "really-like-you-2026": "#fb7185",
  choom: "#8b5cf6",
  "sugar-honey-ice-tea": "#fcd34d",
  "i-like-it": "#4ade80",
  moon: "#cbd5e1",
  deserve: "#e879f9",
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
