import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../src/", import.meta.url);
const files = readdirSync(root, { recursive: true })
  .map((file) => String(file).replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".tsx") && !/(^|\/)(admin|Admin|monster-stage)/.test(file))
  .map((file) => ({ file, text: readFileSync(new URL(file, root), "utf8") }));

test("public pages use the site's icons, not emoji", () => {
  // Emoji are fine where they are part of what is said: reactions, happy messages, shared results.
  const allowed = {
    "components/Icon.tsx": /./u, "components/VideoReactions.tsx": /[💜🔥😭]/u, "components/MemberProfile.tsx": /🎉/u,
    "components/app/NotifyPrompt.tsx": /🔔/u, "components/shows/GuideChecklist.tsx": /💜/u, "components/start/EssentialVideos.tsx": /💜/u,
    "components/shows/ShowGuideView.tsx": /[🎶🎒🎧]/u, "app/games/daily-archive/share.tsx": /[🟩🟥]/u,
  };
  const found = files.flatMap(({ file, text }) => (text.match(/[\u{1F000}-\u{1FAFF}\u23F0-\u23F3]/gu) ?? [])
    .filter((emoji) => !allowed[file]?.test(emoji)).map((emoji) => `${file} ${emoji}`));
  assert.deepEqual(found, []);
});

test("no text smaller than 11px on public pages", () => {
  const small = files.flatMap(({ file, text }) => (text.match(/text-\[(?:[1-9]|10)(?:\.\d+)?px\]/g) ?? []).map((size) => `${file} ${size}`));
  assert.deepEqual(small, []);
});
