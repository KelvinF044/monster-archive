import test from "node:test";
import assert from "node:assert/strict";

import { getStageCopy, songCard, COMBO_STEPS } from "../src/app/games/monster-stage/stage/stage-copy.ts";
import { PHONE_MESSAGES, getMessage } from "../src/app/games/monster-stage/content/messages.ts";
import { PHASE1_SCENES, PHASE1_SCENE_IDS, getPhase1Scenes, getPostponedReason } from "../src/app/games/monster-stage/content/phase1-scenes.ts";
import { PHASE1_EVENTS, PHASE1_EVENT_IDS, getPhase1Event, getPhase1EventTexts } from "../src/app/games/monster-stage/content/phase1-events.ts";
import { BM_NEWS, getBmNews } from "../src/app/games/monster-stage/content/bm-news.ts";
import {
  CHEMISTRY, HARMONY_LEVELS, STAFF_CANDIDATES, chemistryOf, getFacilitiesCopy, harmonyLevel,
} from "../src/app/games/monster-stage/content/facilities-copy.ts";

/**
 * Texts of Fase 1 (story team): same keys in PT and EN, sizes for a phone, five follow-ups where a
 * choice can come back, the same placeholders in both languages, and news with a source and a date.
 */

const LOCALES = ["pt-BR", "en"];
const NAME = "X".repeat(10);

/** Flattens an object into [path, value]. Functions are called with 10, so they become text too. */
function leaves(value, path = "") {
  if (typeof value === "function") return [[path, value(10, 10)]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [[path, value]];
}

/** Length on screen: every placeholder counts as a 10-letter name. */
const size = (text) => text.replace(/\{\w+\}/g, NAME).length;
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const fits = (text, max, where) => assert.ok(size(text) <= max, `${where}: ${size(text)} > ${max}: ${text}`);

function sameShape(pt, en, name) {
  const a = new Map(leaves(pt));
  const b = new Map(leaves(en));
  assert.deepEqual([...a.keys()].sort(), [...b.keys()].sort(), `${name}: keys differ`);
  for (const [key, text] of a) {
    const other = b.get(key);
    for (const value of [text, other]) {
      assert.equal(typeof value, "string", `${name}.${key}`);
      assert.ok(value.trim().length > 0, `${name}.${key} is empty`);
      assert.ok(!/undefined|NaN/.test(value), `${name}.${key}: ${value}`);
    }
    assert.deepEqual(placeholders(text), placeholders(other), `${name}.${key}: placeholders differ`);
  }
  return a;
}

/** Scene lines: same speakers in the same order in both languages, up to `max` characters. */
function sameLines(pt, en, max, where) {
  assert.deepEqual(pt.map(([who]) => who), en.map(([who]) => who), `${where}: speakers differ`);
  for (const [, text] of [...pt, ...en]) fits(text, max, where);
}

/** Every number of an effect, without its sign. `rule` and `skipDay` are words. */
const numbersOf = (effect) => leaves(effect).flatMap(([, v]) => (typeof v === "number" ? [Math.abs(v)] : []));

function hintAgrees(effect, hint, locale, where) {
  const inHint = (hint.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(",", ".")));
  for (const n of numbersOf(effect)) assert.ok(inHint.includes(n), `${where} (${locale}): ${n} is not in "${hint}"`);
  if (locale === "pt-BR") assert.ok(!/\d\.\d/.test(hint), `${where}: decimals use a comma in PT: ${hint}`);
  else assert.ok(!/\d,\d(?!\d\d)/.test(hint), `${where}: decimals use a point in EN: ${hint}`);
}

test("stage: PT and EN have the same keys, and short words stay short", () => {
  const [pt, en] = LOCALES.map(getStageCopy);
  sameShape(pt, en, "stage");
  for (const copy of [pt, en]) {
    for (const word of leaves(copy.play.judgement)) fits(word[1], 12, "judgement");
    for (const word of [...copy.play.combo, ...Object.values(copy.play.section)]) fits(word, 24, "callout");
    assert.equal(copy.play.combo.length, COMBO_STEPS.length);
    for (const label of [copy.start.go, copy.start.back, copy.howTo.gotIt, copy.pause.resume, copy.pause.restart, copy.result.again, copy.street.card.button]) fits(label, 24, "button");
    for (const [key, text] of leaves(copy)) fits(text, 140, `stage.${key}`);
    for (const lines of Object.values(copy.mentorBefore)) assert.equal(lines.length, 2);
    for (const lines of Object.values(copy.mentorAfter)) assert.equal(lines.length, 2);
    for (const lines of Object.values(copy.killingReaction)) assert.equal(lines.length, 3);
  }
});

test("stage: song titles are the same in both languages and never repeat", () => {
  const titles = [];
  for (const style of ["ballad", "dance", "hiphop"]) {
    for (let seed = 0; seed < 4; seed += 1) {
      const pt = songCard("pt-BR", style, seed);
      const en = songCard("en", style, seed);
      assert.equal(pt.title, en.title);
      titles.push(pt.title);
    }
  }
  assert.equal(new Set(titles).size, 12);
});

test("messages: ids, sizes, replies and placeholders", () => {
  assert.ok(PHONE_MESSAGES.length >= 60);
  assert.equal(new Set(PHONE_MESSAGES.map((m) => m.id)).size, PHONE_MESSAGES.length);
  for (const { id, text, effects } of PHONE_MESSAGES) {
    const pt = text["pt-BR"];
    const en = text.en;
    sameShape(pt, en, id);
    for (const locale of LOCALES) {
      const { lines, replies } = text[locale];
      assert.ok(lines.length >= 1 && lines.length <= 4, id);
      for (const line of lines) fits(line, 100, id);
      assert.equal(Boolean(replies), Boolean(effects), `${id}: replies and effects go together`);
      for (const { label, after } of replies ?? []) {
        fits(label, 24, id);
        for (const line of after) fits(line, 100, id);
      }
      const filled = getMessage(locale, id, { m: "Ari", n: "Ploy", o: "Mio", client: "Moka", attr: "rap" });
      assert.ok(filled && !/\{\w/.test(JSON.stringify(filled)), `${id}: a placeholder was left`);
    }
    if (effects) {
      // Two real options: neither is better than the other in everything.
      const [a, b] = effects.map((e) => [e.mood ?? 0, e.energy ?? 0]);
      const better = (x, y) => x[0] >= y[0] && x[1] >= y[1] && (x[0] > y[0] || x[1] > y[1]);
      assert.ok(!better(a, b) && !better(b, a), `${id}: one reply beats the other`);
    }
  }
});

test("scenes: sizes, speakers, effects and follow-ups", () => {
  const [pt, en] = LOCALES.map(getPhase1Scenes);
  sameShape(pt, en, "scenes");
  for (const id of PHASE1_SCENE_IDS) {
    const meta = PHASE1_SCENES[id];
    assert.match(meta.date, /^2023-\d\d-\d\d$/, id);
    // One per line, plus one for the follow-up.
    assert.ok(meta.bg.length >= 1 && meta.bg.length <= pt[id].lines.length + 1, `${id}: backgrounds`);
    sameLines(pt[id].lines, en[id].lines, 140, id);
    assert.equal(Boolean(pt[id].choices), Boolean(meta.effects), `${id}: choices and effects go together`);
    pt[id].choices?.forEach((choice, i) => {
      assert.equal(choice.after.length, meta.repeats ? 5 : 1, `${id}: follow-ups`);
      choice.after.forEach((version, v) => sameLines(version, en[id].choices[i].after[v], 140, `${id} ${i}.${v}`));
      for (const [locale, copy] of [["pt-BR", pt], ["en", en]]) {
        const { label, hint } = copy[id].choices[i];
        fits(label, 24, id);
        fits(hint, 110, id);
        hintAgrees(meta.effects[i], hint, locale, `${id} choice ${i + 1}`);
      }
    });
    if (meta.outcome) for (const [locale, copy] of [["pt-BR", pt], ["en", en]]) hintAgrees(meta.outcome, copy[id].outcome, locale, id);
  }
  for (const reason of ["team", "evals", "videos", "song", "grade"]) for (const locale of LOCALES) fits(getPostponedReason(locale, reason), 110, reason);
});

test("events: five follow-ups per choice, sizes, effects and names", () => {
  const [pt, en] = LOCALES.map(getPhase1EventTexts);
  sameShape(pt, en, "events");
  for (const id of PHASE1_EVENT_IDS) {
    for (const [locale, copy] of [["pt-BR", pt], ["en", en]]) {
      fits(copy[id].body, 160, id);
      assert.equal(copy[id].choices.length, 2);
      copy[id].choices.forEach(({ label, hint, stamp, after }, i) => {
        fits(label, 24, id);
        fits(hint, 110, id);
        fits(stamp, 16, id);
        assert.equal(after.length, 5, `${id}: follow-ups`);
        assert.equal(new Set(after.map((v) => JSON.stringify(v))).size, 5, `${id}: repeated follow-up`);
        after.forEach((version, v) => sameLines(version, en[id].choices[i].after[v], 140, `${id} ${i}.${v}`));
        hintAgrees(PHASE1_EVENTS[id].effects[i], hint, locale, `${id} choice ${i + 1}`);
      });
      assert.ok(!/\{\w/.test(JSON.stringify(getPhase1Event(locale, id, "Ploy", "Mio"))), `${id}: a placeholder was left`);
      if (!PHASE1_EVENTS[id].other) assert.ok(!JSON.stringify(copy[id]).includes("{o}"), `${id} uses {o} without asking for a second trainee`);
    }
  }
});

test("news: every item has a date, a source and texts in both languages", () => {
  assert.ok(BM_NEWS.length >= 20);
  assert.equal(new Set(BM_NEWS.map((n) => n.id)).size, BM_NEWS.length);
  assert.deepEqual(BM_NEWS.map((n) => n.date), BM_NEWS.map((n) => n.date).sort(), "oldest first");
  for (const { id, date, source, outlet, also, inScene, text } of BM_NEWS) {
    assert.match(date, /^2023-(0[1-9]|1[01])-\d\d$/, id);
    assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date, `${id}: not a real day`);
    for (const url of also ? [source, also] : [source]) assert.equal(new URL(url).protocol, "https:", id);
    assert.ok(outlet.length > 0, id);
    if (inScene) assert.equal(PHASE1_SCENES[inScene].date, date, `${id}: the scene is on another day`);
    sameShape(text["pt-BR"], text.en, id);
    sameLines(text["pt-BR"].reaction, text.en.reaction, 120, id);
    for (const locale of LOCALES) {
      fits(text[locale].headline, 45, id);
      fits(text[locale].body, 140, id);
      assert.ok(!/\{\w+\}/.test(text[locale].headline + text[locale].body), `${id}: a trainee inside the real news`);
    }
  }
  for (const locale of LOCALES) assert.ok(!/\{\w/.test(JSON.stringify(getBmNews(locale, { n: "Ploy", o: "Mio" }))));
});

test("facilities: keys, sizes and people", () => {
  const [pt, en] = LOCALES.map(getFacilitiesCopy);
  sameShape(pt, en, "facilities");
  for (const copy of [pt, en]) {
    for (const [key, text] of leaves(copy)) fits(text, 120, `facilities.${key}`);
    const { planner, group, renovations, staff, harmony } = copy;
    const buttons = [
      planner.wholeGroup, planner.onlyOne, planner.copyTo, planner.clear, planner.save, planner.backToGroup,
      group.start, renovations.start, renovations.visit, staff.hire, staff.dismiss,
      ...Object.values(planner.blocks).map((b) => b.name), ...Object.values(planner.presets).map((p) => p.name),
      ...Object.values(harmony.levels).map((l) => l.name), ...Object.values(renovations.rooms).map((r) => r.name),
      ...Object.values(staff.roles).map((r) => r.area), ...Object.values(staff.people).map((p) => p.job),
    ];
    for (const label of buttons) fits(label, 24, "facilities button");
  }
  for (const part of ["start", "opening"]) {
    for (const room of Object.keys(pt.renovations.rooms)) sameLines(pt.renovations.rooms[room][part], en.renovations.rooms[room][part], 120, `${room} ${part}`);
  }
  for (const part of ["clicks", "clashes"]) {
    assert.equal(pt.harmony[part].length, 5);
    pt.harmony[part].forEach((beat, i) => sameLines(beat, en.harmony[part][i], 120, `${part} ${i}`));
  }
  const roles = Object.values(STAFF_CANDIDATES).map((c) => c.role);
  for (const role of Object.keys(pt.staff.roles)) assert.equal(roles.filter((r) => r === role).length, 2, `${role}: two candidates`);
  assert.deepEqual(Object.keys(STAFF_CANDIDATES), Object.keys(pt.staff.people));
});

test("harmony helpers: levels and chemistry", () => {
  assert.deepEqual([0, 19, 20, 59, 60, 80, 100].map(harmonyLevel), ["strangers", "strangers", "warming", "rhythm", "team", "oneVoice", "oneVoice"]);
  assert.equal(HARMONY_LEVELS.length, 5);
  assert.equal(chemistryOf(["shy"], ["cheerful", "natural"]), "cheerful-shy");
  assert.equal(chemistryOf(["competitive"], ["competitive"]), "competitive-competitive");
  assert.equal(chemistryOf(["competitive"], ["shy"]), null);
  assert.equal(chemistryOf(["cheerful", "shy"], ["natural"]), null);
  assert.ok(Object.values(CHEMISTRY).some((c) => c.kind === "clash"));
});

test("no text in Portuguese gives the player a gender or uses European Portuguese", () => {
  const all = [
    ...leaves(getStageCopy("pt-BR")), ...leaves(PHONE_MESSAGES.map((m) => [m.id, m.text["pt-BR"]])), ...leaves(getPhase1Scenes("pt-BR")),
    ...leaves(getPhase1EventTexts("pt-BR")), ...leaves(BM_NEWS.map((n) => n.text["pt-BR"])), ...leaves(getFacilitiesCopy("pt-BR")),
  ];
  const wrong = /\b(chefe|seja bem-vind[oa]|você (está|tá|é|ficou|parece) (cansad|preocupad|animad|pront|sozinh|loc|louc)[oa]|telemóvel|ecrã|autocarro|equipa|casa de banho)\b/i;
  for (const [key, text] of all) assert.doesNotMatch(String(text), wrong, key);
});
