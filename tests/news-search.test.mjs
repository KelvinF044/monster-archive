import assert from "node:assert/strict";
import { test } from "node:test";
import { archiveReason } from "../src/lib/admin/editorial/auto-archive.ts";
import { isNewsSearch, parseNewsSearch } from "../src/lib/admin/editorial/bing-news.ts";
import { isOutletHomepage, outletFor } from "../src/lib/admin/editorial/search-outlets.ts";

const FEED = "https://www.bing.com/news/search?q=BABYMONSTER&format=rss&setlang=ko&cc=KR";
const NOW = new Date("2026-12-21T12:00:00Z");

const item = ({ title, url, source = "News", date = "Sun, 20 Dec 2026 10:00:00 GMT" }) => `<item><title>${title}</title>
  <link>http://www.bing.com/news/apiclick.aspx?ref=FexRss&amp;aid=&amp;url=${encodeURIComponent(url)}&amp;c=1</link>
  <description>Texto</description><pubDate>${date}</pubDate><News:Source>${source}</News:Source></item>`;
const feed = (...items) => `<?xml version="1.0"?><rss version="2.0" xmlns:News="https://www.bing.com/news/search"><channel><title>x</title>${items.join("")}</channel></rss>`;

test("only newsrooms on the list are accepted, each credited by its own name", () => {
  assert.equal(outletFor("https://www.yna.co.kr/view/AKR1").name, "Yonhap News");
  assert.equal(outletFor("https://k-odyssey.osen.co.kr/article/1").name, "OSEN");
  assert.equal(outletFor("https://notosen.co.kr/article/1"), null);
  assert.equal(outletFor("https://example.com/babymonster"), null);
  assert.equal(outletFor("javascript:alert(1)"), null);
  assert.equal(outletFor("not a link"), null);
});

test("MSN copies are credited to the newsroom that wrote them", () => {
  const link = "https://www.msn.com/ja-jp/entertainment/news/ar-1";
  assert.equal(outletFor(link, "Kstyle on MSN").name, "Kstyle");
  assert.equal(outletFor(link, "Blog on MSN"), null);
  assert.equal(outletFor(link), null);
});

test("a newsroom is recognized with or without www", () => {
  assert.ok(isOutletHomepage(outletFor("https://www.soompi.com/article/1"), "https://soompi.com/"));
  assert.ok(!isOutletHomepage(outletFor("https://www.soompi.com/article/1"), "https://www.nme.com/"));
  assert.equal(outletFor("https://sports.khan.co.kr/article/1").homepage, "https://sports.khan.co.kr/");
});

test("search feeds are told apart from a publisher's own feed", () => {
  assert.ok(isNewsSearch(FEED));
  assert.ok(!isNewsSearch("https://www.soompi.com/feed"));
  assert.ok(!isNewsSearch("https://www.bing.com/news"));
  assert.ok(!isNewsSearch("nothing"));
});

test("a search keeps recent stories about the group and drops the rest", () => {
  const found = parseNewsSearch(feed(
    item({ title: "베이비몬스터, 새 앨범 발표", url: "https://www.yna.co.kr/view/1" }),
    item({ title: "BABYMONSTER antiga", url: "https://www.yna.co.kr/view/2", date: "Tue, 01 Dec 2026 10:00:00 GMT" }),
    item({ title: "YG shares rise", url: "https://www.yna.co.kr/view/3" }),
    item({ title: "BABYMONSTER on a blog", url: "https://example.com/4" }),
  ), FEED, NOW);
  assert.deepEqual(found.map(({ item: news, outlet }) => [news.source_url, outlet.name]), [["https://www.yna.co.kr/view/1", "Yonhap News"]]);
  assert.equal(found[0].item.original_language, "ko");
  assert.equal(found[0].item.external_id, null);
});

test("the language comes from the title, not from the search that found it", () => {
  const found = parseNewsSearch(feed(
    item({ title: "BABYMONSTER Sells Out Added Show", url: "https://www.yna.co.kr/view/1" }),
    item({ title: "BABYMONSTER、公式キャラクター誕生", url: "https://www.yna.co.kr/view/2" }),
    item({ title: "베이비몬스터 컴백", url: "https://www.yna.co.kr/view/3" }),
  ), FEED, NOW);
  assert.deepEqual(found.map(({ item: news }) => news.original_language), ["en", "ja", "ko"]);
});

test("news leaves the queue after 14 days, or 3 when the title is not about the group", () => {
  const waiting = (title, days) => archiveReason({ original_title: title, created_at: new Date(NOW - days * 86_400_000).toISOString() }, NOW);
  assert.equal(waiting("BABYMONSTER announces tour", 13), null);
  assert.equal(waiting("BABYMONSTER announces tour", 15), "stale");
  assert.equal(waiting("베이비몬스터 컴백", 4), null);
  assert.equal(waiting("YG stock falls", 2), null);
  assert.equal(waiting("YG stock falls", 4), "off_topic");
});
