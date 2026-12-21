/** Seasonal themes that switch on and off by themselves, by the calendar date in Brasília. */
export type Season = "christmas";

export const SEASON_COOKIE = "ma-season";

/** Inclusive date windows in America/Sao_Paulo (YYYY-MM-DD). */
const SEASONS: { id: Season; from: string; to: string }[] = [
  { id: "christmas", from: "2026-12-20", to: "2026-12-26" },
];

const brasilia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });

/** The season active at `now`, or null. `override` ("christmas" | "off") is only honored outside production. */
export function activeSeason(now: Date, override?: string | null): Season | null {
  if (override === "off") return null;
  if (override && SEASONS.some((season) => season.id === override)) return override as Season;
  const day = brasilia.format(now);
  return SEASONS.find((season) => day >= season.from && day <= season.to)?.id ?? null;
}

/** Pages that never get a seasonal theme. */
export function seasonExcluded(pathname: string) {
  return /^\/(admin|games)(\/|$)/.test(pathname);
}
