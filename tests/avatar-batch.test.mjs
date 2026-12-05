import assert from "node:assert/strict";
import test from "node:test";

import { matchAvatarFilename } from "../src/lib/admin/avatars/batch.ts";

const members = [
  { id: "a", slug: "asa", name: "ASA" },
  { id: "c", slug: "chiquita", name: "CHIQUITA" },
  { id: "p", slug: "pharita", name: "PHARITA" },
];
const eras = [
  { id: "choom", slug: "choom", name: "CHOOM" },
  { id: "drip", slug: "drip", name: "DRIP" },
  { id: "sheesh", slug: "sheesh", name: "SHEESH" },
  { id: "pre", slug: "pre-debut", name: "PRÉ-DEBUT" },
  { id: "supa", slug: "supa-dupa-luv", name: "SUPA DUPA LUV" },
  { id: "like", slug: "really-like-you", name: "REALLY LIKE YOU" },
  { id: "like26", slug: "really-like-you-2026", name: "REALLY LIKE YOU (2026)" },
];

test("batch filenames resolve the complete member and era identifiers", () => {
  for (const [filename, member, era] of [
    ["chiquita-choom.jpg", "c", "choom"],
    ["pharita-drip.png", "p", "drip"],
    ["asa-sheesh.webp", "a", "sheesh"],
    ["ASA_PRÉ-DÉBUT.JPG", "a", "pre"],
    ["Asa Supa Dupa Luv.jpeg", "a", "supa"],
    ["asa-really-like-you-2026.png", "a", "like26"],
  ]) {
    const match = matchAvatarFilename(filename, members, eras);
    assert.deepEqual([match?.member.id, match?.era.id], [member, era]);
  }
});

test("unrecognized and ambiguous filenames remain unassigned", () => {
  for (const filename of ["nobody-choom.jpg", "asa-unknown.webp", "asa-sheesh.svg", "chiquita-choom (1).jpg"]) {
    assert.equal(matchAvatarFilename(filename, members, eras), null);
  }
  const ambiguous = [{ id: "x", slug: "concert-1", name: "CONCERT" }, { id: "y", slug: "concert-2", name: "CONCERT" }];
  assert.equal(matchAvatarFilename("asa-concert.jpg", members, ambiguous), null);
});
