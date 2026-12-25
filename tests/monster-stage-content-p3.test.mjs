import test from "node:test";
import assert from "node:assert/strict";

import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";
import { GROUP_CHATS, getGroupChat } from "../src/app/games/monster-stage/content/group-chats.ts";
import { getMemoryText } from "../src/app/games/monster-stage/content/memories-copy.ts";
import { getDailyCopy } from "../src/app/games/monster-stage/content/daily-copy.ts";
import { getP3Copy } from "../src/app/games/monster-stage/content/p3-copy.ts";
import { KILLING_OF, KILLING_STYLES, SONG_THEMES, getRoadCopy, songSheet } from "../src/app/games/monster-stage/content/road-copy.ts";
import { songCard } from "../src/app/games/monster-stage/stage/stage-copy.ts";
import { getTutorialCopy } from "../src/app/games/monster-stage/tutorial-copy.ts";
import { getCopy } from "../src/app/games/monster-stage/copy.ts";
import { ATTRS, TRAITS } from "../src/app/games/monster-stage/engine.ts";
import { MEMORY_IDS } from "../src/app/games/monster-stage/memories.ts";
import { DAILY_SPOTS, DAILY_TRIES } from "../src/app/games/monster-stage/daily/rules.ts";
import { TRAINEE_NAMES } from "../src/app/games/monster-stage/names.ts";

/**
 * Texts of package P3 (story team): the group chat, the new private messages, the album, the audition
 * of the day and the labels. Always PT and EN with the same structure, inside the sizes of each file.
 */

const LOCALES = ["pt-BR", "en"];
const NAME = "X".repeat(10);
const size = (text) => text.replace(/\{\w+\}/g, NAME).length;
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const fits = (text, max, where) => assert.ok(text.trim() && size(text) <= max, `${where}: ${size(text)} > ${max}: ${text}`);

/** Flattens an object into [path, text]. Functions are called with 3, so they become text too. */
function leaves(value, path = "") {
  if (typeof value === "function") return leaves(value(3, 3), path);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [[path, value]];
}

function sameShape(pt, en, where) {
  const a = leaves(pt), b = leaves(en);
  assert.deepEqual(a.map(([k]) => k), b.map(([k]) => k), `${where}: PT and EN have another structure`);
  a.forEach(([key, text], i) => assert.deepEqual(placeholders(String(text)), placeholders(String(b[i][1])), `${where}.${key}: placeholders differ`));
}

/** Typography and words no text of this package may have. */
function clean(text, where) {
  assert.doesNotMatch(text, / {2}|—|undefined|NaN|^\s|\s$/, `${where}: ${text}`);
}

const TRIGGERS = [
  "groupStart", "newcomer", "farewell", "streetGood", "streetBad", "showcaseWait", "showcaseDone", "evalWait", "evalDone",
  "cafeOpen", "dormOpen", "studioOpen", "socialNight", "christmas", "newYear", "ygNews", "rain", "everybodyTired", "quietWeek",
  // Package 4.
  "videoOut", "songReady", "songOut", "fandomBorn",
  // Package 5.
  "finalSoon", "finalPassed", "finalPostponed",
  // Fase 2, package 1.
  "conceptGroup", "singleReadyGroup", "rehearsalGroup",
  // Fase 2, package 3.
  "debutEveGroup", "releasedGroup", "firstStageGroup", "wallGroup",
  // Fase 2, package 2.
  "mvShootGroup", "mvReadyGroup", "teaserGroup",
  // Fase 2, package 5.
  "christmasGroup", "seollalGroup", "meetingGroup", "phase2Group",
  // Our group and BABYMONSTER.
  "lineupNewsGroup", "coverGroup", "balladGroup",
  // Fase 2, package 4.
  "showGroup", "trophyGroup", "noctyraDebutGroup", "weekGroup",
];
const REPEATS = ["newcomer", "farewell", "streetGood", "streetBad", "evalWait", "evalDone", "socialNight", "rain", "everybodyTired", "quietWeek", "videoOut", "finalSoon", "finalPostponed", "teaserGroup", "showGroup", "weekGroup"];
const slotsOf = (chat) => [...new Set(chat.text["pt-BR"].lines.map(([slot]) => slot))];

test("group chats: every trigger has a version for anybody, and what repeats has at least two", () => {
  assert.deepEqual([...new Set(GROUP_CHATS.map((c) => c.trigger))].sort(), [...TRIGGERS].sort());
  for (const trigger of TRIGGERS) {
    const list = GROUP_CHATS.filter((c) => c.trigger === trigger);
    assert.ok(list.some((c) => !c.casting), `${trigger}: every version asks for a personality`);
    if (!REPEATS.includes(trigger)) continue;
    const again = list.filter((c) => c.repeat === "repeatable" && !c.casting);
    assert.ok(again.length >= 2, `${trigger}: ${again.length} versions that can come back`);
    assert.ok(again.some((c) => slotsOf(c).length === 2), `${trigger}: nothing for a house with two trainees`);
  }
});

test("group chats: ids, sizes, slots, placeholders and replies", () => {
  const ids = [...GROUP_CHATS.map((c) => c.id), ...PHONE_MESSAGES.map((m) => m.id)];
  assert.equal(new Set(ids).size, ids.length, "an id is used twice");
  for (const chat of GROUP_CHATS) {
    const { id, text, casting = {}, effects, trigger } = chat;
    const [pt, en] = LOCALES.map((l) => text[l]);
    sameShape(pt.lines.map(([, t]) => t), en.lines.map(([, t]) => t), id);
    assert.deepEqual(pt.lines.map(([s]) => s), en.lines.map(([s]) => s), `${id}: another person speaks`);
    const slots = slotsOf(chat);
    assert.deepEqual(slots, ["a", "b", "c"].slice(0, slots.length), `${id}: slots out of order`);
    assert.ok(slots.length >= 2, `${id}: she talks alone`);
    for (const [slot, traits] of Object.entries(casting)) {
      assert.ok(slots.includes(slot), `${id}: casting for nobody`);
      for (const trait of traits) assert.ok(TRAITS.includes(trait), `${id}: ${trait}`);
    }
    assert.equal(Boolean(pt.replies), Boolean(effects), `${id}: replies and effects go together`);
    assert.equal(Boolean(pt.replies), Boolean(en.replies), id);
    const known = new Set(["{m}", ...slots.map((s) => `{${s}}`), ...(["newcomer", "farewell", "videoOut"].includes(trigger) ? ["{o}"] : [])]);
    LOCALES.forEach((locale) => {
      const { lines, replies = [] } = text[locale];
      assert.ok(lines.length >= 3 && lines.length <= 7, `${id}: ${lines.length} bubbles`);
      assert.ok([0, 2].includes(replies.length), id);
      const after = replies.flatMap((r) => r.after);
      for (const [slot, line] of [...lines, ...after]) {
        assert.ok(slots.includes(slot), `${id}: ${slot} was not in the chat`);
        fits(line, 80, id);
        clean(line, id);
        for (const p of placeholders(line)) assert.ok(known.has(p), `${id}: ${p}`);
      }
      for (const { label, after: said } of replies) {
        fits(label, 24, id);
        clean(label, id);
        assert.deepEqual(placeholders(label), [], `${id}: labels are not filled`);
        assert.ok(said.length >= 1 && said.length <= 3, id);
      }
      assert.doesNotMatch(JSON.stringify(getGroupChat(locale, id, { a: "Ploy", b: "Mio", c: "Yena", m: "Ari", o: "Lin" })), /\{\w/, id);
    });
    (pt.replies ?? []).forEach((r, i) => {
      const other = en.replies[i].after;
      assert.deepEqual(r.after.map(([s]) => s), other.map(([s]) => s), `${id}: reply ${i}, another person answers`);
      sameShape(r.after, other, `${id} reply ${i}`);
    });
  }
});

test("group chats: small effects, and no reply is the right one", () => {
  for (const { id, effects } of GROUP_CHATS) {
    if (!effects) continue;
    const pairs = effects.map((e) => {
      for (const key of Object.keys(e)) assert.ok(["mood", "energy"].includes(key), `${id}: ${key}`);
      const sum = (e.mood ?? 0) + (e.energy ?? 0);
      assert.ok(sum >= -3 && sum <= 4, `${id}: ${sum}`);
      return [e.mood ?? 0, e.energy ?? 0];
    });
    const better = (x, y) => x[0] >= y[0] && x[1] >= y[1] && (x[0] > y[0] || x[1] > y[1]);
    assert.ok(!better(pairs[0], pairs[1]) && !better(pairs[1], pairs[0]), `${id}: one reply beats the other`);
  }
});

test("private messages: enough versions where the phone repeats itself", () => {
  const of = (trigger) => PHONE_MESSAGES.filter((m) => m.trigger === trigger);
  assert.ok(of("goodMorning").length >= 8);
  assert.ok(of("goodNight").length >= 8);
  for (const trigger of ["longSilence", "workTired", "restAfterTired"]) assert.ok(of(trigger).length >= 5, trigger);
  // General versions that are true even when she rests or works that day, and with nobody else in the house.
  for (const trigger of ["goodMorning", "goodNight", "longSilence", "restAfterTired"]) {
    const safe = of(trigger).filter((m) => !m.traits && !/\{attr\}|\{o\}/.test(JSON.stringify(m.text)));
    assert.ok(safe.length >= 2, `${trigger}: ${safe.length}`);
  }
  for (const { id, text } of PHONE_MESSAGES) for (const locale of LOCALES) for (const [, line] of leaves(text[locale])) clean(line, id);
  // A new bed doesn't creak: whoever arrives after the renovation can't complain about it.
  const arrived = JSON.stringify(of("arrived").map((m) => m.text));
  assert.doesNotMatch(arrived, /range|creak/);
});

test("memories: 53 photos with title, caption and hint", () => {
  const VARS = { firstStaff: ["{staff}"], staffStayed: ["{staff}"], streetTop: ["{grade}", "{n}"], showcaseTop: ["{grade}", "{n}"], evalTop: ["{grade}", "{n}"], firstClick: ["{n}", "{o}"], concept: ["{concept}", "{n}"], firstRehearsal: ["{grade}", "{n}"], mvSet: ["{concept}", "{n}", "{set}"], countdown: ["{concept}", "{n}", "{teaser}"] };
  assert.equal(MEMORY_IDS.length, 53);
  for (const id of MEMORY_IDS) {
    const [pt, en] = LOCALES.map((l) => getMemoryText(l, id));
    sameShape(pt, en, id);
    for (const text of [pt, en]) {
      fits(text.title, 28, id);
      fits(text.caption, 110, id);
      fits(text.hint, 70, id);
      if (text.left) fits(text.left, 110, id);
      for (const [key, value] of Object.entries(text)) clean(value, `${id}.${key}`);
      assert.deepEqual(placeholders(text.title + text.hint), [], `${id}: read before it happened`);
      for (const p of placeholders(text.caption + (text.left ?? ""))) assert.ok((VARS[id] ?? ["{n}"]).includes(p), `${id}: ${p}`);
    }
    assert.equal(Boolean(pt.left), id === "vanta", id);
  }
  for (const locale of LOCALES) {
    const all = MEMORY_IDS.map((id) => getMemoryText(locale, id));
    for (const key of ["title", "caption", "hint"]) assert.equal(new Set(all.map((t) => t[key])).size, MEMORY_IDS.length, `${locale} ${key}: repeated`);
    assert.equal(getMemoryText(locale, "firstClick", { n: "Ploy", o: "Mio" }).caption.includes("Ploy"), true);
  }
  // The same words for men and women of the team.
  for (const id of ["firstStaff", "staffStayed"]) assert.doesNotMatch(getMemoryText("pt-BR", id).caption, /\b(ele|ela|del[ea]|sozinh[oa]|animad[oa])\b/i);
});

test("audition of the day: every clue is a whole sentence, short, and different from the others", () => {
  const people = [{ name: "Kwon Yeonseo" }, { name: "Waranya Chaiyaporn" }, { name: "Mio Sato" }];
  const origins = Object.keys(TRAINEE_NAMES);
  assert.deepEqual(origins.sort(), Object.keys(getCopy("en").origins).sort());
  const clues = [
    ...DAILY_SPOTS.flatMap((spot) => DAILY_SPOTS.filter((than) => than !== spot).map((than) => ({ kind: "older", spot, than }))),
    ...DAILY_SPOTS.flatMap((spot) => origins.flatMap((origin) => [{ kind: "origin", spot, origin }, { kind: "notOrigin", spot, origin }])),
    ...DAILY_SPOTS.flatMap((spot) => TRAITS.map((trait) => ({ kind: "trait", spot, trait }))),
    ...people.flatMap((_, who) => [{ kind: "in", who }, { kind: "out", who }, ...DAILY_SPOTS.map((spot) => ({ kind: "notSpot", who, spot }))]),
    ...[1, 2, 3].map((count) => ({ kind: "sameOrigin", count })),
  ];
  for (const locale of LOCALES) {
    const { clue } = getDailyCopy(locale);
    const copy = getCopy(locale);
    const said = clues.map((c) => {
      const text = clue(c, people), where = `${locale} ${JSON.stringify(c)}`;
      assert.match(text, /^\p{Lu}.*\.$/u, `${where}: ${text}`);
      assert.doesNotMatch(text, /[{}\[\]:]|null/, `${where}: ${text}`);
      clean(text, where);
      assert.ok(text.length <= 80, `${where}: ${text.length}`);
      // The words of the card, so the player can match them.
      if (c.origin) assert.ok(text.includes(copy.origins[c.origin]), `${where}: ${text}`);
      if (c.trait) assert.ok(text.toLowerCase().includes(copy.traitNames[c.trait].toLowerCase()), `${where}: ${text}`);
      if (c.who !== undefined) assert.ok(text.includes(people[c.who].name), where);
      const no = locale === "en" ? /\bnot\b/ : / não (nasceu|está|é) /;
      assert.equal(no.test(text), ["notOrigin", "out", "notSpot"].includes(c.kind), `${where}: ${text}`);
      return text;
    });
    assert.equal(new Set(said).size, said.length, `${locale}: two clues read the same`);
  }
  for (const [text, clue] of [
    ["A do vocal nasceu na Coreia.", { kind: "origin", spot: "vocal", origin: "kr" }], ["A do rap não nasceu no Japão.", { kind: "notOrigin", spot: "rap", origin: "jp" }],
    ["A da dança nasceu nos EUA.", { kind: "origin", spot: "dance", origin: "us" }], ["A do vocal nasceu nas Filipinas.", { kind: "origin", spot: "vocal", origin: "ph" }],
    ["A da dança é mais velha que a do rap.", { kind: "older", spot: "dance", than: "rap" }],
  ]) assert.equal(getDailyCopy("pt-BR").clue(clue, people), text);
});

test("audition of the day: versions, labels and the shared line", () => {
  for (const locale of LOCALES) {
    const c = getDailyCopy(locale);
    assert.equal(c.after.length, 3);
    for (const list of c.after) assert.equal(new Set(list).size, 5);
    assert.equal(new Set(c.lost).size, 4);
    const won = Array.from({ length: DAILY_TRIES }, (_, i) => c.won(i + 1));
    for (const list of won) assert.ok(list.length >= 3);
    assert.equal(new Set(won.flat()).size, won.flat().length, "a line is used for two results");
    for (const line of [...c.after.flat(), ...won.flat(), ...c.lost]) { fits(line, 90, "Han Seol"); clean(line, "Han Seol"); }
    fits(c.pitch, 110, "pitch");
    for (const step of c.how.steps) fits(step, 110, "how");
    for (const label of [...Object.values(c.spot), ...Object.values(c.mark), c.send, c.missing(1), c.missing(3), c.try(1, 5), c.how.start, c.clueTitle, c.share, c.copied, c.play, c.back, ...Object.values(c.stats)]) fits(label, 24, "daily label");
    assert.match(c.shareLine(7, 3, 5), /7 · 3\/5$/);
    assert.match(c.shareLine(7, null, 5), /7 · X\/5$/);
  }
  sameShape({ ...getDailyCopy("pt-BR"), clue: 0 }, { ...getDailyCopy("en"), clue: 0 }, "daily");
});

test("labels of the phone and of the album, and the three hints", () => {
  const [pt, en] = LOCALES.map(getP3Copy);
  sameShape(pt, en, "p3");
  for (const copy of [pt, en]) {
    for (const [key, text] of leaves(copy)) {
      if (!key.endsWith(".day")) clean(String(text), key);
      fits(String(text), /emptyHint|hint|gone/.test(key) ? 80 : 32, key);
    }
  }
  for (const locale of LOCALES) for (const id of ["phone", "album", "daily"]) { fits(getTutorialCopy(locale).hints[id], 120, `hint ${id}`); clean(getTutorialCopy(locale).hints[id], id); }
});

test("package 3 in Portuguese: the player has no gender, and it is Brazilian Portuguese", () => {
  const wrong = /\b(chefe|seja bem-vind[oa]|você (está|tá|é|ficou|parece) (cansad|preocupad|animad|pront|sozinh|loc|louc)[oa]|telemóvel|ecrã|autocarro|equipa|casa de banho)\b/i;
  const all = [
    ...leaves(GROUP_CHATS.map((c) => c.text["pt-BR"])), ...leaves(PHONE_MESSAGES.map((m) => m.text["pt-BR"])),
    ...leaves(MEMORY_IDS.map((id) => getMemoryText("pt-BR", id))), ...leaves({ ...getDailyCopy("pt-BR"), clue: "" }), ...leaves(getP3Copy("pt-BR")),
  ];
  for (const [key, text] of all) assert.doesNotMatch(String(text), wrong, key);
  // {m} never gets an article or an adjective that would need a gender.
  for (const [key, text] of all) assert.doesNotMatch(String(text), /\b([oa]|d[oa]|pel[oa]|n[oa]|noss[oa]) \{m\}|\{m\} (é|está|tá|ficou) \p{L}+[oa]\b/iu, key);
  // What the player says.
  const labels = [...GROUP_CHATS, ...PHONE_MESSAGES].flatMap((c) => (c.text["pt-BR"].replies ?? []).map((r) => r.label));
  for (const label of labels) assert.doesNotMatch(label, /obrigad[oa]|cansad[oa]|orgulhos[oa]|sozinh[oa]|\bprontos?\b|\bpronta\b|\beu mesm[oa]\b/i, label);
});

test("road to the debut: six videos, and a whole chorus for every choice", () => {
  const [pt, en] = LOCALES.map(getRoadCopy);
  sameShape(pt, en, "road");
  assert.deepEqual(Object.keys(pt.videos).sort(), [...ATTRS].sort());
  for (const copy of [pt, en]) {
    for (const [attr, v] of Object.entries(copy.videos)) {
      fits(v.title, 28, attr);
      fits(v.idea, 110, attr);
      fits(v.post, 90, attr);
      for (const line of v.says) fits(line, 90, attr);
      for (const line of v.comments) fits(line, 60, attr);
      assert.ok(v.says.join(" ").includes("{n}") || v.post.includes("{n}"), attr);
    }
    for (const { name, hint } of [...Object.values(copy.themes), ...Object.values(copy.killing)]) { fits(name, 16, name); fits(hint, 90, name); }
    for (const [key, text] of leaves(copy)) clean(text, key);
  }
  for (const attr of ATTRS) assert.ok(KILLING_STYLES.includes(KILLING_OF[attr]), attr);
  const titles = new Set(), old = new Set();
  for (const genre of ["ballad", "dance", "hiphop"]) {
    for (let seed = 0; seed < 4; seed += 1) old.add(songCard("en", genre, seed).title);
    for (const theme of SONG_THEMES) {
      titles.add(songSheet("en", genre, theme, "voice").title);
      for (const locale of LOCALES) {
        const sheets = KILLING_STYLES.map((k) => songSheet(locale, genre, theme, k));
        assert.equal(new Set(sheets.map((x) => x.chorus[3])).size, 3, `${genre} ${theme}: the killing part doesn't change`);
        for (const { title, mood, chorus } of sheets) {
          assert.equal(title, songSheet("pt-BR", genre, theme, "voice").title);
          assert.equal(chorus.length, 4);
          fits(mood, 80, title);
          for (const line of chorus) { fits(line, 50, title); clean(line, title); }
        }
      }
    }
  }
  assert.equal(titles.size, 12);
  for (const title of titles) assert.ok(!old.has(title), `${title} is already a song of the Stage`);
});
