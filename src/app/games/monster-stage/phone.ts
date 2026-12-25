/**
 * Phone of the manager (package P3): chats with each trainee and the group chat.
 *
 * Texts live in content/messages.ts and content/group-chats.ts; the save keeps only ids and names, so
 * an old conversation reads the same after the player changes the language.
 *
 * A trigger never stops the clock and never needs an answer: a message left on "read" only feeds the
 * `longSilence` one later. Nothing here may use the game's own dice (state.seed): the phone has its
 * own, so the same save has the same economy with or without it.
 *
 * How a message is born: something happens and the rules call one of the `tell...` functions (or
 * notePhone / noteGroupChat); it waits in `queue`; at the end of each day phoneDay sends the most
 * important one that still has a text to say.
 */

import type { Locale } from "@/lib/i18n/config";

import { GROUP_CHATS, getGroupChat, type GroupChat, type GroupTrigger, type Slot } from "./content/group-chats.ts";
import { PHONE_MESSAGES, getMessage, type MessageTrigger, type MessageWhen, type PhoneMessage } from "./content/messages.ts";
import { getCopy } from "./copy.ts";
import { NEWS_DAY, dateOf, trainedAttr, traitsOf, traitsRevealed, type Attr, type GameState, type Trainee } from "./engine.ts";
import { faceOf } from "./face.ts";
import { TRAINEE_NAMES } from "./names.ts";
import { SHOWCASE_DAY } from "./phase0.ts";
import { isDebuted } from "./launch.ts";
import { nextFinalDay } from "./plot.ts";
import { newFavourite } from "./popularity.ts";

/** Key of the group chat in `chats`; every other key is a trainee id. */
export const GROUP_CHAT = "group";

/** Raw facts, put into words only on screen: {o} is a name, {client} the number of the company, {attr} the attribute. */
export type ChatVars = { o?: string; client?: string; attr?: string };

export type ChatEntry = {
  /** Grows by one per message, in any chat: orders the list and names the entry in answerChat. */
  n: number;
  day: number;
  /** Id in PHONE_MESSAGES or GROUP_CHATS. */
  id: string;
  vars?: ChatVars;
  /** Group chat only: who speaks, in the order of the slots a, b, c. The face is kept because she may leave. */
  cast?: { id: string; name: string; face?: number }[];
  /** Index of the reply the player picked. Undefined = not answered (or nothing to answer). */
  reply?: number;
};

export type ChatThread = {
  /** Who she is, kept because she may leave the agency and the chat stays. Empty for the group chat. */
  name: string;
  face: number | null;
  entries: ChatEntry[];
  /** `n` of the last entry the player saw. */
  readTo: number;
  /** She is not in the agency any more: the chat can be read, not answered. */
  gone?: boolean;
};

/** Something that happened and may still become a message. */
export type Waiting = {
  day: number;
  trigger: MessageTrigger | GroupTrigger;
  /** Who writes. Missing = the group chat. */
  from?: string;
  /** Who it is about: she may leave before the message goes out, so the name is here. */
  about?: { id: string; name: string }[];
  when?: MessageWhen;
  vars?: ChatVars;
};

export type PhoneState = {
  chats: Record<string, ChatThread>;
  nextN: number;
  /** Ids of "once" messages already used, and the last id of each trigger (no repeats in a row). */
  used: string[];
  lastOf: Record<string, string>;
  /** Day of the last message of any kind: at most one new conversation per day. */
  lastDay: number;
  /** What waits for a free day. Missing in the first saves of the package. */
  queue?: Waiting[];
};

/** A chat keeps its newest entries only, so the save stays small. */
export const CHAT_KEEP = 30;
/** Something that did not go out after this many days is old news. */
export const WAIT_DAYS = 3;
/** Good morning and good night only after this many days without any message. */
export const QUIET_DAYS = 4;
/** Small talk (being tired, rain, a night at the café) leaves two days without messages before it. */
export const SMALL_TALK_GAP = 3;
/** Left without an answer for this long, she writes again; once per trainee in this many days. */
export const SILENCE = { after: 7, every: 30 } as const;
/** The same small thing does not become a message again before this many days: from the same person, and from anybody. */
export const SMALL_TALK_EVERY = { same: 21, anybody: 12 } as const;
/** Energy under this is tired: the same line of the tired face (expressions.ts). */
export const TIRED_ENERGY = 25;

/** What wins when two things happen together: the story, the Stage and the evaluations, the works, and small talk. */
const RANK: Record<MessageTrigger | GroupTrigger, number> = {
  arrived: 5, birthday: 5, friendLeft: 5, vantaRefused: 5, vantaAccepted: 5,
  groupStart: 5, newcomer: 5, farewell: 5, christmas: 5, newYear: 5, ygNews: 5,
  firstStreet: 4, showcaseGood: 4, showcaseBad: 4, traineeOfMonth: 4, lastPlace: 4,
  streetGood: 4, streetBad: 4, showcaseWait: 4, showcaseDone: 4, evalWait: 4, evalDone: 4,
  songReady: 4, songOut: 4, fandomBorn: 4, videoOut: 3,
  finalPassed: 5, finalPostponed: 5, finalSoon: 4, reserve: 4,
  concept: 4, killingPart: 4, starShare: 4, shortPart: 3, singleReady: 4, rehearsal: 3, conceptGroup: 5, singleReadyGroup: 5, rehearsalGroup: 3,
  mvShoot: 4, mvScene: 4, mvReady: 4, teaserOut: 3, mvShootGroup: 5, mvReadyGroup: 5, teaserGroup: 3,
  debutEve: 5, debutEveGroup: 5, released: 4, releasedGroup: 5, firstStage: 4, firstStageGroup: 5, favourite: 3, solo: 3, wallGroup: 2,
  firstShow: 5, trophy: 4, pose: 4, signing: 3, backup: 3, showGroup: 4, trophyGroup: 5, noctyraDebutGroup: 5, weekGroup: 3,
  meetingEve: 5, meetingAfter: 4, snowShoot: 4, reservePromise: 4, phase2Done: 5, christmasGroup: 5, seollalGroup: 5, meetingGroup: 5, phase2Group: 5, lineupNewsGroup: 4, coverGroup: 4, balladGroup: 4,
  renovated: 3, cafeOpen: 3, dormOpen: 3, studioOpen: 3,
  restAfterTired: 2, workTired: 2, longSilence: 2, everybodyTired: 2, socialNight: 2, rain: 2,
  goodMorning: 1, goodNight: 1, quietWeek: 1,
};
const SMALL_TALK = 2;
/** P5: the house talks about the final evaluation this many days before it. */
const FINAL_SOON_DAYS = 7, FINAL_SOON_EVERY = 28;

/** Something happened that may become a message. `traineeId` writes it; `otherId` fills {o} (or `vars.o`, when she already left). */
export type PhoneEvent = {
  trigger: MessageTrigger;
  traineeId: string;
  otherId?: string;
  when?: MessageWhen;
  vars?: ChatVars;
};

/* ------------------------------------------------------------------ */
/* Its own dice                                                        */
/* ------------------------------------------------------------------ */

/** The seed of the save is only read, never moved: the same save always gets the same messages. */
function dice(s: GameState, salt: string) {
  let h = Math.imul(s.seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(s.day + 1, 0xc2b2ae35);
  for (let i = 0; i < salt.length; i += 1) h = Math.imul(h ^ salt.charCodeAt(i), 0x01000193);
  return () => {
    let t = (h += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Roll = () => number;
const one = <T,>(roll: Roll, list: readonly T[]): T | undefined => list[Math.floor(roll() * list.length)];
function shuffled<T>(roll: Roll, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(roll() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/* ------------------------------------------------------------------ */
/* The queue                                                           */
/* ------------------------------------------------------------------ */

const newPhone = (): PhoneState => ({ chats: {}, nextN: 1, used: [], lastOf: {}, lastDay: -99, queue: [] });
const phoneOf = (next: GameState): PhoneState => (next.phone ??= newPhone());
const wait = (next: GameState, item: Omit<Waiting, "day">) => { (phoneOf(next).queue ??= []).push({ day: next.day, ...item }); };

/** Queues a private message. Changes `next` in place, like the other helpers of the day loop. */
export function notePhone(next: GameState, { trigger, traineeId, otherId, when, vars }: PhoneEvent): void {
  if (!next.trainees.some((t) => t.id === traineeId)) return;
  const other = otherId ? next.trainees.find((t) => t.id === otherId) : undefined;
  wait(next, { trigger, from: traineeId, ...(other ? { about: [{ id: other.id, name: other.name }] } : {}), ...(when ? { when } : {}), ...(vars ? { vars } : {}) });
}

/** Queues a group chat, when there are enough people for it. Changes `next` in place. `about`: who it is about, the main one first. */
export function noteGroupChat(next: GameState, trigger: GroupTrigger, about: string[] = []): void {
  if (next.trainees.length < 2 || !GROUP_CHATS.some((c) => c.trigger === trigger)) return;
  const people = about.map((id) => ({ id, name: next.trainees.find((t) => t.id === id)?.name ?? next.phone?.chats[id]?.name ?? "" })).filter((p) => p.name);
  wait(next, { trigger, ...(people.length ? { about: people } : {}) });
}

/* ------------------------------------------------------------------ */
/* What happens in the agency (called by the rules, all in place)      */
/* ------------------------------------------------------------------ */

/** Who tells about something that happened to somebody else: whoever has a line of her own for it, or anybody. */
function witness(s: GameState, trigger: MessageTrigger, except: string[], when?: MessageWhen): Trainee | undefined {
  const free = s.trainees.filter((t) => !except.includes(t.id));
  const own = free.filter((t) => fitting(s, { day: s.day, trigger, from: t.id, when }, t).some((m) => m.traits));
  return one(dice(s, `witness:${trigger}`), own.length ? own : free);
}
const tell = (s: GameState, trigger: MessageTrigger, who: Trainee | undefined, more: Partial<PhoneEvent> = {}) => { if (who) notePhone(s, { trigger, traineeId: who.id, ...more }); };

/** New people in the agency. `first`: the three of the first audition. */
export function tellArrival(s: GameState, arrived: Trainee[], first: boolean) {
  const her = one(dice(s, "arrived"), arrived);
  if (!her) return;
  tell(s, "arrived", her, { when: { about: "self" } });
  if (first) { noteGroupChat(s, "groupStart"); return; }
  tell(s, "arrived", witness(s, "arrived", arrived.map((t) => t.id), { about: "other" }), { otherId: her.id, when: { about: "other" } });
  noteGroupChat(s, "newcomer", [her.id, ...arrived.filter((t) => t !== her).map((t) => t.id)]);
}

/** She left (call it once she is off the list): her chat closes and the others talk about it. `sold`: to Vanta. */
export function tellGoodbye(s: GameState, gone: Trainee, sold = false) {
  const thread = s.phone?.chats[gone.id];
  if (thread) thread.gone = true;
  if (s.phone?.queue) s.phone.queue = s.phone.queue.filter((q) => q.from !== gone.id);
  const trigger = sold ? "vantaAccepted" : "friendLeft";
  tell(s, trigger, witness(s, trigger, []), { vars: { o: gone.name } });
  if (s.trainees.length >= 2 && GROUP_CHATS.some((c) => c.trigger === "farewell")) wait(s, { trigger: "farewell", about: [{ id: gone.id, name: gone.name }] });
}

/** Vanta wanted her and the agency said no. */
export function tellRefusal(s: GameState, her: Trainee) {
  tell(s, "vantaRefused", her, { when: { about: "self" } });
  tell(s, "vantaRefused", witness(s, "vantaRefused", [her.id], { about: "other" }), { otherId: her.id, when: { about: "other" } });
}

export function tellBirthday(s: GameState, her: Trainee, choice: "party" | "cake") {
  tell(s, "birthday", her, { when: { choice, about: "self" } });
  if (choice === "party") tell(s, "birthday", witness(s, "birthday", [her.id], { choice, about: "other" }), { otherId: her.id, when: { choice, about: "other" } });
}

/** After a performance. `good`: grade B or better, the line where the game itself cheers them up more. */
export function tellStage(s: GameState, stage: "street" | "showcase", lineup: Trainee[], good: boolean, first = false) {
  const ids = lineup.map((t) => t.id), her = one(dice(s, stage), lineup);
  const mate = one(dice(s, `${stage}:mate`), lineup.filter((t) => t !== her));
  if (stage === "street") {
    if (first) tell(s, "firstStreet", her, { otherId: mate?.id });
    noteGroupChat(s, good ? "streetGood" : "streetBad", ids);
    return;
  }
  const trigger = good ? "showcaseGood" : "showcaseBad";
  tell(s, trigger, her, { otherId: mate?.id, when: { about: "self" } });
  tell(s, trigger, witness(s, trigger, ids, { about: "other" }), { otherId: her?.id, when: { about: "other" } });
  noteGroupChat(s, "showcaseDone", ids);
}

/** After the monthly evaluation, `order` from the first place to the last. */
export function tellEvaluation(s: GameState, order: Trainee[]) {
  tell(s, "traineeOfMonth", order[0]);
  if (order.length >= 3) tell(s, "lastPlace", order[order.length - 1]);
  // After the debut only the reserves are judged: the house doesn't wait up for it any more.
  if (!isDebuted(s)) noteGroupChat(s, "evalDone", order.map((t) => t.id));
}

/**
 * P5: the final evaluation. The group chat first (anybody may speak in it, also from the reserve), then a private
 * message: from who stayed in the reserve, one a day, or from somebody else when there are none.
 * `seven`: the ones who are going to debut (finalPassed).
 */
export function tellFinal(s: GameState, trigger: "finalSoon" | "finalPassed" | "finalPostponed", seven: Trainee[] = [], reserves: Trainee[] = []) {
  noteGroupChat(s, trigger);
  for (const her of reserves) tell(s, "reserve", her);
  if (!reserves.length) tell(s, trigger, seven.length ? one(dice(s, trigger), seven) : witness(s, trigger, []));
}

/** Fase 2: always one of the people given (the seven, never the reserve), whoever has a line of her own first. */
const tellSeven = (s: GameState, trigger: MessageTrigger, seven: Trainee[], when?: MessageWhen) => {
  const own = seven.filter((t) => fitting(s, { day: s.day, trigger, from: t.id, when }, t).some((m) => m.traits || m.when));
  tell(s, trigger, one(dice(s, trigger), own.length ? own : seven), when ? { when } : {});
};
/** The group has a concept. Changing it before anybody wrote changes the message; after that there is nothing new to tell. */
export function tellConcept(s: GameState, seven: Trainee[], concept: NonNullable<MessageWhen["concept"]>, first: boolean) {
  const queue = s.phone?.queue ?? [], waiting = queue.some((q) => q.trigger === "concept");
  if (!first && !waiting) return;
  if (waiting) s.phone!.queue = queue.filter((q) => q.trigger !== "concept");
  if (first) noteGroupChat(s, "conceptGroup");
  tellSeven(s, "concept", seven, { concept });
}
/** The parts were given: whoever has the killing part, whoever sings most when it is much more, and whoever sings least. */
export function tellVoices(s: GameState, { killing, star, short }: { killing: string; star: string | null; short: string }) {
  notePhone(s, { trigger: "killingPart", traineeId: killing });
  if (star && star !== killing) notePhone(s, { trigger: "starShare", traineeId: star });
  if (short !== killing && short !== star) notePhone(s, { trigger: "shortPart", traineeId: short });
}
export function tellDebut(s: GameState, trigger: "singleReady" | "rehearsal", seven: Trainee[]) {
  noteGroupChat(s, `${trigger}Group`);
  tellSeven(s, trigger, seven);
}

/** The MV is ready, or a teaser went out. Two teasers in two days and nothing new to say: the queue lets the old one go. */
export function tellMv(s: GameState, trigger: "mvReady" | "teaserOut", seven: Trainee[]) {
  noteGroupChat(s, trigger === "mvReady" ? "mvReadyGroup" : "teaserGroup");
  tellSeven(s, trigger, seven);
}
/** After the shoot. `alone`: whoever had a scene only for her talks about it; the others, about the day. */
export function tellMvShoot(s: GameState, seven: Trainee[], alone: string[]) {
  noteGroupChat(s, "mvShootGroup");
  const star = one(dice(s, "mvScene"), seven.filter((t) => alone.includes(t.id)));
  if (star) tellSeven(s, "mvScene", [star]);
  tellSeven(s, "mvShoot", seven.filter((t) => t !== star));
}

/** The night of the debut: the group first, then one of the seven, on the days after each other. */
export function tellEve(s: GameState, seven: Trainee[]) {
  noteGroupChat(s, "debutEveGroup");
  tellSeven(s, "debutEve", seven);
}
/** The release and the stage are on the same night, and only one conversation a day goes out: what is about the stage waits a day more, so nothing is lost. */
export function tellLaunch(s: GameState, trigger: "released" | "firstStage", seven: Trainee[]) {
  const before = s.phone?.queue?.length ?? 0;
  noteGroupChat(s, `${trigger}Group`);
  tellSeven(s, trigger, seven);
  if (trigger === "firstStage") for (const q of s.phone?.queue?.slice(before) ?? []) q.day += 1;
}
/** The promotion weeks: one of these people tells it (the seven, or the reserves that danced behind them). */
export function tellPromo(s: GameState, trigger: "firstShow" | "trophy" | "backup", who: Trainee[]) { tellSeven(s, trigger, who); }
/** The fan club meeting, the story of Fase 2 and its last day: one of these people tells it. */
export function tellMeeting(s: GameState, trigger: "meetingEve" | "snowShoot" | "reservePromise" | "phase2Done", who: Trainee[]) { if (who.length) tellSeven(s, trigger, who); }
/** Her own fans grew: she noticed (popularity.ts says who and when). */
export function tellFavourite(s: GameState) {
  const who = newFavourite(s);
  if (who) notePhone(s, { trigger: "favourite", traineeId: who });
}

/** A room opened today. */
export function tellRoom(s: GameState, room: NonNullable<MessageWhen["room"]>) {
  if (room !== "practice") noteGroupChat(s, `${room}Open`);
  tell(s, "renovated", witness(s, "renovated", [], { room }), { when: { room } });
}

/* ------------------------------------------------------------------ */
/* Which text                                                          */
/* ------------------------------------------------------------------ */

const holesIn = (text: unknown) => new Set([...JSON.stringify(text).matchAll(/\{(\w+)\}/g)].map((x) => x[1]));
const HOLES = new Map<string, Set<string>>();
const holesOf = (m: PhoneMessage | GroupChat) => { if (!HOLES.has(m.id)) HOLES.set(m.id, holesIn(m.text)); return HOLES.get(m.id)!; };

/** Same rules for private and group texts: "once" never comes back, nothing comes twice in a row. */
const fresh = (s: GameState, m: { id: string; trigger: string; repeat: "once" | "repeatable" }) =>
  s.phone?.lastOf[m.trigger] !== m.id && !(m.repeat === "once" && s.phone?.used.includes(m.id));

/** Private messages she could send now. A personality the player does not know yet is never given away. */
function fitting(s: GameState, item: Waiting, her: Trainee): PhoneMessage[] {
  const traits = traitsRevealed(her, s.day) ? traitsOf(her) : [];
  const got: Partial<Record<string, string>> = item.when ?? {};
  return PHONE_MESSAGES.filter((m) => {
    if (m.trigger !== item.trigger || !fresh(s, m) || (m.traits && !m.traits.some((t) => traits.includes(t)))) return false;
    if (!Object.entries(m.when ?? {}).every(([key, value]) => got[key] === value)) return false;
    const holes = holesOf(m);
    if (holes.has("client") && item.vars?.client === undefined) return false;
    if (holes.has("attr") && !trainedAttr(her.activity)) return false;
    return !holes.has("o") || Boolean(item.about?.length || item.vars?.o) || s.trainees.length > 1;
  });
}

function composePrivate(s: GameState, item: Waiting): { key: string; entry: Omit<ChatEntry, "n" | "day"> } | null {
  const her = s.trainees.find((t) => t.id === item.from);
  if (!her) return null;
  const roll = dice(s, `${item.trigger}:${her.id}`), list = fitting(s, item, her), own = list.filter((m) => m.traits);
  const message = one(roll, own.length ? own : list);
  if (!message) return null;
  const holes = holesOf(message), vars: ChatVars = {};
  if (holes.has("o")) vars.o = item.vars?.o ?? item.about?.[0].name ?? one(roll, s.trainees.filter((t) => t !== her))!.name;
  if (holes.has("client")) vars.client = item.vars!.client;
  if (holes.has("attr")) vars.attr = trainedAttr(her.activity)!;
  return { key: her.id, entry: { id: message.id, ...(Object.keys(vars).length ? { vars } : {}) } };
}

const SLOTS: Slot[] = ["a", "b", "c"];
const ON_STAGE: GroupTrigger[] = ["streetGood", "streetBad", "showcaseDone", "songOut"];
/** The slots a chat uses: somebody speaks in it, or is named in a line. */
const slotsOf = (c: GroupChat) => SLOTS.filter((x) => holesOf(c).has(x) || Object.values(c.text).some((t) => [...t.lines, ...(t.replies ?? []).flatMap((r) => r.after)].some(([slot]) => slot === x)));

/** Puts people in the slots, in the order given; a slot with a personality only takes somebody known to have it. */
function castSlots(s: GameState, chat: GroupChat, people: Trainee[]): Trainee[] | null {
  const slots = slotsOf(chat), fits = (t: Trainee, slot: Slot) => {
    const need = chat.casting?.[slot];
    return !need || (traitsRevealed(t, s.day) && traitsOf(t).some((x) => need.includes(x)));
  };
  const put = (i: number, taken: Trainee[]): Trainee[] | null => {
    if (i === slots.length) return taken;
    for (const t of people) {
      if (taken.includes(t) || !fits(t, slots[i])) continue;
      const rest = put(i + 1, [...taken, t]);
      if (rest) return rest;
    }
    return null;
  };
  return put(0, []);
}

function composeGroup(s: GameState, item: Waiting): { key: string; entry: Omit<ChatEntry, "n" | "day"> } | null {
  const roll = dice(s, `group:${item.trigger}`), order = shuffled(roll, s.trainees), about = item.about ?? [];
  const inIt = (t: Trainee) => about.some((p) => p.id === t.id), stage = ON_STAGE.includes(item.trigger as GroupTrigger);
  // On stage, who performed talks first. Any other story about somebody is told by the others.
  const people = [...order.filter((t) => inIt(t) === stage), ...order.filter((t) => inIt(t) !== stage)];
  const chats = shuffled(roll, GROUP_CHATS.filter((c) => c.trigger === item.trigger && fresh(s, c)));
  for (const chat of [...chats.filter((c) => c.casting), ...chats.filter((c) => !c.casting)]) {
    const named = holesOf(chat).has("o"), o = named ? about[0] ?? null : null;
    if (named && !o) continue;
    const cast = castSlots(s, chat, people.filter((t) => t.id !== o?.id));
    if (cast) return { key: GROUP_CHAT, entry: { id: chat.id, ...(o ? { vars: { o: o.name } } : {}), cast: cast.map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) })) } };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* The day                                                             */
/* ------------------------------------------------------------------ */

const TEXT = new Map<string, PhoneMessage | GroupChat>([...PHONE_MESSAGES, ...GROUP_CHATS].map((m) => [m.id, m]));
const lastTime = (s: GameState, key: string, trigger: string) => s.phone?.chats[key]?.entries.findLast((e) => TEXT.get(e.id)?.trigger === trigger)?.day ?? -99;

/** Calendar and small talk: things that happen by themselves, not by something the player did. */
function noteTheDay(s: GameState) {
  const date = dateOf(s.day), month = date.getUTCMonth(), monthDay = date.getUTCDate();
  // After Secret Santa (phase2.ts) the house already talked about its Christmas.
  if (month === 11 && monthDay === 25 && !s.phone?.queue?.some((q) => q.trigger === "christmasGroup")) noteGroupChat(s, "christmas");
  if (month === 0 && monthDay === 1) noteGroupChat(s, "newYear");
  if (s.day === NEWS_DAY) noteGroupChat(s, "ygNews");
  if (s.day === SHOWCASE_DAY - 3 && s.seen.includes("invite")) noteGroupChat(s, "showcaseWait");
  if ((s.phase ?? 0) >= 1 && !isDebuted(s) && dateOf(s.day + 3).getUTCDate() === 1) noteGroupChat(s, "evalWait");
  // A week before the night, once per attempt (they are always more than a month apart).
  if ((s.phase ?? 0) >= 1 && !s.plot?.debut && nextFinalDay(s) - s.day === FINAL_SOON_DAYS && s.day - lastTime(s, GROUP_CHAT, "finalSoon") >= FINAL_SOON_EVERY) tellFinal(s, "finalSoon");
  if (month === 6 && dice(s, "rain")() < 1 / 7) noteGroupChat(s, "rain");
  if (s.trainees.length >= 3 && s.trainees.filter((t) => t.energy < TIRED_ENERGY + 10).length >= s.trainees.length * 0.7) noteGroupChat(s, "everybodyTired");
  for (const [id, thread] of Object.entries(s.phone?.chats ?? {})) {
    if (id === GROUP_CHAT || thread.gone || s.day - lastTime(s, id, "longSilence") < SILENCE.every) continue;
    // Only a question at the end of the chat counts, and a "hey, are you there?" is not asked about itself.
    const asked = thread.entries.at(-1);
    if (asked && TEXT.get(asked.id)?.effects && asked.reply === undefined && s.day - asked.day >= SILENCE.after && TEXT.get(asked.id)?.trigger !== "longSilence") notePhone(s, { trigger: "longSilence", traineeId: id });
  }
}

function send(s: GameState, item: Waiting): boolean {
  const small = RANK[item.trigger] <= SMALL_TALK;
  if (small && s.day - lastTime(s, item.from ?? GROUP_CHAT, item.trigger) < SMALL_TALK_EVERY.same) return false;
  if (small && Object.keys(s.phone?.chats ?? {}).some((key) => s.day - lastTime(s, key, item.trigger) < SMALL_TALK_EVERY.anybody)) return false;
  const made = item.from ? composePrivate(s, item) : composeGroup(s, item);
  if (!made) return false;
  const p = phoneOf(s), her = s.trainees.find((t) => t.id === item.from), { trigger, repeat } = TEXT.get(made.entry.id)!;
  const thread = (p.chats[made.key] ??= { name: her?.name ?? "", face: her ? faceOf(her.look) : null, entries: [], readTo: 0 });
  thread.entries = [...thread.entries, { n: p.nextN, day: s.day, ...made.entry }].slice(-CHAT_KEEP);
  p.nextN += 1;
  p.lastDay = s.day;
  p.lastOf[trigger] = made.entry.id;
  if (repeat === "once") p.used.push(made.entry.id);
  return true;
}

/** Nothing for days: somebody says good morning or good night, or the group fills the silence. */
function breakTheQuiet(s: GameState) {
  const roll = dice(s, "quiet"), last = Object.entries(s.phone?.chats ?? {}).find(([, c]) => c.entries.some((e) => e.n === (s.phone?.nextN ?? 0) - 1))?.[0];
  const options: Waiting[] = [];
  for (const her of shuffled(roll, s.trainees.filter((t) => t.id !== last || s.trainees.length === 1))) {
    for (const trigger of shuffled(roll, ["goodMorning", "goodNight"] as const)) options.push({ day: s.day, trigger, from: her.id });
  }
  if (roll() < 1 / 3) options.unshift({ day: s.day, trigger: "quietWeek" });
  options.some((item) => send(s, item));
}

/**
 * Called at the end of advanceDay (in place): at most one new conversation goes out. The most important
 * first, the oldest first among equals; what has nothing to say (no text left, she is gone) is dropped.
 */
export function phoneDay(s: GameState) {
  if (!s.trainees.length) return;
  noteTheDay(s);
  const last = s.phone?.lastDay ?? -99;
  if (last >= s.day) return;
  const queue = (s.phone?.queue ?? []).filter((q) => s.day - q.day <= (q.trigger === "meetingEve" ? 1 : WAIT_DAYS)).sort((a, b) => RANK[b.trigger] - RANK[a.trigger] || a.day - b.day);
  const left: Waiting[] = [];
  let sent = false;
  for (const item of queue) {
    if (sent || (RANK[item.trigger] <= SMALL_TALK && s.day - last < SMALL_TALK_GAP)) left.push(item);
    else sent = send(s, item);
  }
  if (s.phone) s.phone.queue = left;
  if (!sent && !left.length && s.day - last > QUIET_DAYS) breakTheQuiet(s);
}

/* ------------------------------------------------------------------ */
/* The player                                                          */
/* ------------------------------------------------------------------ */

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/** The player picked a reply: saves it and applies its small effect once. In the group it is for everybody in the agency. */
export function answerChat(state: GameState, chat: string, n: number, reply: number): GameState {
  const phone = state.phone, thread = phone?.chats[chat], entry = thread?.entries.find((e) => e.n === n);
  if (!phone || !thread || thread.gone || !entry || entry.reply !== undefined) return state;
  const effect = TEXT.get(entry.id)?.effects?.[reply];
  if (!effect) return state;
  const entries = thread.entries.map((e) => (e === entry ? { ...e, reply } : e));
  const heard = (t: Trainee) => chat === GROUP_CHAT || t.id === chat;
  return {
    ...state,
    trainees: state.trainees.map((t) => (heard(t) ? { ...t, mood: clamp(t.mood + (effect.mood ?? 0)), energy: clamp(t.energy + (effect.energy ?? 0)) } : t)),
    phone: { ...phone, chats: { ...phone.chats, [chat]: { ...thread, entries, readTo: Math.max(thread.readTo, n) } } },
  };
}

/** The player opened a chat: everything in it is read. */
export function readChat(state: GameState, chat: string): GameState {
  const phone = state.phone, thread = phone?.chats[chat], last = thread?.entries[thread.entries.length - 1];
  if (!phone || !thread || !last || thread.readTo >= last.n) return state;
  return { ...state, phone: { ...phone, chats: { ...phone.chats, [chat]: { ...thread, readTo: last.n } } } };
}

/** Newest conversation first. */
export function chatList(state: GameState): { key: string; thread: ChatThread; unread: number; last: ChatEntry }[] {
  return Object.entries(state.phone?.chats ?? {})
    .filter(([, thread]) => thread.entries.length)
    .map(([key, thread]) => ({ key, thread, last: thread.entries[thread.entries.length - 1], unread: thread.entries.filter((e) => e.n > thread.readTo).length }))
    .sort((a, b) => b.last.n - a.last.n);
}

export const unreadCount = (state: GameState) => chatList(state).reduce((sum, c) => sum + c.unread, 0);

/* ------------------------------------------------------------------ */
/* Ready for the screen                                                */
/* ------------------------------------------------------------------ */

const FAMILY_FIRST = new Set(Object.values(TRAINEE_NAMES).filter((p) => p.familyFirst).flatMap((p) => p.family));
/** Friends use the given name. Korean and Chinese names come family first. */
export function shortName(name: string) {
  const [first, ...rest] = name.split(" ");
  return rest.length && FAMILY_FIRST.has(first) ? rest.join(" ") : first;
}

export type ChatBubble = { from: "them" | "me"; who?: { id: string; name: string; face: number | null }; text: string };
export type ChatMoment = {
  n: number;
  day: number;
  id: string;
  bubbles: ChatBubble[];
  /** Empty once answered, or when she is gone. */
  replies: { label: string; index: number }[];
  answered: boolean;
};

/**
 * What the player can answer now: only the end of the conversation. A question she asked weeks ago, with other messages
 * after it, is over: answering it would put today's words in the middle of an old day.
 */
export function openMoment(moments: ChatMoment[]): ChatMoment | null {
  const last = moments.at(-1);
  return last?.replies.length && !last.answered ? last : null;
}

/** The thread as ready bubbles, oldest first: language picked, names in, the picked reply and what came after it included. */
export function chatView(state: GameState, locale: Locale, key: string): ChatMoment[] {
  const thread = state.phone?.chats[key];
  if (!thread) return [];
  const copy = getCopy(locale);
  return thread.entries.flatMap((e): ChatMoment[] => {
    const words = { m: state.managerName, o: e.vars?.o && shortName(e.vars.o) };
    const lines: ChatBubble[] = [], after: ChatBubble[] = [];
    let labels: string[];
    if (key === GROUP_CHAT) {
      const chat = TEXT.get(e.id) as GroupChat | undefined, cast = e.cast ?? [];
      const slots = chat ? slotsOf(chat) : [], of = (slot: Slot) => cast[slots.indexOf(slot)];
      const view = getGroupChat(locale, e.id, { ...words, a: of("a") && shortName(of("a").name), b: of("b") && shortName(of("b").name), c: of("c") && shortName(of("c").name) });
      if (!view) return [];
      const say = ([slot, text]: [Slot, string]): ChatBubble => { const p = of(slot); return { from: "them", who: { id: p?.id ?? slot, name: p?.name ?? "", face: p?.face ?? null }, text }; };
      lines.push(...view.lines.map(say));
      labels = view.replies.map((r) => r.label);
      if (e.reply !== undefined) after.push(...(view.replies[e.reply]?.after ?? []).map(say));
    } else {
      const view = getMessage(locale, e.id, {
        ...words, n: shortName(thread.name), client: e.vars?.client && copy.clients[Number(e.vars.client)], attr: e.vars?.attr && copy.attrs[e.vars.attr as Attr].toLowerCase(),
      });
      if (!view) return [];
      const who = { id: key, name: thread.name, face: thread.face }, say = (text: string): ChatBubble => ({ from: "them", who, text });
      lines.push(...view.lines.map(say));
      labels = view.replies.map((r) => r.label);
      if (e.reply !== undefined) after.push(...(view.replies[e.reply]?.after ?? []).map(say));
    }
    const answered = e.reply !== undefined, mine: ChatBubble[] = answered && labels[e.reply!] ? [{ from: "me", text: labels[e.reply!] }] : [];
    return [{ n: e.n, day: e.day, id: e.id, bubbles: [...lines, ...mine, ...after], replies: answered || thread.gone ? [] : labels.map((label, index) => ({ label, index })), answered }];
  });
}
