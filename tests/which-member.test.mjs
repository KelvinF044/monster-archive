import assert from "node:assert/strict";
import test from "node:test";

import { MEMBER_MBTI, MEMBERS, PORTRAITS, QUESTIONS, quizResult } from "../src/lib/which-member/quiz.ts";

const LETTERS = ["EI", "SN", "TF", "JP"];
const habits = QUESTIONS.filter((question) => question.kind === "habit");
const scales = QUESTIONS.filter((question) => question.kind === "scale");

test("every member is in four habits, once per question, and every scale has the weights 3 and 2", () => {
  for (const member of MEMBERS) assert.equal(habits.filter((question) => question.options.some((option) => option.member === member)).length, 4, member);
  for (const question of habits) assert.equal(new Set(question.options.map((option) => option.member)).size, 4);
  for (const axis of [0, 1, 2, 3]) assert.deepEqual(scales.filter((question) => question.axis === axis).map((question) => question.weight), [3, 2]);
});

test("who answers like a member gets that member and her type", () => {
  for (const member of MEMBERS) {
    const type = MEMBER_MBTI[member][0];
    const result = quizResult(QUESTIONS.map((question) => question.kind === "scale"
      ? (type[question.axis] === LETTERS[question.axis][0] ? -2 : 2)
      : (question.options.find((option) => option.member === member) ?? question.options[0]).member));
    assert.equal(result.order[0].member, member);
    assert.equal(result.type, type);
    assert.ok(result.order[0].match >= 90);
    assert.ok(PORTRAITS[member].en.includes(member.toUpperCase()) && PORTRAITS[member].pt.includes(member.toUpperCase()));
  }
});

test("random answers give every member about as often, and matches stay between 0 and 100", () => {
  // Always the same numbers, so the test never fails by chance.
  let seed = 7;
  const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const rounds = 14000, first = new Map(), last = new Map();
  for (let round = 0; round < rounds; round += 1) {
    const { order, type } = quizResult(QUESTIONS.map((question) => question.kind === "scale" ? [-2, -1, 1, 2][Math.floor(random() * 4)] : question.options[Math.floor(random() * 4)].member));
    assert.equal(new Set(order.map((item) => item.member)).size, 7);
    assert.match(type, /^[EI][SN][TF][JP]$/);
    for (const { match } of order) assert.ok(match > 0 && match < 100);
    first.set(order[0].member, (first.get(order[0].member) ?? 0) + 1);
    last.set(order[6].member, (last.get(order[6].member) ?? 0) + 1);
  }
  for (const counts of [first, last]) for (const member of MEMBERS) assert.ok(counts.get(member) / rounds > 0.1 && counts.get(member) / rounds < 0.2, `${member} ${counts.get(member) / rounds}`);
});
