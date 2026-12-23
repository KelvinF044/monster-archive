import assert from "node:assert/strict";
import { test } from "node:test";

import { calendarRange, cleanQuery, isRobot } from "../src/lib/crawlers.ts";

const now = new Date("2026-12-23T12:00:00Z");
const phone = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Version/19.0 Mobile/15E148 Safari/604.1";
const google = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const clean = (path, query, agent) => cleanQuery(path, new URLSearchParams(query), agent, now)?.toString() ?? null;

test("robots are told apart from people", () => {
  for (const agent of [google, "GPTBot/1.2", "Mozilla/5.0 (compatible; bingbot/2.0)", "meta-externalagent/1.1", "Bytespider", "curl/8.5"]) assert.equal(isRobot(agent), true, agent);
  for (const agent of [phone, "Mozilla/5.0 (Linux; Android 14; CUBOT X90) Chrome/140 Mobile Safari/537.36", "", null]) assert.equal(isRobot(agent), false, String(agent));
});

test("robots open the lists without filters", () => {
  assert.equal(clean("/schedule", "category=concert&view=calendar&month=2027-03", google), "");
  assert.equal(clean("/schedule", "view=history&page=2", google), "page=2");
  assert.equal(clean("/on-this-day", "dia=12-25", google), "");
  assert.equal(clean("/news", "category=music&page=2", google), "page=2");
  // Nothing to clean: no redirect, so no loop.
  assert.equal(clean("/schedule", "", google), null);
  assert.equal(clean("/news", "page=2", google), null);
  assert.equal(clean("/watch/music-videos", "era=drip", google), null);
});

test("people keep every filter, inside the calendar", () => {
  assert.equal(clean("/schedule", "category=concert&view=calendar&month=2027-03", phone), null);
  assert.equal(clean("/on-this-day", "dia=12-25", phone), null);
  assert.equal(clean("/schedule", "view=calendar&month=2150-06", phone), "view=calendar");
  assert.equal(clean("/schedule", "view=calendar&month=1999-01", phone), "view=calendar");
  assert.equal(clean("/schedule", "view=calendar&month=2028-12", phone), null);
  assert.deepEqual(calendarRange(now), { first: "2022-12", last: "2028-12" });
});
