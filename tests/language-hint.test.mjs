import assert from "node:assert/strict";
import test from "node:test";

import { offeredLang } from "../src/lib/i18n/hint.ts";

test("offers the first browser language that the site has", () => {
  assert.equal(offeredLang(["pt-BR", "en-US"], "en"), "pt-BR");
  assert.equal(offeredLang(["pt-PT"], "en"), "pt-BR");
  assert.equal(offeredLang(["ja-JP", "en"], "en"), "ja");
  assert.equal(offeredLang(["ko"], "ja"), "ko");
  assert.equal(offeredLang(["en-GB"], "pt-BR"), "en");
});

test("stays quiet when the page is already in that language or the site does not have it", () => {
  assert.equal(offeredLang(["pt-BR", "en"], "pt-BR"), null);
  assert.equal(offeredLang(["es-MX", "en-US"], "en"), null);
  assert.equal(offeredLang(["th"], "en"), null);
  assert.equal(offeredLang([], "en"), null);
});
