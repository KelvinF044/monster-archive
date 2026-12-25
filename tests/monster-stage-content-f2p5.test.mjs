/**
 * Fase 2, package 5 (story team): the dated scenes, the news of BABYMONSTER, the everyday events of the seven, the fan club
 * meeting (planner, afternoon, questions, letters), the end of the Fase, the phone, the wall, the album, the guide and the
 * log. PT and EN with the same structure, inside the sizes, and every number on a button equal to what it does.
 */
import test from "node:test";
import assert from "node:assert/strict";

import { debutAgency } from "../scripts/monster-stage-story-save.mjs";

const at = (f) => import(`../src/app/games/monster-stage/${f}.ts`);
const { PHASE2_SCENES, PHASE2_SCENE_IDS, getPhase2Scenes } = await at("content/phase2-scenes");
const { PHASE2_EVENTS, PHASE2_EVENT_LIST, getPhase2Event, getPhase2EventTexts } = await at("content/phase2-events");
const { BM_NEWS } = await at("content/bm-news");
const { getMeetingCopy, letterText, quizText } = await at("content/meeting-copy");
const { WALL_POSTS, postChoices } = await at("content/fan-wall");
const { PHONE_MESSAGES, getMessage } = await at("content/messages");
const { GROUP_CHATS, getGroupChat } = await at("content/group-chats");
const { debutText } = await at("content/debut-news");
const { getMemoryText } = await at("content/memories-copy");
const { getGuideCopy } = await at("content/guide-copy");
const { getLaunchCopy } = await at("content/launch-copy");
const { getPromoCopy } = await at("content/promo-copy");
const { getTutorialCopy } = await at("tutorial-copy");
const { getHudCopy } = await at("hud/hud-copy");
const { guideVars } = await at("guide");
const { LETTERS, QUIZ_KINDS, meetingQuiz } = await at("meeting");
const { CONCEPTS, COMPOSERS, theSeven } = await at("debut");
const { TRAITS, clone } = await at("engine");
const { shortName } = await at("phone");

const LOCALES = ["pt-BR", "en"], NAME = "X".repeat(10), ORIGINS = ["kr", "jp", "th", "br", "us", "cn", "ph", "id", "au"];
const size = (text) => text.replace(/\{\w+\}/g, NAME).length;
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
const fits = (text, max, where) => assert.ok(typeof text === "string" && text.trim() && size(text) <= max, `${where}: ${size(text)} > ${max}: ${text}`);
function leaves(value, path = "") {
  if (typeof value === "function") return [[path, value(NAME, 5)]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [[path, value]];
}
function sameShape(pt, en, where) {
  const a = leaves(pt), b = leaves(en);
  assert.deepEqual(a.map(([k]) => k), b.map(([k]) => k), `${where}: PT and EN have another structure`);
  a.forEach(([key, text], i) => assert.deepEqual(placeholders(String(text)), placeholders(String(b[i][1])), `${where}.${key}: placeholders differ`));
}
/** The hint of a button says every number of its effect, with the decimals of the language. `rule` is words. */
function hintAgrees(effect, hint, locale, where) {
  const inHint = (hint.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(",", ".")));
  const numbers = leaves(effect).flatMap(([k, v]) => (typeof v === "number" ? [[k, v]] : []));
  for (const [key, n] of numbers) {
    assert.ok(inHint.includes(Math.abs(n)), `${where} (${locale}): ${key} ${n} is not in "${hint}"`);
    assert.ok(hint.includes(n < 0 ? "−" : "+"), `${where} (${locale}): the sign of ${key} is missing in "${hint}"`);
  }
  assert.doesNotMatch(hint, locale === "pt-BR" ? /\d\.\d/ : /\d,\d(?!\d\d)/, where);
}

const TRIGGERS = ["meetingEve", "meetingAfter", "snowShoot", "reservePromise", "phase2Done"], GROUPS = ["christmasGroup", "seollalGroup", "meetingGroup", "phase2Group"];
const messages = PHONE_MESSAGES.filter((m) => TRIGGERS.includes(m.trigger)), chats = GROUP_CHATS.filter((c) => GROUPS.includes(c.trigger));
const PHOTOS = ["secretFriend", "firstSun", "snowShoot", "sewingNight", "seollal", "corridor", "fanMeeting", "officialPhoto"], WALL = ["meeting", "letter"], GUIDE = ["meeting", "story2"], HINTS = ["meetingPlan", "meeting"];
const NEWS = { eventMeetingOpen: { day: 525 }, eventMeetingMoved: { day: 532 }, eventMeetingToday: {}, eventDealCut: { pay: 4 }, logMeeting: { grade: "A", people: 1234 }, logDeal: {}, logPhase2Done: {} };
const REAL_NEWS = BM_NEWS.filter((n) => n.date >= "2023-11-27");

const home = debutAgency({ at: "debuted" });
/** The same agency on the day of the meeting, with facts changed one by one. */
function club({ letter = "thanks", writer = 0, trait, origin, trophies = 0, street = false, fandom = "Luminous", concept, style } = {}) {
  const s = clone(home), her = theSeven(s)[writer];
  s.debutRoom.meeting = { date: s.day, plan: { hall: "small", song: "single", game: "quiz", letter, writer: her.id }, booked: true };
  if (trait) her.traits = [trait];
  if (origin) her.origin = origin;
  if (concept) s.debutRoom.concept = concept;
  if (style) s.debutRoom.single.style = style;
  s.debutRoom.promo = { ...(s.debutRoom.promo ?? {}), shows: Array.from({ length: trophies }, (_, i) => ({ day: s.day + i, show: "votes", place: 1 })), signings: [] };
  if (street) s.street = { ...(s.street ?? {}), times: 3 }; else delete s.street;
  if (fandom) s.road.fandom = { name: fandom, color: "pink", day: 200 }; else delete s.road.fandom;
  return s;
}
const letters = (locale) => LETTERS.flatMap((letter) => [
  ...TRAITS.map((trait) => [`${letter} ${trait}`, letterText(locale, club({ letter, trait }))]), ...ORIGINS.map((origin) => [`${letter} ${origin}`, letterText(locale, club({ letter, origin }))]),
  ...[0, 1, 2, 3, 4, 5, 6].map((writer) => [`${letter} #${writer}`, letterText(locale, club({ letter, writer, trophies: writer % 3, street: writer % 2 === 0, fandom: writer === 6 ? null : "Luminous" }))]),
  ...CONCEPTS.flatMap((concept) => COMPOSERS.map((style) => [`${letter} ${concept} ${style}`, letterText(locale, club({ letter, concept, style }))])),
]);
const questions = (locale) => QUIZ_KINDS.flatMap((kind) => (kind === "origin" ? ORIGINS.map((origin) => ({ origin })) : kind === "trait" ? TRAITS.map((trait) => ({ trait })) : [undefined]).map((vars) => [`quiz ${kind} ${JSON.stringify(vars ?? {})}`, quizText(locale, home, { kind, answer: "x", options: [], vars })]));

const everything = (locale) => [
  ...leaves(getPhase2Scenes(locale)).map(([k, v]) => [`scene ${k}`, v]),
  ...PHASE2_EVENT_LIST.flatMap((id) => leaves(getPhase2EventTexts(locale)[id]).map(([k, v]) => [`event ${id}.${k}`, v])),
  ...leaves(getMeetingCopy(locale)).map(([k, v]) => [`meeting ${k}`, v]), ...questions(locale), ...letters(locale).flatMap(([k, list]) => list.map((v) => [`letter ${k}`, v])),
  ...WALL.flatMap((topic) => ["love", "note"].flatMap((tone) => WALL_POSTS[locale][tone][topic].map((v) => [`posts.${tone}.${topic}`, v]))),
  ...[...messages, ...chats].flatMap((m) => leaves(m.text[locale]).map(([k, v]) => [`${m.id}.${k}`, v])),
  ...Object.entries(NEWS).flatMap(([key, vars]) => Array.from({ length: 9 }, (_, day) => [`news ${key}`, debutText(locale, { key, vars, day }, (n) => `₩${n}`)])),
  ...PHOTOS.flatMap((id) => leaves(getMemoryText(locale, id)).map(([k, v]) => [`${id}.${k}`, v])),
  ...GUIDE.flatMap((id) => leaves(getGuideCopy(locale).topicsText[id]).map(([k, v]) => [`guide ${id}.${k}`, v])),
  ...HINTS.map((id) => [`hint ${id}`, getTutorialCopy(locale).hints[id]]),
  ["day meeting", getHudCopy(locale).days.meeting], ["block", getPromoCopy(locale).week.block.meeting], ["goals soon", getLaunchCopy(locale).phase2.soon], ["goals later", getLaunchCopy(locale).phase2.later],
];

test("scenes: both languages, sizes, and the hint says what the choice does", () => {
  const [pt, en] = LOCALES.map(getPhase2Scenes);
  sameShape(pt, en, "scenes");
  assert.deepEqual(Object.keys(pt).sort(), [...PHASE2_SCENE_IDS].sort());
  for (const [locale, scenes] of [["pt-BR", pt], ["en", en]]) for (const id of PHASE2_SCENE_IDS) {
    const { title, lines, choices } = scenes[id], { effects } = PHASE2_SCENES[id];
    fits(title, 28, id);
    assert.ok(lines.length >= 4 && lines.length <= 8, `${id}: ${lines.length} lines`);
    for (const [, text] of lines) fits(text, 130, id);
    assert.equal(Boolean(choices), Boolean(effects), id);
    choices?.forEach((c, i) => {
      fits(c.label, 28, id); fits(c.hint, 110, id); hintAgrees(effects[i], c.hint, locale, `${id} ${i}`);
      for (const list of c.after) { assert.ok(list.length >= 2 && list.length <= 4, id); for (const [, text] of list) fits(text, 130, id); }
    });
    // Whoever speaks as a guest has a name.
    if (JSON.stringify([lines, choices]).includes('["guest"')) assert.ok(scenes[id].guest, `${id}: the guest has no name`);
    for (const p of placeholders(JSON.stringify(scenes[id]))) assert.ok(["{n}", "{o}", "{date}"].includes(p), `${id}: ${p}`);
  }
  // What the numbers can't say is said in words.
  assert.match(pt.contract.choices[0].hint, /metade das vendas.*6/); assert.match(en.contract.choices[0].hint, /half.*6/i);
  assert.match(pt.snowShoot.choices[0].hint, /\+4 pontos/); assert.match(en.snowShoot.choices[0].hint, /\+4 points/);
  for (const n of [/\+10/, /\+2/, /−3/]) for (const s of [pt, en]) assert.match(s.firstSun.choices[1].hint, n);
});

test("events: ten situations, two answers, five different follow-ups for each", () => {
  assert.equal(PHASE2_EVENT_LIST.length, 10);
  for (const id of PHASE2_EVENT_LIST) {
    const [pt, en] = LOCALES.map((l) => getPhase2EventTexts(l)[id]), { effects, other } = PHASE2_EVENTS[id];
    sameShape(pt, en, id);
    for (const [locale, e] of [["pt-BR", pt], ["en", en]]) {
      fits(e.title, 28, id); fits(e.body, 150, id);
      assert.equal(e.choices.length, 2, id);
      e.choices.forEach((c, i) => {
        fits(c.label, 24, id); fits(c.hint, 110, id); fits(c.stamp, 16, id); hintAgrees(effects[i], c.hint, locale, `${id} ${i}`);
        assert.equal(c.after.length, 5, id); assert.equal(new Set(c.after.map((v) => JSON.stringify(v))).size, 5, id);
        for (const list of c.after) for (const [who, text] of list) { fits(text, 140, id); assert.ok(["narrator", "mentor", "t", "o"].includes(who) && (who !== "o" || other), `${id}: ${who}`); }
      });
      assert.ok(placeholders(JSON.stringify(e)).every((p) => p === "{n}" || (p === "{o}" && other)), id);
      assert.doesNotMatch(JSON.stringify(getPhase2Event(locale, id, "Ploy", "Mio")), /\{\w/, id);
    }
  }
});

test("BABYMONSTER: dated, with a source, nothing about how many debuted, and they never speak", () => {
  assert.ok(REAL_NEWS.length >= 9 && REAL_NEWS.length <= 11, `${REAL_NEWS.length}`);
  assert.equal(REAL_NEWS.at(-1).date, "2024-04-01");
  for (const { id, date, source, outlet, text } of REAL_NEWS) {
    assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date);
    assert.equal(new URL(source).protocol, "https:"); assert.ok(outlet);
    for (const locale of LOCALES) {
      const all = JSON.stringify(text[locale]);
      fits(text[locale].headline, 45, id); fits(text[locale].body, 140, id);
      assert.doesNotMatch(all, /\b(Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita)\b|saúde|health|hiat|\b\d+ (anos|years old)\b|\b(seis|six)\b|\b6 (integrantes|members)/i, id);
      if (date < "2024-01-01") assert.doesNotMatch(all, /\b(sete|seven|7)\b/i, id);
      for (const [who] of text[locale].reaction) assert.ok(["narrator", "t", "o", "mentor"].includes(who), id);
    }
  }
});

test("meeting: same structure, sizes, and no result that punishes", () => {
  const [pt, en] = LOCALES.map(getMeetingCopy);
  sameShape(pt, en, "meeting");
  for (const c of [pt, en]) {
    const { plan, day, result, end } = c;
    for (const list of [plan.halls, plan.songs, plan.games, plan.letters, day.parts, result.pieces]) for (const { name, text } of Object.values(list)) { fits(name, 26, "name"); fits(text, 110, "text"); }
    for (const [, text] of day.arrive) fits(text, 130, "arrive");
    for (const text of [day.begin, day.play, day.auto, day.next, day.letter.read, day.letter.photo, plan.open, plan.booked, plan.suits, result.done, end.keep, end.share, end.film, ...Object.values(day.steps.moves), ...Object.values(end.stats)]) fits(text, 28, "button");
    for (const [key, text] of leaves(c)) fits(text, 160, key);
    for (const text of Object.values(result.lines)) assert.doesNotMatch(text, /\b(ruim|pena|infelizmente|fracass\w*|pior|bad|unfortunately|fail\w*|poor|worse|shame)\b/i);
    // True with and without a trophy, on any last day of a month.
    assert.doesNotMatch(`${end.text} ${end.caption}`, /trof|troph|ano e meio|year and a half/i);
  }
  assert.match(pt.end.next, /Fase 3/); assert.match(en.end.next, /Phase 3/);
});

test("questions: one for every kind of fact, that never has a name in it", () => {
  for (const locale of LOCALES) {
    const all = questions(locale);
    assert.equal(new Set(all.map(([, text]) => text)).size, all.length, "two facts with the same question");
    for (const [where, text] of all) { fits(text, 110, where); assert.match(text, /\?$/, where); assert.doesNotMatch(text, /[{}]|undefined|null/, where); }
    const s = club(), names = theSeven(s).map((t) => shortName(t.name));
    for (const q of meetingQuiz(s)) { const text = quizText(locale, s, q); for (const n of names) assert.ok(!text.split(/[^\p{L}]+/u).includes(n), `${q.kind}: ${n} is in the question`); }
  }
});

test("letters: four to six paragraphs in her voice, with the facts of the save and nothing invented", () => {
  for (const locale of LOCALES) {
    for (const [where, list] of letters(locale)) {
      assert.ok(list.length >= 4 && list.length <= 6, `${where}: ${list.length}`);
      for (const text of list) { fits(text, 190, where); assert.doesNotMatch(text, /[{}]|undefined|null|Invalid|“”/, where); }
    }
    const read = (o) => letterText(locale, club(o)).join(" "), her = shortName(theSeven(home)[0].name);
    for (const letter of LETTERS) {
      assert.ok(read({ letter }).includes(her), "she says who she is");
      assert.ok(read({ letter }).includes("Luminous")); assert.ok(!read({ letter, fandom: null }).includes("Luminous"));
      assert.equal(new Set(TRAITS.map((trait) => read({ letter, trait }))).size, TRAITS.length, "every personality has her own words");
    }
    assert.match(read({ letter: "thanks", trophies: 1 }), locale === "en" ? /There's a trophy/ : /Tem um troféu/);
    assert.match(read({ letter: "thanks", trophies: 2 }), locale === "en" ? /There are trophies/ : /Tem troféus/);
    assert.doesNotMatch(read({ letter: "thanks" }), /trophy|troféu/);
    assert.match(read({ letter: "road", street: true }), locale === "en" ? /on the street/ : /na rua/);
    assert.doesNotMatch(read({ letter: "road" }), /on the street|na rua/);
  }
});

test("phone: every personality, two for anybody, and a question where there is an answer", () => {
  for (const trigger of TRIGGERS) {
    const list = messages.filter((m) => m.trigger === trigger);
    assert.ok(list.length >= 6 && list.filter((m) => !m.traits).length >= 2, trigger);
    for (const trait of TRAITS) assert.ok(list.some((m) => m.traits?.includes(trait)), `${trigger}: ${trait}`);
    assert.ok(list.some((m) => m.effects) && list.some((m) => !m.effects), trigger);
  }
  for (const trigger of GROUPS) {
    const list = chats.filter((c) => c.trigger === trigger);
    assert.ok(list.length >= 4, trigger); assert.ok(list.some((c) => new Set(c.text.en.lines.map(([s]) => s)).size === 2), trigger);
  }
  for (const m of [...messages, ...chats]) {
    sameShape(m.text["pt-BR"], m.text.en, m.id);
    assert.equal(m.repeat, "once", m.id);
    assert.equal(Boolean(m.effects), Boolean(m.text.en.replies), m.id);
    for (const locale of LOCALES) {
      const { lines, replies } = m.text[locale], said = (x) => (Array.isArray(x) ? x[1] : x);
      if (replies) assert.match(said(lines.at(-1)), /\?$/, `${m.id}: the last message asks nothing`);
      for (const r of replies ?? []) { fits(r.label, 24, m.id); assert.equal(placeholders(r.label).length, 0); }
      for (const line of [...lines, ...(replies ?? []).flatMap((r) => r.after)]) {
        fits(said(line), Array.isArray(line) ? 80 : 90, m.id);
        // It may arrive some days late.
        assert.doesNotMatch(said(line), /\b(hoje|amanhã|ontem|today|tomorrow|yesterday|tonight)\b/i, `${m.id}: ${said(line)}`);
      }
      const full = "trigger" in m && GROUPS.includes(m.trigger) ? getGroupChat(locale, m.id, { a: "Ploy", b: "Mio", c: "Yena", m: "Ari" }) : getMessage(locale, m.id, { m: "Ari", n: "Ploy" });
      assert.doesNotMatch(JSON.stringify(full), /\{\w/, m.id);
    }
  }
});

test("wall, news, log, album, guide, hints and days: sizes and facts", () => {
  const who = { id: "a", name: "Kim Dahye", face: 1 };
  for (const locale of LOCALES) {
    for (const topic of WALL) for (const tone of ["love", "note"]) {
      const list = WALL_POSTS[locale][tone][topic];
      assert.ok(list.length >= (tone === "love" ? 6 : 3), `${topic} ${tone}`); assert.equal(new Set(list).size, list.length);
      for (const text of list) { fits(text, 120, topic); if (tone === "note") assert.doesNotMatch(text, /\{n\}/); }
      for (const person of [undefined, who]) assert.ok(postChoices(locale, { topic, tone, who: person, vars: { letter: "road", song: "single" } }).length >= 3);
    }
    for (const [key, vars] of Object.entries(NEWS)) {
      const read = Array.from({ length: 30 }, (_, day) => debutText(locale, { key, vars, day }, (n) => `₩${n} mi`));
      for (const text of read) { fits(text, key.startsWith("event") ? 120 : 140, key); assert.doesNotMatch(text, /[{}]|undefined/); }
      if (["eventMeetingMoved", "eventDealCut"].includes(key)) assert.ok(new Set(read).size >= 3, key);
    }
    assert.match(debutText(locale, { key: "logMeeting", vars: NEWS.logMeeting, day: 1 }, String), locale === "en" ? /1,234/ : /1\.234/);
    for (const id of PHOTOS) { const m = getMemoryText(locale, id); fits(m.title, 28, id); fits(m.caption, 110, id); fits(m.hint, 70, id); assert.deepEqual(placeholders(m.caption), ["{n}"], id); assert.deepEqual(placeholders(m.title + m.hint), [], id); }
    const vars = guideVars(locale), fill = (text) => text.replace(/\{(\w+)\}/g, (_, k) => { assert.ok(vars[k], `the guide has no ${k}`); return vars[k]; });
    for (const id of GUIDE) for (const [key, text] of leaves(getGuideCopy(locale).topicsText[id])) fits(fill(text), 175, `${id}.${key}`);
    for (const id of HINTS) fits(getTutorialCopy(locale).hints[id], 115, id);
    fits(getHudCopy(locale).days.meeting, 24, "day");
  }
});

test("clean typography, forbidden words, Fase and Phase, and a gender for the player", () => {
  const REAL = /\b(Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita|Haram|YG|HYBE|JYP|SM|SBS|MBC|KBS|Mnet|BTS|TWICE|aespa|NewJeans|ILLIT|IVE|TikTok|Instagram|YouTube|Spotify|Melon|Weverse|Netflix|Google|Inkigayo|Music Bank|Music Core|Show Champion)\b/;
  const WORDS = {
    "pt-BR": /\b(dieta|emagrec\w*|engord\w*|magr[ao]s?|gord[ao]s?|quilos?|corpo|doente|doença|hospital|médic[ao]|remédio|estress\w*|ansiedade|namor\w*|paquer\w*|beij\w*|escândalo|fofoca|polêmica|idade|deus|igreja|último lugar|derrota|próxima atualização|telefone|provisóri[oa]|hashis?)\b/i,
    en: /\b(diet\w*|weight|skinny|fat|pounds|sick|illness|hospital|doctor|medicine|stress\w*|anxiety|boyfriend|girlfriend|dating|crush|kiss\w*|scandal|gossip|controversy|god|church|last place|loser|defeat\w*|coming update|phone number|provisional|chopsticks?)\b/i,
  };
  const PLAYER = /\b(chefe|seja bem-vind[oa]|você (está|tá|é|ficou|parece) (cansad|preocupad|animad|pront|sozinh|loc|louc)[oa]|telemóvel|ecrã|autocarro|equipa)\b/i;
  for (const locale of LOCALES) for (const [where, text] of everything(locale)) {
    assert.ok(typeof text === "string" && text.trim(), `${where} is empty`);
    assert.doesNotMatch(text, / {2}|—|undefined|NaN|^\s|\s$|!{3}|\.{4}/, `${where}: ${text}`);
    assert.doesNotMatch(text, REAL, `${where}: ${text}`);
    // Besides the scenes about them (content/bm-scenes.ts), only the debut of the 27th and the eve of the mini album name them.
    if (!/^scene (morningAfter|yearHalf|batterCover|balladNight|tourTalk)/.test(where)) assert.doesNotMatch(text, /BABYMONSTER|BABYMONS7ER/, where);
    assert.doesNotMatch(text, WORDS[locale], `${where}: ${text}`);
    if (locale === "en") { assert.doesNotMatch(text, /\b(colour|favourite|practise|programme|neighbour\w*|realise|mum|queue|whilst|Fase)\b/, `${where}: ${text}`); continue; }
    assert.doesNotMatch(text, /\bPhase\b/, `${where}: ${text}`);
    assert.doesNotMatch(text, PLAYER, `${where}: ${text}`);
    assert.doesNotMatch(text, /\b([oa]|d[oa]|pel[oa]|n[oa]|noss[oa]) \{m\}|\{m\} (é|está|tá|ficou) \p{L}+[oa]\b/iu, `${where}: ${text}`);
  }
  for (const m of [...messages, ...chats]) for (const { label } of m.text["pt-BR"].replies ?? []) assert.doesNotMatch(label, /obrigad[oa]|cansad[oa]|orgulhos[oa]|sozinh[oa]|\bprontos?\b|\bpronta\b|\beu mesm[oa]\b/i, label);
});
