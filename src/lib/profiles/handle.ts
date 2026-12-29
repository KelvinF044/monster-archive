import { validHandle } from "./model.ts";

const MAX_LENGTH = 24;

// Same list as the check of community_profiles.handle in the database, which has the final word.
const reserved = ["admin", "administrator", "moderator", "support", "monsterarchive", "monster_archive"];

export type HandleProblem = "handleEmpty" | "handleShort" | "handleLong" | "handleSymbols" | "handleStart" | "handleReserved";

/** What the person typed, arranged the way it is saved: " @Ana Lúcia " gives "ana_lucia". */
export function tidyHandle(typed: string) {
  return typed
    // Only Latin accents leave. Other alphabets come back whole, so the message is about what was typed.
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")
    // Invisible characters that come along when a name is pasted.
    .replace(/\p{Cf}/gu, "")
    .trim().replace(/^@+/, "").trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

/** Why an arranged username cannot be used, or null. The rule itself is validHandle. */
export function handleProblem(handle: string): HandleProblem | null {
  if (!handle) return "handleEmpty";
  if (/[^a-z0-9_]/.test(handle)) return "handleSymbols";
  if (handle.startsWith("_")) return "handleStart";
  if (handle.length > MAX_LENGTH) return "handleLong";
  if (!validHandle(handle)) return "handleShort";
  return reserved.includes(handle) ? "handleReserved" : null;
}

/** A valid username made from the display name, or "" when the name does not give one. */
export function suggestHandle(name: string) {
  const handle = tidyHandle(name)
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_/, "")
    .slice(0, MAX_LENGTH)
    .replace(/_$/, "");
  return /[a-z]/.test(handle) && !handleProblem(handle) ? handle : "";
}

/** The name given when the account was created. */
export function signupName(metadata: { display_name?: unknown } | undefined) {
  const name = metadata?.display_name;
  return typeof name === "string" ? name.trim().slice(0, 40) : "";
}
