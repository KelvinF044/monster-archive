import assert from "node:assert/strict";
import { test } from "node:test";
import { isMissingThumbnail, thumbnailSources } from "../src/lib/watch/thumbnails.ts";
import { filterFromParams, orderFromParams, paramsFromFilter } from "../src/lib/watch/video-filters.ts";

const era = (id, slug, release = null) => ({ id, slug, name: slug.toUpperCase(), display_order: 1, is_active: true, release });
const drip = { id: "r1", name: "DRIP (1st Album)" };
const eras = [era("e1", "drip", drip), era("e2", "clik-clak", drip), era("e3", "sheesh")];
const read = (query) => new URLSearchParams(query);

test("the address opens the same era or album", () => {
  assert.deepEqual(filterFromParams(read("era=sheesh"), eras), { type: "campaign", id: "e3" });
  assert.deepEqual(filterFromParams(read("album=drip-1st-album"), eras), { type: "release", id: "r1" });
  assert.equal(filterFromParams(read(""), eras), null);
  assert.equal(filterFromParams(read("era=unknown&album=other"), eras), null);
});

test("every filter survives a round trip through the address", () => {
  for (const filter of [{ type: "campaign", id: "e2" }, { type: "release", id: "r1" }, null]) {
    const query = new URLSearchParams(Object.entries(paramsFromFilter(filter, eras)).filter(([, value]) => value));
    assert.deepEqual(filterFromParams(query, eras), filter);
  }
});

test("only the known order value changes the order", () => {
  assert.equal(orderFromParams(read("ordem=antigos")), "oldest");
  assert.equal(orderFromParams(read("ordem=x")), "newest");
});

test("covers offer every size, with a JPEG to fall back to", () => {
  const [set, jpeg] = thumbnailSources("abcDEF12345");
  assert.equal(set.srcSet.split(", ").length, 4);
  assert.match(set.srcSet, /mqdefault\.webp 320w/);
  assert.equal(jpeg.src, "https://i.ytimg.com/vi/abcDEF12345/hqdefault.jpg");
  assert.equal(thumbnailSources("abcDEF12345", "https://i.ytimg.com/vi/abcDEF12345/maxresdefault.jpg").length, 2);
  assert.equal(thumbnailSources("abcDEF12345", "https://example.com/cover.jpg")[0].src, "https://example.com/cover.jpg");
  assert.deepEqual(thumbnailSources(""), []);
});

test("YouTube's tiny gray placeholder counts as missing", () => {
  // 120 px file offered as 480w or 1280w in a 170 px box.
  assert.ok(isMissingThumbnail(43, 170));
  assert.ok(isMissingThumbnail(16, 170));
  assert.ok(!isMissingThumbnail(170, 170));
  assert.ok(!isMissingThumbnail(0, 170));
});
