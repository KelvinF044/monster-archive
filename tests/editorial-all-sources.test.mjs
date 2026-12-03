import assert from "node:assert/strict";
import { test } from "node:test";
import { newsSearchJobs, searchAllNews } from "../src/lib/admin/editorial/discovery-batch.ts";
import { parseBillboardArchive, pressArchiveUrl } from "../src/lib/admin/editorial/press-archive.ts";
import { discoveryUrlAliases } from "../src/lib/admin/editorial/publishers.ts";

test("Billboard Brasil discovery keeps the original time and matches Portuguese stories", () => {
  const url = new URL(pressArchiveUrl("billboard-br", 2));
  assert.equal(url.hostname, "billboard.com.br");
  assert.equal(url.searchParams.get("search"), "BABYMONSTER");
  assert.equal(url.searchParams.get("page"), "2");

  const article = {
    id: 28, date_gmt: "2026-12-02T15:11:49", link: "https://www.billboard.com.br/babymonster-show-brasil-2027-ingressos",
    title: { rendered: "BABYMONSTER em S&atilde;o Paulo" },
    excerpt: { rendered: "<p>Notícia sobre a nova etapa da turnê.</p>" },
  };
  const items = parseBillboardArchive([article,
    { ...article, id: 29, link: "https://example.com/babymonster" },
    { ...article, id: 30, title: { rendered: "Outro grupo" } },
  ]);
  assert.equal(items.length, 1);
  assert.equal(items[0].original_title, "BABYMONSTER em São Paulo");
  assert.equal(items[0].original_language, "pt-BR");
  assert.equal(items[0].source_published_at, "2026-12-02T15:11:49.000Z");
  assert.equal(items[0].source_url, "https://billboard.com.br/babymonster-show-brasil-2027-ingressos/");
  assert(discoveryUrlAliases(items[0].canonical_url).includes(article.link));
  assert.throws(() => parseBillboardArchive({}), /Unrecognized/);
});

const source = (id, name, homepage_url, props = {}) => ({
  id, name, homepage_url, source_kind: "trusted_press", is_active: true,
  discovery_method: "rss", feed_url: homepage_url + "feed/", ...props,
});
const sources = [
  source("herald", "The Korea Herald", "https://koreaherald.com/"),
  source("times", "The Korea Times", "https://koreatimes.co.kr/", { is_active: false }),
  source("extra", "Other active feed", "https://example.com/"),
  source("manual", "Manual source", "https://example.org/", { discovery_method: "manual" }),
];

test("all sources scans each active built-in or feed once and opts into X", () => {
  assert.deepEqual(newsSearchJobs(sources, false).map(job => [job.provider, job.sourceId]), [
    ["yg", undefined], ["korea-herald", undefined], ["billboard-br", undefined], ["rss", "extra"],
  ]);
  assert(newsSearchJobs(sources, true).some(job => job.provider === "x"));
});

test("all sources preserves successes and reports an unavailable source", async () => {
  const result = await searchAllNews(sources, false, async ({ provider }) => {
    if (provider === "korea-herald") throw new Error("Unavailable");
    return { added: 2, duplicates: 1, matches: 3, truncated: provider === "yg" };
  });
  assert.deepEqual(result, { scope: "all", added: 6, duplicates: 3, matches: 9, truncated: true, failures: 0, failedSources: ["The Korea Herald"] });
});
