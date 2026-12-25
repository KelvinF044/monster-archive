import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { TEST_SAVES } from "../src/app/games/monster-stage/lab/testes/saves.ts";
import { SCENES } from "../src/app/games/monster-stage/content/scenes.ts";
import { GROUPS } from "../src/app/games/monster-stage/lab/testes/stages.ts";
import { importSave } from "../src/app/games/monster-stage/save.ts";

const stages = GROUPS.flatMap((g) => g.stages);

test("every stage of the test page has a picture, both languages and a save that opens", async () => {
  assert.equal(new Set(stages.map((s) => s.id)).size, stages.length);
  for (const s of stages) {
    assert.ok(existsSync(`public/games/monster-stage/bg/${s.bg}.webp`), `${s.id}: no picture ${s.bg}`);
    for (const text of [...s.title, ...s.look]) assert.ok(text.trim(), s.id);
    const back = await importSave(TEST_SAVES[s.id] ?? "");
    assert.ok(back.ok, `${s.id}: ${back.error}`);
    if (back.game.step === "scene") assert.equal(back.game.plot.now.id, s.id);
    if (SCENES[s.id] && !["firstSunSeven", "noctyra"].includes(s.id)) assert.equal(back.game.step, "scene", s.id);
  }
});
