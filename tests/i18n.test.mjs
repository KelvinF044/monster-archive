import assert from "node:assert/strict";
import test from "node:test";

import { siteTexts } from "../scripts/i18n-texts.mjs";
import { baseLocale, isBeta, isLang, langFromQuery, LANGUAGES } from "../src/lib/i18n/config.ts";
import { createTranslate, ENGLISH, PORTUGUESE, pickMessages } from "../src/lib/i18n/translate.ts";
import ja from "../src/lib/i18n/tables/ja.ts";
import ko from "../src/lib/i18n/tables/ko.ts";
import { hintText } from "../src/app/games/daily-archive/hint-text.ts";

const { texts, problems } = siteTexts();
const tables = { ko, ja };
const marks = (text) => (text.match(/\{\w+\}|\[(?:\w+:)?/g) ?? []).sort().join(" ");
const NAMES = ["RUKA", "PHARITA", "ASA", "AHYEON", "RAMI", "RORA", "CHIQUITA", "BABYMONSTER", "MONSTIEZ", "YG", "HARAM", "Monster Archive", "Daily Archive", "Spotify", "YouTube", "BATTER UP", "SHEESH", "DRIP", "WE GO UP", "CHOOM"];

test("every text of the site can be read by the translation list", () => {
  assert.deepEqual(problems, []);
  assert.ok(texts.size > 1000);
});

for (const [lang, table] of Object.entries(tables)) {
  test(`${lang}: every text has a translation, and none is left over`, () => {
    // Failing here? Run: node scripts/i18n-texts.mjs
    assert.deepEqual([...texts.keys()].filter((text) => !table[text]), []);
    assert.deepEqual(Object.keys(table).filter((text) => !texts.has(text)), []);
  });

  test(`${lang}: values, icons and names stay as in the English text`, () => {
    const wrong = [];
    for (const [english, text] of Object.entries(table)) {
      if (marks(text) !== marks(english)) wrong.push(`values: ${english} -> ${text}`);
      for (const name of NAMES) {
        if (new RegExp(`(?<![A-Za-z])${name}(?![A-Za-z])`).test(english) && !text.includes(name)) wrong.push(`${name}: ${english} -> ${text}`);
      }
    }
    assert.deepEqual(wrong, []);
  });
}

test("Korean has no Japanese letters and the other way around", () => {
  const korean = Object.entries(ko).filter(([, text]) => /[\u3041-\u3096\u30a1-\u30fa]/.test(text.replace(/「見える子ちゃん」/g, "")));
  const japanese = Object.entries(ja).filter(([, text]) => /[\uac00-\ud7a3]/.test(text.replace(/춤|김아사/g, "")));
  assert.deepEqual([korean, japanese], [[], []]);
});

test("languages: codes, base language and links", () => {
  assert.deepEqual(LANGUAGES.map((item) => item.code), ["en", "pt-BR", "ko", "ja"]);
  assert.equal(baseLocale("ko"), "en");
  assert.equal(baseLocale("pt-BR"), "pt-BR");
  assert.ok(isBeta("ja") && !isBeta("en"));
  assert.ok(isLang("ko") && !isLang("fr"));
  assert.equal(langFromQuery("ja"), "ja");
  assert.equal(langFromQuery("pt"), "pt-BR");
  assert.equal(langFromQuery("xx"), null);
});

test("translator: Portuguese, English, Korean and what has no translation yet", () => {
  const t = createTranslate("ko", { "{count} days": "{count}일", Home: "홈" });
  assert.equal(PORTUGUESE("{count} dias", "{count} days", { count: 3 }), "3 dias");
  assert.equal(ENGLISH("{count} dias", "{count} days", { count: 3 }), "3 days");
  assert.equal(t("{count} dias", "{count} days", { count: 3 }), "3일");
  assert.equal(t("Sem tradução", "Not translated"), "Not translated");
  assert.equal(t.pick({ pt: "Início", en: "Home" }), "홈");
  assert.equal(t.pick({ pt: "Só em português", en: null }), "Só em português");
  assert.equal(PORTUGUESE.pick({ pt: null, en: "Home" }), "Home");
});

test("translator: whole dictionaries, with functions", () => {
  const t = createTranslate("ko", { "1 video": "영상 1개", "{0} videos": "영상 {0}개", Close: "닫기" });
  const english = { close: "Close", videos: (n) => (n === 1 ? "1 video" : `${n} videos`), other: "Other" };
  const text = t.all(english);
  assert.equal(text.close, "닫기");
  assert.equal(text.videos(1), "영상 1개");
  assert.equal(text.videos(12), "영상 12개");
  assert.equal(text.other, "Other");
  assert.equal(ENGLISH.all(english), english);
  assert.equal(pickMessages(PORTUGUESE, english, { close: "Fechar" }).close, "Fechar");
  assert.equal(pickMessages("en", english, { close: "Fechar" }), english);
});

test("daily clues are rebuilt in Korean; a clue written by hand stays in English", () => {
  const t = createTranslate("ko", ko);
  const hint = (en) => hintText({ "pt-BR": "x", en }, t);
  assert.equal(hint("It came out in April 2024."), "2024년 4월에 공개됐어요.");
  assert.equal(hint("It's from 2024."), "2024년 영상이에요.");
  assert.equal(hint("It's from the WE GO UP era."), "WE GO UP 시대의 영상이에요.");
  assert.equal(hint("RUKA wears red."), "RUKA wears red.");
  assert.equal(hintText({ "pt-BR": "É de 2024.", en: "It's from 2024." }, PORTUGUESE), "É de 2024.");
});
