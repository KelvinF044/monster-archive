import assert from "node:assert/strict";
import test from "node:test";
import { allowedFandomPhoto, fandomGalleries, parsePromotionalGallery } from "../src/lib/admin/avatars/gallery.ts";
import { countAvatarImports } from "../src/lib/admin/avatars/sync.ts";

const eras = [
  ["pre-debut", "PRE-DEBUT"],
  ["sheesh", "SHEESH"],
  ["batter-up", "BATTER UP"],
  ["drip", "DRIP"],
  ["choom", "CHOOM"],
  ["really-like-you", "REALLY LIKE YOU"],
  ["really-like-you-2026", "REALLY LIKE YOU (2026)"],
].map(([slug, name]) => ({ id: slug, slug, name }));

function entry(caption, filename, imageHost = "static.wikia.nocookie.net") {
  return `<div class="wikia-gallery-item"><div class="thumb">
    <a class="image lightbox" href="/wiki/File:${filename}.png"><img alt='${caption}'
      src="data:image/gif;base64,placeholder"
      data-src="https://${imageHost}/kpop/images/a/a0/${filename}.png/revision/latest/scale-to-width-down/150?cb=1">
    </a></div></div>`;
}

test("only promotional entries count and the first photo wins in gallery order", () => {
  const html = `<h2><span id="Promotional">Promotional</span></h2>
    <div class="wikia-gallery">
      ${entry("Profile photo (BABYMONSTER) (1)", "pre-debut-1")}
      ${entry("Profile photo (BABYMONSTER) (2)", "pre-debut-2")}
      ${entry('"Batter Up" (1)', "visual-photo-2")}
      ${entry('"Batter Up" (2)', "visual-photo-1")}
      ${entry("BABYMONS7ER (1)", "babymons7er")}
      ${entry("BABYMONSTER Fan Concert", "fan-concert")}
      ${entry("BABYMONSTER 2nd Anniversary", "anniversary")}
      ${entry("BABYMONSTER World Tour [Choom]", "tour")}
      ${entry('"Really Like You (2026)" (1)', "really-like-you-2026")}
    </div>
    <h2>Pictorial</h2><div>${entry('"Choom" (1)', "unrelated-photo")}</div>`;
  const photos = parsePromotionalGallery(html, fandomGalleries.chiquita, eras);
  assert.deepEqual(photos.map(photo => photo.eraId), ["pre-debut", "batter-up", "sheesh", "really-like-you-2026"]);
  assert.ok(photos[1].sourceUrl.endsWith("/wiki/File:visual-photo-2.png"));
  assert.ok(photos[1].imageUrl.includes("/scale-to-width-down/800?cb=1"));
});

test("members get choices only for their own photos and an unavailable first photo is skipped", () => {
  const html = `<div class="mw-heading"><h2 id="Promotional">Promotional</h2></div>
    <div>
      ${entry('Drip (1)', "first", "example.com")}
      ${entry('Drip (2)', "second")}
      ${entry("BABYMONS7ER", "sheesh")}
    </div><div class="mw-heading"><h2>SNS</h2></div><div>${entry("Choom", "choom")}</div>`;
  const photos = parsePromotionalGallery(html, fandomGalleries.rami, eras);
  assert.deepEqual(photos.map(photo => photo.eraId), ["sheesh"]);
  assert.equal(Object.keys(fandomGalleries).length, 7);
});

test("the importer accepts only source pages and images from the configured wiki", () => {
  const photo = "https://static.wikia.nocookie.net/kpop/images/a/a8/portrait.png";
  const source = "https://kpop.fandom.com/wiki/File:Portrait.png";
  assert.equal(allowedFandomPhoto(photo, source), true);
  assert.equal(allowedFandomPhoto(photo, "/wiki/File:Portrait.png"), false);
  assert.equal(allowedFandomPhoto(photo, "https://kpop.fandom.com/wiki/Media"), false);
  assert.equal(allowedFandomPhoto("https://static.wikia.nocookie.net/other/images/portrait.png", source), false);
  assert.equal(allowedFandomPhoto("https://static.wikia.nocookie.net.example.com/kpop/images/portrait.png", source), false);
});

test("an unavailable image or gallery item does not cancel the rest of an import", async () => {
  const results = await Promise.allSettled([
    Promise.resolve("saved"),
    Promise.resolve("existing"),
    Promise.resolve("duplicate"),
    Promise.resolve("imageUnavailable"),
    Promise.reject(new Error("unexpected storage error")),
  ]);
  assert.deepEqual(countAvatarImports(results), { added: 1, duplicates: 2, failed: 2 });
});
