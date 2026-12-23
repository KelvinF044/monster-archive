/*
 * Search engines and other robots follow every link they find. The filters of the Events calendar make an endless
 * number of addresses (each month, times each category, times each language), and each one is a page the server has
 * to build. On 2026-12-22 robots opened 12,000 calendar pages in a day, up to the year 2150, and used up most of the
 * free processing of the month. Every event, news story and video has its own address in the sitemap, so robots lose
 * nothing by skipping the filtered lists.
 */

// "Cubot" is a phone brand: its owners are people.
const ROBOT = /(?<!cu)bot\b|crawl|spider|slurp|scrapy|headless|facebookexternalhit|meta-external|python-|curl\/|go-http/i;

/** Filters of each page that lists the same content in other ways. */
const FILTERS: Record<string, string[]> = {
  "/schedule": ["view", "month", "category", "era", "member", "status", "q"],
  "/news": ["category", "era", "member", "q"],
  "/on-this-day": ["dia"],
};

const FIRST_MONTH = "2022-12";
const MONTHS_AHEAD = 24;

export const isRobot = (userAgent: string | null) => ROBOT.test(userAgent ?? "");

/** Months the Events calendar opens: from the group's introduction to two years from now. */
export function calendarRange(now: Date) {
  const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + MONTHS_AHEAD, 1));
  return { first: FIRST_MONTH, last: last.toISOString().slice(0, 7) };
}

/**
 * Cleaned query when the address should not be built as asked (path without language), or null when it is fine.
 * Robots go to the page without filters; anyone asking for a month outside the calendar goes to the current one.
 */
export function cleanQuery(path: string, query: URLSearchParams, userAgent: string | null, now: Date): URLSearchParams | null {
  const filters = FILTERS[path];
  if (!filters) return null;
  const clean = new URLSearchParams(query);
  if (isRobot(userAgent)) for (const name of filters) clean.delete(name);
  const month = clean.get("month");
  if (path === "/schedule" && month) {
    const { first, last } = calendarRange(now);
    if (/^\d{4}-\d{2}$/.test(month) && (month < first || month > last)) clean.delete("month");
  }
  return clean.size === query.size ? null : clean;
}
