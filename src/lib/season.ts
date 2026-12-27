/** Seasonal themes that switch on and off by themselves every year, by the calendar date in Brasília. */

/** Inclusive windows in America/Sao_Paulo (MM-DD). A window may cross the end of the year. */
const WINDOWS = {
  christmas: { from: "12-20", to: "12-26" },
  "new-year": { from: "12-30", to: "01-02" },
} as const;

export type Season = keyof typeof WINDOWS;
const SEASONS = Object.keys(WINDOWS) as Season[];

/** One year's edition of a theme. A choice (switched off, card closed) is only valid for its edition. */
export type Theme = { id: string; season: Season; year: number };

/** Preview/dev only: the theme pinned with ?season=... */
export const SEASON_COOKIE = "ma-season";
/** The edition whose effects this fan switched off, and the one whose Home card they closed. */
export const SEASON_OFF_COOKIE = "ma-season-off";
export const SEASON_CARD_COOKIE = "ma-season-card";

/** Preview/dev only: the New Year theme with "midnight" a few seconds after the page opens, to see the turn of the year. */
export const NEW_YEAR_MIDNIGHT = "new-year-midnight";

const brasilia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });

/** Values accepted by ?season= outside production. */
export function isThemeOverride(value: string | null): value is string {
  return value === "off" || value === NEW_YEAR_MIDNIGHT || SEASONS.some((season) => season === value);
}

function inWindow(season: Season, day: string) {
  const { from, to }: { from: string; to: string } = WINDOWS[season];
  return from <= to ? day >= from && day <= to : day >= from || day <= to;
}

/** "new-year-2027" from Dec 30, 2026 on: a theme that crosses the year is named after the year that begins. */
function themeId(season: Season, date: string) {
  const crosses = WINDOWS[season].from > WINDOWS[season].to;
  return `${season}-${Number(date.slice(0, 4)) + (crosses && date.slice(5) > "06-30" ? 1 : 0)}`;
}

/** Id of the theme active at `now`, or null. `override` is only honored outside production. */
export function activeTheme(now: Date, override?: string | null): string | null {
  if (override === "off") return null;
  const date = brasilia.format(now);
  const pinned = override === NEW_YEAR_MIDNIGHT ? "new-year" : SEASONS.find((season) => season === override);
  const season = pinned ?? SEASONS.find((item) => inWindow(item, date.slice(5)));
  return season ? themeId(season, date) : null;
}

export function readTheme(id: string): Theme {
  return { id, season: id.slice(0, -5) as Season, year: Number(id.slice(-4)) };
}

/** Pages that never get a seasonal theme. */
export function seasonExcluded(pathname: string) {
  return /^\/(admin|games)(\/|$)/.test(pathname);
}
