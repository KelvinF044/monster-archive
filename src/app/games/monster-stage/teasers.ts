/**
 * Fase 2 (Debut), package 2: the countdown. In the two weeks before the debut there are seven places on the calendar, one
 * every two days, and seven teasers. Each one shows a little or a lot: the curiosity grows when each teaser shows a bit
 * more than the one before. Pure rules, no text: texts are in content/teaser-copy.ts.
 */

import { clone, type DayEvent, type GameState } from "./engine.ts";
import { debutWork, singleStep } from "./debut.ts";
import { debutOf } from "./final.ts";
import { mvStep } from "./mv.ts";
import { addHype } from "./road.ts";

export const TEASERS = ["silhouette", "letter", "backstage", "snippet", "portrait", "dance", "cover"] as const;
export type Teaser = (typeof TEASERS)[number];
/** How much of the debut each one gives away, 1 to 4. */
export const REVEAL: Record<Teaser, 1 | 2 | 3 | 4> = { silhouette: 1, letter: 1, backstage: 2, snippet: 2, portrait: 3, dance: 3, cover: 4 };

/** Days before the debut of each place, from the first to the last. */
export const PLACES = [14, 12, 10, 8, 6, 4, 2] as const;
export type Posted = { teaser: Teaser; place: number; day: number; hype: number; fans: number; /** It showed at least as much as the last one, and not much more. */ rises: boolean };
export type Countdown = {
  /** plan[i]: what goes out in PLACES[i]. Empty places are fine, and cool things down. */
  plan: (Teaser | null)[];
  posted: Posted[];
};
export const NO_COUNTDOWN: Countdown = { plan: PLACES.map(() => null), posted: [] };
export const countdownOf = (s: GameState): Countdown => debutWork(s).countdown ?? NO_COUNTDOWN;
export const placeDay = (s: GameState, place: number) => (debutOf(s)?.date ?? 0) - PLACES[place];
/** The calendar can be filled from the day the concept is chosen; what already went out stays. */
export const placeOpen = (s: GameState, place: number) => !countdownOf(s).posted.some((p) => p.place === place) && placeDay(s, place) > s.day;

/** What a teaser still needs before it can be made. */
export function teaserNeeds(s: GameState, teaser: Teaser): "single" | "video" | "rehearsal" | null {
  if (teaser === "snippet" || teaser === "cover") return singleStep(s) === "ready" ? null : "single";
  if (teaser === "backstage") return mvStep(s) === "editing" || mvStep(s) === "ready" ? null : "video";
  if (teaser === "dance") return debutWork(s).rehearsals.length ? null : "rehearsal";
  return null;
}

/** Puts a teaser in a place (it leaves the one where it was), or empties the place. */
export function planTeaser(state: GameState, place: number, teaser: Teaser | null): GameState {
  if (!debutWork(state).concept || !placeOpen(state, place)) return state;
  const posted = countdownOf(state).posted;
  if (teaser && posted.some((p) => p.teaser === teaser)) return state;
  const next = clone(state), now = countdownOf(next), plan = now.plan.map((t, i) => (i === place ? teaser : teaser && t === teaser ? null : t));
  next.debutRoom!.countdown = { ...now, plan };
  return next;
}

export const TEASER_HYPE = { rises: 3, flat: 1.5, empty: -1 } as const;
/** What this part does when a new day starts (in place). PROVISIONAL numbers: Programação tunes them. */
export function countdownDay(s: GameState): DayEvent[] {
  const place = PLACES.findIndex((_, i) => placeDay(s, i) === s.day), now = countdownOf(s);
  if (place < 0 || !s.debutRoom?.countdown || now.posted.some((p) => p.place === place)) return [];
  const teaser = now.plan[place];
  if (!teaser || teaserNeeds(s, teaser)) { addHype(s, TEASER_HYPE.empty, false); return []; }
  const last = now.posted.at(-1), rises = !last || REVEAL[teaser] >= REVEAL[last.teaser], hype = addHype(s, rises ? TEASER_HYPE.rises : TEASER_HYPE.flat);
  s.debutRoom.countdown = { ...now, posted: [...now.posted, { teaser, place, day: s.day, hype, fans: 0, rises }] };
  s.log.unshift({ day: s.day, key: "logTeaser", vars: { teaser } });
  return [{ key: "eventTeaser", vars: { teaser } }];
}
