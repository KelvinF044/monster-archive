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

import { ATTRS, SAVE_VERSION, type GameState } from "./engine.ts";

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

/** Checks the parts the game cannot run without and fills optional lists with safe defaults. */
function normalize(g: Raw): GameState | null {
  if (!isStr(g.step) || !isNum(g.day) || g.day < 0 || !isNum(g.money) || !Array.isArray(g.trainees)) return null;
  if (!g.trainees.every((t) => validPerson(t) && isObj((t as Raw).activity) && isNum((t as Raw).energy) && isNum((t as Raw).mood))) return null;
  const candidates = Array.isArray(g.candidates) ? g.candidates : [];
  if (!candidates.every(validPerson)) return null;
  // The Stage: a record that lost its numbers is dropped (the street just opens again), never half-read.
  const { street, showcase, ...rest } = g;
  return {
    ...rest,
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
  return game ? { ok: true, game } : { ok: false, error: "invalid" };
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
