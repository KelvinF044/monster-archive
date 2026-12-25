import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

import {
  NOCTYRA_BG, NOCTYRA_BY_SONG, PHASE1_SCENES, PHASE1_SCENE_IDS, getNoctyra, getPhase1Scenes, sceneBackdrop,
} from "../src/app/games/monster-stage/content/phase1-scenes.ts";
import { PHASE1_EVENT_IDS, getPhase1EventTexts } from "../src/app/games/monster-stage/content/phase1-events.ts";
import { BM_NEWS } from "../src/app/games/monster-stage/content/bm-news.ts";
import { FINAL_COMMENTS, finalBand, finalComment, finalTip, getP5Copy, lineupLine } from "../src/app/games/monster-stage/content/p5-copy.ts";
import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";
import { GROUP_CHATS } from "../src/app/games/monster-stage/content/group-chats.ts";
import { getMemoryText } from "../src/app/games/monster-stage/content/memories-copy.ts";
import { getTutorialCopy } from "../src/app/games/monster-stage/tutorial-copy.ts";
import { bandOf } from "../src/app/games/monster-stage/phase1-copy.ts";
import { RANKS, TRAITS } from "../src/app/games/monster-stage/engine.ts";
import { FINAL_MIN, POSITIONS, finalGoals } from "../src/app/games/monster-stage/final.ts";
import { gradeOf } from "../src/app/games/monster-stage/phase1.ts";

/**
 * Texts of package P5 (story team): the scenes in any save, the three versions of NOCTYRA, the final
 * evaluation, the lineup, the phone, the album and the hints. Sizes and shape of the scenes and of the
 * news are also in monster-stage-content.test.mjs.
 */

const LOCALES = ["pt-BR", "en"];
const NAME = "X".repeat(10);
const size = (text) => text.replace(/\{\w+\}/g, NAME).length;
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const fits = (text, max, where) => assert.ok(text.trim() && size(text) <= max, `${where}: ${size(text)} > ${max}: ${text}`);
function leaves(value, path = "") {
  if (typeof value === "function") return [[path, value(/presents|debut$/.test(path) ? NAME : 3)]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [[path, value]];
}
function sameShape(pt, en, where) {
  const a = leaves(pt), b = leaves(en);
  assert.deepEqual(a.map(([k]) => k), b.map(([k]) => k), `${where}: PT and EN have another structure`);
  a.forEach(([key, text], i) => assert.deepEqual(placeholders(String(text)), placeholders(String(b[i][1])), `${where}.${key}: placeholders differ`));
}
const unique = (lines, where) => {
  const seen = new Set();
  for (const line of lines) { assert.ok(!seen.has(line), `${where}, said twice: ${line}`); seen.add(line); }
};
const numbersIn = (hint) => (hint.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(",", ".")));
const linesOf = (scene) => [...scene.lines, ...(scene.choices ?? []).flatMap((c) => c.after.flat())];

const TRIGGERS = ["finalSoon", "finalPassed", "finalPostponed", "reserve"];
const SMALL_TALK = ["morning-petal", "night-pillow", "eval-wait-panel", "eval-wait-elevator", "eval-done-translate", "rain-fan", "rain-popsicle", "quiet-autograph"];
const PHOTOS = ["blossoms", "fair", "radio", "finalNight", "ourSeven"];
const HINTS = ["news", "diary", "scene", "finalSetup", "finalLineup"];
const messages = PHONE_MESSAGES.filter((m) => TRIGGERS.includes(m.trigger) || SMALL_TALK.includes(m.id));
const chats = GROUP_CHATS.filter((c) => TRIGGERS.includes(c.trigger) || SMALL_TALK.includes(c.id));
const CASES = ["none", "recording", "out"];

test("NOCTYRA: one scene for each case of the song, and every number of the rules on the button", () => {
  assert.deepEqual(Object.keys(NOCTYRA_BY_SONG), CASES);
  for (const song of CASES) {
    const [pt, en] = LOCALES.map((l) => getNoctyra(l, song));
    sameShape(pt, en, song);
    assert.deepEqual(linesOf(pt).map(([who]) => who), linesOf(en).map(([who]) => who), `${song}: speakers differ`);
    for (const scene of [pt, en]) {
      for (const [, line] of linesOf(scene)) fits(line, 140, song);
      scene.choices.forEach(({ label, hint, after }, i) => {
        fits(label, 24, song);
        fits(hint, 110, song);
        assert.equal(after.length, 1);
        const { songDiscount, ...rest } = NOCTYRA_BY_SONG[song][i];
        const wanted = [...Object.values(rest).map(Math.abs), ...(songDiscount ? [songDiscount * 100] : [])].sort((a, b) => a - b);
        assert.deepEqual(numbersIn(hint).sort((a, b) => a - b), wanted, `${song} ${i}: ${hint}`);
      });
    }
    assert.ok(NOCTYRA_BG[song].bg.length && NOCTYRA_BG[song].bgAfter.length === 2);
    assert.deepEqual(getNoctyra("en", song).lines.length, getPhase1Scenes("en").noctyra.lines.length);
  }
  unique(CASES.map((song) => getNoctyra("pt-BR", song).lines[1][1]), "the call");
  // Only where a song exists does anybody talk about ours as something that can be heard.
  assert.doesNotMatch(JSON.stringify(getNoctyra("pt-BR", "none")), /ouve a nossa música|música mantém/);
});

test("scenes: true in every save", () => {
  const PANEL = ["firstEvaluation", "finalEvaluation", "finalEvaluationLate", "finalPostponed"];
  for (const locale of LOCALES) {
    const scenes = getPhase1Scenes(locale);
    for (const id of PHASE1_SCENE_IDS) {
      const said = linesOf(scenes[id]);
      for (const [who, line] of said) {
        assert.ok(who !== "guest" || scenes[id].guest, `${id}: a guest without a name`);
        assert.ok(who !== "teacher" || id === "teacherOffer", `${id}: ${who}`);
        if (["vocal", "dance", "rap"].includes(who)) assert.ok(PANEL.includes(id), `${id}: ${who} may not be hired: ${line}`);
        if (id !== "noctyra") assert.doesNotMatch(line, /nossa música|música (d[ae]las|nossa)|our (own )?song|nome do grupo|group's name|(don't|ainda não) (have|tem) (a )?n(am|om)e/i, `${id}: ${line}`);
      }
      for (const p of placeholders(JSON.stringify(scenes[id]))) assert.ok(["{agency}", "{m}", "{n}", "{o}", "{teacher}", "{date}", "{reason}"].includes(p), `${id}: ${p}`);
      if (scenes[id].choices) assert.notDeepEqual(scenes[id].choices[0].after, scenes[id].choices[1].after, id);
    }
    for (const id of ["finalPassed", "finalPassedLate"]) assert.ok(JSON.stringify(scenes[id]).includes("{date}"), id);
    // Only the news speaker, the narrator and nobody else says the name of the real group.
    for (const id of PHASE1_SCENE_IDS) for (const [who, line] of linesOf(scenes[id])) if (/BABYMONSTER/.test(line)) assert.ok(["news", "narrator"].includes(who), `${id}: ${who}`);
  }
});

test("scenes: a place for every line, and the picture of each place exists", () => {
  const seen = new Set();
  for (const id of PHASE1_SCENE_IDS) {
    const { lines, choices } = getPhase1Scenes("en")[id];
    for (const song of id === "noctyra" ? CASES : [undefined]) {
      lines.forEach((_, i) => seen.add(sceneBackdrop(id, i, undefined, song)));
      for (const choice of choices ? [0, 1] : []) seen.add(sceneBackdrop(id, 0, choice, song));
    }
    const { bg, bgAfter } = PHASE1_SCENES[id];
    assert.ok(bg.length <= lines.length, `${id}: more places than lines`);
    if (bgAfter) assert.ok(choices, `${id}: a follow-up place without a choice`);
  }
  for (const place of seen) assert.ok(existsSync(new URL(`../public/games/monster-stage/bg/${place}.webp`, import.meta.url)), place);
  for (const place of ["sunrise", "river", "fair", "radio", "stairs", "garage"]) assert.ok(seen.has(place), `${place} is never used`);
  assert.equal(sceneBackdrop("newYear", 0, 0), "sunrise");
  assert.equal(sceneBackdrop("noctyra", 0, 1, "out"), "agency");
  assert.equal(sceneBackdrop("finalEvaluation", 0, 1), "hall");
});

test("events and news: no teacher speaks where nobody may be hired", () => {
  for (const locale of LOCALES) for (const id of PHASE1_EVENT_IDS) {
    if (id !== "impression") assert.doesNotMatch(JSON.stringify(getPhase1EventTexts(locale)[id]), /"(vocal|dance|rap|teacher)"|Dongmin|Taeyang|Choi Hana/, id);
  }
  assert.equal(BM_NEWS.filter((n) => n.date < "2023-11-27").length, 21);
  for (const { id, text } of BM_NEWS) for (const locale of LOCALES) {
    for (const [who] of text[locale].reaction) assert.ok(["narrator", "t", "o", "mentor"].includes(who), `${id}: ${who}`);
    const all = JSON.stringify(text[locale]);
    assert.doesNotMatch(all, /\b(anos de idade|years old|\d+ anos|saúde|health|hiato|hiatus)\b/i, id);
    if (["november-plan", "debut-date", "batter-up"].includes(id)) assert.doesNotMatch(all, /\b(seis|sete|six|seven|6|7) (integrantes|members|garotas|girls)/i, `${id} says how many`);
  }
});

test("final evaluation: six comments for each type and band, in the voice of who judges it", () => {
  const [pt, en] = LOCALES.map(getP5Copy);
  sameShape(pt, en, "p5");
  assert.equal(FINAL_COMMENTS, 6);
  for (const locale of LOCALES) {
    const { panel, comments } = getP5Copy(locale).final;
    assert.deepEqual(Object.keys(panel), ["vocal", "dance", "rap", "free"]);
    for (const [type, bands] of Object.entries(panel)) for (const band of ["high", "mid", "low"]) {
      assert.equal(bands[band].length, FINAL_COMMENTS, `${type} ${band}`);
      for (const line of bands[band]) { fits(line, 110, type); assert.deepEqual(placeholders(line), ["{n}"], line); }
    }
    unique(leaves(panel).map(([, v]) => v), locale);
    for (const band of ["high", "mid", "low"]) assert.equal(comments[band].length, FINAL_COMMENTS);
    for (const grade of RANKS) for (let line = 0; line < FINAL_COMMENTS; line += 1) {
      const said = finalComment(locale, { type: "rap", grade, line }, "Ploy");
      assert.ok(said.includes("Ploy") && !/[{}]/.test(said), said);
    }
  }
  // The same bands of the monthly evaluation, and "mid" is the line itself.
  assert.equal(finalBand(FINAL_MIN), "mid");
  for (let score = 0; score <= 100; score += 1) assert.equal(finalBand(gradeOf(score)), bandOf(score), String(score));
});

test("lineup, goals, tips and poster: complete, short, and one is not plural", () => {
  for (const locale of LOCALES) {
    const { lineup, goals, finalTips, done, positions } = getP5Copy(locale);
    assert.deepEqual(Object.keys(lineup.against), [...POSITIONS]);
    assert.deepEqual(Object.keys(positions), [...POSITIONS]);
    for (const line of Object.values(lineup.against)) { fits(line, 110, "against"); assert.deepEqual(placeholders(line), ["{n}"]); }
    for (const kind of ["same", "close", "bold"]) {
      assert.equal(lineup.mentorLines[kind].length, 3);
      assert.equal(lineup.mentor[kind], lineupLine(locale, kind, 0));
      assert.equal(new Set([0, 1, 2].map((n) => lineupLine(locale, kind, n))).size, 3);
      assert.equal(lineupLine(locale, kind, 4), lineup.mentorLines[kind][1]);
      for (const line of lineup.mentorLines[kind]) fits(line, 110, kind);
    }
    assert.equal(finalTips.length, 7);
    assert.equal(finalTip(locale, 7), finalTips[0]);
    assert.equal(finalTip(locale, 1), finalTips[6]);
    assert.equal(finalTip(locale, 0), null);
    assert.equal(finalTip(locale, 8), null);
    for (const line of finalTips) fits(line, 110, "tip");
    assert.deepEqual(Object.keys(goals.missing), finalGoals({ trainees: [], evals: [] }).map((g) => g.id));
    for (const [id, say] of Object.entries(goals.missing)) for (const n of [1, 4]) {
      fits(say(n), 110, id);
      if (id !== "song") assert.ok(say(n).includes(String(n)), say(n));
    }
    assert.doesNotMatch(goals.missing.evals(1) + goals.missing.videos(1), /1 (avaliações|vídeos|monthly evaluations|introduction videos)/);
    fits(done.poster.title, 28, "poster"); fits(done.poster.caption, 60, "poster"); fits(done.text, 110, "done");
    for (const label of [lineup.suggest, lineup.clear, lineup.confirm, done.keep, done.newGame, done.share]) fits(label, 28, label);
    for (const [key, text] of leaves(getP5Copy(locale))) assert.ok(size(text) <= 120, `${key}: ${size(text)}`);
  }
});

test("phone: enough messages for each night, for every personality, and none that supposes too much", () => {
  const least = { finalSoon: 6, finalPassed: 6, finalPostponed: 5, reserve: 6 };
  for (const [trigger, n] of Object.entries(least)) {
    const list = messages.filter((m) => m.trigger === trigger);
    assert.ok(list.length >= n, `${trigger}: ${list.length}`);
    assert.ok(list.filter((m) => !m.traits && !JSON.stringify(m.text).includes("{o}")).length >= 2, `${trigger}: nothing for anybody`);
    for (const trait of TRAITS) assert.ok(list.some((m) => m.traits?.includes(trait)), `${trigger}: ${trait}`);
    assert.ok(list.some((m) => m.effects) && list.some((m) => !m.effects), trigger);
    assert.ok(list.every((m) => m.repeat === (["finalPassed", "reserve"].includes(trigger) ? "once" : "repeatable")), trigger);
  }
  for (const { id, text } of messages) for (const locale of LOCALES) for (const [, line] of leaves(text[locale])) {
    fits(line, 90, id);
    for (const p of placeholders(line)) assert.ok(["{o}", "{m}", "{n}"].includes(p), `${id}: ${p}`);
  }
  for (const trigger of ["finalSoon", "finalPassed", "finalPostponed"]) {
    const list = chats.filter((c) => c.trigger === trigger);
    assert.equal(list.length, 3, trigger);
    assert.ok(list.some((c) => new Set(c.text.en.lines.map(([slot]) => slot)).size === 2), `${trigger}: nothing for two`);
  }
  // A postponed night never says why, and the week before never says how many days.
  const later = JSON.stringify([...messages, ...chats].filter((m) => m.trigger === "finalPostponed").map((m) => m.text));
  assert.doesNotMatch(later, /falta(m|ndo)? (trainee|vídeo|música)|missing|a nota (foi|ficou)|our score/i);
  const all = [...messages, ...chats];
  for (const id of SMALL_TALK) assert.equal(all.find((m) => m.id === id)?.repeat, "repeatable", id);
});

test("album and hints of the package fit", () => {
  for (const locale of LOCALES) {
    for (const id of PHOTOS) {
      const { title, caption, hint } = getMemoryText(locale, id);
      fits(title, 28, id); fits(caption, 110, id); fits(hint, 70, id);
      assert.deepEqual(placeholders(caption), ["{n}"], id);
    }
    for (const id of HINTS) fits(getTutorialCopy(locale).hints[id], 110, id);
  }
});

/** Every text of the package in one language, without the real news: [where, text]. */
const everything = (locale) => [
  ...PHASE1_SCENE_IDS.flatMap((id) => leaves(getPhase1Scenes(locale)[id]).map(([k, v]) => [`${id}.${k}`, v])),
  ...CASES.flatMap((song) => leaves(getNoctyra(locale, song)).map(([k, v]) => [`noctyra ${song}.${k}`, v])),
  ...PHASE1_EVENT_IDS.flatMap((id) => leaves(getPhase1EventTexts(locale)[id]).map(([k, v]) => [`${id}.${k}`, v])),
  ...leaves(getP5Copy(locale)).map(([k, v]) => [`p5.${k}`, v]),
  ...[...messages, ...chats].flatMap((m) => leaves(m.text[locale]).map(([k, v]) => [`${m.id}.${k}`, v])),
  ...PHOTOS.flatMap((id) => leaves(getMemoryText(locale, id)).map(([k, v]) => [`${id}.${k}`, v])),
  ...HINTS.map((id) => [`hint ${id}`, getTutorialCopy(locale).hints[id]]),
  ...BM_NEWS.flatMap((n) => leaves(n.text[locale].reaction).map(([k, v]) => [`news ${n.id}.${k}`, v])),
];

test("nothing is empty, nothing is said twice, and the typography is clean", () => {
  for (const locale of LOCALES) {
    for (const [where, text] of everything(locale)) {
      assert.ok(typeof text === "string" && text.trim(), `${locale} ${where} is empty`);
      assert.doesNotMatch(text, / {2}|—|undefined|NaN|^\s|\s$|!{3}|\.{4}/, `${where}: ${text}`);
    }
    unique([
      ...messages.flatMap((m) => m.text[locale].lines), ...[...messages, ...chats].flatMap((m) => (m.text[locale].replies ?? []).map((r) => r.label)),
      ...chats.flatMap((c) => c.text[locale].lines.map(([, line]) => line)).filter((line) => line.length > 16),
      ...PHOTOS.map((id) => getMemoryText(locale, id).caption), ...HINTS.map((id) => getTutorialCopy(locale).hints[id]),
      ...getP5Copy(locale).finalTips, ...Object.values(getP5Copy(locale).lineup.mentorLines).flat(),
    ], locale);
  }
});

test("forbidden words: real names, health, romance, scandal, Fase and Phase, and a gender for the player", () => {
  const REAL = /\b(Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita|Haram|HYBE|JYP|SM|BTS|TWICE|aespa|NewJeans|ILLIT|IVE|TikTok|Instagram|Spotify|Melon|Twitter|Weverse|Netflix|Google|Apple|Discord)\b/;
  const TOPICS = {
    "pt-BR": /\b(dieta|emagrec\w*|engord\w*|magr[ao]s?|gord[ao]s?|quilos?|corpo|doente|doença|hospital|médic[ao]|remédio|estress\w*|ansiedade|namor\w*|paquer\w*|beij\w*|escândalo|fofoca|polêmica|cortad[ao]s)\b/i,
    en: /\b(diet\w*|weight|skinny|fat|pounds|body|sick|illness|hospital|doctor|medicine|stress\w*|anxiety|boyfriend|girlfriend|dating|crush|kiss\w*|scandal|gossip|controversy)\b/i,
  };
  const PLAYER = /\b(chefe|seja bem-vind[oa]|você (está|tá|é|ficou|parece) (cansad|preocupad|animad|pront|sozinh|loc|louc)[oa]|telemóvel|ecrã|autocarro|equipa|casa de banho)\b/i;
  for (const locale of LOCALES) for (const [where, text] of everything(locale)) {
    assert.doesNotMatch(text, REAL, `${where}: ${text}`);
    assert.doesNotMatch(text, TOPICS[locale], `${where}: ${text}`);
    if (locale === "en") { assert.doesNotMatch(text, /\b(colour|favourite|practise|realise|mum|queue|whilst|Fase)\b/, `${where}: ${text}`); continue; }
    assert.doesNotMatch(text, /\bPhase\b/, `${where}: ${text}`);
    assert.doesNotMatch(text, /\b([oa]|d[oa]|pel[oa]|n[oa]|noss[oa]) \{m\}|\{m\} (é|está|tá|ficou) \p{L}+[oa]\b/iu, `${where}: ${text}`);
    // The panel and the trainees say "você" to a trainee too ("você ficou sozinha"): only what is said to the player counts.
    if (!/^p5\.final\.(panel|comments)/.test(where)) assert.doesNotMatch(text, PLAYER, `${where}: ${text}`);
  }
  for (const m of [...messages, ...chats]) for (const { label } of m.text["pt-BR"].replies ?? []) assert.doesNotMatch(label, /obrigad[oa]|cansad[oa]|orgulhos[oa]|sozinh[oa]|\bprontos?\b|\bpronta\b|\beu mesm[oa]\b/i, label);
});
