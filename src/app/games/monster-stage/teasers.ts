/**
 * Fase 2 (Debut), package 2: the countdown. In the two weeks before the debut there are seven places on the calendar, one
 * every two days, and seven teasers. Each one shows a little or a lot: the curiosity grows when each teaser shows a bit
 * more than the one before. Pure rules, no text: texts are in content/teaser-copy.ts.
 *
 * Whoever never opened the calendar loses nothing. When the date moves, the places that didn't go out move with it: what
 * went out never goes out again, and an empty place cools things down once.
 */

import { clone, type DayEvent, type GameState } from "./engine.ts";
import { debutWork, singleStep, theSeven } from "./debut.ts";
import { fanGain } from "./facilities.ts";
import { debutOf } from "./final.ts";
import { remember } from "./memories.ts";
import { mvOf } from "./mv.ts";
import { tellMv } from "./phone.ts";
import { addHype } from "./road.ts";

export const TEASERS = ["silhouette", "letter", "backstage", "snippet", "portrait", "dance", "cover"] as const;
export type Teaser = (typeof TEASERS)[number];
/** How much of the debut each one gives away, 1 to 4. */
export const REVEAL: Record<Teaser, 1 | 2 | 3 | 4> = { silhouette: 1, letter: 1, backstage: 2, snippet: 2, portrait: 3, dance: 3, cover: 4 };

/** Days before the debut of each place, from the first to the last. */
export const PLACES = [14, 12, 10, 8, 6, 4, 2] as const;
/** The calendar calls the player this many days before the debut. */
export const COUNTDOWN_OPEN = PLACES[0] + 1;
export type Posted = { teaser: Teaser; place: number; day: number; hype: number; fans: number; /** It showed as much as the last one, or just a little more. */ rises: boolean };
export type Countdown = {
  /** plan[i]: what goes out in PLACES[i]. Empty places are fine, and cool things down. */
  plan: (Teaser | null)[];
  posted: Posted[];
  /** Places that were empty on their day. Each one cools things down only once, also when the date moves. */
  cold?: number[];
  /** The last day of the calendar passed. It opens again when the date moves and there are still places to fill. */
  closed?: boolean;
};
export const NO_COUNTDOWN: Countdown = { plan: PLACES.map(() => null), posted: [] };
export const countdownOf = (s: GameState): Countdown => debutWork(s).countdown ?? NO_COUNTDOWN;
/** Somebody put a teaser on the calendar: from here on, an empty place is felt. */
export const countdownStarted = (s: GameState) => { const { plan, posted, cold } = countdownOf(s); return posted.length > 0 || Boolean(cold?.length) || plan.some(Boolean); };
export const placeDay = (s: GameState, place: number) => (debutOf(s)?.date ?? 0) - PLACES[place];
/** The calendar can be filled from the day the concept is chosen; what already went out stays. */
export const placeOpen = (s: GameState, place: number) => Boolean(debutOf(s)) && !countdownOf(s).posted.some((p) => p.place === place) && placeDay(s, place) > s.day;

/** What a teaser still needs before it can be made, on a day (today when missing): the recording may finish in time. */
export function teaserNeeds(s: GameState, teaser: Teaser, day = s.day): "single" | "video" | "rehearsal" | null {
  if (teaser === "snippet" || teaser === "cover") return singleStep(s) === "ready" || (debutWork(s).single?.readyDay ?? Infinity) <= day ? null : "single";
  if (teaser === "backstage") return mvOf(s) ? null : "video";
  // Whoever rehearsed once has a dance to show, also when the list only keeps the newest ones.
  if (teaser === "dance") return debutWork(s).rehearsals.length || debutWork(s).best ? null : "rehearsal";
  return null;
}

/** Curiosity grows with a little more each time: the same, or one step up. The first one shows almost nothing. */
export const risesAfter = (last: Teaser | null, teaser: Teaser) => { const step = REVEAL[teaser] - (last ? REVEAL[last] : 1); return step === 0 || step === 1; };
/** `hype`: raw points of each teaser and of an empty place. `fans`: before the team and the hype (fanGain). Half of an introduction video, because they are seven. */
export const TEASER = { rises: { hype: 3, fans: 40 }, flat: { hype: 1.5, fans: 20 }, empty: { hype: -1, fans: 0 } } as const;

/**
 * Puts a teaser in a place, or empties the place. A teaser that was somewhere else on the calendar changes places with
 * what is there. Free until the day; what went out can't be moved.
 */
export function planTeaser(state: GameState, place: number, teaser: Teaser | null): GameState {
  const { plan, posted } = countdownOf(state);
  if (!debutWork(state).concept || !placeOpen(state, place) || plan[place] === teaser || (teaser && posted.some((p) => p.teaser === teaser))) return state;
  const from = teaser ? plan.indexOf(teaser) : -1, next = clone(state);
  next.debutRoom!.countdown = { ...countdownOf(next), plan: plan.map((t, i) => (i === place ? teaser : i === from ? plan[place] : t)) };
  return next;
}
/** The whole calendar at once (the suggestion): only the places that are still open change. */
export function planCountdown(state: GameState, plan: readonly (Teaser | null)[]): GameState {
  const now = countdownOf(state), out = new Set(now.posted.map((p) => p.teaser));
  if (!debutWork(state).concept) return state;
  const next = PLACES.map((_, i) => { const t = plan[i] ?? null; if (!placeOpen(state, i)) return now.plan[i]; if (!t || out.has(t)) return null; out.add(t); return t; });
  if (next.every((t, i) => t === now.plan[i])) return state;
  const s = clone(state);
  s.debutRoom!.countdown = { ...countdownOf(s), plan: next };
  return s;
}
/**
 * The best order with what will be ready on each day; null where nothing will. Places that already passed stay as they
 * are. Every order is tried (seven places at most), and with a tie the free places stay at the end, where something
 * may still get ready.
 */
export function suggestCountdown(s: GameState): (Teaser | null)[] {
  const { plan, posted } = countdownOf(s), out = [...plan], open = PLACES.flatMap((_, i) => (placeOpen(s, i) ? [i] : [])), left = TEASERS.filter((t) => !posted.some((p) => p.teaser === t));
  let best = -Infinity, chosen: (Teaser | null)[] = open.map(() => null);
  const trial: (Teaser | null)[] = [];
  const walk = (last: Teaser | null, value: number) => {
    const place = open[trial.length];
    if (place === undefined) { if (value > best + 1e-9) { best = value; chosen = [...trial]; } return; }
    if (value + (open.length - trial.length) * TEASER.rises.hype <= best + 1e-9) return;
    for (const t of left) {
      if (trial.includes(t) || teaserNeeds(s, t, placeDay(s, place))) continue;
      trial.push(t); walk(t, value + (risesAfter(last, t) ? TEASER.rises : TEASER.flat).hype); trial.pop();
    }
    trial.push(null); walk(last, value + TEASER.empty.hype); trial.pop();
  };
  walk(posted.at(-1)?.teaser ?? null, 0);
  open.forEach((place, i) => { out[place] = chosen[i]; });
  return out;
}

/** 0..100, for the night of the debut (package 3): each teaser that made people more curious counts whole, the others half. */
export const countdownResult = (s: GameState) => Math.round((countdownOf(s).posted.reduce((n, p) => n + (p.rises ? 1 : 0.5), 0) / PLACES.length) * 100);
/** Something can still be put on the calendar: a free place, and a teaser that will be ready for it. */
export function countdownToFill(s: GameState) {
  const { plan, posted } = countdownOf(s), left = TEASERS.filter((t) => !plan.includes(t) && !posted.some((p) => p.teaser === t));
  return Boolean(debutWork(s).concept) && PLACES.some((_, i) => placeOpen(s, i) && !plan[i] && left.some((t) => !teaserNeeds(s, t, placeDay(s, i))));
}

/** What this part does when a new day starts (in place). `moved`: the date changed this morning, so nobody had time to fill the place of today. */
export function countdownDay(s: GameState, moved = false): DayEvent[] {
  const debut = debutOf(s);
  if (!debut || !s.debutRoom?.concept) return [];
  const last = s.debutRoom.countdown;
  if (moved && last?.closed && PLACES.some((_, i) => placeOpen(s, i))) delete last.closed;
  const events: DayEvent[] = [], place = PLACES.findIndex((_, i) => placeDay(s, i) === s.day);
  if (debut.date - s.day === COUNTDOWN_OPEN && !countdownStarted(s)) events.push({ key: "eventCountdownOpen" });
  if (place < 0 || !countdownStarted(s)) return events;
  const now = countdownOf(s), teaser = now.plan[place], work = s.debutRoom!;
  if (now.posted.some((p) => p.place === place)) return events;
  if (teaser && !teaserNeeds(s, teaser)) {
    const rises = risesAfter(now.posted.at(-1)?.teaser ?? null, teaser), worth = rises ? TEASER.rises : TEASER.flat, hype = addHype(s, worth.hype), fans = fanGain(s, worth.fans);
    s.fans += fans;
    work.countdown = { ...now, posted: [...now.posted, { teaser, place, day: s.day, hype, fans, rises }] };
    s.log.unshift({ day: s.day, key: "logTeaser", vars: { teaser, ...(hype ? { hype } : {}) } });
    events.push({ key: "eventTeaser", vars: { teaser } });
    tellMv(s, "teaserOut", theSeven(s));
  } else {
    const cold = now.cold ?? [], again = cold.includes(place) || (moved && !teaser);
    if (!again) addHype(s, TEASER.empty.hype, false);
    // A teaser that was not ready goes back to the drawer: it can still go to another day.
    work.countdown = { ...now, plan: now.plan.map((t, i) => (i === place ? null : t)), ...(again ? {} : { cold: [...cold, place] }) };
  }
  const { posted, closed } = countdownOf(s);
  if (!closed && posted.length && (posted.length === PLACES.length || place === PLACES.length - 1)) {
    s.debutRoom!.countdown = { ...countdownOf(s), closed: true };
    // Told once, also when the date moved and it ended again.
    if (s.memories?.some((m) => m.id === "countdown")) return events;
    s.log.unshift({ day: s.day, key: "logCountdownDone" });
    remember(s, "countdown", theSeven(s), { ...(work.concept ? { concept: work.concept } : {}), teaser: posted.at(-1)!.teaser });
  }
  return events;
}
