import test from "node:test";
import assert from "node:assert/strict";

import { getFxCopy } from "../src/app/games/monster-stage/fx-copy.ts";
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

test("fx-copy lines fit the stamp and balloon limits", () => {
  for (const locale of ["pt-BR", "en"]) {
    const fx = getFxCopy(locale);
    const short = [...Object.values(fx.rankReveal).flat(), ...Object.values(fx.eventStamp).flat(), ...Object.values(fx.evalVerdict)];
    for (const line of short) assert.ok(line.length <= 60, `${locale}: ${line}`);
    for (const line of Object.values(fx.judgeExtra).flat()) {
      assert.ok(line.replaceAll("{n}", "X".repeat(8)).length <= 80, `${locale}: ${line}`);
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
