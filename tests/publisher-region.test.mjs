import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Billboard Brasil refuses (HTTP 403) requests from Vercel's São Paulo region,
// the project default. Every route that searches publishers must stay in iad1.
const routes = [
  "src/app/api/cron/discover-content/route.ts",
  "src/app/api/admin/automation/run/route.ts",
  "src/app/api/admin/editorial/discover/route.ts",
];

test("routes that search news publishers run outside gru1", () => {
  for (const route of routes) {
    const source = readFileSync(new URL("../" + route, import.meta.url), "utf8");
    assert.match(source, /^export const preferredRegion = "iad1";$/m, route);
  }
});

test("the editorial route no longer searches publishers itself", () => {
  const source = readFileSync(new URL("../src/app/api/admin/editorial/route.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /discoverNews|"discover_news"/);
});
