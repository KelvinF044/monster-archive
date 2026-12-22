import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { asianNumbers, BATCH_CHARS, BATCH_ITEMS, englishNumbers, protectedNames, readTranslations, translationBatches, translationProblems, translationRequest } from "../src/lib/translations/model.ts";

const SOURCE = "BABYMONSTER's official YouTube channel passed 10 billion views on September 3, 2026, with \"SHEESH\" (410 million) and \"BATTER UP\" (340 million) as the most-viewed videos.";
const KO = "BABYMONSTER 공식 유튜브 채널이 2026년 9월 3일 누적 100억 뷰를 넘었습니다. 가장 많이 본 영상은 “SHEESH”(4억 1,000만)와 “BATTER UP”(3억 4,000만)입니다.";
const JA = "BABYMONSTERの公式YouTubeチャンネルが2026年9月3日に総再生回数100億回を突破しました。最も再生された動画は「SHEESH」（4億1000万回）と「BATTER UP」（3億4,000万回）です。";

test("a faithful translation passes", () => {
  assert.deepEqual(translationProblems("ko", SOURCE, KO), []);
  assert.deepEqual(translationProblems("ja", SOURCE, JA), []);
});

test("wrong or missing names, numbers and dates are refused", () => {
  assert.deepEqual(translationProblems("ko", SOURCE, KO.replace("100억", "10억")), ["numbers:10000000000", "extra:1000000000"]);
  assert.deepEqual(translationProblems("ko", SOURCE, KO.replace("9월 3일", "9월 13일")), ["numbers:3", "extra:13"]);
  assert.deepEqual(translationProblems("ko", SOURCE, KO.replace("9월", "8월")), ["numbers:9", "extra:8"]);
  assert.deepEqual(translationProblems("ko", SOURCE, KO.replace("BATTER UP", "배터 업")), ["names:BATTER UP"]);
  assert.deepEqual(translationProblems("ja", SOURCE, JA.replace("BABYMONSTER", "ベビーモンスター")), ["names:BABYMONSTER"]);
});

test("a name with a letter the English text does not have is refused", () => {
  const source = "BABYMONSTER brings the CHOOM world tour to ASIAWORLD-ARENA in HONG KONG.";
  assert.deepEqual(translationProblems("ja", source, "BABYMONSTERがCHOOMワールドツアーで香港のASİAWORLD-ARENAに登場します。"), ["letters:İ"]);
  assert.deepEqual(translationProblems("ja", source, "BABYMONSTERがCHOOMワールドツアーで香港のASIAWORLD-ARENAに登場します。"), []);
  // The multiplication sign of a collaboration is not a letter, and accents of the English text stay.
  assert.deepEqual(translationProblems("ja", "BABYMONSTER with FIFA in São Paulo", "BABYMONSTER × FIFA、São Pauloで"), []);
});

test("the wrong language, English leftovers and cut texts are refused", () => {
  assert.ok(translationProblems("ko", SOURCE, JA).includes("language"));
  assert.ok(translationProblems("ja", SOURCE, KO).includes("language"));
  assert.ok(translationProblems("ko", SOURCE, SOURCE).includes("language"));
  assert.ok(translationProblems("ko", SOURCE, `${KO} The most viewed videos were released with great success.`).includes("english"));
  assert.ok(translationProblems("ko", "First paragraph of the article about the group.\n\nSecond paragraph of the article about the tour.", "그룹에 대한 기사의 첫 번째 문단과 투어에 대한 두 번째 문단입니다. 하나로 합쳐졌습니다.").includes("paragraphs"));
  assert.deepEqual(translationProblems("ko", SOURCE, " "), ["empty"]);
});

test("a title made only of names may stay as it is", () => {
  assert.deepEqual(translationProblems("ja", "BABYMONSTER — SUMMER SONIC 2026 @TOKYO", "BABYMONSTER — SUMMER SONIC 2026 @TOKYO"), []);
  assert.deepEqual(translationProblems("ja", "Concerts and festivals", "Concerts and festivals"), ["language"]);
});

test("numbers in Korean and Japanese units", () => {
  assert.deepEqual([...asianNumbers("1억 5,000만 뷰")], [150_000_000]);
  assert.deepEqual([...asianNumbers("4억1000万")], [410_000_000]);
  assert.deepEqual([...asianNumbers("1,340만 명, 9만 명, 5천만")], [13_400_000, 90_000, 50_000_000]);
  assert.deepEqual([...asianNumbers("２０２６年１２月")], [2026, 12]);
  assert.deepEqual([...asianNumbers("4.1억")], [410_000_000]);
});

test("numbers of an English text", () => {
  assert.deepEqual([...englishNumbers("sold 13.4 million in May 2027").needed].sort((a, b) => a - b), [5, 2027, 13_400_000]);
  // The verb "may" is not the month, and "3 p.m." can become 15:00.
  assert.ok(!englishNumbers("The tour may continue").needed.has(5));
  assert.ok(englishNumbers("sale opened at 3 p.m. today").allowed.has(15));
  assert.ok(englishNumbers("their second world tour").allowed.has(2));
});

test("song names that are also ordinary words count only between quotes", () => {
  assert.deepEqual(protectedNames("A ghost of the past and YG's plans"), ["YG"]);
  assert.ok(protectedNames("their song \"Ghost\" in Japan").includes("Ghost"));
  assert.ok(protectedNames("the \"춤 (CHOOM)\" world tour").includes("CHOOM"));
  assert.ok(protectedNames("Babymonster in Seoul").includes("BABYMONSTER"));
});

test("requests stay small and keep the languages apart", () => {
  const item = (lang, source) => ({ lang, kind: "news", field: "body", page: "/news/a", source, attempts: 0, problems: [] });
  const batches = translationBatches([...Array.from({ length: 20 }, (_, i) => item("ko", `Text ${i}`)), item("ja", "x".repeat(5000)), item("ja", "Short")]);
  for (const batch of batches) {
    assert.equal(new Set(batch.map((text) => text.lang)).size, 1);
    assert.ok(batch.length <= BATCH_ITEMS);
    assert.ok(batch.length === 1 || batch.reduce((total, text) => total + text.source.length, 0) <= BATCH_CHARS);
  }
  assert.equal(batches.flat().length, 22);
  const request = translationRequest([{ ...item("ko", SOURCE), problems: ["names:SHEESH"] }]);
  assert.match(request.messages[0].content, /SHEESH, BATTER UP|BATTER UP, SHEESH/);
  assert.match(request.messages[1].content, /refused: names:SHEESH/);
});

test("the answer of the model is read by position and a broken one is refused", () => {
  const answer = (content) => ({ choices: [{ message: { content } }] });
  assert.deepEqual(readTranslations(answer('{"items":[{"id":1,"text":" 둘 "},{"id":0,"text":"하나"},{"id":9,"text":"x"}]}'), 3), ["하나", "둘", null]);
  assert.deepEqual(readTranslations(answer('```json\n{"items":[{"id":0,"text":"하나"}]}\n```'), 1), ["하나"]);
  assert.equal(readTranslations(answer("sorry"), 1), null);
  assert.equal(readTranslations(null, 1), null);
});

test("the first translations are complete and have no repeated or empty text", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261222181000_content_translations_first_texts.sql", import.meta.url), "utf8");
  const rows = [...sql.matchAll(/^ {2}\('([0-9a-f]{8})', '((?:[^']|'')+)', '((?:[^']|'')+)'\),?$/gm)];
  assert.ok(rows.length > 150);
  assert.equal(new Set(rows.map((row) => row[1])).size, rows.length);
  // A paragraph break makes a row use more than one line, so count the hashes too.
  const hashes = [...sql.matchAll(/^ {2}\('[0-9a-f]{8}', '/gm)].length;
  assert.ok(hashes >= rows.length);
  for (const [, , ko, ja] of rows) {
    assert.doesNotMatch(ko, /[\u3041-\u3096\u30a1-\u30fa]/);
    assert.doesNotMatch(ja.replaceAll("춤", ""), /[\uac00-\ud7a3]/);
  }
});
