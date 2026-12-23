import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "./engine";
import { fanGain } from "./facilities.ts";

/* ------------------------------------------------------------------ */
/* Weekly goals: one goal per week, rotating, with a report on Monday. */
/* A week is 7 in-game days. The report is shown in the Goals tab.      */
/* ------------------------------------------------------------------ */

export type WeeklyGoalId = "train" | "jobs" | "calm";

export const WEEKLY_GOALS: readonly WeeklyGoalId[] = ["train", "jobs", "calm"];

/**
 * Etapa R3 · decision 1a: train 25 -> 30 trainee-days and calm 10 -> 25 trainee-days (jobs stays
 * at 2), so the balanced player of the simulator meets about half of the weekly goals (was ~75%).
 */
export const WEEKLY_TARGET = { train: 30, jobs: 2, calmTrain: 25 } as const;

export const WEEKLY_REWARD: Record<WeeklyGoalId, { fans: number; fame: number }> = {
  train: { fans: 60, fame: 1 },
  jobs: { fans: 50, fame: 2 },
  calm: { fans: 40, fame: 1 },
};

export type WeekStats = {
  /** Week number, starting at 0 on the day the game starts. */
  index: number;
  start: number;
  /** Trainee-days of training in this week. */
  train: number;
  /** Paid jobs finished in this week. */
  jobs: number;
  /** Times a trainee got exhausted in this week. */
  exhausted: number;
};

export type WeekReport = {
  index: number;
  goal: WeeklyGoalId;
  done: boolean;
  train: number;
  jobs: number;
  exhausted: number;
  fans: number;
  fame: number;
};

export function freshWeek(day: number, index = 0): WeekStats {
  return { index, start: day, train: 0, jobs: 0, exhausted: 0 };
}

export function goalOfWeek(index: number): WeeklyGoalId {
  return WEEKLY_GOALS[index % WEEKLY_GOALS.length];
}

export function isGoalDone(goal: WeeklyGoalId, w: Pick<WeekStats, "train" | "jobs" | "exhausted">) {
  if (goal === "train") return w.train >= WEEKLY_TARGET.train;
  if (goal === "jobs") return w.jobs >= WEEKLY_TARGET.jobs;
  return w.exhausted === 0 && w.train >= WEEKLY_TARGET.calmTrain;
}

/** Called once per day. Closes the week every 7 days, gives the reward and opens the next one. */
export function settleWeek(state: GameState): GameState {
  const week = state.week ?? freshWeek(state.day);
  if (state.day - week.start < 7) {
    return state.week ? state : { ...state, week };
  }
  const goal = goalOfWeek(week.index);
  const done = isGoalDone(goal, week);
  const reward = done ? { ...WEEKLY_REWARD[goal], fans: fanGain(state, WEEKLY_REWARD[goal].fans) } : { fans: 0, fame: 0 };
  const report: WeekReport = {
    index: week.index,
    goal,
    done,
    train: week.train,
    jobs: week.jobs,
    exhausted: week.exhausted,
    fans: reward.fans,
    fame: reward.fame,
  };
  return {
    ...state,
    fans: state.fans + reward.fans,
    fame: Math.min(1000, state.fame + reward.fame),
    week: freshWeek(state.day, week.index + 1),
    weekReport: report,
  };
}

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

type WeeklyCopy = {
  title: string;
  thisWeek: (n: number) => string;
  goal: Record<WeeklyGoalId, string>;
  progress: Record<WeeklyGoalId, (cur: number) => string>;
  lastWeek: string;
  done: string;
  missed: string;
  reward: (fans: number, fame: number) => string;
  stats: (train: number, jobs: number, exhausted: number) => string;
  none: string;
};

const pt: WeeklyCopy = {
  title: "Meta da semana",
  thisWeek: (n) => `Semana ${n + 1}`,
  goal: {
    train: `Treinar ${WEEKLY_TARGET.train} dias-trainee no total`,
    jobs: `Concluir ${WEEKLY_TARGET.jobs} trabalhos pagos`,
    calm: `Treinar ${WEEKLY_TARGET.calmTrain} dias-trainee sem ninguém exausta`,
  },
  progress: {
    train: (cur) => `${Math.min(cur, WEEKLY_TARGET.train)} de ${WEEKLY_TARGET.train}`,
    jobs: (cur) => `${Math.min(cur, WEEKLY_TARGET.jobs)} de ${WEEKLY_TARGET.jobs}`,
    calm: (cur) => `${Math.min(cur, WEEKLY_TARGET.calmTrain)} de ${WEEKLY_TARGET.calmTrain}`,
  },
  lastWeek: "Relatório da semana passada",
  done: "Meta cumprida",
  missed: "Meta não cumprida",
  reward: (fans, fame) => (fans || fame ? `Prêmio: +${fans} fãs, +${fame} fama` : "Sem prêmio desta vez"),
  stats: (train, jobs, exhausted) => `${train} dias de treino · ${jobs} trabalhos · ${exhausted} exaustões`,
  none: "Seu primeiro relatório chega em 7 dias.",
};

const en: WeeklyCopy = {
  title: "Weekly goal",
  thisWeek: (n) => `Week ${n + 1}`,
  goal: {
    train: `Train ${WEEKLY_TARGET.train} trainee-days in total`,
    jobs: `Finish ${WEEKLY_TARGET.jobs} paid jobs`,
    calm: `Train ${WEEKLY_TARGET.calmTrain} trainee-days with nobody exhausted`,
  },
  progress: {
    train: (cur) => `${Math.min(cur, WEEKLY_TARGET.train)} of ${WEEKLY_TARGET.train}`,
    jobs: (cur) => `${Math.min(cur, WEEKLY_TARGET.jobs)} of ${WEEKLY_TARGET.jobs}`,
    calm: (cur) => `${Math.min(cur, WEEKLY_TARGET.calmTrain)} of ${WEEKLY_TARGET.calmTrain}`,
  },
  lastWeek: "Last week's report",
  done: "Goal met",
  missed: "Goal missed",
  reward: (fans, fame) => (fans || fame ? `Reward: +${fans} fans, +${fame} fame` : "No reward this time"),
  stats: (train, jobs, exhausted) => `${train} training days · ${jobs} jobs · ${exhausted} exhaustions`,
  none: "Your first report arrives in 7 days.",
};

export const getWeeklyCopy = (locale: Locale): WeeklyCopy => (locale === "pt-BR" ? pt : en);
