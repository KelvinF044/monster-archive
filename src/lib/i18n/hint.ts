import { isLang, LANGUAGES, LOCALE_COOKIE, type Lang } from "./config.ts";
import { readPath } from "./paths.ts";

/*
 * "Ver em português?": offers the language of the browser to who opened the site in another one.
 * The site never changes language by itself, so shared links keep the language they were sent in.
 */

/** Set once the visitor answers or picks a language: the offer never comes back in this browser. */
const ANSWERED_KEY = "ma-language-hint";

/** The site language the browser asks for first, or null when it is already on the screen. */
export function offeredLang(browser: readonly string[], shown: Lang): Lang | null {
  for (const tag of browser) {
    const wanted = tag.toLowerCase().split("-")[0];
    const language = LANGUAGES.find((item) => item.query === wanted);
    if (language) return language.code === shown ? null : language.code;
  }
  return null;
}

const listeners = new Set<() => void>();
let answered = false;

export function subscribeHint(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function answerHint() {
  answered = true;
  try { localStorage.setItem(ANSWERED_KEY, "1"); } catch { /* private mode: it rests until the next visit */ }
  listeners.forEach((listener) => listener());
}

/** What to offer now, or null. Browser only. */
export function currentHint(shown: Lang): Lang | null {
  if (answered) return null;
  try { if (localStorage.getItem(ANSWERED_KEY)) return null; } catch { return null; }
  // An address with language saves it by itself, so there the cookie says nothing. Without one, it is the visitor's choice.
  const saved = new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]+)`).exec(document.cookie)?.[1];
  if (!readPath(window.location.pathname).lang && isLang(saved)) return null;
  return offeredLang(navigator.languages ?? [navigator.language], shown);
}
