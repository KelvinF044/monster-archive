import type { Translate } from "../i18n/translate.ts";

/** Votes reset with the day in Korea; dates and deadlines are shown in Brasília and Korea time. */

const kstDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

/** Day in Korea ("2026-12-21"), the day daily votes belong to. */
export function kstDay(at: Date) {
  return kstDate.format(at);
}

/** The Korean day before `day` ("2026-12-21" -> "2026-12-20"). */
export function previousDay(day: string) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export type VoteState = "upcoming" | "open" | "closed";

export function voteState(opensAt: string, closesAt: string, now: Date): VoteState {
  const time = now.getTime();
  if (time < new Date(opensAt).getTime()) return "upcoming";
  return time < new Date(closesAt).getTime() ? "open" : "closed";
}

/** "3 dias" / "5 h" / "40 min" until `target` (rounded down; at least 1 minute). */
export function timeLeft(target: string, now: Date, t: Translate) {
  const minutes = Math.max(1, Math.floor((new Date(target).getTime() - now.getTime()) / 60_000));
  if (minutes >= 48 * 60) {
    const days = Math.floor(minutes / (24 * 60));
    return t("{days} dias", "{days} days", { days });
  }
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return t("{hours} h", "{hours} h", { hours });
  }
  return `${minutes} min`;
}

/** Saved "I voted today" marks: campaign id -> last Korean day marked and days in a row. */
export type VoteMarks = Record<string, { day: string; streak: number }>;

/** Marks (or unmarks) today's vote, keeping the streak of consecutive Korean days. */
export function toggleMark(marks: VoteMarks, id: string, today: string): VoteMarks {
  const current = marks[id];
  const next = { ...marks };
  if (current?.day === today) {
    // Undo today's mark: back to the streak that ended yesterday, if any.
    if (current.streak > 1) next[id] = { day: previousDay(today), streak: current.streak - 1 };
    else delete next[id];
    return next;
  }
  const streak = current?.day === previousDay(today) ? current.streak + 1 : 1;
  next[id] = { day: today, streak };
  return next;
}

/** Days in a row still alive today (marked today or yesterday), else 0. */
export function liveStreak(marks: VoteMarks, id: string, today: string) {
  const mark = marks[id];
  if (!mark) return 0;
  return mark.day === today || mark.day === previousDay(today) ? mark.streak : 0;
}

const kstParts = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

/** ISO time -> "2026-12-18T11:00" in Korea time (admin form inputs; award rules are published in KST). */
export function toKstInput(iso: string) {
  return kstParts.format(new Date(iso)).replace(" ", "T");
}

/** "2026-12-18T11:00" read as Korea time -> ISO, or null when invalid. */
export function fromKstInput(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+09:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
