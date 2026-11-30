import { members } from "../../data/members.ts";
import type { Filters } from "./model.ts";

export const birthdayProfiles = members.map(({ slug, name, birthday }) => ({ slug, name, monthDay: birthday.slice(5), birthYear: Number(birthday.slice(0, 4)) }));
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

export type Celebration = {
  kind: "birthday" | "debut";
  slug: string;
  name: string;
  date: string;
  years: number;
  memberSlugs: string[];
};

// April 1 marks BABYMONS7ER and the official debut with all seven members.
export const fullGroupDebut = { date: "2024-04-01", source: "https://www.ygfamily.com/en/news/report/5875" };

export function scheduleCelebrations(f: Filters, today: string, memberSlug?: string): Celebration[] {
  const birthdays: Celebration[] = birthdayHighlights(f, today, memberSlug).map(member => ({
    slug: member.slug,
    name: member.name,
    date: member.date,
    kind: "birthday" as const,
    years: Number(member.date.slice(0, 4)) - member.birthYear,
    memberSlugs: [member.slug],
  })).filter(member => member.years > 0);
  if (f.view === "history" || f.category || f.era || f.status || f.member || (f.view === "upcoming" && f.page > 1)) return birthdays;
  if (f.q && !"babymonster debut estreia aniversário anniversary sete seven".includes(f.q.toLowerCase())) return birthdays;
  const year = Number((f.view === "calendar" ? f.month : today).slice(0, 4));
  const monthDay = fullGroupDebut.date.slice(5);
  const anniversary = `${year}-${monthDay}`;
  const date = f.view === "upcoming" && anniversary < today ? `${year + 1}-${monthDay}` : anniversary;
  if (date <= fullGroupDebut.date || (f.view === "calendar" && !date.startsWith(f.month + "-"))) return birthdays;
  return [...birthdays, { kind: "debut" as const, slug: "babymonster-debut", name: "BABYMONSTER", date,
    years: Number(date.slice(0, 4)) - 2024, memberSlugs: birthdayProfiles.map(member => member.slug),
  }].sort((a, b) => a.date.localeCompare(b.date));
}
