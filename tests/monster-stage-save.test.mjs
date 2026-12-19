import test from "node:test";
import assert from "node:assert/strict";

import { SAVE_VERSION, advanceDay, hireCandidates, newGame, rollFirstAudition } from "../src/app/games/monster-stage/engine.ts";
import { exportCode, importSave, loadGame, migrateGame, saveFileName, toSaveFile } from "../src/app/games/monster-stage/save.ts";

function sample() {
  let g = rollFirstAudition({ ...newGame(), seed: 42, agencyName: "Lúmen Ent", managerName: "Kel", step: "hub" });
  g = hireCandidates(g, g.candidates.slice(0, 3).map((c) => c.id));
  for (let i = 0; i < 10; i += 1) g = advanceDay(g).state;
  return g;
}

test("code export and import round-trip the whole game", async () => {
  const g = sample();
  const code = await exportCode(g);
  assert.match(code, /^MS1-Z-[A-Za-z0-9_-]+$/);
  const back = await importSave(`  ${code}\n`);
  assert.equal(back.ok, true);
  assert.deepEqual(back.game, g);
});

test("the .json file (and a bare localStorage save) import too", async () => {
  const g = sample();
  const file = await importSave(JSON.stringify(toSaveFile(g)));
  assert.equal(file.ok, true);
  assert.deepEqual(file.game, g);
  const bare = await importSave(JSON.stringify(g));
  assert.equal(bare.ok, true);
  assert.equal(saveFileName(g), "monster-stage-lumen-ent-day11.json");
});

test("plain (uncompressed) codes are accepted", async () => {
  const g = sample();
  const json = new TextEncoder().encode(JSON.stringify(toSaveFile(g)));
  const b64 = Buffer.from(json).toString("base64url");
  const back = await importSave(`MS1-J-${b64}`);
  assert.equal(back.ok, true);
});

test("errors: empty, not a save, damaged code, newer version, invalid data", async () => {
  assert.deepEqual(await importSave("   "), { ok: false, error: "empty" });
  assert.deepEqual(await importSave("hello"), { ok: false, error: "format" });
  assert.deepEqual(await importSave("{\"a\":1}"), { ok: false, error: "format" });
  assert.deepEqual(await importSave("MS1-Z-abc$$"), { ok: false, error: "corrupt" });
  const code = await exportCode(sample());
  assert.deepEqual(await importSave(code.slice(0, code.length / 2)), { ok: false, error: "corrupt" });
  const newer = toSaveFile(sample());
  newer.version = SAVE_VERSION + 1;
  assert.deepEqual(await importSave(JSON.stringify(newer)), { ok: false, error: "newer" });
  const broken = { ...sample(), money: "lots" };
  assert.deepEqual(migrateGame(broken), { ok: false, error: "invalid" });
});

test("an unversioned save is migrated, missing lists get defaults", () => {
  const g = sample();
  const old = { ...g };
  delete old.version;
  delete old.log;
  delete old.jobs;
  const r = migrateGame(old);
  assert.equal(r.ok, true);
  assert.equal(r.game.version, SAVE_VERSION);
  assert.deepEqual(r.game.log, []);
  assert.deepEqual(r.game.jobs, []);
  assert.deepEqual(loadGame(JSON.stringify(g)), g);
  assert.equal(loadGame("{oops"), null);
});
