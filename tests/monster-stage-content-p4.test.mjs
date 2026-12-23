import test from "node:test";
import assert from "node:assert/strict";

import { getP4Copy } from "../src/app/games/monster-stage/content/p4-copy.ts";
import { p4Text } from "../src/app/games/monster-stage/content/p4-news.ts";
import { p2Text } from "../src/app/games/monster-stage/content/p2-copy.ts";
import {
  KILLING_STYLES, SONG_ROLES, SONG_THEMES, chartBand, getRoadCopy, getRoadWindows, premiereComments, songSheet,
} from "../src/app/games/monster-stage/content/road-copy.ts";
import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";
import { GROUP_CHATS } from "../src/app/games/monster-stage/content/group-chats.ts";
import { getMemoryText } from "../src/app/games/monster-stage/content/memories-copy.ts";
import { getTutorialCopy } from "../src/app/games/monster-stage/tutorial-copy.ts";
import { ATTRS, TRAITS } from "../src/app/games/monster-stage/engine.ts";
import { FANDOM_NAME_MAX, FAN_COLORS, GROUP_NAME_MAX, HYPE_STEPS, SONG_BUDGETS, VIDEO } from "../src/app/games/monster-stage/road.ts";

/**
 * Texts of package P4 (story team): the road to the debut. Both languages complete and with the same
 * structure, inside the sizes of each file, nothing empty, nothing said twice, no forbidden word.
 */

const LOCALES = ["pt-BR", "en"];
const NAME = "X".repeat(10);
const money = (n) => `₩${n / 1e6}M`;
const size = (text) => text.replace(/\{\w+\}/g, NAME).length;
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const fits = (text, max, where) => assert.ok(text.trim() && size(text) <= max, `${where}: ${size(text)} > ${max}: ${text}`);

/** What each function of P4Copy gets on screen; the others get a number. */
const ARGS = {
  "road.editing": [NAME, 3], "road.videosCount": [3, 7], "film.cost": ["₩1.5M", 15, 3], "film.take": [1, 3], "premiere.views": ["12,340"],
  "stage.royalty": ["₩4.5M"], "stage.by": [NAME],
};
function leaves(value, path = "") {
  if (typeof value === "function") return [[path, value(...(ARGS[path] ?? [3]))]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [[path, value]];
}
function sameShape(pt, en, where) {
  const a = leaves(pt), b = leaves(en);
  assert.deepEqual(a.map(([k]) => k), b.map(([k]) => k), `${where}: PT and EN have another structure`);
  a.forEach(([key, text], i) => assert.deepEqual(placeholders(text), placeholders(b[i][1]), `${where}.${key}: placeholders differ`));
}
const unique = (lines, where) => {
  const seen = new Set();
  for (const line of lines) { assert.ok(!seen.has(line), `${where}, said twice: ${line}`); seen.add(line); }
};

const NEW_TRIGGERS = ["videoOut", "songReady", "songOut", "fandomBorn"];
const NEW_PHOTOS = ["firstVideo", "allVideos", "recording", "songOut", "fandom"];
const NEW_HINTS = ["road", "film", "studio", "fandom", "groupName", "evalStage"];
const messages = PHONE_MESSAGES.filter((m) => NEW_TRIGGERS.includes(m.trigger));
const chats = GROUP_CHATS.filter((c) => NEW_TRIGGERS.includes(c.trigger));
const NEWS = {
  eventVideoOut: { name: "Ploy", fans: 72 }, eventSongReady: undefined, eventRoyalty: { pay: 2e6 }, eventFanShop: { pay: 2e6 }, logFanShop: { pay: 2e6 }, logVideoFilmed: { name: "Ploy" }, logVideoOut: { name: "Ploy", fans: 72 },
  logSongStart: { cost: 3e7 }, logSongOut: { grade: "A", chart: 21 }, logRoyalty: { pay: 2e6 }, logFandom: { fandom: "Echolings" },
};
const OFTEN = ["eventFanShop", "logFanShop", "eventVideoOut", "eventRoyalty", "logVideoFilmed", "logVideoOut", "logRoyalty"];
const DAYS = Array.from({ length: 60 }, (_, i) => 100 + i);
const newsLines = (locale) => Object.entries(NEWS).flatMap(([key, vars]) => [...new Set(DAYS.map((day) => p4Text(locale, { key, vars, day }, money)))]);
const sheets = (locale) => ["ballad", "dance", "hiphop"].flatMap((genre) => SONG_THEMES.flatMap((theme) => KILLING_STYLES.map((k) => songSheet(locale, genre, theme, k))));

/** Every text of the package in one language: [where, text]. */
const everything = (locale) => [
  ...leaves(getP4Copy(locale)), ...leaves(getRoadCopy(locale)).map(([k, v]) => [`road-copy.${k}`, v]), ...leaves(getRoadWindows(locale)).map(([k, v]) => [`windows.${k}`, v]),
  ...newsLines(locale).map((text) => ["news", text]), ...leaves(sheets(locale)).map(([k, v]) => [`song.${k}`, v]),
  ...[...messages, ...chats].flatMap((m) => leaves(m.text[locale]).map(([k, v]) => [`${m.id}.${k}`, v])),
  ...NEW_PHOTOS.flatMap((id) => leaves(getMemoryText(locale, id)).map(([k, v]) => [`${id}.${k}`, v])),
  ...NEW_HINTS.map((id) => [`hint ${id}`, getTutorialCopy(locale).hints[id]]),
];

test("labels: same keys in both languages, titles 28, buttons 24, everything else 110", () => {
  const [pt, en] = LOCALES.map(getP4Copy);
  sameShape(pt, en, "p4");
  const TITLES = /(\.title|\.pick\w+|road\.steps\.\d|road\.(videos|song|group|fandom|evaluations|final)|studio\.killing|stage\.result|evalStage\.done|naming\.\w+\.(label|ideas)|premiere\.comments)$/;
  const BUTTONS = /(studio\.next|\.(open|go|change|action|auto|press|cut|finish|back|again|close|listen|stop|start|release|later|share|save|skip|ours|demo)|\.marks\.\w+|film\.fit\.\w+|studio\.(steps|voices)\.\w+|budget\.\w+\.name|colors\.\w+|\.take)$/;
  for (const copy of [pt, en]) for (const [key, text] of leaves(copy)) fits(text, BUTTONS.test(key) ? 24 : TITLES.test(key) ? 28 : 110, key);
  assert.equal(pt.road.steps.length, HYPE_STEPS.length);
  for (const copy of [pt, en]) {
    assert.deepEqual(Object.keys(copy.studio.budget), SONG_BUDGETS);
    assert.deepEqual(Object.keys(copy.naming.colors), [...FAN_COLORS]);
    for (const list of [copy.film.fit, copy.film.fitHint, copy.road.steps, copy.road.stepLines, copy.naming.colors]) unique(Object.values(list), "options that look the same");
    unique(Object.values(copy.studio.budget).flatMap((b) => [b.name, b.hint]), "budget");
    // What she learns on her weakest attribute is the number of the rules.
    assert.ok(copy.film.fitHint.weak.includes(`+${VIDEO.weakGain}`), copy.film.fitHint.weak);
    assert.match(copy.road.locked, /12.*2023/);
  }
  // One is not plural.
  assert.match(pt.road.next(1), /^Falta 1 ponto /);
  assert.match(en.road.next(1), /^1 point /);
  for (const [text] of [[pt.studio.days(1)], [en.studio.days(1)], [pt.premiere.fans(1)], [en.premiere.fans(1)], [en.naming.group && en.naming.left(1)]]) assert.doesNotMatch(text, /dias|days|fãs|fans|letters/);
});

test("names: twelve ideas for the group and for the fan club, inside the limit, the same in both languages", () => {
  const [pt, en] = LOCALES.map((l) => getP4Copy(l).naming);
  for (const [key, max] of [["groupIdeas", GROUP_NAME_MAX], ["fandomIdeas", FANDOM_NAME_MAX]]) {
    assert.deepEqual(pt[key], en[key]);
    assert.equal(pt[key].length, 12);
    for (const name of pt[key]) { assert.ok(name.length <= max, name); assert.match(name, /^[A-Z][A-Za-z]+( [A-Z][a-z]+)?$/, name); }
  }
  unique([...pt.groupIdeas, ...pt.fandomIdeas].map((n) => n.toLowerCase()), "names");
});

test("news and log: every key in both languages, holes filled, three versions where it repeats", () => {
  for (const locale of LOCALES) {
    for (const [key, vars] of Object.entries(NEWS)) {
      const seen = new Set();
      for (const day of DAYS) {
        const text = p4Text(locale, { key, vars, day }, money);
        assert.ok(text, key);
        assert.equal(text, p4Text(locale, structuredClone({ key, vars, day }), money), "the same line reads the same");
        assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${key}: ${text}`);
        for (const [k, value] of Object.entries(vars ?? {})) assert.ok(text.includes(["pay", "cost"].includes(k) ? money(value) : String(value)), `${key} says no ${k}: ${text}`);
        fits(text, key.startsWith("log") ? 140 : 120, key);
        seen.add(text);
      }
      assert.equal(seen.size, OFTEN.includes(key) ? 3 : 1, `${locale} ${key}`);
      assert.equal(p2Text(locale, { key, vars }, money), null, `${key} belongs to two packages`);
    }
    for (const key of ["eventWorkDone", "logStreet", "toString"]) assert.equal(p4Text(locale, { key }, money), null, key);
  }
});

test("premieres: six comments for every idea, and three that saw her trying", () => {
  const [pt, en] = LOCALES.map(getRoadCopy);
  sameShape(pt, en, "road-copy");
  for (const locale of LOCALES) {
    const { videos, themes, killing } = getRoadCopy(locale);
    assert.deepEqual(Object.keys(videos).sort(), [...ATTRS].sort());
    assert.deepEqual(Object.keys(themes), SONG_THEMES);
    assert.deepEqual(Object.keys(killing), KILLING_STYLES);
    for (const attr of ATTRS) {
      const v = videos[attr];
      assert.equal(v.says.length, 3, "one line for each take");
      assert.equal(v.comments.length, 6);
      assert.equal(v.weak.length, 3);
      for (const line of [...v.comments, ...v.weak]) fits(line, 60, attr);
      assert.deepEqual(premiereComments(locale, attr), v.comments);
      const weak = premiereComments(locale, attr, true);
      assert.equal(weak.length, 6);
      assert.deepEqual(weak.slice(0, 3), v.weak);
    }
  }
});

test("windows of the road: the street, the recording room, the chart and Han Seol", () => {
  const [pt, en] = LOCALES.map(getRoadWindows);
  sameShape(pt, en, "windows");
  for (const w of [pt, en]) {
    assert.equal(w.street.length, HYPE_STEPS.length);
    for (const step of w.street) {
      assert.equal(step.length, 4);
      unique(step.map(([who]) => who), "the same person in one step");
      for (const [who, line] of step) { fits(who, 28, who); fits(line, 80, who); }
    }
    assert.deepEqual(Object.keys(w.booth), KILLING_STYLES);
    for (const roles of Object.values(w.booth)) {
      assert.deepEqual(Object.keys(roles), SONG_ROLES);
      for (const lines of Object.values(roles)) { assert.equal(lines.length, 2); for (const line of lines) fits(line, 90, "booth"); }
    }
    for (const band of ["top10", "top50", "rest"]) { assert.equal(w.chart[band].length, 4); for (const line of w.chart[band]) fits(line, 80, band); }
    assert.equal(w.mentorSteps.length, HYPE_STEPS.length - 1);
    for (const lines of w.mentorSteps) { assert.equal(lines.length, 2); for (const line of lines) fits(line, 110, "Han Seol"); }
  }
  assert.deepEqual([1, 10, 11, 50, 51, 100].map(chartBand), ["top10", "top10", "top50", "top50", "rest", "rest"]);
});

test("phone: every personality has two versions of its own, and anybody has three", () => {
  for (const trigger of ["videoOut", "songOut"]) {
    const list = messages.filter((m) => m.trigger === trigger);
    assert.ok(list.filter((m) => !m.traits).length >= 3, trigger);
    // Known even when nobody else lives in the house.
    assert.ok(list.filter((m) => !m.traits && !JSON.stringify(m.text).includes("{o}")).length >= 2, trigger);
    for (const trait of TRAITS) assert.ok(list.filter((m) => m.traits?.includes(trait)).length >= 2, `${trigger}: ${trait}`);
    assert.ok(list.some((m) => m.effects) && list.some((m) => !m.effects), trigger);
  }
  // Up to seven videos in a game, one song.
  assert.ok(messages.filter((m) => m.trigger === "videoOut").every((m) => m.repeat === "repeatable"));
  assert.ok(messages.filter((m) => m.trigger === "songOut").every((m) => m.repeat === "once"));
  for (const { id, text } of messages) for (const locale of LOCALES) for (const [, line] of leaves(text[locale])) {
    fits(line, 90, id);
    for (const p of placeholders(line)) assert.ok(["{o}", "{m}", "{n}"].includes(p), `${id}: ${p}`);
  }
});

test("group chat: at least two versions of each new trigger for anybody, one of them for a house of two", () => {
  for (const trigger of NEW_TRIGGERS) {
    const open = chats.filter((c) => c.trigger === trigger && !c.casting);
    assert.ok(open.length >= 2, trigger);
    const speakers = (c) => new Set(c.text.en.lines.map(([slot]) => slot)).size;
    // {o} filmed the video and doesn't speak, so she can't be named when only one other person is left.
    assert.ok(open.some((c) => speakers(c) === 2 && !JSON.stringify(c.text).includes("{o}")), `${trigger}: nothing for two trainees`);
  }
});

test("album and hints: the new ones fit, and Han Seol is short", () => {
  for (const locale of LOCALES) {
    for (const id of NEW_PHOTOS) {
      const { title, caption, hint } = getMemoryText(locale, id);
      fits(title, 28, id); fits(caption, 110, id); fits(hint, 70, id);
    }
    for (const id of NEW_HINTS) fits(getTutorialCopy(locale).hints[id], 110, id);
  }
});

test("nothing is empty and no line is said twice", () => {
  for (const locale of LOCALES) {
    for (const [where, text] of everything(locale)) {
      assert.ok(typeof text === "string" && text.trim(), `${locale} ${where} is empty`);
      assert.doesNotMatch(text, / {2}|—|undefined|NaN|^\s|\s$|!{3}|\.{4}/, `${where}: ${text}`);
    }
    const { videos } = getRoadCopy(locale), w = getRoadWindows(locale);
    unique([
      ...Object.values(videos).flatMap((v) => [v.title, v.idea, v.post, ...v.says, ...v.comments, ...v.weak]),
      ...w.street.flat().map(([, line]) => line), ...leaves(w.booth).map(([, v]) => v), ...leaves(w.chart).map(([, v]) => v), ...w.mentorSteps.flat(),
      ...newsLines(locale), ...NEW_PHOTOS.map((id) => getMemoryText(locale, id).caption), ...NEW_HINTS.map((id) => getTutorialCopy(locale).hints[id]),
      ...messages.flatMap((m) => m.text[locale].lines), ...[...messages, ...chats].flatMap((m) => (m.text[locale].replies ?? []).map((r) => r.label)),
      // Short answers ("e aí?") are how people talk in a group.
      ...chats.flatMap((c) => c.text[locale].lines.map(([, line]) => line)).filter((line) => line.length > 14),
    ], locale);
    // The killing part of every song is its own.
    unique(sheets(locale).map((s) => s.chorus[3]), "killing part");
  }
});

test("forbidden words: real names, health, romance, scandal, and a gender for the player", () => {
  const REAL = /\b(BABYMONSTER|RUKA|PHARITA|ASA|AHYEON|RAMI|RORA|CHIQUITA|HARAM|Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita|YG|HYBE|JYP|SM|BTS|BLACKPINK|TWICE|aespa|NewJeans|ILLIT|IVE|YouTube|TikTok|Instagram|Spotify|Melon|Billboard|Twitter|Weverse|Netflix|Google|Apple|Discord)\b/;
  const TOPICS = {
    "pt-BR": /\b(dieta|emagrec\w*|engord\w*|magr[ao]s?|gord[ao]s?|quilos?|corpo|doente|doença|hospital|médic[ao]|remédio|estress\w*|ansiedade|namor\w*|paquer\w*|beij\w*|escândalo|fofoca|polêmica)\b/i,
    en: /\b(diet\w*|weight|skinny|fat|pounds|body|sick|illness|hospital|doctor|medicine|stress\w*|anxiety|boyfriend|girlfriend|dating|crush|kiss\w*|scandal|gossip|controversy)\b/i,
  };
  const PLAYER = /\b(chefe|seja bem-vind[oa]|você (está|tá|é|ficou|parece) (cansad|preocupad|animad|pront|sozinh|loc|louc)[oa]|telemóvel|ecrã|autocarro|equipa|casa de banho)\b/i;
  for (const locale of LOCALES) for (const [where, text] of everything(locale)) {
    assert.doesNotMatch(text, REAL, `${where}: ${text}`);
    assert.doesNotMatch(text, TOPICS[locale], `${where}: ${text}`);
    if (locale === "en") { assert.doesNotMatch(text, /\b(colour|favourite|practise|realise|mum|queue|whilst)\b/i, `${where}: ${text}`); continue; }
    assert.doesNotMatch(text, PLAYER, `${where}: ${text}`);
    assert.doesNotMatch(text, /\b([oa]|d[oa]|pel[oa]|n[oa]|noss[oa]) \{m\}|\{m\} (é|está|tá|ficou) \p{L}+[oa]\b/iu, `${where}: ${text}`);
  }
  // What the player says.
  for (const m of [...messages, ...chats]) for (const { label } of m.text["pt-BR"].replies ?? []) assert.doesNotMatch(label, /obrigad[oa]|cansad[oa]|orgulhos[oa]|sozinh[oa]|\bprontos?\b|\bpronta\b|\beu mesm[oa]\b/i, label);
});
