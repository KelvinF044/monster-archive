/** Our group and BABYMONSTER: the scenes of content/bm-scenes.ts, the ideas after the news (content/bm-ideas.ts) and the wall without repeats. */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { NEWS_IDEAS, getNewsIdeas } from "../src/app/games/monster-stage/content/bm-ideas.ts";
import { BM_NEWS } from "../src/app/games/monster-stage/content/bm-news.ts";
import { BM0_SCENES, BM0_TEXTS, BM1_SCENES, BM2_SCENES } from "../src/app/games/monster-stage/content/bm-scenes.ts";
import { wallTexts } from "../src/app/games/monster-stage/content/fan-wall.ts";
import { SCENES, getSceneText, sceneBackdrop } from "../src/app/games/monster-stage/content/scenes.ts";
import { theSeven } from "../src/app/games/monster-stage/debut.ts";
import { shortName } from "../src/app/games/monster-stage/phone.ts";
import { advanceDay, clone, dateOf, dayOf, newGame, rollFirstAudition } from "../src/app/games/monster-stage/engine.ts";
import { pinPost, wallOf } from "../src/app/games/monster-stage/fanwall.ts";
import { NAMES_DAY, openPosterNight, storyTick } from "../src/app/games/monster-stage/phase0.ts";
import { phase1Tick, startPhase1 } from "../src/app/games/monster-stage/phase1.ts";
import { IDEA_DAYS, STARS, dueScene, finishScene, ideaDays, openScene, sceneDay, seeNews, starsLit, takeIdea, unseenNews } from "../src/app/games/monster-stage/plot.ts";
import { loadGame } from "../src/app/games/monster-stage/save.ts";
import { meetingAgency, storyAgency } from "../scripts/monster-stage-story-save.mjs";

const LOCALES = ["pt-BR", "en"], ALL = { ...BM0_SCENES, ...BM1_SCENES, ...BM2_SCENES };
const linesOf = ({ lines, choices }) => [...lines, ...(choices ?? []).flatMap((c) => c.after.flat())];
const reload = (s) => { const out = loadGame(JSON.stringify(s)); assert.ok(out); return out; };
const rookies = () => ({ ...rollFirstAudition({ ...newGame(), seed: 4 }), candidates: [], step: "hub", trainees: storyAgency({ day: 200 }).trainees.slice(0, 3) });

test("scenes: a source, a date in its Fase, two real choices, and BABYMONSTER never speak", () => {
  for (const [id, meta] of Object.entries(ALL)) {
    assert.match(meta.source, /^https:\/\//, id);
    assert.equal(SCENES[id], meta, `${id} is not in the story`);
    for (const choice of [undefined, 0, 1]) assert.ok(existsSync(new URL(`../public/games/monster-stage/bg/${sceneBackdrop(id, 0, choice)}.webp`, import.meta.url)), id);
    for (const locale of LOCALES) {
      const text = getSceneText(locale, id);
      assert.equal(text.choices.length, 2, id);
      for (const [who, line] of linesOf(text)) {
        assert.ok(line.length <= 140, `${id}: ${line.length} ${line}`);
        if (/BABYMONSTER/.test(line)) assert.ok(["narrator", "news"].includes(who), `${id}: ${who} says the name`);
        assert.doesNotMatch(line, /—|\b(Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita|Haram)\b|\b(anos de idade|years old|saúde|health|hiato|hiatus)\b/i, id);
      }
      for (const { label, hint } of text.choices) { assert.ok(label.length <= 24, label); assert.ok(hint.length <= 110, hint); }
    }
  }
  assert.ok(Object.values(BM0_SCENES).every((x) => dayOf(x.date) <= 90) && Object.values(BM1_SCENES).every((x) => x.date > "2023-01-01" && x.date < "2023-11-26") && Object.values(BM2_SCENES).every((x) => x.date > "2023-11-27"));
  assert.deepEqual(Object.keys(BM0_TEXTS.en), Object.keys(BM0_TEXTS["pt-BR"]));
});

test("Fase 0: the two names on 15 November, once, and the evening of the poster closes the Fase", () => {
  assert.equal(dateOf(NAMES_DAY).toISOString().slice(0, 10), BM0_SCENES.twoNames.date);
  const base = { ...rookies(), day: NAMES_DAY, seen: ["vanta"], nextEventDay: 0 }, s = reload(storyTick(base));
  assert.deepEqual([s.step, s.plot.now.id], ["scene", "twoNames"]);
  const free = finishScene(s, 1);
  assert.equal(free.step, "hub");
  assert.ok(free.trainees.every((t) => t.activity.kind !== "train"));
  assert.notEqual(storyTick({ ...free, nextEventDay: 99 }).step, "scene", "once");
  assert.notEqual(storyTick({ ...base, day: NAMES_DAY + 10, nextEventDay: 99 }).step, "scene", "its week is gone");
  const eve = reload(openPosterNight({ ...free, day: 90, step: "news" })), end = finishScene(eve, 0);
  assert.equal(eve.plot.now.id, "posterNight");
  assert.deepEqual([end.step, end.phaseDone, end.fans], ["phase-done", true, eve.fans + 40]);
  assert.equal(startPhase1(end).plot.now.id, "newYear");
  assert.equal(openPosterNight({ ...free, trainees: [], step: "news" }).step, "phase-done");
});

test("Fase 1: each scene in its week, and none after the first night of the panel", () => {
  for (const id of Object.keys(BM1_SCENES)) {
    // What was due before it is told first, one a day.
    let s = storyAgency({ day: sceneDay(id) });
    for (let days = 0; days < 6 && dueScene(s) !== id; days += 1) { assert.ok(dueScene(s), id); openScene(s, dueScene(s)); s = clone(s); s = finishScene(s, SCENES[s.plot.now.id].effects ? 1 : undefined); }
    assert.equal(dueScene(s), id);
  }
  const late = storyAgency({ day: 421 });
  assert.notEqual(dueScene(late), "beforeThem");
});

test("ideas: every piece of news has two, both cost something, and the texts are read alone", () => {
  const told = BM_NEWS.filter((n) => !n.inScene).map((n) => n.id);
  assert.deepEqual(Object.keys(NEWS_IDEAS).sort(), [...told].sort());
  for (const [id, { effects, text }] of Object.entries(NEWS_IDEAS)) {
    assert.notDeepEqual(effects[0], effects[1], `${id}: the same twice`);
    for (const e of effects) {
      const numbers = [e.money, e.fans, e.hype, e.harmony, e.all?.mood, e.all?.energy, ...Object.values(e.all?.attrs ?? {})].filter(Boolean);
      assert.ok(numbers.some((n) => n > 0) && numbers.some((n) => n < 0), `${id}: a gift`);
    }
    for (const locale of LOCALES) for (const [label, after] of text[locale]) {
      assert.ok(label.replace("{n}", "Soyeon").length <= 26, `${id}: ${label}`);
      assert.ok(after.length <= 120, `${id}: ${after.length} ${after}`);
      assert.doesNotMatch(after + label, /—|!!!|\.{3}|\{[^no]\}/, id);
    }
    assert.doesNotMatch(JSON.stringify(getNewsIdeas("pt-BR", id, { n: "Dahye" })), /[{]\w[}]/);
  }
  const all = LOCALES.map((l) => Object.values(NEWS_IDEAS).flatMap(({ text }) => text[l].flat()));
  for (const list of all) assert.equal(new Set(list).size, list.length);
});

test("ideas: once for each piece, after watching, for two weeks, and what the button says", () => {
  const s = phase1Tick(advanceDay(storyAgency({ day: dayOf("2023-02-06") - 1 })).state), [{ id }] = unseenNews(s);
  assert.equal(id, "ruka");
  assert.equal(takeIdea(s, id, 0), s, "not watched yet");
  const seen = seeNews(s, id), after = takeIdea(seen, id, 0);
  assert.equal(ideaDays(seen, id), IDEA_DAYS);
  assert.equal(after.fans, seen.fans + NEWS_IDEAS.ruka.effects[0].fans);
  assert.equal(after.trainees[0].energy, Math.max(0, seen.trainees[0].energy - 4));
  assert.equal(takeIdea(after, id, 1), after, "a second time");
  assert.equal(reload(after).plot.news.find((n) => n.id === id).choice, 0);
  assert.equal(ideaDays({ ...seen, day: seen.day + IDEA_DAYS + 1 }, id), null);
  assert.equal(after.seed, seen.seed);
  // A choice of something that was never watched, or that doesn't exist, is dropped.
  const broken = clone(after); broken.plot.news = broken.plot.news.map((n) => ({ ...n, seen: n.id !== id, choice: n.id === id ? 0 : 7 }));
  assert.ok(reload(broken).plot.news.every((n) => n.choice === undefined));
});

test("ideas: every three answers light a star, and a star brings the group closer", () => {
  let s = storyAgency({ day: dayOf("2023-02-10") });
  s.harmony = 40;
  const ids = ["haram", "ahyeon", "asa", "rora"];
  s.plot.news = ids.map((id) => ({ id, day: s.day - 3, seen: true }));
  const quiet = (id) => NEWS_IDEAS[id].effects.findIndex((e) => !e.harmony);
  const steps = ids.map((id) => { s = takeIdea(s, id, quiet(id)); return [starsLit(s), s.harmony]; });
  assert.deepEqual(steps, [[0, 40], [0, 40], [1, 40 + STARS.harmony], [1, 40 + STARS.harmony]]);
});

test("the wall: nobody repeats what somebody else wrote, and a new post doesn't change the others", () => {
  for (const at of ["final", "done"]) {
    const s = clone(meetingAgency({ at, team: 9 }));
    for (let i = 0; i < 30; i += 1) pinPost(s, [{ topic: "stage", tone: "note" }, { topic: "show", tone: "love", vars: { show: "votes", place: 2 } }, { topic: "song", tone: "love" }, { topic: "scene", tone: "note", vars: { set: "rooftop", camera: "push" } }, { topic: "cover", tone: "love" }][i % 5]);
    for (const locale of LOCALES) {
      const wall = wallOf(s), said = wallTexts(locale, wall), texts = [...said.values()].map((x) => x.text);
      assert.equal(said.size, wall.length);
      const plain = texts.map((x) => theSeven(s).reduce((t, m) => t.replaceAll(shortName(m.name), "{n}"), x));
      assert.equal(new Set(plain).size, plain.length, `${locale} ${at}, another name in the same sentence: ${plain.filter((t, i) => plain.indexOf(t) !== i)}`);
      assert.equal(new Set(texts).size, texts.length, `${locale} ${at}: ${texts.filter((t, i) => texts.indexOf(t) !== i)}`);
      assert.equal(new Set([...said.values()].map((x) => x.by)).size, texts.length);
      const older = wall.slice(1), before = wallTexts(locale, older);
      for (const p of older) assert.deepEqual(before.get(p.n), said.get(p.n));
    }
  }
});

test("the cover of the ballad reaches the wall; going to bed doesn't", () => {
  const s = clone(meetingAgency({ at: "final", team: 9 }));
  openScene(s, "balladNight");
  assert.equal(wallOf(finishScene(s, 0))[0].topic, "cover");
  assert.equal(wallOf(finishScene(s, 1))[0]?.n, wallOf(s)[0]?.n);
});
