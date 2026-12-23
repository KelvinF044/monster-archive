import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../content/p5-copy";
import type { GameState } from "../engine";
import { debutOf, finalStatus } from "../final";
import { offToday, plotOf, restDaysLeft } from "../plot";

/**
 * Words of package P5 written by the programming team: the setup of the final evaluation, the Goals tab, and the
 * sentences that explain a rule (what is locked and until when, what the fit of the seven is worth). In PT the
 * player has no gender. Labels up to 28 characters, sentences up to 140.
 */
export type P5StageCopy = {
  setup: {
    acts: { solo: string; song: string };
    /** The bar (FINAL_BAR in final.ts), said before anybody sings. */
    bar: string;
    /** From the second try on: how much the bar went down (finalBar). */
    again: (points: number) => string;
    soloHint: string; partHint: string; forecast: string; soloAverage: string; song: string; average: string; line: string;
    harmony: (points: string) => string; fromJob: string; fromJobHint: string;
    recorded: string; strongest: string; auto: string; autoHint: string; judge: string;
  };
  /** What is missing and the countdown are Enredo's (P5Copy.goals); this is the rule and what comes after the seven. */
  goals: { late: string; debut: (date: string) => string; debutIn: (days: number) => string };
  /** What the fit of the seven is worth, and nothing more than that. `fitNow`: with the points of this lineup. */
  fit: { rule: string; points: (n: number) => string; none: string };
  locks: { global: string; globalOpen: string; teacher: (days: number) => string; rest: (days: number) => string; dayOff: string; contract: string };
  /** The next recording, after NOCTYRA took the studio (road.ts: songCost and songDays already count it). */
  nextSong: { discount: (percent: number) => string; days: (n: number) => string };
};

const pt: P5StageCopy = {
  setup: {
    acts: { solo: "Sozinhas", song: "O grupo" },
    bar: "Hoje a banca compara com quem já debutou: as notas são bem mais duras do que na avaliação do mês.",
    again: (n) => `A banca já conhece vocês: hoje cada nota perde ${n} pontos a menos do que na primeira noite.`,
    soloHint: "Cada uma escolhe uma apresentação. As sete melhores notas valem 70% da média.",
    partHint: "Toque numa parte e depois em quem vai cantar.",
    forecast: "Previsão", soloAverage: "As sete melhores", song: "A música", average: "Média prevista", line: "Debut: B",
    harmony: (n) => `A harmonia do grupo já soma ${n} em cada nota.`,
    fromJob: "Veio do trabalho", fromJobHint: "Hoje ninguém falta: quem estava num trabalho veio para a noite e volta amanhã.",
    recorded: "As vozes da gravação", strongest: "As mais fortes hoje", auto: "Deixar com elas", autoHint: "Elas cantam sozinhas e a apresentação vale o meio do caminho.", judge: "Na mesa",
  },
  goals: {
    late: "Se faltar alguma coisa na noite, a Han Seol passa a avaliação para o último dia do mês seguinte.",
    debut: (date) => `Debut em ${date}`, debutIn: (d) => (d === 1 ? "Falta 1 dia para o debut" : `Faltam ${d} dias para o debut`),
  },
  fit: {
    rule: "Quando só as sete cantam a música de vocês na rua ou na avaliação do mês, um bom encaixe soma até 3 pontos na nota.",
    points: (n) => (n === 1 ? "+1 ponto na música de vocês" : `+${n} pontos na música de vocês`), none: "Esse encaixe não soma pontos na música de vocês",
  },
  locks: {
    global: "Abre quando as sete do debut estiverem escolhidas.", globalOpen: "Aberta: agora é gente do mundo inteiro para o próximo grupo.",
    teacher: (d) => (d === 1 ? "A Vanta levou quem dava essa aula. Dá para contratar de novo amanhã." : `A Vanta levou quem dava essa aula. Dá para contratar de novo em ${d} dias.`),
    rest: (d) => (d === 1 ? "Folga para todas: o treino volta amanhã." : `Folga para todas: o treino volta em ${d} dias.`), dayOff: "Hoje ela não treina. O treino volta amanhã.",
    contract: "Ela está entre as sete do debut: o contrato não pode ser encerrado.",
  },
  nextSong: { discount: (p) => `Estúdio da garagem: ${p}% mais barato`, days: (n) => (n < 0 ? `Horário garantido: ${-n} dias a menos` : `Horário novo: ${n} dias a mais`) },
};

const en: P5StageCopy = {
  setup: {
    acts: { solo: "One by one", song: "The group" },
    bar: "Tonight the panel compares them with groups that already debuted: much tougher than the monthly evaluation.",
    again: (n) => `The panel knows you by now: tonight every score loses ${n} points less than on the first night.`,
    soloHint: "Each of them picks a performance. The seven best scores are worth 70% of the average.",
    partHint: "Tap a part, then whoever is going to sing it.",
    forecast: "Forecast", soloAverage: "The top seven", song: "The song", average: "Expected average", line: "Debut: B",
    harmony: (n) => `Group harmony already adds ${n} to every score.`,
    fromJob: "Came from a job", fromJobHint: "Nobody misses tonight: whoever was on a job came back for it and returns tomorrow.",
    recorded: "The voices on the record", strongest: "The strongest today", auto: "Leave it to them", autoHint: "They sing on their own, and the performance counts as halfway.", judge: "At the table",
  },
  goals: {
    late: "If something is missing that night, Han Seol moves the evaluation to the last day of the next month.",
    debut: (date) => `Debut on ${date}`, debutIn: (d) => (d === 1 ? "1 day to the debut" : `${d} days to the debut`),
  },
  fit: {
    rule: "When only the seven sing your song on the street or at the monthly evaluation, a good fit adds up to 3 points to the score.",
    points: (n) => (n === 1 ? "+1 point on your own song" : `+${n} points on your own song`), none: "This fit adds no points on your own song",
  },
  locks: {
    global: "Opens once the seven of the debut are chosen.", globalOpen: "Open: people from all over the world, for the next group.",
    teacher: (d) => (d === 1 ? "Vanta took whoever taught this. You can hire again tomorrow." : `Vanta took whoever taught this. You can hire again in ${d} days.`),
    rest: (d) => (d === 1 ? "Everybody is off: training is back tomorrow." : `Everybody is off: training is back in ${d} days.`), dayOff: "She doesn't train today. Training is back tomorrow.",
    contract: "She is one of the seven of the debut: her contract can't be ended.",
  },
  nextSong: { discount: (p) => `Garage studio: ${p}% cheaper`, days: (n) => (n < 0 ? `Guaranteed slot: ${-n} days less` : `New slot: ${n} days more`) },
};

export const getP5StageCopy = (locale: Locale): P5StageCopy => (locale === "pt-BR" ? pt : en);

/**
 * One line about where Fase 1 is going, for the clock of the agency (HubScreen) and the Goals tab: the days to the final
 * evaluation, or to the debut once the seven are chosen. Null when there is nothing to count (before Fase 1, no trainees,
 * or the debut day is behind).
 */
export function finalCountdown(game: GameState, locale: Locale): string | null {
  if ((game.phase ?? 0) < 1 || !game.trainees.length) return null;
  const debut = debutOf(game);
  if (debut) return debut.date > game.day ? getP5StageCopy(locale).goals.debutIn(debut.date - game.day) : null;
  return getP5Copy(locale).goals.night(finalStatus(game).daysLeft);
}

/** Why her training buttons do nothing today (the story gave a day off), or null: setActivity and trainTogether refuse it. */
export function trainingBlock(game: GameState, traineeId: string, locale: Locale): string | null {
  const c = getP5StageCopy(locale).locks, rest = restDaysLeft(game);
  return rest ? c.rest(rest) : offToday(game, traineeId) ? c.dayOff : null;
}

/** What NOCTYRA changed in the next recording, one label each, for the studio (its price and days: songCost and songDays). */
export function nextSongNotes(game: GameState, locale: Locale): string[] {
  const c = getP5StageCopy(locale).nextSong, next = plotOf(game).nextSong;
  return [...(next?.discount ? [c.discount(Math.round(next.discount * 100))] : []), ...(next?.days ? [c.days(next.days)] : [])];
}
