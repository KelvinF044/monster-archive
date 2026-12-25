/**
 * Fase 2 (Debut), package 3: solo jobs. After the debut a company sometimes asks for one of the seven by name. It pays
 * well and brings fans to her; she is out for some days and comes home tired, and when it is always the same one the
 * others feel it. Saying no costs nothing. Pure rules, no text. The dice come from roadDice.
 *
 * The offer is a JobOffer with `solo`, on the same board as the other jobs, and never takes the place of one.
 */

import { debutWork, theSeven } from "./debut.ts";
import { SOLO_TYPES, type DayEvent, type GameState, type JobKind, type JobOffer, type Rank, type SoloType, type Trainee } from "./engine.ts";
import { fanGain } from "./facilities.ts";
import { pinPost } from "./fanwall.ts";
import { isDebuted, personOf } from "./launch.ts";
import { notePhone } from "./phone.ts";
import { fansOf, gainFor, popularityOf } from "./popularity.ts";
import { promoOpen } from "./promo.ts";
import { addHype, roadDice } from "./road.ts";
import { harmonyOf } from "./routine.ts";
import { M } from "./units.ts";

/** `first`: days after the debut. `every`: at least this many between two offers. `full`: her fans for the biggest pay. `busy`: days of a job while the group is promoting. */
export const SOLO = { first: 3, every: 7, chance: 0.35, stay: 5, pay: [5, 20], full: 12_000, days: [2, 3], busy: [1, 2], fame: 4, fans: { from: 60, share: 0.025 }, hype: 2 } as const;
/** Taken from the group for each solo job in a row that already went to her, up to a limit. */
export const SAME_AGAIN = { harmony: 3, max: 6 } as const;
export type SoloJob = { who: string; type: SoloType; day: number };
export const SOLOS_KEPT = 8;

/** Which kind of normal job each one looks like, for the pictures and the lists that only know those. */
const KIND: Record<SoloType, JobKind> = { magazine: "model", commercial: "model", variety: "cover", ost: "backing", host: "cover" };
const TASTE: Record<SoloType, (t: Trainee) => number> = {
  magazine: (t) => t.attrs.visual, commercial: (t) => (t.attrs.visual + t.attrs.charisma) / 2, variety: (t) => t.attrs.variety, ost: (t) => t.attrs.vocal, host: (t) => (t.attrs.variety + t.attrs.charisma) / 2,
};
/** ₩ of an offer for somebody with this many fans of her own. */
export const soloPay = (fans: number, luck = 0.5) => {
  const [low, high] = SOLO.pay, value = (low + (high - low) * Math.min(1, fans / SOLO.full)) * (0.9 + luck * 0.2);
  return Math.round(Math.max(low, Math.min(high, value)) * 10) * (M / 10);
};
const rankOf = (pay: number): Rank => (pay >= 15 * M ? "S" : pay >= 10 * M ? "A" : "B");

/** How many of the last solo jobs in a row were hers. */
export const soloStreak = (s: GameState, traineeId: string) => { const list = debutWork(s).solos ?? [], other = list.findIndex((x) => x.who !== traineeId); return other < 0 ? list.length : other; };
/** Harmony that goes when she takes one more (0: she wasn't the last one). The card says it before anybody confirms. */
export const soloHarmony = (s: GameState, traineeId: string) => Math.min(harmonyOf(s), SAME_AGAIN.max, SAME_AGAIN.harmony * soloStreak(s, traineeId));

/** An offer may arrive today (in place). `debut`: the day of the debut. */
export function soloDay(s: GameState, debut: number): DayEvent[] {
  const work = s.debutRoom!, last = work.solos?.[0], home = theSeven(s).filter((t) => t.activity.kind !== "job");
  if (!popularityOf(s) || s.day - debut < SOLO.first || s.day - (work.soloDay ?? -99) < SOLO.every || s.jobs.some((j) => j.solo) || !home.length) return [];
  const roll = roadDice(s, `solo:${s.day}`);
  if (work.soloDay !== undefined && roll() >= SOLO.chance) return [];
  // Whoever has more fans is asked for more often; whoever just did one, less.
  const weights = home.map((t) => (fansOf(s, t.id) + 200) * (last?.who === t.id ? 0.35 : 1));
  let at = roll() * weights.reduce((a, b) => a + b, 0), i = 0;
  while (i < home.length - 1 && (at -= weights[i]) > 0) i += 1;
  const her = home[i], liking = SOLO_TYPES.map((type) => ({ type, value: TASTE[type](her) + roll() * 25 - (last?.type === type ? 20 : 0) })), { type } = liking.reduce((a, b) => (b.value > a.value ? b : a));
  const pay = soloPay(fansOf(s, her.id), roll()), stay = promoOpen(s) ? SOLO.busy : SOLO.days, days = stay[Math.floor(roll() * stay.length)];
  const job: JobOffer = {
    id: `solo${s.day}`, kind: KIND[type], rank: rankOf(pay), client: 0, days, pay, fame: SOLO.fame, fans: Math.round(SOLO.fans.from + fansOf(s, her.id) * SOLO.fans.share), need: null,
    expiresDay: s.day + SOLO.stay, solo: { who: her.id, type },
  };
  s.jobs = [job, ...s.jobs];
  work.soloDay = s.day;
  if (!s.proposal && s.popups !== false) { s.proposal = job.id; s.lastProposalDay = s.day; }
  return [{ key: "eventSolo", vars: { name: her.name, solo: type } }];
}
/** She said yes (in place). */
export function startSolo(s: GameState, solo: NonNullable<JobOffer["solo"]>) {
  const lost = soloHarmony(s, solo.who);
  if (lost) s.harmony = Math.max(0, Math.round((harmonyOf(s) - lost) * 100) / 100);
  if (s.debutRoom) s.debutRoom.solos = [{ ...solo, day: s.day }, ...(s.debutRoom.solos ?? [])].slice(0, SOLOS_KEPT);
}
/** She is back (in place): her fans, a little news about the group, and a note on the wall. The pay is of every job (finishJob in engine.ts). */
export function finishSolo(s: GameState, t: Trainee, job: JobOffer, events: DayEvent[]) {
  const { type } = job.solo!, fans = fanGain(s, job.fans);
  s.fans += fans;
  gainFor(s, t.id, fans);
  addHype(s, SOLO.hype);
  const vars = { name: t.name, pay: job.pay, fans, solo: type };
  events.push({ key: "eventSoloDone", vars });
  s.log.unshift({ day: s.day, key: "logSoloDone", vars });
  if (isDebuted(s)) pinPost(s, { topic: "solo", tone: "love", who: personOf(t), vars: { solo: type } });
  notePhone(s, { trigger: "solo", traineeId: t.id });
}
