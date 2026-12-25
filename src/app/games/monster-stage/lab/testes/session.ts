import { SAVE_KEY } from "../../engine";

/** The test page keeps the game of the tester here while a test save is open. `none` = there was no game. */
const OWN_KEY = "monster-stage:own-game", DONE_KEY = "monster-stage:tests-opened", NONE = "none";
/** The page only exists outside production, so the key is never set on the official site. */
export const TESTS_PATH = "/games/monster-stage/lab/testes", GAME_PATH = "/games/monster-stage";

export const isTesting = () => window.localStorage.getItem(OWN_KEY) !== null;
/** Always a whole page load: the game reads the save only when it starts. */
const open = (path: string) => window.location.assign(path);

export const openTests = () => open(TESTS_PATH);

export function openTest(id: string, save: string) {
  if (!isTesting()) window.localStorage.setItem(OWN_KEY, window.localStorage.getItem(SAVE_KEY) ?? NONE);
  window.localStorage.setItem(SAVE_KEY, save);
  window.localStorage.setItem(DONE_KEY, JSON.stringify([...new Set([...openedTests(), id])]));
  open(GAME_PATH);
}

export function backToOwnGame() {
  const own = window.localStorage.getItem(OWN_KEY);
  if (own === null) return;
  if (own === NONE) window.localStorage.removeItem(SAVE_KEY);
  else window.localStorage.setItem(SAVE_KEY, own);
  window.localStorage.removeItem(OWN_KEY);
  open(GAME_PATH);
}

export function openedTests(): string[] {
  try {
    const list: unknown = JSON.parse(window.localStorage.getItem(DONE_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
export const forgetTests = () => window.localStorage.removeItem(DONE_KEY);
