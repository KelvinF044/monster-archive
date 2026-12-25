import type { Locale } from "@/lib/i18n/config";

import { dateOf, type GameState } from "../engine";
import { isDebuted, launchOf, phase2Goals } from "../launch";
import { MEETING, meetingDone, meetingOf } from "../meeting";
import { phase2EndDay, phase2Over } from "../phase2";

/** Small lines of the agency about the fan club meeting and the end of Fase 2: the card of the goals, the clock, the jobs and the strip of the week. */
export type MeetingLines = {
  mark: string;
  /** A job that would still be going on when the afternoon begins. */
  clash: { short: string; hint: (day: string) => string };
  goal: { opens: (day: string) => string; plan: (day: string) => string; booked: (day: string) => string; open: string; see: string };
  close: { ready: (day: string) => string; left: (n: number, day: string) => string; over: (day: string) => string };
  next: { plan: string; inDays: (days: number) => string; close: (day: string) => string; over: string };
};
const PT: MeetingLines = {
  mark: "Encontro com o fã-clube",
  clash: { short: "É no dia do encontro com os fãs", hint: (d) => `O encontro com o fã-clube é em ${d}, e as sete precisam estar lá. Este trabalho só terminaria depois.` },
  goal: { opens: (d) => `O convite do fã-clube chega em ${d}.`, plan: (d) => `Escolha o programa e reserve o lugar. A data é ${d}.`, booked: (d) => `Reservado para ${d}.`, open: "Montar o encontro", see: "Ver o encontro" },
  close: {
    ready: (d) => `Tudo pronto! A história da Fase 2 termina na noite de ${d}.`,
    left: (n, d) => `${n === 1 ? "Falta 1 meta" : `Faltam ${n} metas`}. A história termina na última noite do mês em que tudo estiver pronto. A próxima chance é ${d}. Não há prazo.`,
    over: (d) => `Fase 2 concluída em ${d}. A Fase 3 está em preparação. Enquanto isso, a agência continua funcionando.`,
  },
  next: { plan: "Montar o encontro com o fã-clube", inDays: (n) => (n <= 0 ? "Encontro com o fã-clube hoje" : n === 1 ? "Encontro com o fã-clube amanhã" : `Encontro com o fã-clube em ${n} dias`), close: (d) => `Final da Fase 2 em ${d}`, over: "Fase 3 em preparação" },
};
const EN: MeetingLines = {
  mark: "Fan club meeting",
  clash: { short: "Clashes with the fan club meeting", hint: (d) => `The fan club meeting is on ${d}, and all seven have to be there. This job would end after it.` },
  goal: { opens: (d) => `The fan club's invitation arrives on ${d}.`, plan: (d) => `Plan the afternoon and book the hall. The date is ${d}.`, booked: (d) => `Booked for ${d}.`, open: "Plan the meeting", see: "See the meeting" },
  close: {
    ready: (d) => `All set! The story of Phase 2 ends on the night of ${d}.`,
    left: (n, d) => `${n} ${n === 1 ? "goal" : "goals"} to go. The story ends on the last night of the month in which everything is done. The next chance is ${d}. There's no deadline.`,
    over: (d) => `Phase 2 was completed on ${d}. Phase 3 is in the works. Until then, the agency keeps running.`,
  },
  next: { plan: "Plan the fan club meeting", inDays: (n) => (n <= 0 ? "Fan club meeting today" : n === 1 ? "Fan club meeting tomorrow" : `Fan club meeting in ${n} days`), close: (d) => `Phase 2 finale on ${d}`, over: "Phase 3 in the works" },
};
export const getMeetingLines = (locale: Locale): MeetingLines => (locale === "pt-BR" ? PT : EN);
export const dayText = (day: number, locale: Locale) => dateOf(day).toLocaleDateString(locale, { day: "numeric", month: "long", timeZone: "UTC" });

/** Under the goal of the meeting: when the invitation comes, or the date. */
export function meetingLine(game: GameState, locale: Locale): string | null {
  const c = getMeetingLines(locale).goal, now = meetingOf(game);
  if (!isDebuted(game) || meetingDone(game)) return null;
  return now ? (now.booked ? c.booked : c.plan)(dayText(now.date, locale)) : c.opens(dayText(Math.max(game.day + 1, launchOf(game)!.day + MEETING.opens), locale));
}
/** What is missing and when the story ends. */
export function closingLine(game: GameState, locale: Locale): string | null {
  const c = getMeetingLines(locale).close, over = phase2Over(game), day = phase2EndDay(game), left = phase2Goals(game).filter((g) => !g.done).length;
  return over !== null ? c.over(dayText(over, locale)) : day === null ? null : left ? c.left(left, dayText(day, locale)) : c.ready(dayText(day, locale));
}
/** What the clock says when the meeting or the end is the next thing. */
export function meetingNext(game: GameState, locale: Locale): string | null {
  const c = getMeetingLines(locale).next, now = meetingOf(game);
  if (!now || meetingDone(game)) return null;
  return now.booked ? c.inDays(now.date - game.day) : c.plan;
}
