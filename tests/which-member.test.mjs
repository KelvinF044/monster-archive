import assert from "node:assert/strict";
import test from "node:test";

import { HABITS, SCALES } from "../src/lib/which-member/questions.ts";
import { drawQuestions, MEMBER_MBTI, MEMBERS, PORTRAITS, QUIZ_LENGTH, quizResult } from "../src/lib/which-member/quiz.ts";

const LETTERS = ["EI", "SN", "TF", "JP"];
/** Always the same numbers, so a test never fails by chance. */
const numbers = (seed) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const asks = (questions) => questions.map((question) => question.ask.en);

test("the list has no repeated question and no habit with the same member twice", () => {
  assert.equal(new Set(asks([...HABITS, ...SCALES])).size, HABITS.length + SCALES.length);
  for (const { ask, options } of HABITS) assert.ok(options.length >= 4 && new Set(options.map((option) => option.member)).size === options.length, ask.en);
  for (const axis of [0, 1, 2, 3]) assert.equal(SCALES.filter((question) => question.axis === axis).length, 6);
});

test("every game has two questions per scale and seven habits, with each member in four of them", () => {
  const random = numbers(11), used = new Set();
  let previous = [];
  for (let game = 0; game < 3000; game += 1) {
    const questions = drawQuestions(previous, random);
    assert.equal(questions.length, QUIZ_LENGTH);
    assert.equal(new Set(asks(questions)).size, QUIZ_LENGTH);
    const habits = questions.filter((question) => question.kind === "habit");
    for (const { options } of habits) assert.equal(options.length, 4);
    for (const member of MEMBERS) assert.equal(habits.filter((question) => question.options.some((option) => option.member === member)).length, 4, member);
    for (const axis of [0, 1, 2, 3]) assert.equal(questions.filter((question) => question.kind === "scale" && question.axis === axis).length, 2);
    // Two games in a row share no question.
    assert.deepEqual(asks(questions).filter((ask) => asks(previous).includes(ask)), []);
    for (const ask of asks(questions)) used.add(ask);
    previous = questions;
  }
  assert.equal(used.size, HABITS.length + SCALES.length);
});

test("who answers like a member gets that member and her type", () => {
  const random = numbers(5);
  for (let game = 0; game < 200; game += 1) for (const member of MEMBERS) {
    const type = MEMBER_MBTI[member][0], questions = drawQuestions([], random);
    const result = quizResult(questions.map((question) => question.kind === "scale"
      ? (type[question.axis] === LETTERS[question.axis][0] ? -1 : 1)
      : (question.options.find((option) => option.member === member) ?? question.options[0]).member), questions);
    assert.equal(result.order[0].member, member);
    assert.equal(result.type, type);
    assert.ok(result.order[0].match >= 90);
    assert.ok(PORTRAITS[member].en.includes(member.toUpperCase()) && PORTRAITS[member].pt.includes(member.toUpperCase()));
  }
});

test("random answers give every member about as often, and matches stay between 0 and 100", () => {
  const random = numbers(7);
  const rounds = 14000, first = new Map(), last = new Map();
  for (let round = 0; round < rounds; round += 1) {
    const questions = drawQuestions([], random);
    const { order, type } = quizResult(questions.map((question) => question.kind === "scale" ? (random() < 0.5 ? -1 : 1) : question.options[Math.floor(random() * 4)].member), questions);
    assert.equal(new Set(order.map((item) => item.member)).size, 7);
    assert.match(type, /^[EI][SN][TF][JP]$/);
    for (const { match } of order) assert.ok(match > 0 && match < 100);
    first.set(order[0].member, (first.get(order[0].member) ?? 0) + 1);
    last.set(order[6].member, (last.get(order[6].member) ?? 0) + 1);
  }
  for (const counts of [first, last]) for (const member of MEMBERS) assert.ok(counts.get(member) / rounds > 0.1 && counts.get(member) / rounds < 0.2, `${member} ${counts.get(member) / rounds}`);
});
