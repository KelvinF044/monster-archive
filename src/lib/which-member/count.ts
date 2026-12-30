import type { MemberSlug } from "./quiz.ts";

const COUNTED_KEY = "ma_quiz_counted";

/** Adds a finished game to the totals per day, country and member. It sends only the member and whether it is the first game of this browser. */
export function countResult(member: MemberSlug) {
  if (navigator.webdriver) return;
  try {
    const first = !localStorage.getItem(COUNTED_KEY);
    localStorage.setItem(COUNTED_KEY, "1");
    const body = JSON.stringify({ m: member, f: first });
    if (!navigator.sendBeacon?.("/api/track/quiz", new Blob([body], { type: "application/json" }))) {
      void fetch("/api/track/quiz", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch {
    // Private mode without storage, etc.: just don't count.
  }
}
