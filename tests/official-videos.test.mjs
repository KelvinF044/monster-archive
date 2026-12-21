import assert from "node:assert/strict";
import { test } from "node:test";
import { videoDetails } from "../src/lib/admin/import/durations.ts";
import { parseEvent } from "../src/lib/admin/schedule/model.ts";
import { renderOfficialAlert } from "../src/lib/automation/official-alert.ts";
import { isMusicVideoPremiere, premiereEvent } from "../src/lib/automation/premieres.ts";

const video = { videoId: "abcDEF12345", title: "BABYMONSTER - 'SONG' M/V", thumbnailUrl: null, premiereAt: "2026-12-30T15:00:00.000Z", live: false };

test("upcoming premieres, live streams and ordinary videos are told apart", () => {
  const upcoming = { snippet: { liveBroadcastContent: "upcoming" }, liveStreamingDetails: { scheduledStartTime: "2026-12-30T15:00:00Z" } };
  assert.deepEqual(videoDetails({ ...upcoming, contentDetails: { duration: "P0D" }, status: { uploadStatus: "processed" } }),
    { seconds: null, premiereAt: "2026-12-30T15:00:00.000Z", live: false });
  assert.equal(videoDetails({ ...upcoming, contentDetails: { duration: "P0D" }, status: { uploadStatus: "uploaded" } }).live, true);
  assert.deepEqual(videoDetails({ snippet: { liveBroadcastContent: "none" }, contentDetails: { duration: "PT3M10S" }, liveStreamingDetails: { scheduledStartTime: "2026-12-30T15:00:00Z" } }),
    { seconds: 190, premiereAt: null, live: false });
});

test("only the music video itself counts as a release", () => {
  assert.ok(isMusicVideoPremiere(video));
  assert.ok(!isMusicVideoPremiere({ ...video, title: "BABYMONSTER - 'SONG' M/V TEASER" }));
  assert.ok(!isMusicVideoPremiere({ ...video, live: true }));
});

test("a premiere becomes a valid agenda draft in Korean time", () => {
  const event = premiereEvent(video);
  assert.equal(event.category, "release");
  assert.equal(event.starts_on, "2026-12-31");
  assert.equal(event.start_time, "00:00");
  assert.equal(event.timezone, "Asia/Seoul");
  assert.equal(event.title_pt, "Estreia no YouTube: BABYMONSTER - 'SONG' M/V");
  assert.ok(parseEvent(event).ok);
  assert.ok(parseEvent(premiereEvent({ ...video, title: "베이비몬스터 ".repeat(40) })).ok);
});

test("the alert shows the time in Brazil and escapes the title", () => {
  const { subject, html } = renderOfficialAlert([{ ...video, title: "A <b>\"title\"</b> M/V" }], true);
  assert.match(subject, /^Estreia de MV agendada no canal oficial: /);
  assert.match(html, /30\/12, 12:00 \(Brasília\)/);
  assert.ok(!html.includes("<b>"));
  assert.match(html, /tab=agenda/);
});

test("the alert says when a premiere moved and leads with premieres", () => {
  const moved = { ...video, previousPremiereAt: "2026-12-29T15:00:00.000Z" };
  const { subject, html } = renderOfficialAlert([{ ...video, videoId: "zzzzzzzzzzz", title: "Vlog", premiereAt: null }, moved], false);
  assert.match(subject, /^Horário mudou no canal oficial: .*\(\+1\)$/);
  assert.match(html, /Antes: /);
  assert.ok(!html.includes("tab=agenda"));
});
