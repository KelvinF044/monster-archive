import { validDate } from "../admin/schedule/model.ts";
import type { Translate } from "../i18n/translate.ts";

export type MomentKind = "release" | "mv" | "win" | "award" | "birthday" | "event" | "news" | "stage" | "video";

export type Moment = {
  id: string;
  kind: MomentKind;
  /** Day it happened (YYYY-MM-DD). */
  date: string;
  titlePt: string;
  titleEn: string;
  /** Birthdays: whose it is, so the sentence can be written in any language. */
  member?: string;
  detailPt?: string | null;
  detailEn?: string | null;
  href: string;
  youtubeId?: string | null;
  thumbnail?: string | null;
};

const ORDER: MomentKind[] = ["birthday", "release", "mv", "win", "award", "event", "news", "stage", "video"];

/** Today for the visitors of the site (most are in Brazil). */
export const archiveToday = (now: Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** "12-22" from the address, or null when it is not a day of the calendar. 2024 was a leap year, so Feb 29 is valid. */
export const parseMonthDay = (value: unknown): string | null =>
  typeof value === "string" && /^\d{2}-\d{2}$/.test(value) && validDate(`2024-${value}`) ? value : null;

/** The day before or after, going around the year. */
export function shiftMonthDay(monthDay: string, days: number): string {
  return new Date(Date.parse(`2024-${monthDay}T00:00:00Z`) + days * 86_400_000).toISOString().slice(5, 10);
}

/** The same day in every year since the group was introduced. */
export function pastDates(monthDay: string, today: string): string[] {
  const dates: string[] = [];
  for (let year = Number(today.slice(0, 4)); year >= 2023; year--) {
    const date = `${year}-${monthDay}`;
    if (date < today && validDate(date)) dates.push(date);
  }
  return dates;
}

/** What happened on that day before today, the most important first. */
export function momentsOn(moments: Moment[], monthDay: string, today: string): Moment[] {
  return moments
    .filter((moment) => moment.date.slice(5) === monthDay && moment.date < today)
    .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.date.localeCompare(a.date) || a.titleEn.localeCompare(b.titleEn));
}

export type ComingDay = { monthDay: string; year: number; count: number; first: Moment };

/** The next days with something big: releases, M/Vs, wins, awards and birthdays. */
export function comingDays(moments: Moment[], monthDay: string, today: string, limit = 6): ComingDay[] {
  const big = new Set<MomentKind>(["birthday", "release", "mv", "win", "award"]);
  const days: ComingDay[] = [];
  for (let step = 1; step <= 365 && days.length < limit; step++) {
    const next = shiftMonthDay(monthDay, step);
    if (next === monthDay) break;
    const found = momentsOn(moments, next, today);
    const first = found.find((moment) => big.has(moment.kind));
    if (first) days.push({ monthDay: next, year: Number(first.date.slice(0, 4)), count: found.length, first });
  }
  return days;
}

/** Years completed on that day of the current year. */
export const yearsAgo = (date: string, today: string) => Number(today.slice(0, 4)) - Number(date.slice(0, 4));

export function yearsLabel(date: string, today: string, t: Translate): string {
  const years = yearsAgo(date, today);
  if (years <= 0) return t("este ano", "this year");
  return (years === 1 ? t("1 ano", "1 year") : t("{years} anos", "{years} years", { years }));
}

export function monthDayLabel(monthDay: string, t: Translate, month: "long" | "short" = "long"): string {
  return new Intl.DateTimeFormat(t.tag, { day: "numeric", month, timeZone: "UTC" }).format(new Date(`2024-${monthDay}T00:00:00Z`));
}

export const momentTitle = (moment: Moment, t: Translate) =>
  moment.member ? t("Aniversário da {name}", "{name}'s birthday", { name: moment.member }) : t.pick({ pt: moment.titlePt, en: moment.titleEn });
