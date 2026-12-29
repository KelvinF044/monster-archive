import assert from "node:assert/strict";
import test from "node:test";

import { handleProblem, signupName, suggestHandle, tidyHandle } from "../src/lib/profiles/handle.ts";
import { validHandle } from "../src/lib/profiles/model.ts";

test("what the person typed is arranged", () => {
  for (const [typed, saved] of [
    ["  Ana  ", "ana"], ["@Ana", "ana"], [" @ ana", "ana"], ["Ana Lúcia", "ana_lucia"], ["João   da Silva", "joao_da_silva"],
    ["ÇÃO_9", "cao_9"], ["ana\u200b", "ana"], ["민지", "민지"], ["がく", "がく"], ["a@b.com", "a@b.com"], ["   ", ""],
  ]) assert.equal(tidyHandle(typed), saved);
});

test("each problem has its own message, and no problem means a valid username", () => {
  for (const [handle, problem] of [
    ["", "handleEmpty"], ["ab", "handleShort"], ["a".repeat(25), "handleLong"], ["a".repeat(24), null], ["abc", null],
    ["ana.b", "handleSymbols"], ["민지", "handleSymbols"], ["_ana", "handleStart"], ["admin", "handleReserved"], ["monster_archive", "handleReserved"], ["9ana_", null],
  ]) {
    assert.equal(handleProblem(handle), problem, handle);
    if (problem === null) assert.ok(validHandle(handle));
  }
});

test("the suggestion is always valid or empty", () => {
  for (const [name, handle] of [
    ["Ana Lúcia", "ana_lucia"], ["Ana 💜 Clara!", "ana_clara"], ["D'Ávila", "davila"], ["_Bia_", "bia"], ["김민지", ""], ["ルカ", ""], ["김 Ana", "ana"],
    ["Al", ""], ["123", ""], ["Admin", ""], ["", ""], ["Maria Fernanda de Albuquerque", "maria_fernanda_de_albuqu"], ["Maria Fernanda de Souza Lima", "maria_fernanda_de_souza"],
  ]) {
    assert.equal(suggestHandle(name), handle, name);
    assert.ok(!handle || validHandle(handle));
  }
});

test("the name of the sign-up", () => {
  assert.equal(signupName({ display_name: "  Ana " }), "Ana");
  assert.equal(signupName({ display_name: 3 }), "");
  assert.equal(signupName(undefined), "");
});
