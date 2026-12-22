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
import { ATTRS, FACE_COUNT, RANKS, SAVE_VERSION, type GameState } from "./engine.ts";
import { WORKS } from "./facilities.ts";
import { MEMORY_IDS, PHOTO_MAX, backfillMemories } from "./memories.ts";
import { CHAT_KEEP, GROUP_CHAT } from "./phone.ts";
import { MOMENT_VERSIONS } from "./routine.ts";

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
        const about = people(q.about).map((x) => ({ id: x.id, name: x.name })), when = only(q.when, ["room", "choice", "about"]), vars = only(q.vars, ["o", "client", "attr"]);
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

/** Checks the parts the game cannot run without and fills optional lists with safe defaults. */
function normalize(g: Raw): GameState | null {
  if (!isStr(g.step) || !isNum(g.day) || g.day < 0 || !isNum(g.money) || !Array.isArray(g.trainees)) return null;
  if (!g.trainees.every((t) => validPerson(t) && isObj((t as Raw).activity) && isNum((t as Raw).energy) && isNum((t as Raw).mood))) return null;
  const candidates = Array.isArray(g.candidates) ? g.candidates : [];
  if (!candidates.every(validPerson)) return null;
  // The Stage: a record that lost its numbers is dropped (the street just opens again), never half-read.
  const { street, showcase, ...rest } = g;
  for (const key of [...PACKAGE_TWO, "phone", "memories"]) delete rest[key];
  return {
    ...rest,
    ...packageTwo(g),
    ...packageThree(g),
    // A training activity without a subject can't be played: she rests until the player (or the plan) says otherwise.
    trainees: g.trainees.map((t: Raw) => (isObj(t.activity) && ["rest", "job"].includes(t.activity.kind as string) || validTraining(t.activity as Raw) ? t : { ...t, activity: { kind: "rest" } })),
    ...(isObj(street) && isNum(street.day) && isNum(street.score) ? { street } : {}),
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
    log: Array.isArray(g.log) ? g.log : [],
    objectives: isObj(g.objectives) ? g.objectives : { teacher: false, week: false, job: false },
    weekStartDay: isNum(g.weekStartDay) ? g.weekStartDay : null,
    phaseDone: g.phaseDone === true,
    seen: Array.isArray(g.seen) ? g.seen : [],
    nextId: isNum(g.nextId) ? g.nextId : 1000,
    batches: isNum(g.batches) ? g.batches : 0,
    seed: isNum(g.seed) ? g.seed : Math.floor(Math.random() * 2 ** 31),
  } as GameState;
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
