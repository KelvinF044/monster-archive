import { formatMilestone, milestonesBetween, nextMilestone } from "../admin/milestones/format.ts";
import { isBeta } from "../i18n/config.ts";
import type { Translate } from "../i18n/translate.ts";

const DAY = 86_400_000;
/** Further away than this, a date would be a guess and not a forecast. */
const FORECAST_LIMIT_DAYS = 730;

export type Milestone = {
  total: number;
  goal: number;
  missing: number;
  /** Share of the goal already reached, 0 to 100. */
  percent: number;
  /** Days until the goal at the average pace of the last days; null without a pace or when it is too far. */
  days: number | null;
  /** Expected day (YYYY-MM-DD), counted from the day the total was read. */
  date: string | null;
};

/** Average gain per day: the last week when there is one, otherwise the last day. A day without data can stretch the "week". */
export function pacePerDay(gains: { day: number | null; week: number | null }, weekDays = 7) {
  if (gains.week !== null && gains.week > 0) return gains.week / weekDays;
  return gains.day !== null && gains.day > 0 ? gains.day : null;
}

/** The next round number of a song or video (10M, 50M, every 100M, then every 500M after 1B). */
export function milestoneOf(total: number | null, perDay: number | null, readOn: string): Milestone | null {
  if (total === null || total <= 0) return null;
  const goal = nextMilestone(total);
  if (goal === null) return null;
  const missing = goal - total;
  const days = perDay && perDay > 0 ? Math.ceil(missing / perDay) : null;
  const known = days !== null && days <= FORECAST_LIMIT_DAYS ? days : null;
  return {
    total, goal, missing, percent: Math.min(100, (total / goal) * 100), days: known,
    date: known === null ? null : new Date(Date.parse(`${readOn}T00:00:00Z`) + known * DAY).toISOString().slice(0, 10),
  };
}

/** Largest round number passed in the last week, for the "just passed" label. */
export function passedThisWeek(total: number | null, weekGain: number | null) {
  if (total === null || weekGain === null || weekGain <= 0) return null;
  return milestonesBetween(total - weekGain, total).at(-1) ?? null;
}

/** Smallest milestone that sends a notification. */
const NOTIFY_FROM = 100_000_000;

/** Largest round number (100M or more) crossed between two counts, for the notification. */
export function crossedMilestone(previous: number, latest: number) {
  return milestonesBetween(previous, latest).filter((value) => value >= NOTIFY_FROM).at(-1) ?? null;
}

/** Closest first: by expected day when there is a pace, then by how much of the goal is done. */
export function byProximity(a: Milestone, b: Milestone) {
  if (a.days !== null && b.days !== null) return a.days - b.days;
  if (a.days !== null) return -1;
  if (b.days !== null) return 1;
  return b.percent - a.percent;
}

/** "100 milhões" / "100 million" / "1억". */
export function formatGoal(value: number, t: Translate) {
  return isBeta(t.lang) ? new Intl.NumberFormat(t.tag, { notation: "compact" }).format(value) : formatMilestone(value, t.locale);
}

/** "62,4 milhões" / "62.4 million"; whole numbers below one million. */
export function formatMissing(value: number, t: Translate) {
  if (isBeta(t.lang)) return new Intl.NumberFormat(t.tag, { notation: "compact", maximumFractionDigits: 1 }).format(value);
  if (value < 1_000_000) return new Intl.NumberFormat(t.tag).format(value);
  const millions = Math.round(value / 100_000) / 10;
  const text = new Intl.NumberFormat(t.tag, { maximumFractionDigits: 1 }).format(millions);
  return t.pt ? `${text} ${millions < 2 ? "milhão" : "milhões"}` : `${text} million`;
}

/** "Faltam 62,4 milhões" / "62.4 million to go". */
export function formatLeft(value: number, t: Translate) {
  const single = value === 1 || (value >= 1_000_000 && Math.round(value / 100_000) / 10 < 2);
  return t(single ? "Falta {amount}" : "Faltam {amount}", "{amount} to go", { amount: formatMissing(value, t) });
}

/** "em cerca de 24 dias" for the next two months, then only the month: the further, the less exact. */
export function formatForecast(milestone: Pick<Milestone, "days" | "date">, t: Translate) {
  if (milestone.days === null || !milestone.date) return null;
  if (milestone.days <= 60) {
    return milestone.days === 1 ? t("em cerca de 1 dia", "in about 1 day") : t("em cerca de {days} dias", "in about {days} days", { days: milestone.days });
  }
  const month = new Intl.DateTimeFormat(t.tag, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${milestone.date}T00:00:00Z`));
  return t("por volta de {month}", "around {month}", { month });
}
