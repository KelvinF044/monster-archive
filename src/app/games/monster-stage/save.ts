/**
 * Save export and import: a copyable code and a .json file, both carrying the save version.
 *
 * Code:  "MS1-Z-" + base64url(gzip(JSON))  when the browser can compress (all current ones),
 *        "MS1-J-" + base64url(JSON)        otherwise.
 * File:  { format: "monster-stage-save", version, exportedAt, game }.
 * Import also accepts the raw JSON of a file or of the localStorage save.
 *
 * Versions: GameState.version is SAVE_VERSION. When the save shape changes, raise SAVE_VERSION in
 * engine.ts and add MIGRATIONS[old] that turns an old save into the next version. Saves from a
 * newer game are refused instead of being half-read.
 */

import { STAFF_CANDIDATES } from "./content/facilities-copy.ts";
import { GROUP_CHATS } from "./content/group-chats.ts";
import { PHONE_MESSAGES } from "./content/messages.ts";
import { KILLING_STYLES, SONG_THEMES } from "./content/road-copy.ts";
import { ATTRS, DEBUT_SIZE, FACE_COUNT, RANKS, SAVE_VERSION, SOLO_TYPES, type GameState } from "./engine.ts";
import { CONCEPTS, EXTRAS, PARTS, REHEARSALS_KEPT, REHEARSAL_PIECES, SINGLE_BUDGETS, moveDebut } from "./debut.ts";
import { EXPRESSIONS } from "./expressions.ts";
import { WORKS } from "./facilities.ts";
import { POST_TOPICS, WALL_KEPT } from "./fanwall.ts";
import { RELEASE_PIECES, REPLIES, STAGE_PIECES, debutTonight, isDebuted, launchOf, openDebutNight, releaseResult, saleOf, type Reply } from "./launch.ts";
import { MEMORY_IDS, PHOTO_MAX, backfillMemories } from "./memories.ts";
import { CAMERAS, CAST_SIZES, MV, MV_BUDGETS, MV_PIECES, SCENES, SETS, SNOW_POINTS, mvResult, type MvBudget, type MvScene } from "./mv.ts";
import { BM_NEWS } from "./content/bm-news.ts";
import { PHASE1_EVENTS } from "./content/phase1-events.ts";
import { PHASE2_EVENTS, isPhase2Event } from "./content/phase2-events.ts";
import { NEWS_IDEAS } from "./content/bm-ideas.ts";
import { SCENES as STORY, getSceneText, isPhase2Scene } from "./content/scenes.ts";
import { POSITIONS, finalGoals } from "./final.ts";
import { HALLS, HALL_IDS, LETTERS, MEETING_GAMES, MEETING_MAX, MEETING_PIECES, MEETING_SONGS, STEP_ROUNDS, QUIZ_LENGTH, meetingDate, meetingDone, meetingToday, openMeetingDay, songOpen, suggestedMeeting, type Hall, type MeetingGame, type MeetingSong } from "./meeting.ts";
import { ACTS, EXPRESSIONS as POSES, PLANS, SHOW, SHOW_MAX, SHOW_PIECES, SIGNING_CARDS, SIGNING_FANS, SLOTS, TONES, grandOpen, isShow, lastShow, lastSigning, nextMonday, openPromoDay, promoDone, promoOf, promoOpen, rivalsOf, signingClosed, slotOf, type Promo, type ShowId } from "./promo.ts";
import { sceneEffects, type SceneNow } from "./plot.ts";
import { EVENT_CHOICES, SONG_ATTRS, isPhase1Event, stageGrade, type EventId } from "./phase0.ts";
import { EVAL_ATTRS, EVAL_TRIO } from "./phase1.ts";
import { CHAT_KEEP, GROUP_CHAT } from "./phone.ts";
import { readPopularity } from "./popularity.ts";
import { FANDOM_NAME_MAX, FAN_COLORS, GROUP_NAME_MAX, SONG_BUDGETS, SONG_PRIZE, songStep, tidyName } from "./road.ts";
import { SOLOS_KEPT } from "./solo.ts";
import { TAKES, TAKE_POINTS } from "./road/filming.ts";
import { PLACES, TEASERS, type Teaser } from "./teasers.ts";
import { MOMENT_VERSIONS, weekdayOf } from "./routine.ts";

export const SAVE_FORMAT = "monster-stage-save";
const CODE_PREFIX = "MS1-";

export type SaveFile = { format: typeof SAVE_FORMAT; version: number; exportedAt: string; game: GameState };
export type SaveError = "empty" | "format" | "corrupt" | "newer" | "invalid";
export type ImportResult = { ok: true; game: GameState } | { ok: false; error: SaveError };

type Raw = Record<string, unknown>;

/** MIGRATIONS[n] upgrades a version-n save to version n + 1. Version 0 = saves without a version. */
const MIGRATIONS: Record<number, (g: Raw) => Raw> = {
  0: (g) => ({ ...g, version: 1 }),
  // R2: the loan starts being repaid (loanTaken = what was borrowed, nothing was repaid before)
  // and the tutorial went from 15 steps to 7 (a save in the middle of it keeps its place).
  1: (g) => ({
    ...g,
    version: 2,
    loanTaken: isNum(g.loan) ? Math.max(0, g.loan) : 0,
    tutorial: isNum(g.tutorial) ? (OLD_TUTORIAL_STEP[g.tutorial] ?? "done") : g.tutorial,
  }),
};

/** Old 15-step tutorial index -> new 7-step index (welcome, resources, pick, activities, staff, jobs, speed). */
const OLD_TUTORIAL_STEP: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6, 12: 6, 13: 6, 14: 6 };

const isObj = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === "string";

function validPerson(p: unknown) {
  if (!isObj(p) || !isStr(p.id) || !isStr(p.name) || !isObj(p.attrs) || !isObj(p.look)) return false;
  return ATTRS.every((a) => isNum((p.attrs as Raw)[a]));
}

function validShowcase(r: unknown) {
  if (!isObj(r) || !Array.isArray(r.lineup) || !isNum(r.score)) return null;
  const { performance, ...rest } = r;
  return { ...rest, ...(isObj(performance) && isNum(performance.accuracy) ? { performance } : {}) };
}

/* Package P2. Every field is optional: one that lost its shape is dropped, and the game goes on as if it
   had never been used. Nothing is added to a save that does not have them. */

const PACKAGE_TWO = ["routine", "harmony", "lastSessionDay", "lastMomentDay", "building", "staff", "staffGone", "poachCalls", "moment", "poach"];

const TAUGHT: readonly unknown[] = ["vocal", "dance", "rap"];
/** Training blocks and activities share this shape. */
const validTraining = (b: Raw) => (b.kind === "class" ? TAUGHT.includes(b.attr) : (ATTRS as readonly unknown[]).includes(b.attr));
const validWeek = (w: unknown) => Array.isArray(w) && w.length === 7
  && w.every((b) => isObj(b) && (b.kind === "rest" || b.kind === "job" || ((b.kind === "train" || b.kind === "group" || b.kind === "class") && validTraining(b))));
const keep = (o: unknown, ok: (v: unknown) => boolean) => (isObj(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => ok(v))) : {});
const isStaffId = (v: unknown): v is keyof typeof STAFF_CANDIDATES => isStr(v) && Object.hasOwn(STAFF_CANDIDATES, v);
const isWork = (v: unknown) => (WORKS as readonly unknown[]).includes(v);

function packageTwo(g: Raw): Raw {
  const out: Raw = {};
  if (isObj(g.routine)) {
    out.routine = { group: validWeek(g.routine.group) ? g.routine.group : null, own: keep(g.routine.own, validWeek), byHand: keep(g.routine.byHand, isNum) };
  }
  if (isNum(g.harmony)) out.harmony = Math.max(0, Math.min(100, g.harmony));
  for (const key of ["lastSessionDay", "lastMomentDay"]) if (isNum(g[key])) out[key] = g[key];
  if (isObj(g.building)) {
    const { done, now, opening } = g.building;
    const ready = Array.isArray(done) ? [...new Set(done.filter(isWork))] : [];
    const running = isObj(now) && isWork(now.id) && !ready.includes(now.id) && isNum(now.startDay) && isNum(now.endDay) ? now : null;
    out.building = { done: ready, now: running, ...(opening === undefined ? {} : { opening: ready.includes(opening) ? opening : null }) };
  }
  if (Array.isArray(g.staff)) {
    const roles = new Set<string>();
    out.staff = g.staff.filter((p) => {
      const ok = isObj(p) && isStaffId(p.id) && STAFF_CANDIDATES[p.id].role === p.role && (RANKS as readonly unknown[]).includes(p.level)
        && isNum(p.salary) && p.salary >= 0 && isNum(p.hiredDay) && !roles.has(p.role as string);
      if (ok) roles.add(p.role as string);
      return ok;
    });
  }
  if (Array.isArray(g.staffGone)) out.staffGone = g.staffGone.filter(isStaffId);
  if (Array.isArray(g.poachCalls)) out.poachCalls = g.poachCalls.filter(isNum);
  if (g.moment !== undefined) {
    const m = g.moment;
    out.moment = isObj(m) && isStr(m.n) && isStr(m.o) && (m.kind === "click" || m.kind === "clash") && isNum(m.day)
      && Number.isInteger(m.version) && (m.version as number) >= 0 && (m.version as number) < MOMENT_VERSIONS ? m : null;
  }
  // The clock waits for this answer, so it must be about someone who is really in the team.
  if (g.poach !== undefined) {
    const p = g.poach;
    out.poach = isObj(p) && isNum(p.day) && ((out.staff as Raw[] | undefined) ?? []).some((x) => x.id === p.staffId) ? p : null;
  }
  return out;
}

/* Package P3. Same rule: a broken piece is dropped alone, the rest of the phone and of the album stays. */

const isInt = (v: unknown): v is number => Number.isInteger(v);
const isFace = (v: unknown): v is number => isInt(v) && v >= 0 && v < FACE_COUNT;
const only = (o: unknown, keys: string[]) => { const out = keep(o, isStr); return Object.fromEntries(keys.filter((k) => k in out).map((k) => [k, out[k]])); };
const MESSAGES = new Map(PHONE_MESSAGES.map((m) => [m.id, m])), GROUPS = new Map(GROUP_CHATS.map((c) => [c.id, c]));
const TRIGGERS = { private: new Set<unknown>(PHONE_MESSAGES.map((m) => m.trigger)), group: new Set<unknown>(GROUP_CHATS.map((c) => c.trigger)) };
/** Things waiting to become a message: a day never has more than a handful. */
const QUEUE_MAX = 60;
const people = (list: unknown) => (Array.isArray(list) ? list.filter((p) => isObj(p) && isStr(p.id) && isStr(p.name)) as Raw[] : []);

function validEntry(e: unknown, group: boolean): Raw | null {
  if (!isObj(e) || !isInt(e.n) || e.n < 1 || !isNum(e.day) || !isStr(e.id)) return null;
  const text = group ? GROUPS.get(e.id) : MESSAGES.get(e.id);
  if (!text) return null;
  const vars = only(e.vars, ["o", "client", "attr"]);
  if (vars.attr !== undefined && !(ATTRS as readonly unknown[]).includes(vars.attr)) return null;
  const cast = people(e.cast).map((p) => ({ id: p.id, name: p.name, ...(isFace(p.face) ? { face: p.face } : {}) }));
  if (group && cast.length < 2) return null;
  return {
    n: e.n, day: e.day, id: e.id, ...(Object.keys(vars).length ? { vars } : {}), ...(group ? { cast: cast.slice(0, 3) } : {}),
    ...(text.effects && (e.reply === 0 || e.reply === 1) ? { reply: e.reply } : {}),
  };
}

function validPhone(p: unknown): Raw | null {
  if (!isObj(p) || !isObj(p.chats)) return null;
  const chats: Raw = {};
  let top = 0;
  for (const [key, c] of Object.entries(p.chats)) {
    if (!isObj(c) || !Array.isArray(c.entries)) continue;
    const entries = c.entries.map((e) => validEntry(e, key === GROUP_CHAT)).filter((e) => e !== null).sort((a, b) => (a.n as number) - (b.n as number)).slice(-CHAT_KEEP);
    if (!entries.length) continue;
    const last = entries[entries.length - 1].n as number;
    top = Math.max(top, last);
    chats[key] = { name: isStr(c.name) ? c.name : "", face: isFace(c.face) ? c.face : null, entries, readTo: isNum(c.readTo) ? c.readTo : last, ...(c.gone === true ? { gone: true } : {}) };
  }
  return {
    chats,
    nextN: Math.max(isInt(p.nextN) ? p.nextN : 1, top + 1),
    used: Array.isArray(p.used) ? [...new Set(p.used.filter((id) => MESSAGES.has(id as string) || GROUPS.has(id as string)))] : [],
    lastOf: keep(p.lastOf, isStr),
    lastDay: isNum(p.lastDay) ? p.lastDay : -99,
    queue: (Array.isArray(p.queue) ? p.queue : []).filter((q) => isObj(q) && isNum(q.day) && TRIGGERS[q.from === undefined ? "group" : "private"].has(q.trigger) && (q.from === undefined || isStr(q.from))).slice(-QUEUE_MAX)
      .map((q: Raw) => {
        const about = people(q.about).map((x) => ({ id: x.id, name: x.name })), when = only(q.when, ["room", "choice", "about", "concept"]), vars = only(q.vars, ["o", "client", "attr"]);
        return {
          day: q.day, trigger: q.trigger, ...(q.from === undefined ? {} : { from: q.from }), ...(about.length ? { about } : {}),
          ...(Object.keys(when).length ? { when } : {}), ...(Object.keys(vars).length ? { vars } : {}),
        };
      }),
  };
}

function validMemories(list: unknown[]): Raw[] {
  const known = new Set<unknown>();
  return list.flatMap((m) => {
    if (!isObj(m) || !(MEMORY_IDS as readonly unknown[]).includes(m.id) || known.has(m.id) || !isNum(m.day) || !Array.isArray(m.cast)) return [];
    known.add(m.id);
    const vars = keep(m.vars, (v) => isStr(v) || isNum(v));
    return [{
      id: m.id, day: m.day, cast: people(m.cast).filter((p) => isFace(p.face)).slice(0, PHOTO_MAX).map((p) => ({ id: p.id, name: p.name, face: p.face })),
      ...(Object.keys(vars).length ? { vars } : {}), seen: m.seen === true,
    }];
  });
}

function packageThree(g: Raw): Raw {
  const phone = validPhone(g.phone);
  return { ...(phone ? { phone } : {}), ...(Array.isArray(g.memories) ? { memories: validMemories(g.memories) } : {}) };
}

/* Package P4. Same rule again. What was already online or released stays that way even when its numbers were lost:
   airing it again would pay twice. */

const isOne = (list: readonly unknown[], v: unknown) => list.includes(v);
const inside = (v: unknown, min: number, max: number, or = min) => (isNum(v) ? Math.max(min, Math.min(max, v)) : or);
const STYLES = Object.keys(SONG_ATTRS), EVAL_TYPES = [...Object.keys(EVAL_ATTRS), "free"], TOP = SONG_PRIZE.SS;
const faces = (list: unknown) => people(list).filter((p) => isFace(p.face)).map((p) => ({ id: p.id, name: p.name, face: p.face }));

function validPerformance(p: unknown): Raw | null {
  if (!isObj(p) || !isNum(p.accuracy)) return null;
  const count = (v: unknown) => Math.floor(inside(v, 0, 9999));
  return {
    mode: p.mode === "play" ? "play" : "auto", level: p.level === "normal" ? "normal" : "easy", accuracy: inside(p.accuracy, 0, 1),
    maxCombo: count(p.maxCombo), perfect: count(p.perfect), good: count(p.good), miss: count(p.miss),
  };
}

function validVideo(v: unknown): Raw | null {
  if (!isObj(v) || !isOne(ATTRS, v.format) || !isNum(v.filmedDay) || !isNum(v.outDay)) return null;
  const [who] = faces([v.who]);
  if (!who) return null;
  const takes = (Array.isArray(v.takes) ? v.takes : []).filter((t) => isObj(t) && Object.hasOwn(TAKE_POINTS, t.mark as string) && isOne(EXPRESSIONS, t.expression)).slice(0, TAKES)
    .map((t: Raw) => ({ mark: t.mark, expression: t.expression }));
  const out = isObj(v.out) ? v.out : {};
  return {
    who, format: v.format, fit: isOne(["match", "other", "weak"], v.fit) ? v.fit : "other", takes, cover: Math.floor(inside(v.cover, 0, TAKES - 1)),
    quality: inside(v.quality, 0, 1, TAKE_POINTS.good), filmedDay: v.filmedDay, outDay: v.outDay,
    ...(v.out ? { out: { views: inside(out.views, 0, 1e9), fans: inside(out.fans, 0, 1e6), hype: inside(out.hype, 0, 100) } } : {}),
  };
}

function validSong(g: unknown): Raw | null {
  if (!isObj(g) || !isOne(STYLES, g.genre) || !isOne(SONG_THEMES, g.theme) || !isOne(KILLING_STYLES, g.killing) || !isOne(SONG_BUDGETS, g.budget)) return null;
  const voices = Array.isArray(g.voices) ? g.voices.filter(isStr) : [];
  if (!isInt(g.seed) || g.seed < 1 || voices.length !== 3 || new Set(voices).size !== 3 || !isNum(g.startDay) || !isNum(g.readyDay)) return null;
  const o = isObj(g.out) ? g.out : {}, performance = validPerformance(o.performance), score = inside(o.score, 0, 100);
  return {
    genre: g.genre, theme: g.theme, killing: g.killing, seed: g.seed, voices, budget: g.budget, cast: faces(g.cast).slice(0, PHOTO_MAX), startDay: g.startDay, readyDay: g.readyDay,
    ...(isNum(g.bonus) && g.bonus > 0 ? { bonus: inside(g.bonus, 0, SONG_BONUS_MAX) } : {}),
    ...(g.out ? { out: {
      day: isNum(o.day) ? o.day : g.readyDay, score, training: inside(o.training, 0, score, score), grade: isOne(RANKS, o.grade) ? o.grade : "D", ...(performance ? { performance } : {}),
      hype: inside(o.hype, 0, 100), fans: inside(o.fans, 0, 1e6), fame: inside(o.fame, 0, TOP.fame), chart: Math.floor(inside(o.chart, 1, 100, 100)), royalty: inside(o.royalty, 0, TOP.royalty * 1_000_000),
    } } : {}),
  };
}

function validRoad(r: unknown): Raw | null {
  if (!isObj(r)) return null;
  const seen = new Set<unknown>();
  let editing = false;
  const videos = (Array.isArray(r.videos) ? r.videos : []).map(validVideo).filter((v): v is Raw => {
    const id = (v?.who as Raw | undefined)?.id;
    // One video each, and one at a time in the editing room.
    if (!v || seen.has(id) || (!v.out && editing)) return false;
    seen.add(id);
    editing ||= !v.out;
    return true;
  });
  const hype = inside(r.hype, 0, 100), name = isStr(r.groupName) ? tidyName(r.groupName, GROUP_NAME_MAX) : "", song = validSong(r.song);
  const f = isObj(r.fandom) ? r.fandom : null, fandom = f && isStr(f.name) && isOne(FAN_COLORS, f.color) ? tidyName(f.name, FANDOM_NAME_MAX) : "";
  const online = new Set(videos.filter((v) => v.out).map((v) => (v.who as Raw).id));
  return {
    hype, peak: Math.max(hype, inside(r.peak, 0, 100)), newsDay: isNum(r.newsDay) ? r.newsDay : 0, ...(isObj(r.climb) && isNum(r.climb.day) && isInt(r.climb.step) ? { climb: { step: inside(r.climb.step, 1, 4), day: r.climb.day } } : {}), ...(isInt(r.dice) ? { dice: r.dice } : {}), ...(name ? { groupName: name } : {}),
    ...(f && fandom ? { fandom: { name: fandom, color: f.color, day: isNum(f.day) ? f.day : 0 } } : {}), videos, ...(song ? { song } : {}),
    premieres: Array.isArray(r.premieres) ? [...new Set(r.premieres.filter((id) => online.has(id)))] : [],
  };
}

/** The monthly evaluations, with the song that came before some of them. */
function validEvals(list: unknown[]): Raw[] {
  return list.flatMap((e) => {
    if (!isObj(e) || !isStr(e.month) || !isNum(e.day) || !Array.isArray(e.entries) || !isNum(e.average) || !isOne(RANKS, e.grade)) return [];
    const { stage: s, ...rest } = e, performance = isObj(s) ? validPerformance(s.performance) : null, trio = isObj(s) && Array.isArray(s.trio) ? s.trio.filter(isStr) : [];
    const ok = isObj(s) && performance && trio.length === EVAL_TRIO && isOne(STYLES, s.song) && isNum(s.score) && isOne(RANKS, s.grade);
    return [{
      ...rest, fame: isNum(e.fame) ? e.fame : 0, fans: isNum(e.fans) ? e.fans : 0,
      entries: e.entries.filter((x) => isObj(x) && isStr(x.traineeId) && isOne(EVAL_TYPES, x.type) && isNum(x.score) && isOne(RANKS, x.grade) && isNum(x.place) && isNum(x.line)),
      ...(ok ? { stage: { trio, song: s.song, ...(s.own === true ? { own: true } : {}), performance, ...(isStr(s.killing) ? { killing: s.killing } : {}), score: s.score, grade: s.grade, hype: inside(s.hype, 0, 100) } } : {}),
    }];
  });
}

function packageFour(g: Raw): Raw {
  const road = validRoad(g.road);
  return { ...(road ? { road } : {}), ...(Array.isArray(g.evals) ? { evals: validEvals(g.evals) } : {}) };
}

/* Package P5. Same rule: a broken scene, piece of news or final evaluation is dropped alone. What was decided stays
   decided: a debut that lost one of its seven people is not a debut any more, and the panel sits again next month. */

const REASONS = ["team", "evals", "videos", "song", "grade"], SONG_CASES = ["none", "recording", "out"], NEWS = new Set(BM_NEWS.map((n) => n.id));
/** Points a story can give to the first stage of the song. */
const SONG_BONUS_MAX = 10;
const oneFace = (p: unknown) => faces([p])[0];

/** A scene on screen (without a choice yet) or one already in the diary. */
function validScene(v: unknown): Raw | null {
  if (!isObj(v) || !isStr(v.id) || !Object.hasOwn(STORY, v.id) || !isNum(v.day)) return null;
  const t = oneFace(v.t), o = oneFace(v.o);
  return {
    id: v.id, day: v.day, ...(t ? { t } : {}), ...(o ? { o } : {}), ...(isStr(v.teacher) ? { teacher: v.teacher.slice(0, 40) } : {}), ...(isOne(TAUGHT, v.role) ? { role: v.role } : {}),
    ...(isOne(REASONS, v.reason) ? { reason: v.reason } : v.id === "finalPostponed" ? { reason: "grade" } : {}), ...(isOne(SONG_CASES, v.song) ? { song: v.song } : v.id === "noctyra" ? { song: "none" } : {}),
  };
}
function validDone(v: unknown): Raw | null {
  const scene = validScene(v);
  if (!scene || !isObj(v)) return null;
  // The diary shows the button that was pressed: without it the page would have no end.
  if (!sceneEffects(scene as SceneNow)) return scene;
  if (v.choice !== 0 && v.choice !== 1) return null;
  const versions = getSceneText("en", scene.id as SceneNow["id"]).choices?.[v.choice].after.length ?? 1;
  return { ...scene, choice: v.choice, version: isInt(v.version) && v.version >= 0 && v.version < versions ? v.version : 0 };
}

function validFinal(v: unknown): Raw | null {
  if (!isObj(v) || !isNum(v.day) || !Array.isArray(v.entries) || !isNum(v.average) || !isNum(v.solo) || !isOne(RANKS, v.grade) || !isObj(v.song)) return null;
  const performance = validPerformance(v.song.performance), trio = Array.isArray(v.song.trio) ? v.song.trio.filter(isStr).slice(0, EVAL_TRIO) : [];
  const entries = v.entries.flatMap((e) => {
    const who = oneFace(e);
    return who && isObj(e) && isOne(EVAL_TYPES, e.type) && isNum(e.score) && isOne(RANKS, e.grade) ? [{ ...who, type: e.type, score: inside(e.score, 0, 100), grade: e.grade, line: isInt(e.line) && e.line >= 0 ? e.line : 0 }] : [];
  }).sort((a, b) => b.score - a.score).map((e, i) => ({ ...e, place: i + 1 }));
  if (!performance || !trio.length || !entries.length || !isNum(v.song.score) || !isOne(RANKS, v.song.grade)) return null;
  return {
    day: v.day, entries, solo: inside(v.solo, 0, 100), average: inside(v.average, 0, 100), grade: v.grade, passed: v.passed === true,
    ...(isNum(v.harmony) ? { harmony: inside(v.harmony, 0, 20) } : {}),
    song: { trio, score: inside(v.song.score, 0, 100), grade: v.song.grade, performance, ...(isStr(v.song.killing) ? { killing: v.song.killing } : {}) },
  };
}

/** Seven different people of the agency, one position each. */
function validDebut(v: unknown, here: Set<unknown>): Raw | null {
  if (!isObj(v) || !isNum(v.day) || !isNum(v.date) || !Array.isArray(v.cast) || !isOne(RANKS, v.grade)) return null;
  const list = v.cast.flatMap((p) => { const who = oneFace(p); return who && here.has(who.id) && isObj(p) && isOne(POSITIONS, p.position) ? [{ ...who, position: p.position }] : []; });
  if (list.length !== DEBUT_SIZE || new Set(list.map((p) => p.id)).size !== DEBUT_SIZE || new Set(list.map((p) => p.position)).size !== DEBUT_SIZE) return null;
  return { day: v.day, date: Math.max(v.day, v.date), fit: inside(v.fit, 0, 100), grade: v.grade, cast: list, against: Array.isArray(v.against) ? POSITIONS.filter((p) => (v.against as unknown[]).includes(p)) : [] };
}

const validActivity = (a: unknown) => isObj(a) && ["train", "group", "class"].includes(a.kind as string) && validTraining(a);

function packageFive(g: Raw): Raw {
  const here = new Set((g.trainees as Raw[]).map((t) => t.id)), p = g.plot;
  if (!isObj(p)) return {};
  const now = validScene(p.now), debut = validDebut(p.debut, here), known = new Set<unknown>(), lived = new Set<unknown>();
  const done = (Array.isArray(p.done) ? p.done : []).map(validDone).filter((d): d is Raw => {
    if (!d || (!STORY[d.id as SceneNow["id"]].repeats && lived.has(d.id))) return false;
    lived.add(d.id);
    return true;
  });
  const news = (Array.isArray(p.news) ? p.news : []).filter((n) => isObj(n) && NEWS.has(n.id as string) && isNum(n.day) && !known.has(n.id) && Boolean(known.add(n.id)))
    .map((n: Raw) => ({ id: n.id, day: n.day, seen: n.seen === true, ...(n.seen === true && (n.choice === 0 || n.choice === 1) && Object.hasOwn(NEWS_IDEAS, n.id as string) ? { choice: n.choice } : {}) }));
  const finals = (Array.isArray(p.finals) ? p.finals : []).map(validFinal).filter((f) => f !== null);
  const next = isObj(p.nextSong) ? { ...(isNum(p.nextSong.discount) ? { discount: inside(p.nextSong.discount, 0, 0.9) } : {}), ...(isNum(p.nextSong.days) ? { days: inside(p.nextSong.days, -30, 60) } : {}) } : {};
  const back = keep(p.restBack, validActivity), lock = p.teacherLock, off = p.dayOff;
  // The words of Fase 2 always name two of the seven: a scene that lost one of them gets another.
  const seven = (debut?.cast as Raw[] | undefined)?.map(({ id, name, face }) => ({ id, name, face })) ?? [];
  const cast = (d: Raw) => { if (!isPhase2Scene(d.id as string) || (d.t && d.o)) return d; const t = (d.t as Raw | undefined) ?? seven.find((x) => x.id !== (d.o as Raw | undefined)?.id), o = d.o ?? seven.find((x) => x.id !== t?.id); return { ...d, ...(t ? { t } : {}), ...(o ? { o } : {}) }; };
  const plot = {
    since: isNum(p.since) ? p.since : g.day, ...(now ? { now: cast(now) } : {}), done: done.map(cast), news,
    ...Object.fromEntries(["heatUntil", "intensiveUntil", "restUntil", "phase2Over"].filter((k) => isNum(p[k])).map((k) => [k, p[k]])),
    ...(Object.keys(back).length ? { restBack: back } : {}),
    ...(isObj(off) && isNum(off.day) && Array.isArray(off.ids) ? { dayOff: { day: off.day, ids: off.ids.filter(isStr) } } : {}),
    ...(isObj(lock) && isOne(TAUGHT, lock.role) && isNum(lock.until) ? { teacherLock: { role: lock.role, until: lock.until } } : {}),
    ...(Object.keys(next).length ? { nextSong: next } : {}), ...(finals.length ? { finals } : {}), ...(debut ? { debut } : {}),
    ...(isObj(p.deal) && isNum(p.deal.share) && isNum(p.deal.until) ? { deal: { share: inside(p.deal.share, 0, 1), until: p.deal.until } } : {}),
  };
  // The seven are the ones of the debut: a list without it means nothing yet.
  return { plot, ...(debut ? { lineup: POSITIONS.map((x) => (debut.cast as Raw[]).find((q) => q.position === x)!.id) } : {}) };
}

/* Fase 2, package 1. Same rule, and it only exists with the seven. What was paid stays paid: a recording with a broken
   number is mended, and only one that lost its song or its voices is dropped. */

function validSingle(v: unknown, seven: Set<unknown>): Raw | null {
  if (!isObj(v) || !isOne(STYLES, v.style) || !isInt(v.seed) || v.seed < 1 || !isObj(v.voices) || !isObj(v.voices.parts) || !isObj(v.voices.extras)) return null;
  const { parts, extras } = v.voices as { parts: Raw; extras: Raw };
  if (!PARTS.every((p) => seven.has(parts[p])) || new Set(PARTS.map((p) => parts[p])).size !== PARTS.length || !isNum(v.startDay) || !isNum(v.readyDay)) return null;
  return {
    style: v.style, seed: v.seed, budget: isOne(SINGLE_BUDGETS, v.budget) ? v.budget : "simple", startDay: v.startDay, readyDay: Math.max(v.startDay, v.readyDay),
    voices: { parts: Object.fromEntries(PARTS.map((p) => [p, parts[p]])), extras: Object.fromEntries(EXTRAS.map((e, i) => [e, seven.has(extras[e]) ? extras[e] : parts[PARTS[i]]])) },
    fit: Math.round(inside(v.fit, 0, 100)), share: isOne(["even", "normal", "star"], v.share) ? v.share : "normal",
  };
}

function validRehearsal(v: unknown): Raw | null {
  if (!isObj(v) || !isNum(v.day) || !isNum(v.score) || !isOne(RANKS, v.grade)) return null;
  const performance = validPerformance(v.performance), given = isObj(v.pieces) ? v.pieces : null, whole = given && REHEARSAL_PIECES.every((p) => isNum(given[p]));
  return {
    day: v.day, score: inside(v.score, 0, 100), grade: v.grade, ...(whole ? { pieces: Object.fromEntries(REHEARSAL_PIECES.map((p) => [p, given[p]])) } : {}),
    ...(v.counted === true ? { counted: true } : {}), ...(performance ? { performance } : {}),
  };
}

/* Fase 2, package 2. The video is dropped only when one of its scenes lost the place or everybody in it: the rest is
   mended, because it was paid. A teaser that went out stays out, so its hype and its fans never come twice. */

function validMv(v: unknown, seven: readonly string[], single: Raw, scoreOf: (scenes: MvScene[], budget: MvBudget) => ReturnType<typeof mvResult>): Raw | null {
  if (!isObj(v) || !Array.isArray(v.scenes) || v.scenes.length !== SCENES) return null;
  const budget = isOne(MV_BUDGETS, v.budget) ? v.budget as MvBudget : "simple", used = new Set<unknown>();
  const scenes = v.scenes.flatMap((x): MvScene[] => {
    if (!isObj(x) || !isOne(SETS, x.set) || used.has(x.set) || !Array.isArray(x.cast)) return [];
    used.add(x.set);
    const here = [...new Set(x.cast)].filter((id): id is string => isOne(seven, id)), size = CAST_SIZES.findLast((n) => n <= here.length);
    const take = isObj(x.take) && Object.hasOwn(TAKE_POINTS, x.take.mark as string) && isOne(EXPRESSIONS, x.take.expression) ? { mark: x.take.mark, expression: x.take.expression } : { mark: "good", expression: "happy" };
    return size ? [{ set: x.set, cast: here.slice(0, size), camera: isOne(CAMERAS, x.camera) ? x.camera : "track", take } as MvScene] : [];
  });
  if (scenes.length !== SCENES) return null;
  const start = isNum(v.startDay) ? v.startDay : single.startDay as number, ready = isNum(v.readyDay) ? v.readyDay : start + MV[budget].days;
  // The sum on the screen is always the whole sum: without all the pieces it is counted again.
  const p = isObj(v.pieces) && MV_PIECES.every((k) => isNum((v.pieces as Raw)[k])) ? v.pieces : null, snow = isInt(v.snow) ? inside(v.snow, 0, SNOW_POINTS) : 0, sum = p ? MV_PIECES.reduce((n, k) => n + (p[k] as number), snow) : NaN;
  const whole = p && v.score === sum && sum >= 0 && sum <= 100 && isOne(RANKS, v.grade);
  // The scene in the snow was filmed once, whatever happened to the other numbers.
  const again = () => { const r = scoreOf(scenes, budget), score = Math.min(100, r.score + snow); return { ...r, score, grade: stageGrade(score) }; };
  return {
    budget, scenes, startDay: start, readyDay: Math.max(start, single.readyDay as number, ready),
    ...(whole ? { score: sum, grade: v.grade, pieces: Object.fromEntries(MV_PIECES.map((k) => [k, p[k]])) } : again()), ...(snow ? { snow } : {}), ...(v.watched === true ? { watched: true } : {}),
  };
}

function validCountdown(v: unknown, today: number): Raw | null {
  if (!isObj(v)) return null;
  const isPlace = (n: unknown): n is number => isInt(n) && n >= 0 && n < PLACES.length, out = new Set<unknown>(), taken = new Set<unknown>();
  const posted = (Array.isArray(v.posted) ? v.posted : []).flatMap((p) => {
    if (!isObj(p) || !isOne(TEASERS, p.teaser) || !isPlace(p.place) || out.has(p.teaser) || taken.has(p.place)) return [];
    out.add(p.teaser); taken.add(p.place);
    return [{ teaser: p.teaser as Teaser, place: p.place, day: Math.min(today, isNum(p.day) ? p.day : today), hype: inside(p.hype, 0, 100), fans: Math.round(inside(p.fans, 0, 1e9)), rises: p.rises === true }];
  });
  const given = Array.isArray(v.plan) ? v.plan : [];
  const plan = PLACES.map((_, i) => {
    const t = given[i], gone = posted.find((p) => p.place === i);
    if (gone) return gone.teaser;
    if (!isOne(TEASERS, t) || out.has(t)) return null;
    out.add(t);
    return t;
  });
  const cold = [...new Set(Array.isArray(v.cold) ? v.cold.filter(isPlace) : [])];
  return posted.length || cold.length || plan.some(Boolean) ? { plan, posted, ...(cold.length ? { cold } : {}), ...(v.closed === true ? { closed: true } : {}) } : null;
}

/* Fase 2, package 3. The night happens once: what already came out stays out, also when a number of it was lost (it is
   counted again, without giving its fans twice). Without the song or the MV there is no night to go back to. */

const some = (n: unknown, max = 1e12) => Math.round(inside(n, 0, max));
/** The pieces when they are all there and add up to the score, or null. */
const wholeSum = (v: Raw, keys: readonly string[]) => { const p = isObj(v.pieces) ? v.pieces : null; return p && keys.every((k) => isNum(p[k])) && keys.reduce((n, k) => n + (p[k] as number), 0) === v.score ? Object.fromEntries(keys.map((k) => [k, p[k]])) : null; };

function validLaunch(v: unknown, seven: readonly string[], now: GameState): Raw | null {
  if (!isObj(v)) return null;
  const r = isObj(v.release) ? v.release : {}, pieces = wholeSum(r, RELEASE_PIECES), result = pieces ? { score: r.score as number, grade: stageGrade(r.score as number), pieces } : releaseResult(now);
  const said = isObj(r.reply) && isOne(REPLIES, r.reply.topic) && (r.reply.topic !== "member" || isOne(seven, r.reply.who)) ? { topic: r.reply.topic as Reply, ...(r.reply.topic === "member" ? { who: r.reply.who } : {}) } : null;
  const st = isObj(v.stage) ? v.stage : null, performance = st && validPerformance(st.performance), stageScore = st ? some(st.score, 100) : 0, score = Math.round((result.score + stageScore) / 2), parts = st && wholeSum(st, STAGE_PIECES);
  if (!st && !(debutRoomOf(now).single && debutRoomOf(now).video)) return null;
  return {
    day: Math.min(now.day, isNum(v.day) ? v.day : now.day),
    release: { ...result, views: some(r.views), chart: Math.max(1, some(r.chart, 100)), fans: some(r.fans), hype: inside(r.hype, 0, 100), ...(said ? { reply: said } : {}) },
    ...(st ? { stage: { score: stageScore, grade: stageGrade(stageScore), pieces: parts ?? {}, ...(performance ? { performance } : {}), fans: some(st.fans), fame: some(st.fame, 1000), hype: inside(st.hype, 0, 100) }, score, grade: stageGrade(score), sale: saleOf(score, said?.topic) } : {}),
  };
}
const debutRoomOf = (g: GameState) => g.debutRoom ?? { rehearsals: [] };

function validWall(v: unknown, today: number): Raw[] {
  let before = Infinity;
  return (Array.isArray(v) ? v : []).flatMap((p) => {
    if (!isObj(p) || !isInt(p.n) || p.n < 1 || p.n >= before || !isOne(POST_TOPICS, p.topic) || (p.tone !== "love" && p.tone !== "note")) return [];
    before = p.n;
    const who = oneFace(p.who), vars = isObj(p.vars) ? Object.fromEntries(Object.entries(p.vars).filter(([, x]) => isStr(x) || isNum(x))) : {};
    return [{ n: p.n, day: Math.min(today, isNum(p.day) ? p.day : today), topic: p.topic, tone: p.tone, ...(who ? { who } : {}), ...(Object.keys(vars).length ? { vars } : {}), likes: some(p.likes) }];
  }).slice(0, WALL_KEPT);
}

/* Fase 2, package 4. The goal counts the shows, so a show that happened is never lost: a broken number is mended from the
   others. The day says which show it was, the pieces are the score and the rivals are the place. */

/** Pieces that add up to a score that lost them: the biggest one first. */
const spread = (score: number) => { let left = score; return Object.fromEntries(SHOW_PIECES.map((p) => { const n = Math.min(left, SHOW_MAX[p]); left -= n; return [p, n]; })); };
const numbers = (v: unknown) => keep(v, isNum);
const names = (v: unknown, known: readonly string[]) => (Array.isArray(v) ? [...new Set(v.filter((x) => isOne(known, x)))] : []);

function validPromo(v: unknown, now: GameState, seven: readonly string[]): Promo | null {
  if (!isObj(v)) return null;
  const today = now.day, first = nextMonday((launchOf(now)?.day ?? today) - 1);
  const lists = [v.shows, v.signings].map((x) => (Array.isArray(x) ? x.filter((r): r is Raw => isObj(r) && isInt(r.day) && r.day >= first && r.day <= today && slotOf(r.day) !== null) : []));
  // The first Monday, or the one of the oldest record when it was lost.
  const oldest = Math.min(...lists.flat().map((r) => r.day as number)), start = isInt(v.start) && nextMonday(v.start - 1) === v.start && v.start >= first && v.start <= Math.min(oldest, nextMonday(today)) ? v.start : nextMonday(Number.isFinite(oldest) ? oldest - 7 : today - 1);
  const weekAt = (day: number) => 1 + Math.max(0, Math.floor((day - start) / 7)), over = isInt(v.over) && v.over > start && v.over <= today ? v.over : undefined;
  const base = { ...now, debutRoom: { ...debutRoomOf(now), promo: { start } } } as unknown as GameState, seen = new Set<number>(), staff = now.trainees.map((t) => t.id);
  const once = (r: Raw, show: boolean) => isShow(slotOf(r.day as number)) === show && !seen.has(r.day as number) && Boolean(seen.add(r.day as number));
  const newest = (a: { day: number }, b: { day: number }) => b.day - a.day;
  const shows = lists[0].filter((r) => once(r, true)).map((r) => {
    const day = r.day as number, show = slotOf(day) as ShowId, whole = wholeSum(r, SHOW_PIECES), score = some(r.score, 100), pose = isObj(r.pose) ? r.pose : {}, performance = validPerformance(r.performance);
    const given = (Array.isArray(r.rivals) ? r.rivals : []).filter((x) => isObj(x) && isOne(ACTS, x.act) && isNum(x.points)).map((x: Raw) => ({ act: x.act, points: some(x.points, 100) }));
    const rivals = given.length === 2 && given[0].act !== given[1].act ? given.sort((a, b) => b.points - a.points) : rivalsOf(base, show, day);
    return {
      day, show, week: weekAt(day), score, grade: stageGrade(score), pieces: whole ?? spread(score), stagePieces: numbers(r.stagePieces), rivals, place: 1 + rivals.filter((x) => x.points > score).length, backup: names(r.backup, staff),
      pose: {
        who: isOne(seven, pose.who) ? pose.who : seven[0], expression: isOne(POSES, pose.expression) ? pose.expression : POSES[0], ...(isNum(pose.timing) ? { timing: inside(pose.timing, 0, 1) } : {}),
        points: some(pose.points, SHOW_MAX.pose), ...(pose.viral === true ? { viral: true } : {}), fans: some(pose.fans, 1e6),
      }, ...(performance ? { performance } : {}), fans: some(r.fans, 1e7), fame: some(r.fame, 1000), hype: inside(r.hype, 0, 100), pay: isNum(r.pay) ? some(r.pay) : SHOW.pay,
    };
  }).sort(newest);
  const signings = lists[1].filter((r) => once(r, false)).map((r) => ({
    day: r.day as number, week: weekAt(r.day as number), turns: (Array.isArray(r.turns) ? r.turns : []).filter((t) => isObj(t) && isOne(SIGNING_CARDS, t.card) && isOne(seven, t.who) && isOne(TONES, t.tone)).slice(0, SIGNING_FANS).map((t: Raw) => ({ card: t.card, who: t.who, tone: t.tone, fit: t.fit === true })),
    fans: some(r.fans, 1e6), hype: inside(r.hype, 0, 100), ...(r.auto === true ? { auto: true } : {}),
  })).sort(newest);
  const plan = isObj(v.agenda) ? v.agenda : {}, agenda = Object.fromEntries(SLOTS.map((x) => [x, isOne(PLANS, plan[x]) ? plan[x] : "rest"])), slot = slotOf(today);
  // The half of the show that is over: only while the pose of today is missing.
  const st = isObj(v.now) && isObj(v.now.stage) ? v.now.stage : null, half = st && isNum(st.score) && isShow(slot) && agenda[slot] === "go" && !seen.has(today) && over === undefined, performance = st && validPerformance(st.performance);
  return {
    start, week: weekAt(over ?? today), agenda, ...(typeof v.seen === "boolean" ? { seen: v.seen } : {}), ...(over === undefined ? {} : { over }), shows, signings,
    ...(st && half ? { now: { stage: { score: some(st.score, SHOW_MAX.stage), pieces: numbers(st.pieces), ...(performance ? { performance } : {}), backup: names(st.backup, staff) } } } : {}),
  } as Promo;
}

function packageEight(g: Raw, now: GameState, seven: readonly string[]): Raw {
  const d = g.debutRoom as Raw, today = g.day as number, launch = validLaunch(d.launch, seven, now);
  if (!launch) return {};
  const promo = validPromo(d.promo, { ...now, debutRoom: { ...debutRoomOf(now), launch } } as unknown as GameState, seven);
  const wall = validWall(d.wall, today), solos = (Array.isArray(d.solos) ? d.solos : []).filter((x): x is Raw => isObj(x) && isOne(seven, x.who) && isOne(SOLO_TYPES, x.type) && isNum(x.day)).slice(0, SOLOS_KEPT).map(({ who, type, day }) => ({ who, type, day }));
  const live = { ...now, fans: isNum(g.fans) ? Math.max(0, g.fans) : 0, fame: isNum(g.fame) ? g.fame : 0, debutRoom: { ...debutRoomOf(now), launch, ...(promo ? { promo } : {}) } } as unknown as GameState;
  const meeting = validMeeting(d.meeting, live, seven);
  return {
    launch, popularity: readPopularity(d.popularity, [...seven], isNum(g.fans) ? Math.max(0, g.fans) : 0), ...(wall.length ? { wall } : {}), ...(isInt(d.wallSeen) && d.wallSeen > 0 ? { wallSeen: Math.min(d.wallSeen, (wall[0]?.n as number) ?? 0) } : {}),
    ...(solos.length ? { solos } : {}), ...(isNum(d.soloDay) ? { soloDay: Math.min(d.soloDay, today) } : {}), ...(promo ? { promo } : {}),
    ...(meeting ? { meeting } : {}),
  };
}
/* Fase 2, package 5. What was paid for stays booked, and a meeting that happened stays happened: a broken choice goes back
   to Han Seol's idea, a broken number is mended from the others, and a date that isn't a Saturday finds the next one. */
function validMeeting(v: unknown, now: GameState, seven: readonly string[]): Raw | null {
  if (!isObj(v)) return null;
  const today = now.day, debut = launchOf(now)!.day, r = isObj(v.result) ? v.result : null, booked = v.booked === true || r !== null, idea = suggestedMeeting(now), p = isObj(v.plan) ? v.plan : {};
  const plan = {
    hall: (isOne(HALL_IDS, p.hall) ? p.hall : idea.hall) as Hall, song: (isOne(MEETING_SONGS, p.song) && songOpen(now, p.song as MeetingSong) ? p.song : idea.song) as MeetingSong,
    game: (isOne(MEETING_GAMES, p.game) ? p.game : idea.game) as MeetingGame, letter: isOne(LETTERS, p.letter) ? p.letter : idea.letter, writer: isOne(seven, p.writer) ? p.writer : idea.writer,
  };
  const head = { plan, ...(booked ? { booked: true } : {}), ...(isInt(v.moved) && v.moved > 0 ? { moved: v.moved } : {}), ...(typeof v.seen === "boolean" ? { seen: v.seen } : {}) };
  const song = isObj(v.song) ? { score: some(v.song.score, 100), ...(validPerformance(v.song.performance) ? { performance: validPerformance(v.song.performance) } : {}) } : null;
  const of = plan.game === "quiz" ? QUIZ_LENGTH : STEP_ROUNDS.length, game = isObj(v.game) ? { hits: some(v.game.hits, of), of } : null;
  if (r) {
    const day = Math.min(today, Math.max(debut, isInt(r.day) ? r.day : isInt(v.date) ? v.date : today)), score = some(r.score, 100), people = some(r.people, HALLS[plan.hall].seats);
    let left = score;
    const pieces = wholeSum(r, MEETING_PIECES) ?? Object.fromEntries(MEETING_PIECES.map((k) => { const n = Math.min(left, MEETING_MAX[k]); left -= n; return [k, n]; })), fans = some(r.fans, 1e7);
    return {
      ...head, date: day, ...(song ? { song } : {}), ...(game ? { game } : {}),
      result: { day, score, grade: stageGrade(score), pieces, people, income: some(r.income), fans, writerFans: some(r.writerFans, fans), hype: inside(r.hype, 0, 100), harmony: inside(r.harmony, 0, 100), mood: inside(r.mood, -100, 100, 0), energy: inside(r.energy, -100, 100, 0) },
    };
  }
  // It is never more than some weeks away: another number is not a date.
  let date = isInt(v.date) && v.date > debut && v.date <= today + 30 ? v.date : meetingDate(now);
  // Nobody is charged for a Saturday that went by without them.
  if (booked) date = Math.max(date, today);
  while (weekdayOf(date) !== 5) date += 1;
  const on = booked && date === today;
  return { ...head, date, ...(on && song ? { song } : {}), ...(on && song && game ? { game } : {}) };
}
/** An event on the table needs its people: without them, or with a name nobody knows, the day goes on without it. */
function validEvent(v: unknown, here: ReadonlySet<unknown>, seven: readonly string[] | null): GameState["event"] {
  if (!isObj(v) || !isStr(v.id) || !here.has(v.traineeId)) return null;
  const id = v.id as EventId, late = isPhase2Event(id), known = late || isPhase1Event(id) || Object.hasOwn(EVENT_CHOICES, id), ok = (x: unknown) => here.has(x) && (!late || Boolean(seven?.includes(x as string)));
  const two = late ? PHASE2_EVENTS[id].other : isPhase1Event(id) ? PHASE1_EVENTS[id].other : false, other = isStr(v.otherId) && v.otherId !== v.traineeId && ok(v.otherId) ? v.otherId : undefined;
  if (!known || !ok(v.traineeId) || (two && !other)) return null;
  const rest = { ...v };
  if (!other) delete rest.otherId;
  return rest as unknown as GameState["event"];
}
/** A solo offer is for one of the seven, after the debut, and one at a time. A job already started goes on as a normal one when it lost its name. */
function soloJobs(game: GameState): GameState {
  if (![...game.jobs, ...(game.activeJobs ?? [])].some((j) => isObj(j) && "solo" in j)) return game;
  const seven = game.plot?.debut?.cast.map((p) => p.id) ?? [], good = (x: unknown): boolean => isObj(x) && isObj(x.solo) && isDebuted(game) && isOne(seven, x.solo.who) && isOne(SOLO_TYPES, x.solo.type) && isNum(x.pay) && isNum(x.days) && isNum(x.expiresDay);
  let one = false;
  const jobs = game.jobs.filter((j) => !("solo" in j) || (good(j) && !one && (one = true)));
  const activeJobs = game.activeJobs?.map((j) => { if (!("solo" in j) || good(j)) return j; const { solo, ...rest } = j; void solo; return rest; });
  return { ...game, jobs, ...(activeJobs ? { activeJobs } : {}) };
}

function packageSeven(g: Raw, debut: unknown): Raw {
  const d = g.debutRoom;
  if (!isObj(d) || !isObj(debut)) return {};
  const concept = isOne(CONCEPTS, d.concept) ? d.concept : undefined, single = concept ? validSingle(d.single, new Set((debut.cast as Raw[]).map((p) => p.id))) : null;
  const cast = (debut.cast as Raw[]).map((p) => p.id as string), now = { ...g, plot: { debut }, debutRoom: { concept, rehearsals: [], ...(single ? { single } : {}) } } as unknown as GameState;
  const video = single ? validMv(d.video, cast, single, (scenes, budget) => mvResult(now, scenes, budget)) : null, countdown = concept ? validCountdown(d.countdown, g.day as number) : null;
  const rehearsals = (Array.isArray(d.rehearsals) ? d.rehearsals : []).map(validRehearsal).filter((x) => x !== null).slice(0, REHEARSALS_KEPT);
  // The best one is worth something on the night of the debut: never less than what the list can prove.
  const b = validRehearsal(d.best), top = [...(b ? [b] : []), ...rehearsals].reduce<Raw | null>((x, y) => (!x || (y.score as number) > (x.score as number) ? y : x), null);
  // Without the day of the last one that counted, the newest that says so: nothing is gained twice on the same day.
  const gain = isNum(d.gainDay) ? d.gainDay : rehearsals.find((x) => x.counted)?.day;
  const room = {
    ...(concept ? { concept } : {}), ...(single ? { single } : {}), rehearsals, ...(top ? { best: { day: top.day, score: top.score, grade: top.grade } } : {}),
    ...(isNum(gain) ? { gainDay: Math.min(gain, g.day as number) } : {}), ...(isInt(d.moved) && d.moved > 0 ? { moved: d.moved } : {}),
    ...(video ? { video } : {}), ...(countdown ? { countdown } : {}),
  };
  return { debutRoom: { ...room, ...packageEight(g, { ...now, debutRoom: room } as unknown as GameState, cast) } };
}

/** The screens of P5 that lost what they were going to show. */
function lostStory(game: GameState): boolean {
  const { plot, step } = game, last = plot?.finals?.[0], full = game.trainees.length >= DEBUT_SIZE;
  if (step === "scene") return !plot?.now || (isPhase2Scene(plot.now.id) && !plot.debut);
  if (step === "final-setup") return Boolean(plot?.debut) || finalGoals(game).some((x) => !x.done);
  if (step === "final-result") return !last || Boolean(plot?.debut) || (last.passed && !full);
  if (step === "final-lineup") return !last?.passed || Boolean(plot?.debut) || !full;
  if (step === "meeting") return !meetingToday(game);
  if (step === "meeting-result") return !meetingDone(game);
  if (step === "phase2-done") return !plot?.phase2Over;
  return step === "phase1-done" && !plot?.debut;
}

/** The screens of the promotion weeks without the day, or without the result, that they were going to show. */
function lostPromo(game: GameState): boolean {
  const { step, day } = game, slot = slotOf(day);
  if (step === "show-result") return lastShow(game)?.day !== day;
  if (step === "signing-result") return lastSigning(game)?.day !== day;
  if (step !== "show" && step !== "signing") return false;
  return slot === null || isShow(slot) !== (step === "show") || !promoOpen(game) || promoOf(game)!.agenda[slot] !== "go" || promoDone(game) || (slot === "signing" && signingClosed(game)) || (slot === "grand" && !grandOpen(game));
}

/** A screen that lost what it was going to show goes back to the agency. */
function safeStep(game: GameState): GameState {
  const lost = lostStory(game) || lostPromo(game) ? true : game.step === "song-stage" ? songStep(game) !== "ready" || !game.road?.groupName
    : game.step === "song-result" ? songStep(game) !== "out" : game.step === "eval-result" ? !game.evals?.length
    : game.step === "debut-night" ? !debutTonight(game) : game.step === "debut-result" ? !isDebuted(game) : false;
  return lost ? { ...game, step: "hub" } : game;
}

/** Checks the parts the game cannot run without and fills optional lists with safe defaults. */
function normalize(g: Raw): GameState | null {
  if (!isStr(g.step) || !isNum(g.day) || g.day < 0 || !isNum(g.money) || !Array.isArray(g.trainees)) return null;
  if (!g.trainees.every((t) => validPerson(t) && isObj((t as Raw).activity) && isNum((t as Raw).energy) && isNum((t as Raw).mood))) return null;
  const candidates = Array.isArray(g.candidates) ? g.candidates : [];
  if (!candidates.every(validPerson)) return null;
  // The Stage: a record that lost its numbers is dropped (the street just opens again), never half-read.
  const { street, showcase, ...rest } = g;
  for (const key of [...PACKAGE_TWO, "phone", "memories", "road", "evals", "plot", "lineup", "debutRoom"]) delete rest[key];
  const five = packageFive(g), log = Array.isArray(g.log) ? [...g.log] : [];
  const game = safeStep({
    ...rest,
    ...packageTwo(g),
    ...packageThree(g),
    ...packageFour(g),
    ...five,
    ...packageSeven(g, isObj(five.plot) ? five.plot.debut : undefined),
    // A training activity without a subject can't be played: she rests until the player (or the plan) says otherwise.
    trainees: g.trainees.map((t: Raw) => (isObj(t.activity) && ["rest", "job"].includes(t.activity.kind as string) || validTraining(t.activity as Raw) ? t : { ...t, activity: { kind: "rest" } })),
    ...(isObj(street) && isNum(street.day) && isNum(street.score) ? { street: Object.fromEntries(Object.entries(street).filter(([k, v]) => (k === "own" ? isInt(v) && v > 0 : k === "hype" ? isNum(v) : true))) } : {}),
    ...(showcase === undefined ? {} : { showcase: validShowcase(showcase) }),
    agencyName: isStr(g.agencyName) ? g.agencyName.slice(0, 40) : "",
    managerName: isStr(g.managerName) ? g.managerName.slice(0, 30) : "",
    loan: isNum(g.loan) ? g.loan : 0,
    loanTaken: isNum(g.loanTaken) ? g.loanTaken : isNum(g.loan) ? Math.max(0, g.loan) : 0,
    helpSeen: Array.isArray(g.helpSeen) ? g.helpSeen.filter(isStr) : [],
    fame: isNum(g.fame) ? g.fame : 0,
    fans: isNum(g.fans) ? g.fans : 0,
    teachers: Array.isArray(g.teachers) ? g.teachers : [],
    candidates,
    auditionKind: isStr(g.auditionKind) ? g.auditionKind : null,
    auditionCooldown: isObj(g.auditionCooldown) ? g.auditionCooldown : { local: 0, national: 0, global: 0 },
    jobs: Array.isArray(g.jobs) ? g.jobs : [],
    log,
    objectives: isObj(g.objectives) ? g.objectives : { teacher: false, week: false, job: false },
    weekStartDay: isNum(g.weekStartDay) ? g.weekStartDay : null,
    phaseDone: g.phaseDone === true,
    seen: Array.isArray(g.seen) ? g.seen : [],
    nextId: isNum(g.nextId) ? g.nextId : 1000,
    batches: isNum(g.batches) ? g.batches : 0,
    seed: isNum(g.seed) ? g.seed : Math.floor(Math.random() * 2 ** 31),
  } as GameState);
  // A save from before Fase 2 may be past the night of the debut: the date moves now, and the clock never counts backwards.
  if (game.plot?.debut) moveDebut(game);
  // The night waits for nothing but the agency: a save that lost its place goes to the start of the half that is missing.
  const promo = promoOf(game);
  if (promo && promoOpen(game) && signingClosed(game) && !promoDone(game) && promo.agenda.signing !== "rest") promo.agenda.signing = "rest";
  if (game.plot?.phase2Over !== undefined && !isDebuted(game)) delete game.plot.phase2Over;
  if (game.event) game.event = validEvent(game.event, new Set(game.trainees.map((t) => t.id)), isDebuted(game) ? game.lineup ?? null : null);
  if (!openDebutNight(game) && !openMeetingDay(game)) openPromoDay(game);
  return soloJobs(game);
}

/** Brings any known save version up to SAVE_VERSION and checks it. */
export function migrateGame(value: unknown): ImportResult {
  if (!isObj(value)) return { ok: false, error: "format" };
  let g: Raw = value;
  let version = isNum(g.version) ? g.version : 0;
  if (version > SAVE_VERSION) return { ok: false, error: "newer" };
  while (version < SAVE_VERSION) {
    const step = MIGRATIONS[version];
    if (!step) return { ok: false, error: "invalid" };
    g = step(g);
    version += 1;
  }
  const game = normalize({ ...g, version: SAVE_VERSION });
  // A save from before the album gets the photos it can prove, once: from then on it has its own list.
  return game ? { ok: true, game: backfillMemories(game) } : { ok: false, error: "invalid" };
}

/* ------------------------------------------------------------------ */
/* Text <-> bytes helpers (browser and Node).                          */
/* ------------------------------------------------------------------ */

function toBase64Url(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string) {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/* ------------------------------------------------------------------ */
/* Export.                                                             */
/* ------------------------------------------------------------------ */

export function toSaveFile(game: GameState, now = new Date()): SaveFile {
  return { format: SAVE_FORMAT, version: SAVE_VERSION, exportedAt: now.toISOString(), game };
}

export function saveFileName(game: GameState) {
  const slug = game.agencyName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "agency";
  return `monster-stage-${slug}-day${game.day + 1}.json`;
}

export async function exportCode(game: GameState): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(toSaveFile(game)));
  if (typeof CompressionStream === "function") {
    try {
      return `${CODE_PREFIX}Z-${toBase64Url(await pipe(json, new CompressionStream("gzip")))}`;
    } catch {
      // fall through to the plain code
    }
  }
  return `${CODE_PREFIX}J-${toBase64Url(json)}`;
}

/* ------------------------------------------------------------------ */
/* Import.                                                             */
/* ------------------------------------------------------------------ */

function fromParsed(value: unknown): ImportResult {
  if (isObj(value) && value.format === SAVE_FORMAT) {
    if (isNum(value.version) && value.version > SAVE_VERSION) return { ok: false, error: "newer" };
    return migrateGame(value.game);
  }
  // A bare GameState (e.g. copied from localStorage).
  if (isObj(value) && "step" in value && "trainees" in value) return migrateGame(value);
  return { ok: false, error: "format" };
}

/** Reads a code ("MS1-…") or the text of a .json save. */
export async function importSave(input: string): Promise<ImportResult> {
  const text = input.trim();
  if (!text) return { ok: false, error: "empty" };
  if (text.startsWith(CODE_PREFIX)) {
    const mode = text.slice(CODE_PREFIX.length, CODE_PREFIX.length + 2);
    const payload = text.slice(CODE_PREFIX.length + 2).replace(/\s+/g, "");
    try {
      let bytes = fromBase64Url(payload);
      if (mode === "Z-") bytes = await pipe(bytes, new DecompressionStream("gzip"));
      else if (mode !== "J-") return { ok: false, error: "format" };
      return fromParsed(JSON.parse(new TextDecoder().decode(bytes)));
    } catch {
      return { ok: false, error: "corrupt" };
    }
  }
  if (text.startsWith("{")) {
    try {
      return fromParsed(JSON.parse(text));
    } catch {
      return { ok: false, error: "corrupt" };
    }
  }
  return { ok: false, error: "format" };
}

/** Reads the browser save (localStorage), upgrading an older version when needed. */
export function loadGame(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const result = migrateGame(JSON.parse(raw));
    return result.ok ? result.game : null;
  } catch {
    return null;
  }
}
