/**
 * Fase 2, package 3 (story team): the night of the debut, the comments, the wall of the fans, the phone, the news, the
 * album, the guide and the hints. PT and EN with the same structure, inside the sizes, and every fact with words.
 */
import test from "node:test";
import assert from "node:assert/strict";

import { debutAgency } from "../scripts/monster-stage-story-save.mjs";

const at = (f) => import(`../src/app/games/monster-stage/${f}.ts`);
const L = await at("content/launch-copy");
const W = await at("content/fan-wall");
const { PHONE_MESSAGES, getMessage } = await at("content/messages");
const { GROUP_CHATS, getGroupChat } = await at("content/group-chats");
const { debutText } = await at("content/debut-news");
const { getMemoryText } = await at("content/memories-copy");
const { getGuideCopy } = await at("content/guide-copy");
const { getTutorialCopy } = await at("tutorial-copy");
const { guideVars } = await at("guide");
const { REPLIES, RELEASE_PIECES, phase2Goals, replyEffects } = await at("launch");
const { POST_TOPICS } = await at("fanwall");
const { CONCEPTS, PARTS } = await at("debut");
const { CAMERAS, SETS } = await at("mv");
const { TEASERS } = await at("teasers");
const { RANKS, SOLO_TYPES, TRAITS, clone } = await at("engine");
const { shortName } = await at("phone");

const LOCALES = ["pt-BR", "en"], NAME = "X".repeat(10);
const size = (text) => text.replace(/\{\w+\}/g, NAME).length;
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const fits = (text, max, where) => assert.ok(typeof text === "string" && text.trim() && size(text) <= max, `${where}: ${size(text)} > ${max}: ${text}`);
const EFFECT = { fans: 540, hype: 3, harmony: -4, sale: 600_000, mood: 8, others: -6 };
function leaves(value, path = "") {
  if (typeof value === "function") return [[path, value(/gives|costs/.test(path) && /reply/.test(path) ? EFFECT : /days|seconds|fresh|inDays/i.test(path) ? 3 : NAME, 8, "A")]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [[path, value]];
}
function sameShape(pt, en, where) {
  const a = leaves(pt), b = leaves(en);
  assert.deepEqual(a.map(([k]) => k), b.map(([k]) => k), `${where}: PT and EN have another structure`);
  a.forEach(([key, text], i) => assert.deepEqual(placeholders(String(text)), placeholders(String(b[i][1])), `${where}.${key}: placeholders differ`));
}
const unique = (lines, where) => { const seen = new Set(); for (const line of lines) { assert.ok(!seen.has(line), `${where}, said twice: ${line}`); seen.add(line); } };

const TRIGGERS = ["debutEve", "released", "firstStage", "favourite", "solo"], GROUPS = ["debutEveGroup", "releasedGroup", "firstStageGroup", "wallGroup"];
const messages = PHONE_MESSAGES.filter((m) => TRIGGERS.includes(m.trigger)), chats = GROUP_CHATS.filter((c) => GROUPS.includes(c.trigger));
const TOPICS = ["debutNight", "fans", "solo", "momentum"], HINTS = ["phone", "debutNight", "fans"], PHOTOS = ["midnight", "firstStage"];
const NEWS = {
  eventDebutToday: {}, eventSingleSales: { pay: 5 }, eventSolo: { name: NAME, solo: "ost" }, eventSoloDone: { name: NAME, pay: 5, fans: 1234, solo: "host" },
  logRelease: { grade: "B", chart: 21 }, logFirstStage: { grade: "A", score: 71 }, logSingleSales: { pay: 5 }, logSoloDone: { name: NAME, pay: 5, fans: 1234, solo: "magazine" },
};
const ready = debutAgency({ at: "ready" });

/** Every text of the package in one language: [where, text]. */
const everything = (locale) => [
  ...leaves(L.getLaunchCopy(locale)).map(([k, v]) => [`launch.${k}`, v]), ...leaves(L.LAUNCH_COMMENTS[locale]).map(([k, v]) => [`comments.${k}`, v]), ...L.NICKNAMES[locale].map((v) => ["nickname", v]),
  ...leaves(W.getWallCopy(locale)).map(([k, v]) => [`wall.${k}`, v]), ...leaves(W.WALL_POSTS[locale]).map(([k, v]) => [`posts.${k}`, v]),
  ...[...messages, ...chats].flatMap((m) => leaves(m.text[locale]).map(([k, v]) => [`${m.id}.${k}`, v])),
  ...Object.entries(NEWS).flatMap(([key, vars]) => Array.from({ length: 9 }, (_, day) => [`news ${key}`, debutText(locale, { key, vars, day }, (n) => `₩${n}`)])),
  ...PHOTOS.flatMap((id) => leaves(getMemoryText(locale, id)).map(([k, v]) => [`${id}.${k}`, v])),
  ...TOPICS.flatMap((id) => leaves(getGuideCopy(locale).topicsText[id]).map(([k, v]) => [`guide ${id}.${k}`, v])),
  ...HINTS.map((id) => [`hint ${id}`, getTutorialCopy(locale).hints[id]]),
];

test("the night: same structure, sizes, and one text for every piece, answer, solo job and goal", () => {
  const [pt, en] = LOCALES.map(L.getLaunchCopy);
  sameShape(pt, en, "launch");
  for (const c of [pt, en]) {
    for (const [key, text] of leaves(c)) fits(text, 160, key);
    for (const list of [c.eve.mentor, c.out.mentor, c.reply.mentor, c.door.mentor]) { assert.ok(list.length >= 4 && list.length <= 6); for (const line of list) fits(line, 110, "Han Seol"); }
    for (const band of ["low", "mid", "high"]) { assert.equal(c.result.lines[band].length, 4); for (const line of c.result.lines[band]) fits(line, 110, band); }
    for (const label of [c.eve.press, c.out.next, c.out.skip, c.out.answer, c.reply.send, c.reply.back, c.door.go, c.result.share, c.result.wall, c.result.done, c.solo.accept, c.solo.refuse, c.reserves.auto, ...Object.values(c.result.pieces), ...REPLIES.map((r) => c.reply.list[r].name)]) fits(label, 24, "label");
    assert.deepEqual(Object.keys(c.result.pieces), [...RELEASE_PIECES]);
    assert.deepEqual(Object.keys(c.solo.list), [...SOLO_TYPES]);
    assert.deepEqual(Object.keys(c.phase2.goals), phase2Goals(ready).map((g) => g.id));
    assert.deepEqual(placeholders(c.reply.list.member.text), ["{n}"]);
  }
});

test("an answer: the numbers of the rules, each one on its side, and never an empty side", () => {
  for (const locale of LOCALES) for (const topic of REPLIES) {
    const { gives, costs } = L.getLaunchCopy(locale).reply.list[topic], e = replyEffects(ready, topic, topic === "member" ? ready.trainees[0].id : undefined);
    const has = (text, n) => assert.ok(text.includes(Math.abs(n).toLocaleString(locale)), `${locale} ${topic}: ${n} is not in ${text}`);
    for (const [key, n] of Object.entries(e)) if (n && key !== "sale") has(n > 0 ? gives(e) : costs(e), n);
    if (e.sale) assert.match(gives(e), /₩/);
    assert.doesNotMatch(gives(e), /−|-\d/);
    assert.doesNotMatch(costs(e), /\+/);
    const none = { fans: 0, hype: 0, harmony: 0, sale: 0, mood: 0, others: 0 };
    for (const text of [gives(none), costs(none)]) assert.ok(text && !/\d|undefined/.test(text), text);
  }
});

test("comments of the night: 12 or more, true for the save, the same ones every time", () => {
  const { concept, single } = ready.debutRoom, killer = shortName(ready.trainees.find((t) => t.id === single.voices.parts.killing).name);
  for (const locale of LOCALES) {
    const list = L.launchComments(locale, ready), said = list.map((c) => c.text);
    assert.ok(list.length >= 12, `${list.length}`);
    assert.deepEqual(L.launchComments(locale, ready), list);
    unique(said, locale); unique(list.map((c) => c.by), `${locale} nicknames`);
    assert.ok(said.some((t) => t.includes(killer)));
    assert.ok(L.LAUNCH_COMMENTS[locale].concept[concept].some((t) => said.includes(t)));
    assert.ok(list.every((c) => !c.who || ready.trainees.some((t) => t.id === c.who)));
    for (const t of said) { fits(t, 130, "comment"); assert.doesNotMatch(t, /[{}]|undefined/); }
    // Another day, another start of every list: nothing breaks.
    for (let day = 0; day < 40; day += 1) for (const { by, text } of L.launchComments(locale, { ...ready, day: ready.day + day })) assert.ok(by && !/[{}]|undefined/.test(text), text);
    // The least a save can have: no teaser, no old song, no scene.
    const bare = clone(ready);
    delete bare.debutRoom.countdown; delete bare.debutRoom.video; if (bare.road) delete bare.road.song;
    assert.ok(L.launchComments(locale, bare).length >= 11);
  }
  for (const grade of RANKS) assert.ok(["low", "mid", "high"].includes(L.debutBand(grade)));
});

test("wait bar: another name after the first stage", () => {
  const after = clone(ready);
  after.debutRoom.launch = { day: 1, release: {}, stage: { score: 1 } };
  assert.deepEqual(LOCALES.map((l) => [L.hypeName(l, ready), L.hypeName(l, after)]), [["Expectativa", "Embalo"], ["Hype", "Momentum"]]);
});

test("wall: every topic and tone has words, with all the facts and with none", () => {
  sameShape(...LOCALES.map((l) => W.WALL_POSTS[l]), "posts");
  sameShape(...LOCALES.map(W.getWallCopy), "wall");
  const who = { id: "a", name: "Kim Dahye", face: 1 };
  const facts = [{}, ...PARTS.map((part) => ({ part })), ...SETS.flatMap((set) => CAMERAS.map((camera) => ({ set, camera }))), ...TEASERS.map((teaser) => ({ teaser })), ...CONCEPTS.map((concept) => ({ concept })), ...RANKS.map((grade) => ({ grade })), ...REPLIES.map((reply) => ({ reply })), ...SOLO_TYPES.map((solo) => ({ solo }))];
  for (const locale of LOCALES) for (const topic of POST_TOPICS) for (const tone of ["love", "note"]) {
    const { love, note } = W.WALL_POSTS[locale];
    // "echo" has its own words (fan-echoes.ts); these are only for an old save that lost which one it was.
    if (topic !== "echo") assert.ok(love[topic].length >= 6 && note[topic].length >= 3, `${topic}: ${love[topic].length} ${note[topic].length}`);
    for (const vars of facts) for (const person of [undefined, who]) {
      const list = W.postChoices(locale, { topic, tone, vars, who: person });
      assert.ok(list.length >= 1, `${locale} ${topic} ${tone}`);
      unique(list, `${topic} ${tone}`);
      for (const text of list) { fits(text, 125, topic); assert.doesNotMatch(text, /[{}]|undefined/); assert.ok(person || !text.includes("Dahye")); }
    }
    const read = (n) => W.postText(locale, { n, day: 3, topic, tone, likes: 1, who });
    assert.deepEqual(read(5), read(5));
    assert.ok(new Set([1, 2, 3].map((n) => read(n).text)).size === 3, `${topic} ${tone}: the same words in a row`);
    assert.ok(L.NICKNAMES[locale].includes(read(9).by));
  }
});

test("wall: why the fans like each of the seven", () => {
  for (const locale of LOCALES) {
    const all = ready.trainees.map((t) => [t.id, W.whyFans(locale, ready, t.id)]), seven = Object.values(ready.debutRoom.single.voices.parts);
    for (const [id, lines] of all) { assert.ok(seven.includes(id) ? lines.length >= 1 && lines.length <= 2 : true, id); for (const line of lines) fits(line, 90, "why"); }
    assert.equal(new Set(seven.map((id) => W.whyFans(locale, ready, id)[0])).size, 7);
  }
});

test("phone: six or more private and four in the group, for every personality, true a day late", () => {
  for (const trigger of TRIGGERS) {
    const list = messages.filter((m) => m.trigger === trigger);
    assert.ok(list.length >= 6 && list.filter((m) => !m.traits && !JSON.stringify(m.text).includes("{o}")).length >= 2, trigger);
    for (const trait of TRAITS) assert.ok(list.some((m) => m.traits?.includes(trait)), `${trigger}: ${trait}`);
    assert.ok(list.some((m) => m.effects) && list.some((m) => !m.effects), trigger);
    assert.ok(list.every((m) => m.repeat === (["favourite", "solo"].includes(trigger) ? "repeatable" : "once")), trigger);
  }
  for (const trigger of GROUPS) {
    const list = chats.filter((c) => c.trigger === trigger);
    assert.equal(list.length, 4, trigger);
    assert.ok(list.some((c) => new Set(c.text.en.lines.map(([s]) => s)).size === 2), trigger);
    assert.ok(list.every((c) => c.repeat === (trigger === "wallGroup" ? "repeatable" : "once")));
  }
  for (const { id, text } of messages) for (const locale of LOCALES) {
    for (const r of text[locale].replies ?? []) assert.ok(r.label.length <= 24, `${id}: ${r.label}`);
    for (const [, line] of leaves(text[locale])) { fits(line, 90, id); for (const p of placeholders(line)) assert.ok(["{o}", "{m}"].includes(p), `${id}: ${p}`); }
    assert.doesNotMatch(JSON.stringify(getMessage(locale, id, { m: "Ari", n: "Ploy", o: "Mio" })), /\{\w/);
  }
  for (const { id, text } of chats) for (const locale of LOCALES) for (const r of text[locale].replies ?? []) assert.ok(r.label.length <= 24, `${id}: ${r.label}`);
  for (const { id } of chats) for (const locale of LOCALES) assert.doesNotMatch(JSON.stringify(getGroupChat(locale, id, { a: "Ploy", b: "Mio", c: "Yena", m: "Ari" })), /\{\w/);
  const late = [...messages, ...chats].filter((m) => ["debutEve", "debutEveGroup", "released", "releasedGroup"].includes(m.trigger));
  for (const m of late) for (const locale of LOCALES) assert.doesNotMatch(JSON.stringify(m.text[locale].lines), /\b(amanhã|hoje à noite|tomorrow|tonight|meia-noite|midnight)\b/i, `${m.id} says when`);
});

test("news, log, album, guide and hints: sizes, names instead of ids, and no number left out", () => {
  for (const locale of LOCALES) {
    for (const [key, vars] of Object.entries(NEWS)) for (let day = 0; day < 9; day += 1) {
      const text = debutText(locale, { key, vars, day }, (n) => `₩${n}`);
      fits(text, key.startsWith("event") ? 120 : 140, key);
      assert.doesNotMatch(text, /[{}]|undefined|\b(ost|magazine\)$)/, text);
    }
    assert.doesNotMatch(debutText(locale, { key: "eventDebutMoved", vars: { day: 420 } }, String), /atualização|update/);
    for (const id of PHOTOS) { const m = getMemoryText(locale, id); fits(m.title, 28, id); fits(m.caption, 110, id); fits(m.hint, 70, id); assert.deepEqual(placeholders(m.caption), ["{n}"]); }
    const vars = guideVars(locale);
    for (const id of TOPICS) for (const [key, text] of leaves(getGuideCopy(locale).topicsText[id])) { fits(text, 170, `${id}.${key}`); for (const p of placeholders(text)) assert.ok(vars[p.slice(1, -1)], `${id}: ${p}`); }
    for (const id of HINTS) fits(getTutorialCopy(locale).hints[id], 115, id);
    assert.doesNotMatch(getTutorialCopy(locale).hints.phone, /perde nada|loses anything/);
  }
});

test("nothing is empty, nothing is said twice, and the typography is clean", () => {
  for (const locale of LOCALES) {
    const all = everything(locale);
    for (const [where, text] of all) {
      assert.ok(typeof text === "string" && text.trim(), `${locale} ${where} is empty`);
      assert.doesNotMatch(text, / {2}|—|undefined|NaN|^\s|\s$|!{3}|\.{4}/, `${where}: ${text}`);
    }
    unique(all.filter(([where, text]) => /^(comments|posts)\.|mentor|lines/.test(where) && text.length > 24).map(([, text]) => text), locale);
    unique(L.NICKNAMES[locale], "nicknames");
  }
});

test("forbidden words, Fase and Phase, and a gender for the player", () => {
  const REAL = /\b(Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita|Haram|BABYMONSTER|YG|HYBE|JYP|SM|BTS|TWICE|aespa|NewJeans|ILLIT|IVE|TikTok|Instagram|YouTube|Spotify|Melon|Twitter|Weverse|Netflix|Google|Apple|Discord)\b/;
  const WORDS = {
    "pt-BR": /\b(dieta|emagrec\w*|engord\w*|magr[ao]s?|gord[ao]s?|quilos?|corpo|doente|doença|hospital|médic[ao]|remédio|estress\w*|ansiedade|namor\w*|paquer\w*|beij\w*|escândalo|fofoca|polêmica|idade|deus|igreja|novembro)\b/i,
    en: /\b(diet\w*|weight|skinny|fat|pounds|body|sick|illness|hospital|doctor|medicine|stress\w*|anxiety|boyfriend|girlfriend|dating|crush|kiss\w*|scandal|gossip|controversy|god|church|November)\b/i,
  };
  const PLAYER = /\b(chefe|seja bem-vind[oa]|você (está|tá|é|ficou|parece) (cansad|preocupad|animad|pront|sozinh|loc|louc)[oa]|telemóvel|ecrã|autocarro|equipa|casa de banho)\b/i;
  for (const locale of LOCALES) for (const [where, text] of everything(locale)) {
    // The cover of the ballad is of one of their songs (content/bm-scenes.ts).
    assert.doesNotMatch(where.includes(".cover.") ? text.replace(/BABYMONSTER/g, "") : text, REAL, `${where}: ${text}`);
    assert.doesNotMatch(text, WORDS[locale], `${where}: ${text}`);
    if (locale === "en") { assert.doesNotMatch(text, /\b(colour|favourite|practise|realise|mum|queue|whilst|Fase)\b/, `${where}: ${text}`); continue; }
    assert.doesNotMatch(text, /\bPhase\b/, `${where}: ${text}`);
    assert.doesNotMatch(text, PLAYER, `${where}: ${text}`);
    assert.doesNotMatch(text, /\b([oa]|d[oa]|pel[oa]|n[oa]|noss[oa]) \{m\}|\{m\} (é|está|tá|ficou) \p{L}+[oa]\b/iu, `${where}: ${text}`);
  }
  const mine = [...[...messages, ...chats].flatMap((m) => (m.text["pt-BR"].replies ?? []).map((r) => r.label)), ...REPLIES.map((r) => L.getLaunchCopy("pt-BR").reply.list[r].text)];
  for (const text of mine) assert.doesNotMatch(text, /obrigad[oa]|cansad[oa]|orgulhos[oa]|sozinh[oa]|\bprontos?\b|\bpronta\b|\beu mesm[oa]\b/i, text);
  // A request on the wall is about the work, never about her.
  for (const locale of LOCALES) for (const [, text] of leaves(W.WALL_POSTS[locale].note)) assert.doesNotMatch(text, /\b(feia|feio|ruim|horrível|pior|desafin\w*|ugly|bad|worst|terrible|off-key|boring|chato|chata)\b/i, text);
});
