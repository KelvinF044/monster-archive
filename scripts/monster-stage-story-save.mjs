/**
 * An agency of Fase 1 made by the rules, for the tests and the playtest of package P5: seven people at home, the videos
 * online, a song out and six evaluations behind them, on the day asked. Nothing waits for an answer.
 */

import { ATTRS, advanceDay, assignJob, canTakeJob, clone, dateOf, hireCandidates, newGame, rollFirstAudition } from "../src/app/games/monster-stage/engine.ts";
import { SINGLE, chooseConcept, singleStep, startSingle, suggestVoices, suggestedConcept } from "../src/app/games/monster-stage/debut.ts";
import { MV, mvAuto, mvStep, shootVideo, suggestScenes, watchVideo } from "../src/app/games/monster-stage/mv.ts";
import { answerFans, closeDebut, closePromo, endOfDay, firstStage, isDebuted, releaseSingle } from "../src/app/games/monster-stage/launch.ts";
import { COUNTDOWN_OPEN, countdownToFill, placeDay, planCountdown, suggestCountdown } from "../src/app/games/monster-stage/teasers.ts";
import { FINAL_DAY, afterFinal, confirmDebut, panelSeven, runFinal, suggestPositions } from "../src/app/games/monster-stage/final.ts";
import { bookMeeting, closeMeeting, finishMeeting, finishMeetingGame, meetingOf, meetingOpen, planMeeting, playMeetingSong } from "../src/app/games/monster-stage/meeting.ts";
import { closePhase2 } from "../src/app/games/monster-stage/phase2.ts";
import { finishScene } from "../src/app/games/monster-stage/plot.ts";
import { reconcile } from "../src/app/games/monster-stage/popularity.ts";
import { SCENES } from "../src/app/games/monster-stage/content/scenes.ts";
import { resolveEvent } from "../src/app/games/monster-stage/phase0.ts";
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
/** Everything of the evening that asks for something, answered at once: scenes with their first button (`pick` says otherwise), the evaluation, the end of the Fase. The days of the group stay on screen. */
export function settle(s, pick = () => 0) {
  for (let i = 0; i < 8; i += 1) {
    if (s.step === "eval-setup") s = { ...runEvaluation(s, {}, 3), step: "hub" };
    else if (s.step === "scene") s = finishScene(s, SCENES[s.plot.now.id].effects ? pick(s.plot.now.id, s) : undefined);
    else if (s.step === "phase2-done") s = closePhase2(s);
    else break;
  }
  return s;
}
/** Package 5: the afternoon with the fan club from beginning to end, in the automatic mode, and back to the agency. */
export function liveMeeting(s) {
  if (s.step === "meeting") s = finishMeeting(finishMeetingGame(playMeetingSong(s)));
  return s.step === "meeting-result" ? closeMeeting(s) : s;
}
/** One day, and only what the promotion does (or the fan club) stops it. */
function nextDay(s) {
  return settle(endOfDay(advanceDay({ ...settle(s), step: "hub", event: null, suggestion: null, moment: null, poach: null, proposal: null }).state));
}
/** Days of the agency as the player lives them after the debut: what stops the clock is answered at once (`solo`: whether she goes; `promo`: false stays at home on every day of show; `meet`: false never books the fan club; `pick`: which button of a scene). */
export function liveDays(s, days, { solo = true, promo = true, meet = true, pick, each = () => {} } = {}) {
  for (let i = 0; i < days; i += 1) {
    const day = advanceDay({ ...s, step: "hub", event: null, suggestion: null, moment: null, poach: null });
    s = settle(liveMeeting(endOfDay(day.state)), pick);
    s = settle(promo ? livePromo(s) : skipToday(s), pick);
    each(s, day.events);
    if (meet && meetingOpen(s)) s = bookMeeting(s);
    const offer = s.jobs.find((j) => j.solo);
    if (offer && solo) s = assignJob(s, offer.id, offer.solo.who);
    s = { ...s, proposal: null };
  }
  return s;
}
/**
 * Fase 2, package 5: the same agency with the fan club. `at`: "plan" (the programme opened this morning, nobody looked at it),
 * "booked", "eve", "arrive" (the clock stopped on the day), "game", "letter", "result", "after" (at home that evening),
 * "final" (the last scene of the Fase on screen), "done" (its last screen). `plan`: what is not the suggestion. The rest are the
 * options of debutAgency; 60,000 fans, so that the goal doesn't depend on the weeks.
 */
export function meetingAgency({ at = "plan", plan = {}, fans = 60_000, ...more } = {}) {
  let s = liveDays({ ...debutAgency({ at: "debuted", ...more }) }, 0);
  s = { ...s, fans }; reconcile(s);
  for (let i = 0; i < 70 && !meetingOf(s); i += 1) s = liveDays(s, 1, { solo: false, meet: false });
  if (at === "plan") return clone(s);
  s = bookMeeting(planMeeting(s, plan));
  if (!meetingOf(s).booked) throw new Error("the hall wasn't booked");
  if (at === "booked") return clone(s);
  while (s.day < meetingOf(s).date - 1) s = liveDays(s, 1, { solo: false });
  if (at === "eve") return clone(s);
  s = endOfDay(advanceDay({ ...s, step: "hub", event: null, suggestion: null, moment: null, poach: null, proposal: null }).state);
  if (at === "arrive") return clone(s);
  s = playMeetingSong(s);
  if (at === "game") return clone(s);
  s = finishMeetingGame(s);
  if (at === "letter") return clone(s);
  s = finishMeeting(s);
  if (at === "result") return clone(s);
  s = settle(closeMeeting(s));
  if (at === "after") return clone(s);
  for (let i = 0; i < 70; i += 1) {
    s = endOfDay(advanceDay({ ...settle(s), step: "hub", event: null, suggestion: null, moment: null, poach: null, proposal: null }).state);
    if (s.step === "show" || s.step === "signing") s = livePromo(s);
    while (s.step === "scene" && !s.plot.now.id.startsWith("yearHalf")) s = finishScene(s, 0);
    if (s.step === "scene") return clone(at === "final" ? s : finishScene(s));
  }
  throw new Error("the Fase never ended");
}

/**
 * Every day from here to `until` with nothing skipped: each screen that stops the clock is answered by the rules, and the
 * single, the video, the countdown and the hall are paid as soon as they can be (`prepareFrom`: the first day somebody
 * thinks of the debut, with that `budget`; `meet` false books nothing, and with `work` the rested ones take the jobs of the board). `pick`: the button of a scene. `choice`: the one of an event. `onStep(s)` sees each screen before
 * it is answered. Returns the save and what it saw: `scenes`, `events` and `steps` as [day, id].
 */
export function liveStory(s, until, { prepareFrom = 0, pick = () => 0, choice = 0, budget = "simple", meet = true, work = false, onStep = (x) => x } = {}) {
  const seen = { scenes: [], events: [], steps: [] };
  for (let guard = 0; s.day < until || s.step !== "hub" || s.event; guard += 1) {
    if (guard > 5000) throw new Error(`day ${s.day} never ends`);
    s = onStep(s);
    const was = s, note = (kind) => seen.steps.push([s.day, kind]);
    if (s.step === "scene") { const { id } = s.plot.now; seen.scenes.push([s.day, id]); s = finishScene(s, SCENES[id].effects ? pick(id) : undefined); }
    else if (s.step === "debut-night") { note("debut"); s = closeDebut(firstStage(answerFans(releaseSingle(s), "song"))); }
    else if (["show", "signing", "show-result", "signing-result"].includes(s.step)) { note(s.step); s = livePromo(s); }
    else if (s.step === "meeting" || s.step === "meeting-result") { note(s.step); s = liveMeeting(s); }
    else if (s.step === "eval-setup") { note("evaluation"); s = { ...runEvaluation(s, {}, 3), step: "hub" }; }
    else if (s.step === "phase2-done") { note("phase2-done"); s = closePhase2(s); }
    else if (s.step !== "hub") throw new Error(`the step ${s.step} on day ${s.day}`);
    else if (s.event) { seen.events.push([s.day, s.event.id]); s = resolveEvent(s, choice); }
    else {
      s = { ...s, proposal: null, suggestion: null, moment: null, poach: null };
      if (!isDebuted(s) && s.day >= prepareFrom) {
        if (singleStep(s) === "concept") s = chooseConcept(s, suggestedConcept(s));
        if (singleStep(s) === "free") s = startSingle(s, { style: "dance", voices: suggestVoices(s), budget });
        if (mvStep(s) === "free") s = shootVideo(s, { scenes: suggestScenes(s).map((x, i) => ({ ...x, take: mvAuto(s, i) })), budget });
        if (mvStep(s) === "ready") s = watchVideo(s);
        if (countdownToFill(s) && placeDay(s, 0) - s.day < 10) s = planCountdown(s, suggestCountdown(s));
      }
      if (meet && meetingOpen(s)) s = bookMeeting(s);
      if (work) for (const job of [...s.jobs].sort((a, b) => b.pay - a.pay)) { const her = s.trainees.find((t) => canTakeJob(t, job, s) && t.energy >= 60); if (her) s = assignJob(s, job.id, her.id); }
      s = endOfDay(advanceDay(s).state);
    }
    if (s === was) throw new Error(`stuck on day ${s.day} (${s.step})`);
  }
  return { s, seen };
}
