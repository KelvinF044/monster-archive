import test from "node:test";
import assert from "node:assert/strict";

import { GROUP_CHATS } from "../src/app/games/monster-stage/content/group-chats.ts";
import { PHONE_MESSAGES } from "../src/app/games/monster-stage/content/messages.ts";

/** Chats made here, so the rules are tested the same way whatever the story team writes. They enter before the rules load. */
const say = (...lines) => ({ "pt-BR": { lines, ...REPLIES }, en: { lines, ...REPLIES } });
const REPLIES = { replies: [{ label: "Boa!", after: [["a", "Oba, {m}."]] }, { label: "Hoje não", after: [["b", "Tá bom."]] }] };
const mine = [
  { id: "t-rain", trigger: "rain", repeat: "repeatable", effects: [{ mood: 9 }, { energy: -9 }], text: say(["a", "Chove, {b}."], ["b", "Chove mesmo, {m}."]) },
  { id: "t-rain-shy", trigger: "rain", repeat: "repeatable", casting: { b: ["shy"] }, effects: [{ mood: 1 }, { mood: 1 }], text: say(["a", "Fala, {b}."], ["b", "Não."]) },
  { id: "t-new", trigger: "newcomer", repeat: "repeatable", effects: [{ mood: 1 }, { mood: 1 }], text: say(["a", "Chegou a {o}."], ["b", "Oi, {o}!"]) },
];
const REAL = [...GROUP_CHATS];
GROUP_CHATS.push(...mine);
/** Runs with only these group chats written. */
const onlyChats = (list, fn) => { GROUP_CHATS.splice(0, GROUP_CHATS.length, ...list); try { return fn(); } finally { GROUP_CHATS.splice(0, GROUP_CHATS.length, ...REAL, ...mine); } };

const E = await import("../src/app/games/monster-stage/engine.ts");
const { answerPoach, hireStaff, startWork } = await import("../src/app/games/monster-stage/facilities.ts");
const Mem = await import("../src/app/games/monster-stage/memories.ts");
const { resolveEvent, runShowcase, runStreetStage, storyTick, startVantaOffer } = await import("../src/app/games/monster-stage/phase0.ts");
const { runEvaluation, startPhase1 } = await import("../src/app/games/monster-stage/phase1.ts");
const P = await import("../src/app/games/monster-stage/phone.ts");
const { exportCode, importSave, loadGame, migrateGame } = await import("../src/app/games/monster-stage/save.ts");
const { HARMONY } = await import("../src/app/games/monster-stage/routine.ts");
const { ECONOMY, M, NEWS_DAY, TRAIT_REVEAL_DAYS, advanceDay, hireCandidates, newGame, releaseTrainee, rollFirstAudition } = E;

const TEXT = new Map(PHONE_MESSAGES.map((m) => [m.id, m]));
const LOCALES = ["pt-BR", "en"];

/** A quiet agency with `n` people who are known for a long time. No popups, plenty of money, an empty phone. */
function agency(n = 4, { day = 40, traits = ["cheerful"], seed = 5 } = {}) {
  let g = { ...newGame(), seed, step: "hub", agencyName: "T", managerName: "Kel", popups: false, tutorial: "done" };
  while (g.trainees.length < n) {
    g = rollFirstAudition(g);
    g = hireCandidates(g, g.candidates.slice(0, Math.min(3, n - g.trainees.length)).map((c) => c.id));
  }
  for (const t of g.trainees) Object.assign(t, { potential: 100, traits, mood: 70, energy: 90, activity: { kind: "rest" } });
  return { ...g, day, money: 10 * ECONOMY.startMoney, jobs: [], log: [], phone: undefined, memories: undefined };
}
/** The game without package P3. */
const bare = (g) => { const rest = structuredClone(g); delete rest.phone; delete rest.memories; return rest; };
const days = (g, n) => { for (let i = 0; i < n; i += 1) g = advanceDay(g).state; return g; };
/** The end of a day and nothing else: what is in the queue may go out. */
const night = (g, day = g.day + 1) => { const next = structuredClone({ ...g, day }); P.phoneDay(next); return next; };
const entries = (g) => Object.entries(g.phone?.chats ?? {}).flatMap(([key, c]) => c.entries.map((e) => ({ key, ...e })));
const waiting = (g, trigger) => (g.phone?.queue ?? []).filter((q) => q.trigger === trigger);
const note = (g, event) => { const next = structuredClone(g); P.notePhone(next, event); return next; };
/** Everything that was sent, with what triggered it. */
const sent = (g) => entries(g).map((e) => ({ ...e, trigger: (TEXT.get(e.id) ?? GROUP_CHATS.find((c) => c.id === e.id))?.trigger })).sort((a, b) => a.n - b.n);
/** The last message of a private chat, forced to be one that has replies. */
function asked(g = agency(3), id = g.trainees[0].id) {
  const m = PHONE_MESSAGES.find((x) => x.effects?.[0].mood > 0 && !JSON.stringify(x.text).match(/\{(client|attr|o)\}/));
  return { ...g, phone: { chats: { [id]: { name: g.trainees.find((t) => t.id === id).name, face: 1, entries: [{ n: 1, day: g.day, id: m.id }], readTo: 0 } }, nextN: 2, used: [], lastOf: {}, lastDay: g.day } };
}

/* ------------------------------------------------------------------ */
/* Phone: what goes out, and when                                      */
/* ------------------------------------------------------------------ */

test("phone: at most one new conversation a day, numbers grow, chats stay short", () => {
  let g = agency(6), before = 0;
  g.trainees[0].traits = ["shy"]; g.trainees[1].traits = ["lazy"];
  const seen = [];
  for (let i = 0; i < 400; i += 1) {
    if (i % 3 === 0) for (const t of g.trainees) t.energy = (i * 7 + t.id.length * 13) % 60;
    if (g.trainees.length < 7 && i % 50 === 20) g = hireCandidates(rollFirstAudition(g), [rollFirstAudition(g).candidates[0].id]);
    g = advanceDay(g).state;
    g.money = 10 * ECONOMY.startMoney;
    const now = sent(g).filter((e) => e.n >= before);
    assert.ok(now.length <= 1, `day ${g.day}: ${now.length} new conversations`);
    if (now.length) { assert.equal(now[0].day, g.day); seen.push(now[0]); before = g.phone.nextN; }
    for (const c of Object.values(g.phone?.chats ?? {})) assert.ok(c.entries.length <= P.CHAT_KEEP);
    assert.ok((g.phone?.queue ?? []).every((q) => g.day - q.day <= P.WAIT_DAYS), "nothing waits for more than three days");
  }
  assert.ok(seen.length > 60, `only ${seen.length} messages in 400 days`);
  // Once is once, and no text comes twice in a row for the same reason.
  const last = {};
  for (const e of seen) {
    const m = TEXT.get(e.id) ?? GROUP_CHATS.find((c) => c.id === e.id);
    if (m.repeat === "once") assert.equal(seen.filter((x) => x.id === e.id).length, 1, e.id);
    assert.notEqual(last[m.trigger], e.id, `${e.id} twice in a row`);
    last[m.trigger] = e.id;
  }
});

test("phone: the most important first, the rest waits up to three days", () => {
  let g = agency(4);
  const [a, b, c] = g.trainees.map((t) => t.id);
  g = note(g, { trigger: "restAfterTired", traineeId: a });
  g = note(g, { trigger: "lastPlace", traineeId: b });
  g = note(g, { trigger: "birthday", traineeId: c, when: { choice: "cake", about: "self" } });
  const one = night(g), two = night(one), late = night(night(two), g.day + P.WAIT_DAYS + 1);
  assert.deepEqual(sent(one).map((e) => [e.key, e.trigger]), [[c, "birthday"]]);
  assert.deepEqual(sent(two).map((e) => e.trigger), ["birthday", "lastPlace"]);
  assert.ok(!sent(late).some((e) => e.trigger === "restAfterTired"), "small talk from four days ago is old news");
  // The same day does not bring a second one, and somebody who is not here says nothing.
  assert.equal(sent(night(one, one.day)).length, 1);
  assert.equal(note(g, { trigger: "lastPlace", traineeId: "nobody" }).phone.queue.length, 3);
});

test("phone: good morning and good night only after four quiet days", () => {
  let g = night(note(agency(3), { trigger: "lastPlace", traineeId: "x" }));
  g = night(note(g, { trigger: "lastPlace", traineeId: g.trainees[0].id }));
  const from = g.day;
  assert.equal(sent(g).at(-1).trigger, "lastPlace");
  onlyChats([], () => {
    for (let i = 1; i <= P.QUIET_DAYS; i += 1) { g = night(g); assert.equal(sent(g).at(-1).day, from, `day ${i} of silence`); }
    g = night(g);
  });
  assert.equal(sent(g).at(-1).day, from + P.QUIET_DAYS + 1);
  assert.match(sent(g).at(-1).trigger, /^good(Morning|Night)$/);
});

test("phone: a personality chooses the text only after the player knows it", () => {
  for (const trigger of ["lastPlace", "goodNight", "friendLeft"]) for (const trait of ["shy", "competitive", "lazy", "cheerful"]) {
    const own = PHONE_MESSAGES.filter((m) => m.trigger === trigger && m.traits?.includes(trait));
    if (!own.length) continue;
    for (let seed = 1; seed <= 12; seed += 1) {
      const known = agency(2, { traits: [trait], seed }), her = known.trainees[0].id, event = { trigger, traineeId: her, vars: { o: "Kim Sora" } };
      const id = sent(night(note(known, event))).at(-1).id;
      assert.ok(own.some((m) => m.id === id), `${trigger} ${trait}: ${id}`);
      const hidden = structuredClone(known);
      for (const t of hidden.trainees) t.joinedDay = hidden.day + 2 - TRAIT_REVEAL_DAYS;
      const secret = sent(night(note(hidden, event))).at(-1);
      assert.ok(secret && !TEXT.get(secret.id).traits, `${trigger}: ${secret?.id} gives a hidden personality away`);
    }
  }
});

test("phone: whoever was asked and got no answer for a week writes again, once a month", () => {
  let g = asked(agency(3));
  const her = g.trainees[0].id, from = g.day;
  g = days(g, P.SILENCE.after + 6);
  const again = sent(g).filter((e) => e.trigger === "longSilence");
  assert.equal(again.length, 1);
  assert.ok(again[0].key === her && again[0].day - from >= P.SILENCE.after);
  g = days(g, 20);
  assert.equal(sent(g).filter((e) => e.trigger === "longSilence" && e.key === her).length, 1);
  // Answered: nobody complains.
  const calm = P.answerChat(asked(agency(3)), her, 1, 0);
  assert.ok(!waiting(night(calm, from + P.SILENCE.after), "longSilence").length && !sent(night(calm, from + P.SILENCE.after)).some((e) => e.trigger === "longSilence"));
});

/* ------------------------------------------------------------------ */
/* Phone: every trigger from the place where it happens                */
/* ------------------------------------------------------------------ */

test("triggers: a day off or a job on an empty battery", () => {
  const g = agency(2);
  g.trainees[0].energy = 10;
  assert.equal(sent(advanceDay(g).state).at(-1).trigger, "restAfterTired");
  assert.ok(!sent(advanceDay(agency(2)).state).some((e) => e.trigger === "restAfterTired"), "a normal day off is not news");
  const work = agency(2), her = work.trainees[0];
  const job = { id: "j", kind: "backing", client: 2, days: 1, pay: M, fame: 1, fans: 1, need: null, expiresDay: 999, rank: "C" };
  Object.assign(her, { energy: 12, activity: { kind: "job", jobId: "j", daysLeft: 1 } });
  work.activeJobs = [job];
  const after = advanceDay(work).state, e = sent(after).at(-1);
  assert.equal(e?.trigger, "workTired");
  assert.equal(e.key, her.id);
  assert.ok(e.vars?.client === undefined || e.vars.client === "2");
  assert.deepEqual(after.memories.map((m) => [m.id, m.cast[0].id, m.vars.client, m.vars.kind]), [["firstJob", her.id, 2, "backing"]]);
});

test("triggers: the evaluation, the street and the showcase", () => {
  const month = runEvaluation({ ...agency(4), day: 120, phase: 1, step: "eval-setup" }, {}, 3);
  const order = month.evals[0].entries.toSorted((a, b) => a.place - b.place).map((e) => e.traineeId);
  assert.deepEqual(waiting(month, "traineeOfMonth").map((q) => q.from), [order[0]]);
  assert.deepEqual(waiting(month, "lastPlace").map((q) => q.from), [order.at(-1)]);
  const g = agency(4), ids = g.trainees.map((t) => t.id);
  const street = runStreetStage(g, ids.slice(0, 2), "dance");
  assert.ok(ids.slice(0, 2).includes(waiting(street, "firstStreet")[0].from));
  assert.equal(waiting(runStreetStage({ ...street, day: 80, phone: undefined }, ids.slice(0, 2), "dance"), "firstStreet").length, 0, "the first street is only once");
  const show = (level) => { const s = { ...agency(4), day: 80, step: "showcase-setup" }; for (const t of s.trainees) for (const k of Object.keys(t.attrs)) t.attrs[k] = level; return runShowcase(s, s.trainees.slice(0, 3).map((t) => t.id), "dance"); };
  assert.ok(waiting(show(95), "showcaseGood").length && !waiting(show(95), "showcaseBad").length);
  assert.ok(waiting(show(5), "showcaseBad").length && !waiting(show(5), "showcaseGood").length);
});

test("triggers: birthday (party or cake), Vanta (yes or no), arrivals and goodbyes", () => {
  const born = (choice) => { const g = agency(3); return resolveEvent({ ...g, event: { id: "birthday", traineeId: g.trainees[1].id, day: g.day } }, choice); };
  const party = waiting(born(0), "birthday"), cake = waiting(born(1), "birthday");
  assert.ok(party.every((q) => q.when.choice === "party") && party.some((q) => q.when.about === "self") && party.some((q) => q.when.about === "other"));
  assert.deepEqual(cake.map((q) => [q.when.choice, q.when.about]), [["cake", "self"]]);

  const offer = startVantaOffer(agency(3)), wanted = offer.event.traineeId;
  const no = resolveEvent(offer, 1), yes = resolveEvent(offer, 0);
  assert.ok(waiting(no, "vantaRefused").some((q) => q.from === wanted) && !waiting(no, "vantaAccepted").length);
  assert.ok(waiting(yes, "vantaAccepted").every((q) => q.from !== wanted) && waiting(yes, "vantaAccepted").length === 1);

  const g = agency(3), next = rollFirstAudition(g), hired = hireCandidates(next, [next.candidates[0].id]);
  assert.ok(waiting(hired, "arrived").length >= 1);
  const gone = releaseTrainee(note(asked(g), { trigger: "lastPlace", traineeId: g.trainees[0].id }), g.trainees[0].id);
  assert.equal(gone.phone.chats[g.trainees[0].id].gone, true);
  assert.ok(!gone.phone.queue.some((q) => q.from === g.trainees[0].id), "she does not write after leaving");
  assert.equal(waiting(gone, "friendLeft")[0].vars.o, g.trainees[0].name);
});

test("triggers: a new room", () => {
  const g = startWork({ ...agency(3), day: 130, phase: 1, money: 900 * M }, "cafe");
  const state = g.state ?? g;
  assert.equal(state.building.now.id, "cafe");
  const done = days({ ...state, building: { ...state.building, now: { ...state.building.now, endDay: state.day + 1 } } }, 1);
  assert.ok(done.building.done.includes("cafe"));
  assert.ok(sent(done).some((e) => e.trigger === "cafeOpen" || e.trigger === "renovated") || waiting(done, "renovated").length);
  assert.ok(waiting(done, "renovated").every((q) => q.when.room === "cafe"));
});

/* ------------------------------------------------------------------ */
/* Group chat                                                          */
/* ------------------------------------------------------------------ */

test("group: a trigger with no text does nothing; with text, real people take the slots", () => {
  const g = agency(3);
  const empty = structuredClone(g);
  onlyChats([], () => P.noteGroupChat(empty, "rain"));
  assert.equal(empty.phone, undefined);
  onlyChats([mine[0]], () => {
    const s = structuredClone(g);
    P.noteGroupChat(s, "rain");
    const after = night(s), [e] = sent(after);
    assert.equal(e.key, P.GROUP_CHAT);
    assert.equal(e.cast.length, 2);
    assert.ok(e.cast.every((p) => g.trainees.some((t) => t.id === p.id && t.name === p.name)) && e.cast[0].id !== e.cast[1].id);
    const alone = structuredClone(agency(1));
    P.noteGroupChat(alone, "rain");
    assert.equal(alone.phone, undefined, "nobody to talk to");
  });
});

test("group: a slot with a personality only takes somebody known to have it", () => {
  onlyChats([mine[0], mine[1]], () => {
    for (let seed = 1; seed < 12; seed += 1) {
      const g = agency(4, { seed }), shy = g.trainees[seed % 4];
      shy.traits = ["shy"];
      P.noteGroupChat(g, "rain");
      const [e] = sent(night(g));
      assert.equal(e.id, "t-rain-shy");
      assert.equal(e.cast[1].id, shy.id);
      const hidden = structuredClone(g);
      hidden.trainees.find((t) => t.id === shy.id).joinedDay = hidden.day + 2 - TRAIT_REVEAL_DAYS;
      assert.equal(sent(night(hidden))[0].id, "t-rain");
    }
  });
});

test("group: who the story is about does not speak in it", () => {
  onlyChats([mine[2]], () => {
    const g = agency(4), her = g.trainees[2];
    P.noteGroupChat(g, "newcomer", [her.id]);
    const after = night(g), [e] = sent(after);
    assert.equal(e.vars.o, her.name);
    assert.ok(!e.cast.some((p) => p.id === her.id));
    for (const l of LOCALES) assert.ok(P.chatView(after, l, P.GROUP_CHAT)[0].bubbles[0].text.includes(P.shortName(her.name)));
  });
});

test("group: an answer is for everybody who is in the agency now", () => {
  const talk = onlyChats([mine[0]], () => { const s = agency(4); P.noteGroupChat(s, "rain"); return night(s); });
  const left = releaseTrainee(talk, talk.trainees[3].id), n = sent(left)[0].n;
  const after = P.answerChat(left, P.GROUP_CHAT, n, 0);
  assert.deepEqual(after.trainees.map((t) => t.mood), left.trainees.map((t) => Math.min(100, t.mood + 9)));
  assert.equal(P.answerChat(after, P.GROUP_CHAT, n, 1), after);
});

/* ------------------------------------------------------------------ */
/* Answers, reading and the screen                                     */
/* ------------------------------------------------------------------ */

test("answer: the effect counts once, stays between 0 and 100 and touches only her", () => {
  const g = asked(), her = g.trainees[0].id, effect = TEXT.get(g.phone.chats[her].entries[0].id).effects[0];
  g.trainees[0].mood = 40;
  const once = P.answerChat(g, her, 1, 0);
  assert.equal(once.trainees[0].mood, 40 + effect.mood);
  assert.deepEqual(once.trainees.slice(1), g.trainees.slice(1));
  assert.equal(once.phone.chats[her].entries[0].reply, 0);
  assert.equal(P.answerChat(once, her, 1, 1), once, "answered already");
  assert.equal(P.answerChat(g, her, 1, 2), g, "there are only two replies");
  assert.equal(P.answerChat(g, her, 99, 0), g);
  assert.equal(P.answerChat(g, "nobody", 1, 0), g);
  assert.equal(g.phone.chats[her].entries[0].reply, undefined, "the state before is not touched");
  const top = asked();
  top.trainees[0].mood = 99;
  assert.equal(P.answerChat(top, her, 1, 0).trainees[0].mood, 100);
  const gone = asked();
  gone.phone.chats[her].gone = true;
  assert.equal(P.answerChat(gone, her, 1, 0), gone);
});

test("only the end of a conversation can be answered: an old question with something after it is over", () => {
  const g = asked(), her = g.trainees[0].id, thread = g.phone.chats[her], plain = PHONE_MESSAGES.find((m) => !m.effects && !/\{(client|attr|o)\}/.test(JSON.stringify(m.text)));
  const open = (state) => P.openMoment(P.chatView(state, "pt-BR", her))?.n ?? null;
  assert.equal(open(g), 1);
  assert.equal(open(P.answerChat(g, her, 1, 0)), null, "answered");
  const later = (id) => ({ ...g, phone: { ...g.phone, chats: { [her]: { ...thread, entries: [...thread.entries, { n: 2, day: g.day + 1, id }] } } } });
  assert.equal(open(later(plain.id)), null, "she already moved on");
  const two = later(thread.entries[0].id);
  assert.equal(open(two), 2);
  assert.equal(open(P.answerChat(two, her, 2, 0)), null, "the old one does not come back");
  assert.equal(P.openMoment([]), null);
});

test("unread: the badge counts new conversations until the chat is opened", () => {
  const g = asked(), her = g.trainees[0].id;
  assert.equal(P.unreadCount(g), 1);
  const read = P.readChat(g, her);
  assert.equal(P.unreadCount(read), 0);
  assert.equal(P.readChat(read, her), read);
  assert.equal(P.readChat(g, "nobody"), g);
  assert.equal(P.unreadCount({ ...g, phone: undefined }), 0);
});

test("chatView: ready bubbles in both languages, with every hole filled", () => {
  // One entry of each text the story team wrote, as the rules would save it.
  const g = agency(3), [a, b, c] = g.trainees, cast = [a, b, c].map((t) => ({ id: t.id, name: t.name, face: 3 }));
  const vars = { o: "Han Mirae", client: "1", attr: "dance" };
  const privates = PHONE_MESSAGES.map((m, i) => ({ n: i + 1, day: 5, id: m.id, vars })), groups = [...REAL, ...mine].map((m, i) => ({ n: 500 + i, day: 5, id: m.id, vars, cast }));
  const full = { ...g, phone: { chats: { [a.id]: { name: a.name, face: 3, entries: privates, readTo: 0 }, [P.GROUP_CHAT]: { name: "", face: null, entries: groups, readTo: 0 } }, nextN: 900, used: [], lastOf: {}, lastDay: 5 } };
  for (const locale of LOCALES) for (const key of [a.id, P.GROUP_CHAT]) {
    const view = P.chatView(full, locale, key);
    assert.equal(view.length, full.phone.chats[key].entries.length);
    for (const m of view) {
      assert.ok(m.bubbles.length >= 1 && !m.answered);
      for (const x of m.bubbles) assert.ok(x.from === "them" && x.who?.name && x.text && !/[{}]|undefined/.test(x.text), `${m.id}: ${x.text}`);
      assert.ok(m.replies.length === 0 || m.replies.length === 2);
      if (m.replies.length) assert.deepEqual(m.replies.map((r) => r.index), [0, 1]);
      if (!m.replies.length) continue;
      const done = P.chatView(P.answerChat(full, key, m.n, 1), locale, key).find((x) => x.n === m.n);
      assert.ok(done.answered && !done.replies.length);
      assert.equal(done.bubbles.length > m.bubbles.length, true);
      assert.deepEqual(done.bubbles[m.bubbles.length], { from: "me", text: m.replies[1].label });
    }
  }
  const gone = structuredClone(full);
  gone.phone.chats[a.id].gone = true;
  assert.ok(P.chatView(gone, "en", a.id).every((m) => !m.replies.length && !m.answered));
  assert.deepEqual(P.chatView(full, "en", "nobody"), []);
});

/* ------------------------------------------------------------------ */
/* The phone and the album never move the game                         */
/* ------------------------------------------------------------------ */

test("dice: with or without phone and album, the same seed plays the same game", () => {
  let a = { ...agency(4), popups: true, seed: 77 }, b = structuredClone(a);
  for (const g of [a, b]) for (const t of g.trainees) t.activity = { kind: "train", attr: "vocal" };
  for (let i = 0; i < 80; i += 1) {
    const step = (g) => { let s = storyTick(advanceDay(g).state); while (s.event) s = resolveEvent(s, i % 2); return { ...s, step: "hub", proposal: null, suggestion: null, seen: [...new Set([...s.seen, "vanta", "invite", "showcase"])] }; };
    a = step(a);
    b = { ...step(b), phone: undefined, memories: undefined };
    assert.deepEqual(bare(a), bare(b), `day ${a.day}`);
  }
  assert.ok(entries(a).length > 5);
});

/* ------------------------------------------------------------------ */
/* Memories                                                            */
/* ------------------------------------------------------------------ */

const ids = (g) => (g.memories ?? []).map((m) => m.id);

test("memories: each one once, with who was there copied into it", () => {
  let g = rollFirstAudition({ ...newGame(), seed: 3 });
  assert.deepEqual(ids(g), ["opening"]);
  g = hireCandidates(g, g.candidates.slice(0, 3).map((c) => c.id));
  assert.deepEqual(ids(g), ["opening", "firstThree"]);
  const three = Mem.memoryOf(g, "firstThree");
  assert.deepEqual(three.cast.map((p) => p.id), g.trainees.map((t) => t.id));
  assert.ok(three.cast.every((p) => p.name && Number.isInteger(p.face)) && !three.seen);
  const again = structuredClone(g);
  Mem.remember(again, "firstThree", []);
  assert.deepEqual(again.memories, g.memories);
  // She leaves and stays in the photo.
  const left = releaseTrainee({ ...g, step: "hub" }, g.trainees[0].id);
  assert.deepEqual(Mem.memoryOf(left, "firstThree"), three);
  assert.equal(Mem.newMemory(g).id, "opening");
  assert.equal(Mem.newMemory(Mem.seeMemories(g, ["opening"])).id, "firstThree");
  assert.equal(Mem.newMemory(Mem.seeMemories(g)), null);
});

test("memories: dates, numbers, full house, stage, evaluation and rooms", () => {
  const at = (day, over = {}, n = 4) => ids(days({ ...agency(n), day: day - 1, ...over }, 1));
  assert.ok(at(85).includes("christmas") && !at(84).includes("christmas"));
  assert.ok(!at(85, {}, 2).includes("christmas"), "Christmas needs three");
  assert.ok(at(92).includes("newYear") && at(NEWS_DAY).includes("newsDay"));
  assert.ok(at(40, { fans: 3200 }).includes("fans3000") && !at(40, { fans: 2000 }).includes("fans3000"));
  assert.ok(at(130, { harmony: HARMONY.max ?? 100 }).includes("harmonyHigh"));
  let g = agency(6);
  g = rollFirstAudition(g);
  g = hireCandidates(g, [g.candidates[0].id]);
  assert.equal(Mem.memoryOf(g, "fullHouse").cast.length, Mem.PHOTO_MAX);
  const strong = agency(4);
  for (const t of strong.trainees) for (const k of Object.keys(t.attrs)) t.attrs[k] = 98;
  const street = runStreetStage(strong, strong.trainees.slice(0, 2).map((t) => t.id), "dance");
  assert.deepEqual(ids(street), ["firstStreet", "streetTop"]);
  assert.equal(Mem.memoryOf(street, "firstStreet").vars.song, "dance");
  const show = runShowcase({ ...strong, day: 80, step: "showcase-setup" }, strong.trainees.slice(0, 3).map((t) => t.id), "ballad");
  assert.deepEqual(ids(show), ["showcase", "showcaseTop"]);
  const month = runEvaluation({ ...strong, day: 120, phase: 1, step: "eval-setup" }, {}, 3);
  assert.deepEqual(ids(month), ["firstEval", "traineeOfMonth", ...(Mem.isTop(month.evals[0].entries.find((e) => e.place === 1).grade) ? ["evalTop"] : [])]);
  assert.deepEqual(Mem.memoryOf(month, "traineeOfMonth").cast.map((p) => p.id), [month.evals[0].entries.find((e) => e.place === 1).traineeId]);
});

test("memories: Vanta, night at the practice room, first staff and who stayed", () => {
  const g = agency(3), offer = startVantaOffer(g);
  assert.equal(Mem.memoryOf(resolveEvent(offer, 1), "vanta").vars.choice, "stayed");
  const sold = Mem.memoryOf(resolveEvent(offer, 0), "vanta");
  assert.ok(sold.vars.choice === "left" && sold.cast[0].id === offer.event.traineeId);
  assert.deepEqual(ids(resolveEvent({ ...g, event: { id: "lateNight", traineeId: g.trainees[0].id, day: g.day } }, 0)), ["lateNight"]);
  const rich = { ...agency(3), day: 130, phase: 1, fame: 60, money: 900 * M };
  const team = hireStaff(rich, "heo-miran"), staffed = team.state ?? team;
  assert.deepEqual(Mem.memoryOf(staffed, "firstStaff").vars, { staff: "heo-miran" });
  const raise = answerPoach({ ...staffed, poach: { staffId: "heo-miran", day: staffed.day } }, "raise").state;
  assert.deepEqual(Mem.memoryOf(raise, "staffStayed").vars, { staff: "heo-miran" });
});

/* ------------------------------------------------------------------ */
/* Saves from before the package                                       */
/* ------------------------------------------------------------------ */

/** A game that went to Fase 1, as an older version would have saved it. */
function oldSave() {
  let g = rollFirstAudition({ ...newGame(), seed: 9, agencyName: "Old", managerName: "Kel" });
  g = hireCandidates(g, g.candidates.slice(0, 3).map((c) => c.id));
  g = days({ ...g, step: "hub", popups: false }, 40);
  for (const t of g.trainees) t.energy = 90;
  g = runStreetStage(g, g.trainees.slice(0, 2).map((t) => t.id), "dance");
  g = days({ ...g, money: 900 * M }, 80 - g.day);
  g = { ...runShowcase({ ...g, step: "showcase-setup" }, g.trainees.map((t) => t.id), "ballad"), step: "hub", seen: ["invite", "showcase"] };
  g = days({ ...g, money: 900 * M }, 95 - g.day);
  g = { ...startPhase1({ ...g, step: "phase-done", phaseDone: true }), step: "hub" };
  g = runEvaluation({ ...g, step: "eval-setup" }, {}, 3);
  return bare({ ...g, step: "hub" });
}

test("old save: it loads with the photos it can prove, already seen, and never gets them again", () => {
  const old = oldSave(), back = migrateGame(structuredClone(old));
  assert.equal(back.ok, true);
  const g = back.game, got = ids(g);
  for (const id of ["opening", "firstThree", "firstStreet", "showcase", "newsDay", "christmas", "newYear", "firstEval", "traineeOfMonth"]) assert.ok(got.includes(id), `${id}: ${got}`);
  assert.ok(g.memories.every((m) => m.seen) && new Set(got).size === got.length);
  assert.ok(!got.includes("firstJob"), "nobody can prove whose job was the first");
  assert.equal(P.unreadCount(g), 0);
  assert.deepEqual(Mem.memoryOf(g, "firstThree").cast.map((p) => p.id).sort(), old.trainees.map((t) => t.id).sort());
  assert.deepEqual(bare(g), old, "only the album is new");
  // Once: the album of a save that has one is never filled by itself.
  assert.equal(Mem.backfillMemories(g), g);
  const empty = { ...g, memories: [] };
  assert.deepEqual(migrateGame(empty).game.memories, []);
});

test("new game: no photo by surprise", () => {
  const fresh = newGame();
  assert.equal(Mem.backfillMemories(fresh), fresh);
  assert.equal(migrateGame(structuredClone(fresh)).game.memories, undefined);
});

test("save: phone and album survive the export, the import and the storage", async () => {
  const lively = days(agency(5), 60);
  assert.ok(entries(lively).length > 5);
  const g = migrateGame({ ...lively, memories: runStreetStage({ ...agency(3) }, [agency(3).trainees[0].id], "dance").memories }).game;
  const back = await importSave(await exportCode(g));
  assert.equal(back.ok, true);
  assert.deepEqual(back.game, g);
  assert.deepEqual(loadGame(JSON.stringify(g)), g);
});

test("save: a broken piece of the phone or of the album falls alone", () => {
  const g = asked(agency(3)), her = g.trainees[0].id, good = g.phone.chats[her].entries[0];
  const load = (over) => { const r = migrateGame({ ...structuredClone(g), ...over }); assert.equal(r.ok, true); return r.game; };
  for (const bad of [null, 5, "x", [], { chats: 3 }]) assert.equal(load({ phone: bad }).phone, undefined, JSON.stringify(bad));
  const mixed = load({ phone: { ...g.phone, used: ["nope", good.id, 7], lastOf: { lastPlace: "x", bad: 4 }, lastDay: "monday", nextN: 0, queue: [{ day: 1, trigger: "nope", from: her }, null, { day: g.day, trigger: "lastPlace", from: her }], chats: {
    [her]: { name: "A", face: 999, entries: [null, { n: 0, day: 1, id: good.id }, { n: 3, day: 1, id: "nope" }, { ...good, reply: 7, vars: { o: 5 } }], readTo: "x" },
    broken: "x", empty: { name: "B", face: 1, entries: [], readTo: 0 },
  } } });
  assert.deepEqual(Object.keys(mixed.phone.chats), [her]);
  assert.deepEqual(mixed.phone.chats[her], { name: "A", face: null, entries: [good], readTo: 1 });
  assert.deepEqual([mixed.phone.used, mixed.phone.lastDay, mixed.phone.nextN, mixed.phone.queue.length], [[good.id], -99, 2, 1]);
  const long = load({ phone: { ...g.phone, chats: { [her]: { ...g.phone.chats[her], entries: Array.from({ length: 90 }, (_, i) => ({ ...good, n: i + 1 })) } } } });
  assert.equal(long.phone.chats[her].entries.length, P.CHAT_KEEP);
  assert.equal(long.phone.chats[her].entries.at(-1).n, 90);
  assert.equal(long.phone.nextN, 91);
  P.phoneDay(structuredClone(mixed));

  const photo = { id: "opening", day: 0, cast: [], seen: true };
  const album = load({ memories: [photo, photo, { id: "nope", day: 1, cast: [] }, null, { id: "newsDay", day: "x", cast: [] }, { id: "christmas", day: 85, cast: [{ id: "a", name: "A", face: 2 }, { id: "b", name: "B", face: 400 }, 7], vars: { grade: "S", odd: {} }, seen: "yes" }] });
  assert.deepEqual(album.memories, [photo, { id: "christmas", day: 85, cast: [{ id: "a", name: "A", face: 2 }], vars: { grade: "S" }, seen: false }]);
});
