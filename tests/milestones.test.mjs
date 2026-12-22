import assert from "node:assert/strict";
import test from "node:test";

import { byProximity, crossedMilestone, formatForecast, formatLeft, milestoneOf, pacePerDay, passedThisWeek } from "../src/lib/milestones/model.ts";
import { ESSENTIALS, GLOSSARY, MEMBER_LINES, OFFICIAL_ACCOUNTS, SOURCES, SUPPORT } from "../src/lib/start/content.ts";
import { members } from "../src/data/members.ts";
import { ENGLISH, PORTUGUESE } from "../src/lib/i18n/translate.ts";

test("next milestone, what is missing and the expected day", () => {
  const drip = milestoneOf(337_560_616, 300_230, "2026-12-20");
  assert.equal(drip.goal, 400_000_000);
  assert.equal(drip.missing, 62_439_384);
  assert.equal(drip.days, 208);
  assert.equal(drip.date, "2027-07-16");
  assert.equal(formatLeft(drip.missing, PORTUGUESE), "Faltam 62,4 milhões");
  assert.equal(formatLeft(drip.missing, ENGLISH), "62.4 million to go");
  assert.equal(formatForecast(drip, PORTUGUESE), "por volta de julho de 2027");
  assert.equal(formatForecast(drip, ENGLISH), "around July 2027");
});

test("no pace, or a goal years away, means no date", () => {
  assert.equal(milestoneOf(431_204_232, null, "2026-12-21").days, null);
  assert.equal(milestoneOf(20_000_000, 100, "2026-12-21").days, null);
  assert.equal(formatForecast(milestoneOf(20_000_000, 100, "2026-12-21"), PORTUGUESE), null);
  assert.equal(milestoneOf(null, 10, "2026-12-21"), null);
  assert.equal(milestoneOf(0, 10, "2026-12-21"), null);
});

test("exactly on a round number the next one counts", () => {
  assert.equal(milestoneOf(100_000_000, null, "2026-12-21").goal, 200_000_000);
  assert.equal(milestoneOf(1_000_000_000, null, "2026-12-21").goal, 1_500_000_000);
});

test("near goals are told in days", () => {
  assert.equal(formatForecast(milestoneOf(96_703_882, 123_849, "2026-12-21"), PORTUGUESE), "em cerca de 27 dias");
  assert.equal(formatForecast(milestoneOf(99_999_999, 100_000, "2026-12-21"), PORTUGUESE), "em cerca de 1 dia");
  assert.equal(formatLeft(1_200_000, PORTUGUESE), "Falta 1,2 milhão");
  assert.equal(formatLeft(1_960_000, PORTUGUESE), "Faltam 2 milhões");
  assert.equal(formatLeft(950_000, PORTUGUESE), "Faltam 950.000");
});

test("pace uses the week, and the day while there is no week yet", () => {
  assert.equal(pacePerDay({ day: 10, week: 700 }), 100);
  assert.equal(pacePerDay({ day: 10, week: 800 }, 8), 100);
  assert.equal(pacePerDay({ day: 10, week: null }), 10);
  assert.equal(pacePerDay({ day: 0, week: 0 }), null);
});

test("a round number passed this week is remembered", () => {
  assert.equal(passedThisWeek(100_400_000, 800_000), 100_000_000);
  assert.equal(passedThisWeek(101_000_000, 800_000), null);
  assert.equal(passedThisWeek(100_400_000, null), null);
});

test("only 100 million and above sends a notification", () => {
  assert.equal(crossedMilestone(99_800_000, 100_200_000), 100_000_000);
  assert.equal(crossedMilestone(499_000_000, 500_000_000), 500_000_000);
  assert.equal(crossedMilestone(49_900_000, 50_100_000), null);
  assert.equal(crossedMilestone(100_200_000, 100_400_000), null);
});

test("the closest goals come first", () => {
  const soon = milestoneOf(96_000_000, 400_000, "2026-12-21");
  const later = milestoneOf(337_000_000, 300_000, "2026-12-21");
  const unknown = milestoneOf(99_000_000, null, "2026-12-21");
  assert.deepEqual([unknown, later, soon].sort(byProximity), [soon, later, unknown]);
});

test("start here: every text in both languages and safe links", () => {
  for (const { slug } of members) assert.ok(MEMBER_LINES[slug]?.pt && MEMBER_LINES[slug]?.en, slug);
  assert.equal(new Set(ESSENTIALS.map((item) => item.youtubeId)).size, ESSENTIALS.length);
  for (const item of ESSENTIALS) assert.match(item.youtubeId, /^[\w-]{11}$/);
  for (const text of [...ESSENTIALS.map((item) => item.why), ...GLOSSARY.map((item) => item.text), ...SUPPORT.map((item) => item.text)]) assert.ok(text.pt && text.en && text.pt !== text.en);
  for (const { url } of [...OFFICIAL_ACCOUNTS, ...SOURCES, ...SUPPORT.flatMap((item) => item.links)]) assert.match(url, /^(https:\/\/|\/)\S+$/);
});
