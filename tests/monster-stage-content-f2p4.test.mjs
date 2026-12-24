/**
 * Fase 2, package 4 (story team): the promotion weeks. The agenda, the shows, the final pose, the scoreboard, the autograph
 * session, the wall, the phone, the news, the album, the guide and the hints. PT and EN with the same structure, inside the
 * sizes, every fact with words, and every personality with an answer that suits her.
 */
import test from "node:test";
import assert from "node:assert/strict";

import { debutAgency } from "../scripts/monster-stage-story-save.mjs";

const at = (f) => import(`../src/app/games/monster-stage/${f}.ts`);
const P = await at("content/promo-copy");
const W = await at("content/fan-wall");
const { getLaunchCopy, NICKNAMES } = await at("content/launch-copy");
const { PHONE_MESSAGES, getMessage } = await at("content/messages");
const { GROUP_CHATS, getGroupChat } = await at("content/group-chats");
const { debutText } = await at("content/debut-news");
const { getMemoryText } = await at("content/memories-copy");
const { getGuideCopy } = await at("content/guide-copy");
const { getTutorialCopy } = await at("tutorial-copy");
const { getHudCopy } = await at("hud/hud-copy");
const { guideVars } = await at("guide");
const { ACTS, EXPRESSIONS, PLANS, PROMO_WEEKS, SHOWS, SHOW_PIECES, SIGNING_CARDS, SLOTS, TONES, TONE_TRAITS, cardFits } = await at("promo");
const { theSeven } = await at("debut");
const { RANKS, TRAITS, clone } = await at("engine");

const LOCALES = ["pt-BR", "en"], NAME = "X".repeat(10);
const size = (text) => text.replace(/\{\w+\}/g, NAME).length;
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const fits = (text, max, where) => assert.ok(typeof text === "string" && text.trim() && size(text) <= max, `${where}: ${size(text)} > ${max}: ${text}`);
/** Functions are read with a name and with a number, so the plural and the ordinal are read too. */
const said = (path, f) => {
  const names = /warn\.|clash|jobClash/.test(path) ? [[NAME, 1, 3], [NAME, 2, 0], [`${NAME} e ${NAME}`, 2, 1]] : /viral|photo|pick|suits|backupTired|pay|poseFans|herFans/.test(path) ? [[NAME, "1.234"]] : [[1, 8], [2, 8], [3, 8], [12, 50]];
  return names.map((args) => f(...args));
};
function leaves(value, path = "") {
  if (typeof value === "function") return said(path, value).map((text, i) => [`${path}#${i}`, text]);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [[path, value]];
}
function sameShape(pt, en, where) {
  const a = leaves(pt), b = leaves(en);
  assert.deepEqual(a.map(([k]) => k), b.map(([k]) => k), `${where}: PT and EN have another structure`);
  a.forEach(([key, text], i) => assert.deepEqual(placeholders(String(text)), placeholders(String(b[i][1])), `${where}.${key}: placeholders differ`));
}
const unique = (lines, where) => { const seen = new Set(); for (const line of lines) { assert.ok(!seen.has(line), `${where}, said twice: ${line}`); seen.add(line); } };

const TRIGGERS = ["firstShow", "trophy", "pose", "signing", "backup"], GROUPS = ["showGroup", "trophyGroup", "noctyraDebutGroup", "weekGroup"], ONCE = ["firstShow", "trophy", "trophyGroup", "noctyraDebutGroup"];
const messages = PHONE_MESSAGES.filter((m) => TRIGGERS.includes(m.trigger)), chats = GROUP_CHATS.filter((c) => GROUPS.includes(c.trigger));
const GUIDE = ["promo", "shows", "finalPose", "signing", "rivals"], HINTS = ["promo", "show", "signing"], PHOTOS = ["firstShow", "trophy", "signing"], WALL = ["show", "trophy", "pose", "signing"];
const NEWS = { eventPromoWeek: { week: 3 }, eventNoctyraDebut: {}, eventPractice: {}, eventPromoRest: {}, logShow: { show: "live", place: 2, score: 64 }, logTrophy: { show: "grand" }, logSigning: { fans: 1234 }, logPromoWeek: { week: 3 } };
const home = debutAgency({ at: "debuted" });
/** The same agency in the middle of the promotion. */
const promo = (more = {}, change = () => {}) => { const s = clone(home); s.debutRoom.promo = { start: s.day, week: 2, agenda: Object.fromEntries(SLOTS.map((x) => [x, "rest"])), seen: true, shows: [], signings: [], ...more }; change(s); return s; };

const everything = (locale) => [
  ...leaves(P.getPromoCopy(locale)).map(([k, v]) => [`promo.${k}`, v]),
  ...WALL.flatMap((topic) => ["love", "note"].flatMap((tone) => W.WALL_POSTS[locale][tone][topic].map((v) => [`posts.${tone}.${topic}`, v]))),
  ...["show", "expression", "card"].flatMap((k) => leaves(W.WALL_POSTS[locale][k]).map(([x, v]) => [`posts.${k}.${x}`, v])),
  ...[...messages, ...chats].flatMap((m) => leaves(m.text[locale]).map(([k, v]) => [`${m.id}.${k}`, v])),
  ...Object.entries(NEWS).flatMap(([key, vars]) => Array.from({ length: 9 }, (_, day) => [`news ${key}`, debutText(locale, { key, vars, day }, (n) => `₩${n}`)])),
  ...PHOTOS.flatMap((id) => leaves(getMemoryText(locale, id)).map(([k, v]) => [`${id}.${k}`, v])),
  ...GUIDE.flatMap((id) => leaves(getGuideCopy(locale).topicsText[id]).map(([k, v]) => [`guide ${id}.${k}`, v])),
  ...HINTS.map((id) => [`hint ${id}`, getTutorialCopy(locale).hints[id]]),
  ...["show", "signing", "noctyra"].map((id) => [`day ${id}`, getHudCopy(locale).days[id]]), ["dock", getHudCopy(locale).agenda], ["dock new", getHudCopy(locale).agendaNew],
  ["launch.next", getLaunchCopy(locale).result.next], ["launch.soon", getLaunchCopy(locale).phase2.soon],
];

test("promotion: same structure, one text for every id, and sizes", () => {
  const [pt, en] = LOCALES.map(P.getPromoCopy);
  sameShape(pt, en, "promo");
  for (const c of [pt, en]) {
    const { week, show, result, signing } = c;
    for (const [list, ids] of [[week.plans, PLANS], [week.slots, SLOTS], [week.short, SLOTS], [week.says, P.WEEK_MOODS], [c.shows, SHOWS], [c.acts, ACTS], [show.expressions, EXPRESSIONS], [show.faceHints, EXPRESSIONS], [result.pieces, SHOW_PIECES], [result.pieceHints, SHOW_PIECES], [signing.tones, TONES], [signing.cards, SIGNING_CARDS]])
      assert.deepEqual(Object.keys(list).sort(), [...ids].sort());
    const labels = [week.suggest, week.save, week.today, week.extra, week.kicker, week.suggested, week.looks, week.rivals, week.fresh, week.done.practice, week.done.rest, ...Object.values(week.doors), ...PLANS.map((p) => week.plans[p].name), ...SLOTS.flatMap((x) => [week.slots[x].name, week.slots[x].day]),
      ...SHOWS.flatMap((x) => [c.shows[x].name, c.shows[x].short]), ...ACTS.flatMap((x) => [c.acts[x].name, c.acts[x].kind]), show.title, show.backup, show.go, show.auto, show.pose, show.press, show.you, show.backupOn, show.backupOff, show.skip.button, show.skip.yes, show.skip.no, show.poseAuto, ...Object.values(show.expressions),
      result.title, result.encore, result.done, result.total, result.board, result.trophy, signing.title, signing.auto, signing.done, signing.next, signing.last, signing.skip, signing.fit, signing.other, ...TONES.map((x) => signing.tones[x].name), c.jobClash.short, c.jobClash.open, ...Object.values(result.pieces)];
    for (const text of labels) fits(text, 26, "label");
    const seol = [...week.mentor, ...Object.values(week.says).flat(), ...show.mentor, ...show.firstMentor, ...show.tiredMentor, ...show.poseMentor, ...Object.values(result.mentor).flat(), ...signing.mentor, ...Object.values(signing.result.mentor).flat()];
    for (const line of seol) fits(line, 110, "Han Seol");
    unique(seol, "Han Seol");
    for (const mood of P.WEEK_MOODS) assert.ok(week.says[mood].length >= 2, mood);
    for (const place of [1, 2, 3]) assert.ok(result.mentor[place].length >= 3);
    for (const [key, text] of leaves(c)) fits(text, 135, key);
    for (const line of [...signing.her.fit, ...signing.her.other]) fits(line, 90, "her words");
  }
  // The same names in both languages, and none of a real show.
  for (const x of SHOWS) { assert.equal(pt.shows[x].name, en.shows[x].name); assert.doesNotMatch(pt.shows[x].name, /^The Show$|Champion|Countdown|Bank|Core|Inkigayo|Music/i); }
  for (const x of ACTS) assert.equal(pt.acts[x].name, en.acts[x].name);
  assert.equal(pt.acts.noctyra.name, "NOCTYRA");
});

test("autographs: 18 cards or more, four answers each, and one that suits every personality", () => {
  assert.ok(SIGNING_CARDS.length >= 18, `${SIGNING_CARDS.length}`);
  unique(SIGNING_CARDS, "cards");
  for (const trait of TRAITS) assert.ok(TONES.some((t) => TONE_TRAITS[t].includes(trait)), `${trait} has no answer of her own`);
  for (const locale of LOCALES) {
    const { cards } = P.getPromoCopy(locale).signing, all = [];
    for (const card of SIGNING_CARDS) {
      const c = cards[card];
      fits(c.fan, 34, card); fits(c.asks, 130, card);
      assert.deepEqual(Object.keys(c.replies), [...TONES]);
      for (const text of Object.values(c.replies)) { fits(text, 62, card); all.push(text); }
      for (const text of Object.values(c.thanks)) { fits(text, 90, card); all.push(text); }
      const need = P.CARD_NEEDS[card];
      if (need) assert.ok(P.CARD_FACTS.includes(need));
      assert.deepEqual(placeholders(JSON.stringify(c)), need && need !== "street" ? [`{${need}}`] : [], card);
    }
    unique(all, `${locale} answers`);
  }
});

test("autographs: a card remembers facts of this save, and only when they exist", () => {
  const who = theSeven(home)[2].id, full = promo({ shows: [{ day: home.day, show: "plays", place: 2 }] }, (s) => { s.street = { ...(s.street ?? {}), times: 2 }; });
  for (const locale of LOCALES) for (const card of SIGNING_CARDS) for (const { id } of theSeven(full)) assert.doesNotMatch(JSON.stringify(P.signingText(locale, full, card, id)), /\{\w+\}|“”|undefined|null/, card);
  assert.ok(P.signingText("en", full, "show", who).asks.includes("Replay Box"));
  const bare = promo({}, (s) => { delete s.street; delete s.debutRoom.countdown; delete s.debutRoom.video; });
  for (const [card, need] of Object.entries(P.CARD_NEEDS)) {
    assert.ok(P.hasFact(full, card, who), `${card} should be there`);
    if (["street", "teaser", "set", "show"].includes(need)) assert.ok(!P.hasFact(bare, card, who), `${card} has no fact`);
  }
  for (const game of [full, bare]) for (const card of SIGNING_CARDS) assert.equal(cardFits(game, card), P.hasFact(game, card), `${card}: promo.ts and the texts disagree`);
  for (let turn = 0; turn < 5; turn += 1) for (const fit of [true, false]) assert.ok(P.herWords("en", full, turn, fit));
});

test("Han Seol answers to the week", () => {
  const rested = (energy) => (s) => { for (const t of s.trainees) t.energy = energy; s.road.hype = 80; };
  const shows = (n, place = 2) => Array.from({ length: n }, (_, i) => ({ day: home.day - i, show: "grand", place }));
  assert.equal(P.weekMood(promo({ week: 1 })), "first");
  assert.equal(P.weekMood(promo({}, rested(20))), "tired");
  assert.equal(P.weekMood(promo({}, (s) => { rested(90)(s); s.road.hype = 10; })), "cold");
  assert.equal(P.weekMood(promo({ shows: shows(6) }, rested(90))), "near");
  assert.equal(P.weekMood(promo({ shows: [{ day: home.day, show: "votes", place: 2 }, { day: home.day, show: "live", place: 2 }] }, rested(90))), "grand");
  assert.equal(P.weekMood(promo({ shows: shows(9, 1) }, rested(90))), "won");
  assert.equal(P.weekMood(promo({ shows: shows(9) }, rested(90))), "calm");
  assert.equal(P.weekMood(promo({ week: PROMO_WEEKS + 1 })), "extra");
  assert.equal(P.weekMood(promo({ week: PROMO_WEEKS + 1, over: home.day })), "over");
  for (const locale of LOCALES) { for (let week = 1; week < 12; week += 1) fits(P.agendaMentor(locale, promo({ week })), 110, "agenda"); fits(P.showMentor(locale, promo()), 110, "backstage"); assert.ok(P.agendaMentor(locale, home)); }
});

test("wall: six or more, true with and without the facts, and never the last place", () => {
  sameShape(...LOCALES.map((l) => W.WALL_POSTS[l]), "posts");
  const who = { id: "a", name: "Kim Dahye", face: 1 };
  const facts = [{}, ...SHOWS.flatMap((show) => [2, 3].map((place) => ({ show, place, grade: "B" }))), ...EXPRESSIONS.map((expression) => ({ expression, show: "votes" })), ...SIGNING_CARDS.map((card) => ({ card })), ...RANKS.map((grade) => ({ grade }))];
  for (const locale of LOCALES) for (const topic of WALL) for (const tone of ["love", "note"]) {
    const bank = W.WALL_POSTS[locale][tone][topic];
    assert.ok(bank.length >= (tone === "love" ? 6 : 3), `${topic} ${tone}`);
    for (const vars of facts) for (const person of [undefined, who]) {
      // The rules always pin these two with her name.
      if (!person && (vars.expression || vars.card)) continue;
      const list = W.postChoices(locale, { topic, tone, vars, who: person });
      assert.ok(list.length >= 3 || (tone === "love" && list.length >= 1), `${topic} ${tone}: ${list.length}`);
      unique(list, topic);
      for (const text of list) { fits(text, 120, topic); assert.doesNotMatch(text, /[{}]|undefined/); }
    }
    assert.ok(NICKNAMES[locale].includes(W.postText(locale, { n: 5, day: 3, topic, tone, likes: 1, who }).by));
  }
});

test("phone: every personality, two for anybody, replies to the last message", () => {
  for (const trigger of TRIGGERS) {
    const list = messages.filter((m) => m.trigger === trigger);
    assert.ok(list.length >= 6 && list.filter((m) => !m.traits).length >= 2, trigger);
    for (const trait of TRAITS) assert.ok(list.some((m) => m.traits?.includes(trait)), `${trigger}: ${trait}`);
    assert.ok(list.some((m) => m.effects) && list.some((m) => !m.effects), trigger);
  }
  for (const trigger of GROUPS) {
    const list = chats.filter((c) => c.trigger === trigger);
    assert.equal(list.length, 4, trigger);
    assert.ok(list.some((c) => new Set(c.text.en.lines.map(([s]) => s)).size === 2), trigger);
  }
  for (const m of [...messages, ...chats]) {
    assert.equal(m.repeat, ONCE.includes(m.trigger) ? "once" : "repeatable", m.id);
    assert.equal(Boolean(m.effects), Boolean(m.text.en.replies), m.id);
    for (const locale of LOCALES) {
      const { lines, replies } = m.text[locale], last = lines.at(-1), text = Array.isArray(last) ? last[1] : last;
      // Whoever can be answered ends with a question.
      if (replies) assert.match(text, /\?$/, `${m.id}: the last message asks nothing: ${text}`);
      for (const r of replies ?? []) fits(r.label, 24, m.id);
      for (const line of [...lines, ...(replies ?? []).flatMap((r) => r.after)]) fits(Array.isArray(line) ? line[1] : line, Array.isArray(line) ? 80 : 90, m.id);
    }
  }
  for (const locale of LOCALES) {
    for (const { id } of messages) assert.doesNotMatch(JSON.stringify(getMessage(locale, id, { m: "Ari", n: "Ploy", o: "Mio" })), /\{\w/);
    for (const { id } of chats) assert.doesNotMatch(JSON.stringify(getGroupChat(locale, id, { a: "Ploy", b: "Mio", c: "Yena", m: "Ari" })), /\{\w/);
  }
});

test("news, log, album, guide, hints and days: sizes, names instead of ids, numbers filled", () => {
  for (const locale of LOCALES) {
    for (const [key, vars] of Object.entries(NEWS)) {
      const read = Array.from({ length: 30 }, (_, day) => debutText(locale, { key, vars, day }, String));
      for (const text of read) { fits(text, key.startsWith("event") ? 120 : 140, key); assert.doesNotMatch(text, /[{}]|undefined|\b(live|grand)\b/, text); }
      if (key !== "eventNoctyraDebut") assert.ok(new Set(read).size >= 3, key);
    }
    assert.match(debutText(locale, { key: "logShow", vars: NEWS.logShow, day: 1 }, String), /Red Brick Live/);
    for (const id of PHOTOS) { const m = getMemoryText(locale, id); fits(m.title, 28, id); fits(m.caption, 110, id); fits(m.hint, 70, id); assert.deepEqual(placeholders(m.caption), ["{n}"]); }
    const vars = guideVars(locale);
    for (const id of GUIDE) for (const [key, text] of leaves(getGuideCopy(locale).topicsText[id])) { fits(text, 170, `${id}.${key}`); for (const p of placeholders(text)) assert.ok(vars[p.slice(1, -1)], `${id}: ${p}`); }
    for (const id of HINTS) fits(getTutorialCopy(locale).hints[id], 115, id);
    for (const id of ["show", "signing", "noctyra"]) fits(getHudCopy(locale).days[id], 24, id);
  }
});

test("only the meeting with the fan club is still to come", () => {
  for (const locale of LOCALES) {
    const { result, phase2 } = getLaunchCopy(locale);
    assert.doesNotMatch(result.next, /atualização|update/i);
    assert.match(phase2.soon, /fã-clube|fan club/);
    assert.match(phase2.later, /Próxima atualização|Coming update/);
    for (const [where, text] of everything(locale)) if (where !== "launch.soon") assert.doesNotMatch(text, /atualização|coming update/i, where);
  }
});

test("clean typography, forbidden words, Fase and Phase, and a gender for the player", () => {
  const REAL = /\b(Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita|Haram|BABYMONSTER|YG|HYBE|JYP|SM|SBS|MBC|KBS|Mnet|BTS|TWICE|aespa|NewJeans|ILLIT|IVE|TikTok|Instagram|YouTube|Spotify|Melon|Weverse|Netflix|Google|Inkigayo|Music Bank|Music Core|Show Champion)\b/;
  const WORDS = {
    "pt-BR": /\b(dieta|emagrec\w*|engord\w*|magr[ao]s?|gord[ao]s?|quilos?|corpo|doente|doença|hospital|médic[ao]|remédio|estress\w*|ansiedade|namor\w*|paquer\w*|beij\w*|escândalo|fofoca|polêmica|idade|deus|igreja|último lugar|perd(eu|eram|emos)|derrota|novembro|telefone|endereço)\b/i,
    en: /\b(diet\w*|weight|skinny|fat|pounds|body|sick|illness|hospital|doctor|medicine|stress\w*|anxiety|boyfriend|girlfriend|dating|crush|kiss\w*|scandal|gossip|controversy|god|church|last place|lost|loser|defeat\w*|November|phone number|address)\b/i,
  };
  const PLAYER = /\b(chefe|seja bem-vind[oa]|você (está|tá|é|ficou|parece) (cansad|preocupad|animad|pront|sozinh|loc|louc)[oa]|telemóvel|ecrã|autocarro|equipa)\b/i;
  for (const locale of LOCALES) for (const [where, text] of everything(locale)) {
    assert.ok(typeof text === "string" && text.trim(), `${where} is empty`);
    assert.doesNotMatch(text, / {2}|—|undefined|NaN|^\s|\s$|!{3}|\.{4}/, `${where}: ${text}`);
    assert.doesNotMatch(text, REAL, `${where}: ${text}`);
    // “Nothing is lost” is about time, in the guide.
    if (!where.startsWith("guide")) assert.doesNotMatch(text, WORDS[locale], `${where}: ${text}`);
    if (locale === "en") { assert.doesNotMatch(text, /\b(colour|favourite|practise|realise|mum|queue|whilst|Fase)\b/, `${where}: ${text}`); continue; }
    assert.doesNotMatch(text, /\bPhase\b/, `${where}: ${text}`);
    assert.doesNotMatch(text, PLAYER, `${where}: ${text}`);
    assert.doesNotMatch(text, /\b([oa]|d[oa]|pel[oa]|n[oa]|noss[oa]) \{m\}|\{m\} (é|está|tá|ficou) \p{L}+[oa]\b/iu, `${where}: ${text}`);
  }
  for (const m of [...messages, ...chats]) for (const { label } of m.text["pt-BR"].replies ?? []) assert.doesNotMatch(label, /obrigad[oa]|cansad[oa]|orgulhos[oa]|sozinh[oa]|\bprontos?\b|\bpronta\b|\beu mesm[oa]\b/i, label);
  // A request on the wall is about the work, never about her.
  for (const locale of LOCALES) for (const topic of WALL) for (const text of W.WALL_POSTS[locale].note[topic]) assert.doesNotMatch(text, /\{n\}|\b(feia|feio|ruim|horrível|pior|desafin\w*|ugly|bad|worst|terrible|off-key|boring|chato|chata)\b/i, text);
});
