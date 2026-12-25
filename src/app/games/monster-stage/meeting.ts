/**
 * Fase 2 (Debut), package 5: the first meeting with the fan club. The player puts the programme together (the hall, one
 * song, one game, one letter and who reads it), books it, and lives the afternoon in three parts. Pure rules, no text:
 * texts are in content/meeting-copy.ts.
 *
 * The clock stops on the step "meeting". Each part is written once, when it ends: a reload comes back to the start of
 * the part that is missing, and nothing is charged or gained twice. No dice in the numbers: what each choice gives and
 * takes can be read before choosing (songGift, gameGift, letterGift, hallGift and meetingForecast).
 */

import { debutWork, singleOnStage, theSeven } from "./debut.ts";
import { clone, finishJob, traitsOf, type DayEvent, type GameState, type JobOffer, type Rank, type Trait } from "./engine.ts";
import { fanGain } from "./facilities.ts";
import { pinPost } from "./fanwall.ts";
import { endOfDay, isDebuted, launchOf, personOf } from "./launch.ts";
import { remember } from "./memories.ts";
import { stageGrade, stageResult } from "./phase0.ts";
import { noteGroupChat, notePhone, tellMeeting } from "./phone.ts";
import { fansOf, gainFor, reconcile } from "./popularity.ts";
import { promoOf, suggestedAgenda } from "./promo.ts";
import { addHype, hypeOf, ownSong, roadDice, songMembers } from "./road.ts";
import { harmonyOf, stageBoost, weekdayOf } from "./routine.ts";
import type { StagePerformance } from "./stage/contract.ts";
import { AUTO_ACCURACY } from "./stage/judge.ts";
import { coveredVoices } from "./stage/seven.ts";
import { M } from "./units.ts";

/** cost in millions of won. A small hall is always full and close; a big one needs many fans to fill. */
export const HALLS = { small: { seats: 300, cost: 6 }, medium: { seats: 800, cost: 18 }, large: { seats: 1500, cost: 36 } } as const;
export type Hall = keyof typeof HALLS;
export const HALL_IDS = Object.keys(HALLS) as Hall[];
/** One ticket, in millions of won, and how many of the fans of the group can come on a Saturday. */
export const TICKET = 0.03, COMING = 0.016;
/** single: the debut song. bside: the pre-debut song, by whoever sang it. together: the single with the fans singing the chorus, without choreography. */
export const MEETING_SONGS = ["single", "bside", "together"] as const;
export type MeetingSong = (typeof MEETING_SONGS)[number];
/** quiz: "who of us?", about facts of this save. steps: the fans call a sequence of moves and it gets longer. */
export const MEETING_GAMES = ["quiz", "steps"] as const;
export type MeetingGame = (typeof MEETING_GAMES)[number];
/** thanks: to who came. road: from the first audition to here. next: what they want to do from now on. */
export const LETTERS = ["thanks", "road", "next"] as const;
export type Letter = (typeof LETTERS)[number];
export type MeetingPlan = { hall: Hall; song: MeetingSong; game: MeetingGame; letter: Letter; /** One of the seven. */ writer: string };

/** What the afternoon is made of; the pieces sum to the score. */
export const MEETING_PIECES = ["song", "game", "letter", "house", "harmony"] as const;
export type MeetingPiece = (typeof MEETING_PIECES)[number];
export const MEETING_MAX: Record<MeetingPiece, number> = { song: 40, game: 15, letter: 20, house: 15, harmony: 10 };

/** What a choice gives (+) and takes (−): fans of the group, and momentum, harmony, mood and energy of the seven. */
export type MeetingGift = { fans: number; hype: number; harmony: number; mood: number; energy: number };
const gift = (more: Partial<MeetingGift>): MeetingGift => ({ fans: 0, hype: 0, harmony: 0, mood: 0, energy: 0, ...more });
const sum = (list: MeetingGift[]): MeetingGift => list.reduce((a, b) => ({ fans: a.fans + b.fans, hype: a.hype + b.hype, harmony: a.harmony + b.harmony, mood: a.mood + b.mood, energy: a.energy + b.energy }), gift({}));

export type MeetingResult = { day: number; score: number; grade: Rank; pieces: Record<MeetingPiece, number>; people: number; income: number } & MeetingGift & {
  /** Of the new fans, how many came for whoever read the letter. */
  writerFans: number;
};
export type Meeting = {
  /** The Saturday of the meeting. */
  date: number;
  /** Until it is booked the player can change everything; Han Seol's suggestion is already there. */
  plan: MeetingPlan;
  booked?: boolean;
  /** How many times the date moved because nothing was booked. */
  moved?: number;
  /** The programme opened by itself once. */
  seen?: boolean;
  /** Parts that are over, while the afternoon goes on. */
  song?: { score: number; performance?: StagePerformance };
  game?: { hits: number; of: number };
  result?: MeetingResult;
};

/** Days after the debut: when the programme opens and the first Saturday it can happen. `notice`: at least this long to prepare. `last`: nothing booked this many days before it, and the date moves a week. */
export const MEETING = { opens: 43, first: 56, notice: 12, last: 2 } as const;
export const meetingOf = (s: GameState): Meeting | null => s.debutRoom?.meeting ?? null;
export const meetingDone = (s: GameState) => Boolean(meetingOf(s)?.result);
/** The programme can be opened (booked or not), until the meeting is over. */
export const meetingOpen = (s: GameState) => Boolean(meetingOf(s) && !meetingDone(s));
/** That Saturday belongs to the fan club: no autographs in the agenda of the promotion. */
export const isMeetingDay = (s: GameState, day: number) => meetingOf(s)?.date === day;
/** For the strip of the week. */
export const meetingMark = (s: GameState, day: number): "meeting"[] => (meetingOpen(s) && isMeetingDay(s, day) ? ["meeting"] : []);

/* ---------- What each choice is worth ---------- */

/** Who comes and what it costs and brings, in won. `full`: 0..1 of the seats. */
export function hallForecast(s: GameState, hall: Hall) {
  const { seats, cost } = HALLS[hall], people = Math.min(seats, Math.round(s.fans * COMING));
  return { seats, people, cost: cost * M, income: Math.round(people * TICKET * M), full: people / seats };
}
/** A small hall is close to everybody; a big one is news, as much as it is full. */
export const hallGift = (s: GameState, hall: Hall): MeetingGift => gift(hall === "small" ? { harmony: 3, mood: 4 } : hall === "large" ? { hype: Math.round(8 * hallForecast(s, hall).full) } : { hype: 2, mood: 2 });

const SONG_GIFT: Record<MeetingSong, MeetingGift> = { single: gift({ fans: 150, hype: 4, energy: -15 }), bside: gift({ fans: 300, hype: -3, energy: -10 }), together: gift({ harmony: 3, mood: 5, energy: -5 }) };
export const songGift = (song: MeetingSong) => SONG_GIFT[song];
/** The pre-debut song can only be sung by a group that has one. */
export const songOpen = (s: GameState, song: MeetingSong) => song !== "bside" || ownSong(s) !== null;
/** Whoever sings the pre-debut song today, always from the seven: verse, chorus, killing part. */
export const bsideTrio = (s: GameState) => songMembers({ ...s, trainees: theSeven(s) });
/** single, together: the bar of a friendly hall, under the one of a TV show. bside: it was made to be sung by three. `crowd`: the part of "together" that belongs to the seats, and `choir` how well a full house sings: it helps a young group more than a great one. */
export const MEETING_BAR = { single: 50, bside: 36, crowd: 0.3, choir: 80 } as const;
/** 0..100: what the song would score today. `accuracy` 0.5 is the automatic mode. */
export function songScore(s: GameState, song: MeetingSong, accuracy = AUTO_ACCURACY, hall: Hall = meetingOf(s)?.plan.hall ?? "small"): number {
  const own = song === "bside" ? ownSong(s) : null;
  if (own) { const boost = stageBoost(s, own.style); return stageResult(bsideTrio(s), own.style, accuracy, { ...boost, points: boost.points - MEETING_BAR.bside }).score; }
  const { score } = singleOnStage(s, accuracy, MEETING_BAR.single);
  // Without the choreography the seats do a part of the work: an empty hall doesn't sing.
  return song === "together" ? Math.round(score * (1 - MEETING_BAR.crowd) + MEETING_BAR.choir * MEETING_BAR.crowd * (0.6 * hallForecast(s, hall).full + (0.4 * hypeOf(s)) / 100)) : score;
}

/** quiz: for each right answer. steps: for each round, and the energy once. */
export const GAME_GIFT: Record<MeetingGame, { hit: MeetingGift; once: MeetingGift }> = { quiz: { hit: gift({ fans: 50 }), once: gift({ mood: 2 }) }, steps: { hit: gift({ hype: 2 }), once: gift({ mood: 4, energy: -5 }) } };
export const gameLength = (game: MeetingGame) => (game === "quiz" ? QUIZ_LENGTH : STEP_ROUNDS.length);
/** The automatic mode gets more than half right. */
export const autoHits = (of: number) => Math.ceil(of / 2);
export const gameGift = (game: MeetingGame, hits = autoHits(gameLength(game))) => sum([GAME_GIFT[game].once, ...Array.from({ length: hits }, () => GAME_GIFT[game].hit)]);

const LETTER_GIFT: Record<Letter, MeetingGift> = { thanks: gift({ fans: 300 }), road: gift({ harmony: 5, mood: 6 }), next: gift({ fans: 120, hype: 6 }) };
export const letterGift = (letter: Letter) => LETTER_GIFT[letter];
/** Whose letter sounds most like her: every personality has one. */
export const LETTER_TRAITS: Record<Letter, readonly Trait[]> = { thanks: ["sensitive", "cheerful", "shy"], road: ["hardworking", "perfectionist", "shy"], next: ["competitive", "natural", "lazy"] };
export const letterSuits = (s: GameState, letter: Letter, writer: string) => { const her = theSeven(s).find((t) => t.id === writer); return Boolean(her && traitsOf(her).some((x) => LETTER_TRAITS[letter].includes(x))); };
/** Of the fans that come because of the letter: `base`, and `other` more for whoever has the fewest, because it is the first time many people listen to her. */
export const WRITER = { fans: 200, least: 150 } as const;
const share = (n: number, from: number, to: number) => Math.max(0, Math.min(1, (n - from) / (to - from)));
/** Points of the letter, 12 to 20 (never a bad one): how much of a voice she has in front of people, and a letter that sounds like her. */
export function letterPoints(s: GameState, letter: Letter, writer: string): number {
  const her = theSeven(s).find((t) => t.id === writer);
  return her ? 12 + Math.round(4 * share((her.attrs.charisma + her.attrs.variety) / 2, 45, 85)) + (letterSuits(s, letter, writer) ? 4 : 0) : 12;
}
/** Fans that come for whoever reads it. */
export function writerFans(s: GameState, writer: string): number {
  const all = theSeven(s).map((t) => fansOf(s, t.id));
  return WRITER.fans + (all.length && fansOf(s, writer) <= Math.min(...all) ? WRITER.least : 0);
}

/** Full seats are worth more the more there are of them, but a small full hall beats a big one with holes. */
const HOUSE: Record<Hall, number> = { small: 12, medium: 14, large: 15 };
function piecesOf(s: GameState, plan: MeetingPlan, song: number, hits: number, of: number): Record<MeetingPiece, number> {
  return {
    song: Math.round((MEETING_MAX.song * song) / 100), game: Math.round(MEETING_MAX.game * (0.5 + (0.5 * hits) / (of || 1))), letter: letterPoints(s, plan.letter, plan.writer),
    house: Math.round(HOUSE[plan.hall] * hallForecast(s, plan.hall).full), harmony: Math.round((MEETING_MAX.harmony * harmonyOf(s)) / 100),
  };
}
/** Everybody who came tells somebody about it: the more people and the better the afternoon, the more fans. Before the team and the momentum (fanGain). */
const CROWD = { base: 250, person: 1, hype: 4, mood: 6 } as const;
function outcome(s: GameState, plan: MeetingPlan, pieces: Record<MeetingPiece, number>, hits: number): Omit<MeetingResult, "day"> {
  const score = MEETING_PIECES.reduce((n, p) => n + pieces[p], 0), { people, income } = hallForecast(s, plan.hall), hers = writerFans(s, plan.writer);
  const all = sum([gift({ fans: fanGain(s, ((CROWD.base + CROWD.person * people) * score) / 60) + hers, hype: CROWD.hype, mood: CROWD.mood }), hallGift(s, plan.hall), songGift(plan.song), gameGift(plan.game, hits), letterGift(plan.letter)]);
  return { score, grade: stageGrade(score), pieces, people, income, ...all, writerFans: hers };
}
/** The whole afternoon in the automatic mode, with this programme and the group of today: what the planner shows before booking. */
export function meetingForecast(s: GameState, plan: MeetingPlan = meetingOf(s)!.plan): Omit<MeetingResult, "day"> & { cost: number } {
  const of = gameLength(plan.game), hits = autoHits(of);
  return { ...outcome(s, plan, piecesOf(s, plan, songScore(s, plan.song, AUTO_ACCURACY, plan.hall), hits, of), hits), cost: hallForecast(s, plan.hall).cost };
}

/** Han Seol's idea: the biggest hall that gets (almost) full and that the agency can pay without worry, and the letter that sounds most like whoever reads it. */
export function suggestedMeeting(s: GameState): MeetingPlan {
  const hall = [...HALL_IDS].reverse().find((h) => { const f = hallForecast(s, h); return f.full >= 0.9 && s.money >= f.cost * 2; }) ?? "small", seven = theSeven(s);
  const letters = seven.flatMap((t) => LETTERS.map((letter) => ({ writer: t.id, letter, points: letterPoints(s, letter, t.id) }))), best = letters.length ? letters.reduce((a, b) => (b.points > a.points ? b : a)) : null;
  return { hall, song: "single", game: "quiz", letter: best?.letter ?? "thanks", writer: best?.writer ?? "" };
}

/* ---------- The date ---------- */

/** The first Saturday they can have, with time to prepare. */
export function meetingDate(s: GameState): number {
  let date = Math.max((launchOf(s)?.day ?? s.day) + MEETING.first, s.day + MEETING.notice);
  while (weekdayOf(date) !== 5) date += 1;
  return date;
}
/** Every morning after the debut (in place): the programme opens, the date moves when nothing was booked, the eve and the day. Returns the news. */
export function meetingMorning(s: GameState): DayEvent[] {
  if (!isDebuted(s) || !s.debutRoom || meetingDone(s)) return [];
  const now = s.debutRoom.meeting, events: DayEvent[] = [];
  if (!now) {
    if (s.day < launchOf(s)!.day + MEETING.opens) return [];
    const date = meetingDate(s);
    s.debutRoom.meeting = { date, plan: suggestedMeeting(s), seen: false };
    return [{ key: "eventMeetingOpen", vars: { day: date } }];
  }
  if (!now.booked) {
    // More than a week at once only in a save that slept through it.
    if (s.day < now.date - MEETING.last) return [];
    do Object.assign(now, { date: now.date + 7, moved: (now.moved ?? 0) + 1 }); while (s.day >= now.date - MEETING.last);
    // That Saturday is free again: the autographs come back, and nobody pays for the wait.
    const promo = promoOf(s);
    if (promo && promo.over === undefined && weekdayOf(s.day) < 5) promo.agenda.signing = suggestedAgenda(s).signing;
    return [{ key: "eventMeetingMoved", vars: { day: now.date } }];
  }
  if (s.day === now.date - 1) tellMeeting(s, "meetingEve", theSeven(s));
  if (!meetingToday(s)) return events;
  events.push({ key: "eventMeetingToday" });
  // Nobody misses it: whoever is still out (an old save, a job from before the booking) finished early, and the job is paid in full.
  for (const t of theSeven(s)) if (t.activity.kind === "job") finishJob(s, t, events);
  return events;
}
/** One of the seven would still be out on the afternoon that is booked: she doesn't take this job. */
export const missesMeeting = (s: GameState, traineeId: string, job: Pick<JobOffer, "days">) =>
  Boolean(meetingOf(s)?.booked && !meetingDone(s) && s.day + job.days > meetingOf(s)!.date && theSeven(s).some((t) => t.id === traineeId));

/** Changes the programme, until it is booked. A song that doesn't exist or a reader who isn't one of the seven changes nothing. */
export function planMeeting(state: GameState, plan: Partial<MeetingPlan>): GameState {
  if (!meetingOpen(state) || meetingOf(state)!.booked || (plan.song && !songOpen(state, plan.song)) || (plan.writer && !theSeven(state).some((t) => t.id === plan.writer))) return state;
  const next = clone(state);
  next.debutRoom!.meeting = { ...meetingOf(next)!, plan: { ...meetingOf(next)!.plan, ...plan }, seen: true };
  return next;
}
/** The window opened by itself once. */
export const seeMeeting = (state: GameState): GameState => (meetingOf(state)?.seen === false ? { ...state, debutRoom: { ...state.debutRoom!, meeting: { ...meetingOf(state)!, seen: true } } } : state);
/** money: the hall costs more than there is. song: the pre-debut song isn't theirs to sing. */
export const bookBlock = (s: GameState): "money" | "song" | null => { const now = meetingOf(s); return !now ? null : !songOpen(s, now.plan.song) ? "song" : s.money < hallForecast(s, now.plan.hall).cost ? "money" : null; };
export function bookMeeting(state: GameState): GameState {
  const now = meetingOf(state);
  if (!now || now.booked || meetingDone(state) || bookBlock(state)) return state;
  const next = clone(state);
  next.money -= hallForecast(state, now.plan.hall).cost;
  next.debutRoom!.meeting = { ...now, booked: true, seen: true };
  return next;
}

/* ---------- The afternoon ---------- */

export const meetingToday = (s: GameState) => { const now = meetingOf(s); return Boolean(now?.booked && !now.result && now.date <= s.day); };
/** Stops the clock on the day (in place). */
export function openMeetingDay(s: GameState): boolean {
  if (s.step !== "hub" || !isDebuted(s) || !meetingToday(s)) return false;
  s.step = "meeting";
  return true;
}
export function playMeetingSong(state: GameState, performance?: StagePerformance): GameState {
  const now = meetingOf(state);
  if (state.step !== "meeting" || !now || now.song) return state;
  const next = clone(state);
  next.debutRoom!.meeting!.song = { score: songScore(state, now.plan.song, performance?.accuracy), ...(performance ? { performance } : {}) };
  return next;
}

/** A question of the quiz about the seven. `vars` goes to the text; `answer` is the id of the right one. */
export const QUIZ_KINDS = ["killing", "opening", "leader", "first", "rap", "origin", "trait", "favourite"] as const;
export type QuizKind = (typeof QUIZ_KINDS)[number];
export type QuizQuestion = { kind: QuizKind; answer: string; options: string[]; vars?: Record<string, string> };
export const QUIZ_LENGTH = 5;
/** Three names for each question. */
export const QUIZ_OPTIONS = 3;
/** The one thing that is true for exactly one of them, or nothing: a question never has two right answers. */
const only = <T,>(list: T[]) => (list.length === 1 ? list[0] : undefined);
/** Five facts of this save, each of another kind and as many different people as possible. The same five after a reload. */
export function meetingQuiz(s: GameState): QuizQuestion[] {
  const seven = theSeven(s), { single } = debutWork(s), parts = single ? coveredVoices(s, single.voices).parts : undefined, dice = roadDice(s, `quiz:${meetingOf(s)?.date ?? 0}`);
  const mix = <T,>(list: readonly T[]) => list.map((x) => ({ x, n: dice() })).sort((a, b) => a.n - b.n).map((e) => e.x);
  const least = Math.min(...seven.map((t) => t.joinedDay)), most = Math.max(...seven.map((t) => fansOf(s, t.id)));
  const origins = mix(seven).filter((t) => seven.filter((x) => x.origin === t.origin).length === 1), alone = mix(seven).flatMap((t) => traitsOf(t).filter((x) => seven.filter((o) => traitsOf(o).includes(x)).length === 1).map((trait) => ({ id: t.id, trait })));
  const facts: Record<QuizKind, { answer: string | undefined; vars?: Record<string, string> }> = {
    killing: { answer: parts?.killing }, opening: { answer: parts?.opening }, rap: { answer: parts?.rap }, leader: { answer: s.plot?.debut?.cast.find((p) => p.position === "leader")?.id },
    first: { answer: only(seven.filter((t) => t.joinedDay === least))?.id }, favourite: { answer: most > 0 ? only(seven.filter((t) => fansOf(s, t.id) === most))?.id : undefined },
    origin: { answer: origins[0]?.id, vars: { origin: origins[0]?.origin ?? "" } }, trait: { answer: alone[0]?.id, vars: { trait: alone[0]?.trait ?? "" } },
  };
  // Without a unique fact left for the last places, the same person may answer twice, never the same kind.
  let left = mix(QUIZ_KINDS.filter((k) => seven.some((t) => t.id === facts[k].answer)));
  const out: QuizQuestion[] = [];
  while (left.length && out.length < QUIZ_LENGTH) {
    const kind = left.find((k) => !out.some((q) => q.answer === facts[k].answer)) ?? left[0], { answer, vars } = facts[kind];
    left = left.filter((k) => k !== kind);
    out.push({ kind, answer: answer!, options: mix([answer!, ...mix(seven.filter((t) => t.id !== answer)).slice(0, QUIZ_OPTIONS - 1).map((t) => t.id)]), ...(vars ? { vars } : {}) });
  }
  return out;
}
export const MOVES = ["left", "right", "spin", "hands"] as const;
export type Move = (typeof MOVES)[number];
/** The three rounds of the game of the steps. */
export const STEP_ROUNDS = [3, 4, 5] as const;
/** Never the same move twice in a row, at least three different ones in each round, and no round that starts like another. */
export function meetingSteps(s: GameState): Move[][] {
  const dice = roadDice(s, `steps:${meetingOf(s)?.date ?? 0}`), out: Move[][] = [];
  for (const n of STEP_ROUNDS) {
    const round: Move[] = [];
    while (round.length < n) {
      const free = MOVES.filter((m) => m !== round.at(-1) && !(round.length === 0 && out.some((r) => r[0] === m)) && !(round.length === 2 && round.includes(m)));
      round.push(free[Math.floor(dice() * free.length)]);
    }
    out.push(round);
  }
  return out;
}
/** `hits` missing: the automatic mode, which is never punished. */
export function finishMeetingGame(state: GameState, hits?: number): GameState {
  const now = meetingOf(state);
  if (state.step !== "meeting" || !now?.song || now.game) return state;
  const of = now.plan.game === "quiz" ? meetingQuiz(state).length : STEP_ROUNDS.length, next = clone(state);
  next.debutRoom!.meeting!.game = { hits: Math.max(0, Math.min(of, Math.round(hits ?? autoHits(of)))), of };
  return next;
}
/** How the afternoon went, ready to be written: the same numbers the last screen shows. */
export function meetingResult(s: GameState): Omit<MeetingResult, "day"> {
  const now = meetingOf(s)!, hits = now.game?.hits ?? 0;
  return outcome(s, now.plan, piecesOf(s, now.plan, now.song?.score ?? 0, hits, now.game?.of ?? 1), hits);
}
/** The letter was read: the afternoon is over. */
export function finishMeeting(state: GameState): GameState {
  const now = meetingOf(state);
  if (state.step !== "meeting" || !now?.song || !now.game || now.result) return state;
  const next = clone(state), result = meetingResult(state), seven = theSeven(next), her = seven.find((t) => t.id === now.plan.writer);
  next.fans += result.fans - result.writerFans;
  reconcile(next);
  next.fans += result.writerFans;
  if (her) gainFor(next, her.id, result.writerFans); else reconcile(next);
  next.money += result.income;
  for (const t of seven) { t.energy = Math.max(0, t.energy + result.energy); t.mood = Math.min(100, t.mood + result.mood); }
  // The whole group did it together: it counts for the week, like a show.
  next.lastSessionDay = next.day;
  next.harmony = Math.min(100, Math.round((harmonyOf(next) + result.harmony) * 100) / 100);
  next.debutRoom!.meeting!.result = { day: next.day, ...result, hype: addHype(next, result.hype) };
  next.step = "meeting-result";
  next.log.unshift({ day: next.day, key: "logMeeting", vars: { grade: result.grade, people: result.people } });
  remember(next, "fanMeeting", her ? [her, ...seven.filter((t) => t !== her)] : seven, { grade: result.grade, people: result.people });
  pinPost(next, { topic: "meeting", tone: "love", vars: { song: now.plan.song, game: now.plan.game } });
  if (her) { pinPost(next, { topic: "echo", tone: "love", who: personOf(her), vars: { echo: `letter:${now.plan.letter}` } }); pinPost(next, { topic: "letter", tone: "love", who: personOf(her), vars: { letter: now.plan.letter } }); notePhone(next, { trigger: "meetingAfter", traineeId: her.id }); }
  noteGroupChat(next, "meetingGroup");
  return next;
}
export const closeMeeting = (state: GameState): GameState => (state.step === "meeting-result" ? endOfDay({ ...state, step: "hub" }) : state);
