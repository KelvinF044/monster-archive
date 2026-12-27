import assert from "node:assert/strict";
import test from "node:test";

import { RELEASES, SONGS } from "../src/lib/discography/content.ts";
import { names, releaseGroup, releaseLength } from "../src/lib/discography/format.ts";
import { appearances, awardTarget, awardsOf, handCountOf, listenLinks, mentionsSong, releaseBySlug, searchMusic, songBySlug, songClips, songMilestone, songOfVideo, songStreams, trackRows, uncounted, versionRows } from "../src/lib/discography/model.ts";
import { HAND_COUNTS, missingCounts } from "../src/lib/charts/by-hand.ts";
import { isSearchable } from "../src/lib/search-term.ts";
import { archiveToday, comingDays, momentsOn, parseMonthDay, pastDates, shiftMonthDay, yearsLabel } from "../src/lib/on-this-day/model.ts";
import { ENGLISH, PORTUGUESE } from "../src/lib/i18n/translate.ts";

test("every release is complete, in date order and has a source", () => {
  assert.deepEqual(RELEASES.map((release) => release.date), RELEASES.map((release) => release.date).toSorted());
  assert.equal(new Set(RELEASES.map((release) => release.slug)).size, RELEASES.length);
  for (const release of RELEASES) {
    assert.match(release.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(release.about.pt && release.about.en && release.label.pt && release.label.en && release.sources.length, release.slug);
    for (const { url } of [...release.links, ...release.sources]) assert.equal(new URL(url).protocol, "https:");
    for (const track of release.tracks) {
      for (const slug of track.songs) assert.ok(songBySlug(slug), `${release.slug}: ${slug}`);
      if (track.length) assert.match(track.length, /^\d:\d{2}$/);
      if (track.spotifyId) assert.match(track.spotifyId, /^[A-Za-z0-9]{22}$/);
    }
    if (release.kind !== "live") assert.ok(release.tracks.some((track) => track.isTitle), release.slug);
  }
});

test("every song is on a release and says where its credits came from", () => {
  assert.equal(new Set(SONGS.map((song) => song.slug)).size, SONGS.length);
  for (const song of SONGS) {
    assert.ok(appearances(song.slug).length, song.slug);
    assert.ok(song.credits && song.creditSources?.length, song.slug);
    for (const part of [song.credits.lyrics, song.credits.music, song.credits.arrangement]) assert.equal(new Set(names(part)).size, names(part).length, song.slug);
  }
});

test("album lengths match the published totals", () => {
  assert.equal(releaseLength(releaseBySlug("babymons7er").tracks), "19:58");
  assert.equal(releaseLength(releaseBySlug("drip").tracks), "27:49");
  assert.equal(releaseLength(releaseBySlug("choom").tracks), "12:11");
  assert.equal(releaseLength(releaseBySlug("deserve").tracks), null);
  assert.equal(releaseLength(releaseBySlug("love-monsters-in-japan").tracks), null);
  assert.equal(releaseGroup(releaseBySlug("ghost")), "japan");
});

test("video titles are matched to the right song", () => {
  const is = (title, slug) => mentionsSong(title, songBySlug(slug));
  assert.ok(is("BABYMONSTER - '춤 (CHOOM)' M/V", "choom"));
  assert.ok(is("BABYMONSTER (베이비몬스터) - DRIP | Show! MusicCore | MBC241116방송", "drip"));
  assert.ok(is("BABYMONSTER - 'DRIP & CLIK CLAK' PERFORMANCE VIDEO BEHIND", "clik-clak"));
  assert.ok(is("BABYMONSTER - ‘Really Like You’ Live at “LOVE MONSTERS”", "really-like-you"));
  assert.ok(!is("I LIKE 놀이동산 with RUKA & AHYEON", "i-like-it"));
  assert.ok(!is("A dream come true", "dream"));
  assert.ok(!is("BABYMONSTER at DREAM CONCERT 2027", "dream"));
  assert.ok(!is("BABYMONSTER WORLD TOUR [춤 (CHOOM)] IN SEOUL", "choom"));
  assert.ok(!is("BABYMONSTERS (Introduction)", "monsters-intro"));
  assert.equal(songOfVideo("BABYMONSTER - 'DRIP & CLIK CLAK' PERFORMANCE VIDEO BEHIND"), null);
  assert.equal(songOfVideo("BABYMONSTER - 'MOON' M/V").slug, "moon");
});

test("clips are split into M/V, stages and the rest", () => {
  const clip = (id, title, collection, date) => ({ id, title, collection, date, href: "/", youtubeId: id, thumbnail: null });
  const found = songClips(songBySlug("moon"), [
    clip("a", "BABYMONSTER - 'MOON' M/V", "music-videos", "2026-08-02"), clip("b", "BABYMONSTER - MOON | Show! MusicCore", "music-show-stages", "2026-08-08"),
    clip("c", "BABYMONSTER - 'MOON' PERFORMANCE VIDEO", "music-show-stages", "2026-08-04"), clip("d", "BABYMONSTER - 'MOON' M/V MAKING FILM", "behind-the-scenes", "2026-08-06"),
    clip("e", "BABYMONSTER - 'DESERVE' M/V", "music-videos", "2026-10-23"),
  ]);
  assert.deepEqual([found.mv, found.stages, found.extras].map((list) => list.map((item) => item.id)), [["a"], ["b", "c"], ["d"]]);
});

test("the same recording counts once in the total of a song", () => {
  const id = "6b6KXDbDn0s0Jepxm8a3nr";
  const streams = { [id]: 100, "02TOwv0p8ILEyMbPQB2WP4": 5 };
  const forever = songStreams("forever", streams);
  assert.equal(forever.total, 105);
  assert.equal(forever.recordings.length, 2);
  assert.equal(versionRows("forever", streams).filter((row) => row.plays === 100).length, 2);
});

test("awards go to the song or to the album", () => {
  const award = (kind, work, category) => ({ kind, work, category });
  assert.deepEqual(awardTarget(award("music_show", "WE GO UP", "1st place")), { type: "song", slug: "we-go-up" });
  assert.deepEqual(awardTarget(award("certification", "WE GO UP", "Double Platinum (500,000 units)")), { type: "release", slug: "we-go-up" });
  assert.deepEqual(awardTarget(award("certification", "DRIP", "Platinum – streaming (100 million plays)")), { type: "song", slug: "drip" });
  assert.deepEqual(awardTarget(award("certification", "CHOOM", "Nemo album – Platinum")), { type: "release", slug: "choom" });
  assert.deepEqual(awardTarget(award("certification", "BABYMONS7ER", "Platinum (250,000 units)")), { type: "release", slug: "babymons7er" });
  assert.equal(awardTarget(award("award", null, "Rookie")), null);
  assert.equal(awardsOf([award("music_show", "SHEESH", "1st place")], "song", "sheesh").length, 1);
});

test("tracks bring the credits of that recording", () => {
  const rows = trackRows(releaseBySlug("babymons7er"), {});
  assert.equal(rows.at(-1).credits.arrangement, "LP, CHOICE37");
  assert.equal(rows[3].credits.arrangement, "DEE.P");
  const live = trackRows(releaseBySlug("choom-in-japan"), {});
  assert.equal(live[8].songs.length, 3);
  assert.equal(live[0].credits, null);
});

test("listening links start with the original recording", () => {
  assert.deepEqual(listenLinks("sheesh").map((link) => link.name), ["Spotify"]);
  assert.match(listenLinks("batter-up")[0].url, /2MQmaHNnCCuisRHu551ZQq$/);
  assert.deepEqual(listenLinks("moon").map((link) => link.name), ["Spotify", "Apple Music"]);
});

test("the site search finds songs and albums", () => {
  assert.deepEqual(searchMusic("choom").map((item) => `${item.kind}:${item.slug}`), ["song:choom", "release:choom", "release:choom-in-japan"]);
  assert.deepEqual(searchMusic("love maybe").map((item) => item.slug), ["love-maybe"]);
  assert.deepEqual(searchMusic("춤").map((item) => item.slug), ["choom", "choom", "choom-in-japan"]);
  assert.deepEqual(searchMusic("ruka"), []);
  // Only the title track shows the M/V picture of its release.
  assert.equal(searchMusic("drip")[0].videoId, "Zp-Jhuhq0bQ");
  assert.equal(searchMusic("billionaire")[0].videoId, null);
});

test("on this day: only the past, most important first", () => {
  const moment = (id, kind, date) => ({ id, kind, date, titlePt: id, titleEn: id, href: "/" });
  const all = [moment("v", "video", "2024-12-22"), moment("w", "win", "2025-12-22"), moment("today", "mv", "2026-12-22"), moment("mv", "mv", "2023-12-22"), moment("x", "release", "2025-12-23")];
  assert.deepEqual(momentsOn(all, "12-22", "2026-12-22").map((item) => item.id), ["mv", "w", "v"]);
  const coming = comingDays(all, "12-22", "2026-12-22");
  assert.deepEqual(coming.map((day) => day.monthDay), ["12-23"]);
  assert.deepEqual(pastDates("11-30", "2026-11-30"), ["2025-11-30", "2024-11-30", "2023-11-30"]);
  assert.deepEqual(pastDates("02-29", "2028-02-29"), ["2024-02-29"]);
  assert.deepEqual(pastDates("10-23", "2026-12-22")[0], "2026-10-23");
});

test("on this day: dates from the address and labels", () => {
  assert.equal(parseMonthDay("02-29"), "02-29");
  for (const bad of ["02-30", "13-01", "2-3", "", undefined, ["12-22"]]) assert.equal(parseMonthDay(bad), null);
  assert.equal(shiftMonthDay("12-31", 1), "01-01");
  assert.equal(shiftMonthDay("01-01", -1), "12-31");
  assert.equal(yearsLabel("2025-12-22", "2026-12-22", PORTUGUESE), "1 ano");
  assert.equal(yearsLabel("2024-12-22", "2026-12-22", ENGLISH), "2 years");
  assert.equal(yearsLabel("2026-10-23", "2026-12-22", PORTUGUESE), "este ano");
  assert.equal(archiveToday(new Date("2026-12-22T02:30:00Z")), "2026-12-21");
});

test("one Korean or Japanese character is enough to search, one letter is not", () => {
  for (const term of ["춤", "夢", "dr"]) assert.ok(isSearchable(term), term);
  for (const term of ["", "d", "ㅊ", "1"]) assert.ok(!isSearchable(term), term);
});

test("the next Spotify milestone adds every recording and never counts a new one as a gain", () => {
  const [main, remix] = [...new Set(appearances("drip").flatMap(({ track }) => track.spotifyId ?? []))];
  const streams = { byTrack: { [main]: 337_000_000, [remix]: 3_000_000 }, weekAgo: { [main]: 334_600_000 }, daily: { [remix]: 100_000 }, weekDays: 8, readOn: "2026-12-20" };
  const next = songMilestone("drip", streams);
  assert.deepEqual([next.total, next.goal, next.missing, next.days], [340_000_000, 400_000_000, 60_000_000, 150]);
  assert.equal(songMilestone("drip", { ...streams, byTrack: {} }), null);
  assert.equal(songMilestone("drip", { ...streams, readOn: null }), null);
});

test("the discography sentence counts albums and mini albums only", () => {
  assert.deepEqual(RELEASES.filter((release) => releaseGroup(release) === "albums").map((release) => release.slug), ["babymons7er", "drip", "we-go-up", "choom"]);
});

test("BATTER UP adds the original single, read by hand, and never forecasts a date with it", () => {
  const byTrack = Object.fromEntries(RELEASES.flatMap((release) => release.tracks.flatMap((track) => track.spotifyId ? [[track.spotifyId, 1_000_000]] : [])));
  const kworb = { byTrack, weekAgo: {}, daily: Object.fromEntries(Object.keys(byTrack).map((id) => [id, 50_000])), weekDays: 7, readOn: "2026-12-20" };
  // Without the hand count, the song is marked as incomplete.
  assert.deepEqual(SONGS.filter((song) => uncounted(song.slug, kworb)).map((song) => song.slug), ["batter-up"]);
  assert.equal(uncounted("batter-up", kworb).date, "2023-11-27");
  assert.equal(uncounted("batter-up", { ...kworb, byTrack: {} }), null);

  const [hand] = HAND_COUNTS;
  const streams = { ...kworb, byTrack: { ...byTrack, [hand.id]: hand.total } };
  assert.deepEqual(SONGS.filter((song) => uncounted(song.slug, streams)), []);
  assert.deepEqual(SONGS.filter((song) => handCountOf(song.slug, streams)).map((song) => song.slug), ["batter-up"]);
  const before = songMilestone("batter-up", kworb), after = songMilestone("batter-up", streams);
  assert.equal(after.total, before.total + hand.total);
  assert.notEqual(before.days, null);
  assert.equal(after.days, null);
  // The day kworb lists it, the Charts stop adding it.
  assert.deepEqual(missingCounts(["SHEESH", "BATTER UP (7 ver.)"]), HAND_COUNTS);
  assert.deepEqual(missingCounts(["SHEESH", "Batter Up"]), []);
});
