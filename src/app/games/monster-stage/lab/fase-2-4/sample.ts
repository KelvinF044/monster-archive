import { theSeven, type Concept } from "../../debut";
import { clone, reserveIds, type GameState } from "../../engine";
import { closePromo } from "../../launch";
import { finishShow, finishSigning, isShow, nextMonday, playShow, rivalsOf, SLOT_DAY, SLOTS, suggestedAgenda, type Expression, type Promo, type ShowId, type Slot, type Tone, type WeekAgenda } from "../../promo";
import { nightGame } from "../fase-2-3/sample";

/** Sample games of the promotion weeks (never saved, never random). Every past show was really played with the rules of the game. */
export type PromoOptions = {
  long?: boolean; week?: number; /** Day of the week: 0 is Monday. */ on?: number; agenda?: Partial<WeekAgenda>; fresh?: boolean; energy?: number;
  /** Place of the last show, to see every version of the board. */ place?: 1 | 2 | 3; expression?: Expression; viral?: boolean; alone?: boolean; noctyra?: boolean; fans?: number; over?: boolean;
};
export type PromoAt = "hub" | "show" | "pose" | "show-result" | "signing" | "signing-result";
const FACES: Expression[] = ["smile", "heart", "wink", "serious"], ANSWERS: Tone[] = ["warm", "playful", "honest", "proud", "warm"];

export function promoGame(at: PromoAt, concept: Concept, o: PromoOptions = {}): GameState {
  let g = nightGame("after", concept, { long: o.long });
  const start = nextMonday(g.day), week = o.week ?? 1, day = start + (week - 1) * 7 + (o.on ?? 0);
  g.fans = o.fans ?? 22_600 + week * 2_400;
  setPromo(g, { start, week: 1, agenda: suggestedAgenda(g), seen: true, shows: [], signings: [] });
  for (let w = 1; w <= week; w += 1) for (const slot of SLOTS) {
    const d = start + (w - 1) * 7 + SLOT_DAY[slot];
    if (d >= day || (slot === "grand" && w === 1) || (slot === "plays" && w % 2)) continue;
    g = goOn(g, slot, d, w, ((w + SLOTS.indexOf(slot)) % 3 + 1) as 1 | 2 | 3);
  }
  const agenda = { ...suggestedAgenda(g), ...o.agenda };
  g.day = day; g.step = "hub"; g.event = null; g.lastEventDay = day;
  Object.assign(g.debutRoom!.promo!, { week, agenda, seen: !o.fresh, ...(o.over ? { over: day } : {}) });
  for (const t of theSeven(g)) { t.energy = o.energy ?? 72; t.mood = 80; }
  if (o.alone) { const seven = new Set(theSeven(g).map((t) => t.id)); g.trainees = g.trainees.filter((t) => seven.has(t.id)); }
  if (at === "hub") return g;
  const slot = (at === "signing" || at === "signing-result" ? "signing" : SLOTS.find((s) => SLOT_DAY[s] === o.on)) ?? "votes";
  g.day = start + (week - 1) * 7 + SLOT_DAY[slot];
  if (slot === "signing") { g.step = "signing"; return at === "signing" ? g : finishSigning(g, ANSWERS); }
  g.step = "show";
  if (at === "show") return g;
  g = playShow(g, reserveIds(g).slice(0, 4));
  if (at === "pose") return g;
  g = finishShow(g, theSeven(g)[2].id, o.expression ?? "heart", 0.95);
  patch(g, slot as ShowId, o.place ?? 1);
  const last = g.debutRoom!.promo!.shows[0];
  if (o.viral !== undefined) last.pose.viral = o.viral;
  if (o.noctyra) last.rivals[0] = { ...last.rivals[0], act: "noctyra" };
  return g;
}
const setPromo = (g: GameState, promo: Promo) => { g.debutRoom!.promo = promo; };

/** One commitment of the past, from the stage to the way home. */
function goOn(state: GameState, slot: Slot, day: number, week: number, place: 1 | 2 | 3): GameState {
  let g = clone(state);
  g.day = day; g.debutRoom!.promo!.week = week;
  if (!isShow(slot)) { g.step = "signing"; g = closePromo(finishSigning(g, ANSWERS)); }
  else {
    g.step = "show";
    const seven = theSeven(g), n = g.debutRoom!.promo!.shows.length;
    g = finishShow(playShow(g, []), seven[(n * 3 + 1) % 7].id, FACES[n % 4], 0.8);
    patch(g, slot, place);
    g = closePromo(g);
  }
  g.step = "hub";
  return g;
}
/** The same show with the place that the lab wants: only the points of the others change. */
function patch(g: GameState, show: ShowId, place: 1 | 2 | 3) {
  const last = g.debutRoom!.promo!.shows[0];
  last.rivals = rivalsOf(g, show, g.day).map((r, i) => ({ ...r, points: Math.max(20, Math.min(99, last.score + (i < place - 1 ? 3 + i * 5 : -4 - i * 7))) }));
  last.place = place;
}
