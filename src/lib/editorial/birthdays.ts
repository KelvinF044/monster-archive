import { members } from "../../data/members.ts";
import type { Filters } from "./model.ts";

export const birthdayProfiles = members.map(({ slug, name, birthday }) => ({ slug, name, monthDay: birthday.slice(5) }));
export type BirthdayProfile = (typeof birthdayProfiles)[number];
export type Birthday = BirthdayProfile & { date: string };

const seoulDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

export function birthdayDay(at: Date) {
  return seoulDate.format(at);
}

export function birthdayHighlights(f: Filters, today: string, memberSlug?: string): Birthday[] {
  if (f.view === "history" || f.category || f.era || f.status || (f.view === "upcoming" && f.page > 1)) return [];
  const year = Number(today.slice(0, 4));
  return birthdayProfiles.flatMap(member => {
    if (f.member && member.slug !== memberSlug) return [];
    if (f.q && !`${member.name} DAY aniversário birthday`.toLowerCase().includes(f.q.toLowerCase())) return [];
    const thisYear = `${year}-${member.monthDay}`;
    const date = f.view === "calendar" ? `${f.month.slice(0, 4)}-${member.monthDay}` : thisYear < today ? `${year + 1}-${member.monthDay}` : thisYear;
    return f.view !== "calendar" || date.startsWith(f.month + "-") ? [{ ...member, date }] : [];
  }).sort((a, b) => a.date.localeCompare(b.date));
}
