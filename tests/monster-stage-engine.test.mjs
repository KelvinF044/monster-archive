import test from "node:test";
import assert from "node:assert/strict";

import { ECONOMY, hireCandidates, makeName, newGame, openAudition, rollFirstAudition, traineeNamePool } from "../src/app/games/monster-stage/engine.ts";

const seeded = (seed) => ({ ...newGame(), seed });

test("names are unique inside the agency (trainees + open candidates) across many auditions", () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    let g = rollFirstAudition(seeded(seed));
    g = hireCandidates(g, g.candidates.slice(0, 3).map((c) => c.id));
    for (let round = 0; round < 4; round += 1) {
      g.money = 10 * ECONOMY.startMoney;
      g.auditionCooldown.local = 0;
      g.auditionCooldown.national = 0;
      g.phase = 1; // R4: national auditions open after the YG news (Fase 1)
      g = openAudition(g, round % 2 ? "national" : "local");
      const names = [...g.trainees, ...g.candidates].map((p) => p.name);
      assert.equal(new Set(names).size, names.length, `seed ${seed}: ${names.join(", ")}`);
      g = hireCandidates(g, g.candidates.slice(0, 1).map((c) => c.id));
    }
  }
});

test("a given name already in use is avoided while other choices exist", () => {
  const g = seeded(7);
  const taken = new Set(["Choi Yujin"]);
  for (let i = 0; i < 200; i += 1) {
    const name = makeName(g, "kr", taken);
    assert.notEqual(name.split(" ")[1], "Yujin");
    assert.ok(!["Han Seol", "Choi Hana"].includes(name));
  }
});

test("a full pool still returns a new, unique name", () => {
  const g = seeded(3);
  const pool = traineeNamePool("au");
  const taken = new Set(pool.family.flatMap((f) => pool.given.map((n) => `${n} ${f}`)));
  const name = makeName(g, "au", taken);
  assert.ok(!taken.has(name));
});
