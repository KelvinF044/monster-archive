import test from "node:test";
import assert from "node:assert/strict";

import { getFxCopy } from "../src/app/games/monster-stage/fx-copy.ts";
import { getR4Copy } from "../src/app/games/monster-stage/r4-copy.ts";
import { COMMENT_VERSIONS, getPhase1Copy } from "../src/app/games/monster-stage/phase1-copy.ts";

/** Flattens an object into "path" -> leaf value pairs. */
function leaves(value, path = "") {
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  }
  return [[path, value]];
}

test("every fx-copy key has PT and EN text", () => {
  const pt = new Map(leaves(getFxCopy("pt-BR")));
  const en = new Map(leaves(getFxCopy("en")));
  assert.deepEqual([...pt.keys()].sort(), [...en.keys()].sort());
  for (const [key, text] of [...pt, ...en]) {
    assert.equal(typeof text, "string", key);
    assert.ok(text.trim().length > 0, `empty text: ${key}`);
  }
  assert.ok(pt.size > 60);
});

test("fx-copy lines fit the 390 px stamp, card and balloon limits", () => {
  for (const locale of ["pt-BR", "en"]) {
    const fx = getFxCopy(locale);
    // R3: sized for the 390 px animations (line under the card, stamp, verdict, judge balloon).
    const short = [...Object.values(fx.rankReveal).flat(), ...Object.values(fx.evalVerdict)];
    for (const line of short) assert.ok(line.length <= 40, `${locale}: ${line}`);
    for (const line of Object.values(fx.eventStamp).flat()) assert.ok(line.length <= 16, `${locale}: stamp ${line}`);
    for (const line of Object.values(fx.judgeSignature).flatMap(Object.values)) assert.ok(line.length <= 30, `${locale}: ${line}`);
    for (const line of Object.values(fx.judgeExtra).flat()) {
      assert.ok(line.replaceAll("{n}", "X".repeat(8)).length <= 70, `${locale}: ${line}`);
      assert.ok(line.includes("{n}"), `${locale}: missing {n}: ${line}`);
    }
  }
});

test("the judge comments include the extras and match COMMENT_VERSIONS", () => {
  for (const locale of ["pt-BR", "en"]) {
    const { comments } = getPhase1Copy(locale);
    for (const band of ["high", "mid", "low"]) assert.equal(comments[band].length, COMMENT_VERSIONS, `${locale} ${band}`);
  }
});

test("R4 texts have PT and EN, fit on a phone and keep the name", () => {
  const name = "X".repeat(10);
  const numeric = new Set(["rosterCount", "rosterFull"]);
  const render = (k, v) => (typeof v !== "function" ? v : numeric.has(k) ? v(10, 10) : v(name));
  const flat = (copy) => new Map(leaves(Object.fromEntries(Object.entries(copy).map(([k, v]) => [k, render(k, v)]))));
  const pt = flat(getR4Copy("pt-BR"));
  const en = flat(getR4Copy("en"));
  assert.deepEqual([...pt.keys()].sort(), [...en.keys()].sort());
  const mentor = new Set(["nationalUnlockedMentor", "releaseFarewell", "reserveHint"]);
  for (const [map, locale] of [[pt, "pt-BR"], [en, "en"]]) {
    for (const [key, text] of map) {
      assert.equal(typeof text, "string", `${locale} ${key}`);
      assert.ok(text.length <= (mentor.has(key) ? 150 : 70), `${locale} ${key}: ${text}`);
    }
    for (const key of ["releaseConfirm", "releaseFarewell", "exhaustWarn", "traineeOfMonthBonus"]) {
      assert.ok(map.get(key).includes(name), `${locale} ${key} misses the name`);
    }
  }
});
