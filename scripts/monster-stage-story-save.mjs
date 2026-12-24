/**
 * An agency of Fase 1 made by the rules, for the tests and the playtest of package P5: seven people at home, the videos
 * online, a song out and six evaluations behind them, on the day asked. Nothing waits for an answer.
 */

import { ATTRS, advanceDay, assignJob, clone, dateOf, hireCandidates, newGame, rollFirstAudition } from "../src/app/games/monster-stage/engine.ts";
import { SINGLE, chooseConcept, startSingle, suggestVoices, suggestedConcept } from "../src/app/games/monster-stage/debut.ts";
import { MV, mvAuto, shootVideo, suggestScenes, watchVideo } from "../src/app/games/monster-stage/mv.ts";
import { answerFans, closeDebut, closePromo, endOfDay, firstStage, releaseSingle } from "../src/app/games/monster-stage/launch.ts";
import { COUNTDOWN_OPEN, planCountdown, suggestCountdown } from "../src/app/games/monster-stage/teasers.ts";
import { FINAL_DAY, afterFinal, confirmDebut, panelSeven, runFinal, suggestPositions } from "../src/app/games/monster-stage/final.ts";
import { finishScene } from "../src/app/games/monster-stage/plot.ts";
import { bestType, runEvaluation } from "../src/app/games/monster-stage/phase1.ts";
import { VIDEO, finishVideo, nameGroup, releaseSong, seePremiere, startSong } from "../src/app/games/monster-stage/road.ts";
import { autoPose, backupReady, finishShow, finishSigning, nextMonday, playShow, promoOf, skipToday } from "../src/app/games/monster-stage/promo.ts";
import { autoTakes, planTakes } from "../src/app/games/monster-stage/road/filming.ts";
import { HINT_IDS } from "../src/app/games/monster-stage/tutorial-copy.ts";

/** Nobody away, nothing waiting for an answer. */
export const calm = (s) => ({
  ...s, step: "hub", event: null, proposal: null, suggestion: null, moment: null, poach: null, jobs: [], activeJobs: [], candidates: [], auditionKind: null, nextEventDay: s.day + 200,
  trainees: s.trainees.map((t) => ({ ...t, energy: 90, mood: 75, activity: { kind: "rest" } })), memories: (s.memories ?? []).map((m) => ({ ...m, seen: true })),
});
/** Days that pass with nothing else happening: no story, no evaluation. */
export function passDays(s, days) { for (let i = 0; i < days; i += 1) s = calm(advanceDay(calm(s)).state); return s; }

/**
 * `team`: how many people. `level`: the average of their attributes (each one has a strong side). `videos`, `evals`: how
 * many. `song`: "out", "recording", "ready" or null. `phase` 0 leaves the save before the story.
 */
export function storyAgency({ day, team = 7, level = 90, videos = team, evals = 6, song = "out", money = 500_000_000, seed = 77 } = {}) {
  let s = rollFirstAudition({ ...newGame(), seed, agencyName: "Agência Lumen", managerName: "Kelvin" });
  while (s.trainees.length < team) { s = s.candidates.length ? s : rollFirstAudition(s); s = { ...hireCandidates(s, s.candidates.slice(0, Math.min(3, team - s.trainees.length)).map((c) => c.id)), candidates: [] }; }
  s = calm({ ...s, tutorial: "done", popups: false, helpSeen: [...HINT_IDS, "event", "proposal", "tip", "audition"], money: 2_000_000_000, phase: 1, phaseDone: true, seen: ["vanta", "invite", "showcase", "phase1", "rosterEight", "ygNews"] });
  s.building = { done: ["studio"], now: null };
  // Different people: each one is strong at something, and the numbers never tie.
  s.trainees = s.trainees.map((t, i) => ({ ...t, joinedDay: 1, attrs: Object.fromEntries(ATTRS.map((a, k) => [a, Math.min(100, Math.max(1, level - 6 + ((i * 5 + k * 7) % 11) + (k === i % ATTRS.length ? 12 : 0)))])) }));
  s = passDays({ ...s, day: 110 }, 1);
  s = nameGroup(s, "Aurora Sete");
  for (const t of s.trainees.slice(0, videos)) s = seePremiere(passDays(finishVideo(s, t.id, "vocal", autoTakes(planTakes(5)), 1), VIDEO.days), t.id);
  const target = day ?? 420, voices = s.trainees.slice(0, 3).map((t) => t.id);
  if (song === "out") s = calm(releaseSong(passDays(startSong(s, { genre: "dance", theme: "dare", killing: "move", seed: 41, voices, budget: "quick" }), 10)));
  if (evals) {
    const [one] = runEvaluation({ ...s, step: "eval-setup" }, Object.fromEntries(s.trainees.map((t) => [t.id, bestType(t)])), 3).evals;
    s.evals = Array.from({ length: evals }, (_, i) => ({ ...one, month: dateOf(123 + 31 * i).toISOString().slice(0, 7), day: 123 + 31 * i })).reverse();
  }
  // The songs of the setup took some weeks: the calendar is put where the test wants it.
  const back = s.day - target;
  if (back < 0) s = passDays(s, -back); else s = { ...s, day: target };
  if (song === "recording" || song === "ready") { s = startSong({ ...s, day: target - 12 }, { genre: "dance", theme: "dare", killing: "move", seed: 41, voices, budget: song === "ready" ? "quick" : "full" }); s.day = target; }
  s = calm(s);
  return clone({ ...s, money, plot: { since: 92, done: [], news: [] }, log: s.log.slice(0, 10) });
}

const AUTO = { mode: "auto", level: "easy", accuracy: 0.5, maxCombo: 0, perfect: 0, good: 0, miss: 0 };
/**
 * Fase 2: the same agency right after the seven are chosen (26 Nov 2023), back at home. `team`: eight or more leave somebody
 * in the reserve. `at`: "chosen" (nothing done), "concept", "recording" or "ready" (the single recorded today); then
 * "filmed" (the video went to the editing room today), "mv" (it is ready today, nobody watched it) and "countdown" (fifteen
 * days before the debut, with the video watched and the calendar filled by the suggestion). Package 3: "eve" (the day
 * before, everything ready), "midnight" (the clock stopped, nobody pressed the button), "out" (one comment to answer),
 * "door" (answered: behind the curtain), "result" (the first stage is over) and "debuted" (back at home that same night).
 * `reply`: [topic, who]. `accuracy`: how the stage was played (the automatic mode without it).
 */
export function debutAgency({ at = "chosen", team = 7, level = 95, concept, style = "dance", budget = "simple", voices = (v) => v, mv = "simple", money = 300_000_000, reply = ["song"], accuracy, ...more } = {}) {
  let s = { ...storyAgency({ day: FINAL_DAY, team, level, money, ...more }), step: "final-setup" };
  s = afterFinal(runFinal(s, { types: {}, trio: s.trainees.slice(0, 3).map((t) => t.id), performance: AUTO }, 6));
  s = confirmDebut(s, suggestPositions(panelSeven(s).map((id) => s.trainees.find((t) => t.id === id))));
  s = finishScene(s, undefined);
  s = calm({ ...s, plot: { ...s.plot, news: [] }, log: [], money });
  if (s.phone) s.phone = { ...s.phone, queue: [] };
  if (at === "chosen") return clone(s);
  s = chooseConcept(s, concept ?? suggestedConcept(s));
  if (at === "concept") return clone(s);
  s = startSingle(s, { style, voices: voices(suggestVoices(s)), budget });
  if (at === "recording") return clone(s);
  s = passDays(s, SINGLE[budget].days);
  if (at === "ready") return clone(s);
  s = shootVideo(calm(s), { scenes: suggestScenes(s).map((x, i) => ({ ...x, take: mvAuto(s, i) })), budget: mv });
  if (at === "filmed") return clone(s);
  s = passDays(s, MV[mv].days);
  if (at === "mv") return clone(s);
  s = passDays(watchVideo(s), s.plot.debut.date - COUNTDOWN_OPEN - s.day);
  s = planCountdown(s, suggestCountdown(s));
  if (at === "countdown") return clone(s);
  s = passDays(s, s.plot.debut.date - 1 - s.day);
  if (at === "eve") return clone(s);
  s = endOfDay(advanceDay(s).state);
  if (at === "midnight") return clone(s);
  s = releaseSingle(s);
  if (at === "out") return clone(s);
  s = answerFans(s, reply[0], reply[1] ?? s.plot.debut.cast[0].id);
  if (at === "door") return clone(s);
  s = firstStage(s, accuracy === undefined ? undefined : { ...AUTO, mode: "play", accuracy });
  return clone(at === "result" ? s : closeDebut(s));
}
/** Package 4: the show or the autographs of today from beginning to end, in the automatic mode, and back to the agency. */
export function livePromo(s) {
  if (s.step === "show") { s = playShow(s, backupReady(s).map((t) => t.id)); const pose = autoPose(s); s = finishShow(s, pose.who, pose.expression); }
  if (s.step === "signing") s = finishSigning(s);
  return s.step === "show-result" || s.step === "signing-result" ? closePromo(s) : s;
}
/**
 * Fase 2, package 4: the same agency during the promotion weeks, which it lived with the agendas of Han Seol. `at`: "before"
 * (the Sunday before the first Monday), "monday" (the first agenda is on the table), "show" (backstage), "pose" (the stage
 * is over), "result", "signing", "signing-result", or "hub" (at home). `day`: the first day from which it counts (the first
 * show, the first autographs... without it). The rest are the options of debutAgency.
 */
export function promoAgency({ at = "monday", day, ...more } = {}) {
  let s = debutAgency({ at: "debuted", ...more });
  const start = nextMonday(s.day), until = (ok) => { for (let i = 0; i < 90 && !ok(s); i += 1) s = nextDay(livePromo(s)); if (!ok(s)) throw new Error(`no day for "${at}"`); };
  if (at === "before" || at === "monday") { s = liveDays(s, start - (at === "before" ? 1 : 0) - s.day, { solo: false }); return clone(s); }
  const step = at.startsWith("signing") ? "signing" : at === "hub" ? "hub" : "show";
  until((g) => promoOf(g) && g.day >= (day ?? start) && g.step === step);
  if (at === "pose" || at === "result") s = playShow(s, []);
  if (at === "result") { const pose = autoPose(s); s = finishShow(s, pose.who, pose.expression); }
  if (at === "signing-result") s = finishSigning(s);
  return clone(s);
}
/** One day, and only what the promotion does stops it. */
function nextDay(s) {
  s = endOfDay(advanceDay({ ...s, step: "hub", event: null, suggestion: null, moment: null, poach: null, proposal: null }).state);
  if (s.step === "eval-setup") s = { ...runEvaluation(s, {}, 3), step: "hub" };
  return s.step === "scene" ? finishScene(s, 0) : s;
}
/** Days of the agency as the player lives them after the debut: what stops the clock is answered at once (`solo`: whether she goes; `promo`: false stays at home on every day of show). */
export function liveDays(s, days, { solo = true, promo = true, each = () => {} } = {}) {
  for (let i = 0; i < days; i += 1) {
    const day = advanceDay({ ...s, step: "hub", event: null, suggestion: null, moment: null, poach: null });
    s = endOfDay(day.state);
    if (s.step === "eval-setup") s = { ...runEvaluation(s, {}, 3), step: "hub" };
    if (s.step === "scene") s = finishScene(s, 0);
    s = promo ? livePromo(s) : skipToday(s);
    if (s.step === "eval-setup") s = { ...runEvaluation(s, {}, 3), step: "hub" };
    if (s.step === "scene") s = finishScene(s, 0);
    each(s, day.events);
    const offer = s.jobs.find((j) => j.solo);
    if (offer && solo) s = assignJob(s, offer.id, offer.solo.who);
    s = { ...s, proposal: null };
  }
  return s;
}
