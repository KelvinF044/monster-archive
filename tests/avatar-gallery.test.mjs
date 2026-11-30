import assert from "node:assert/strict";
import test from "node:test";
import {
  isYgLifeAvatarPost, readYgLifePortraitImage, readYgLifeVisualPosts, selectYgLifeAvatars, ygLifeAvatarPage,
} from "../src/lib/admin/avatars/gallery.ts";
import { countAvatarImports } from "../src/lib/admin/avatars/sync.ts";

const archive = ygLifeAvatarPage(1);
const eras = ["pre-debut", "batter-up", "sheesh", "drip", "choom", "moon"]
  .map((slug) => ({ id: slug, slug, name: slug.replaceAll("-", " ").toUpperCase() }));
const members = ["asa", "chiquita", "rami"]
  .map((slug) => ({ id: slug, slug, name: slug.toUpperCase() }));

function card(id, title, date = "2024.03.13") {
  return `<div class="blog-post">
    <div class="post-thumb"><img src="/wp-content/uploads/2024/03/archive-landscape.jpg"></div>
    <h3 class="post-title"><a href="/archives/${id}?lang=en">${title}</a></h3>
    <div class="post-meta">${date} 00:00 am</div>
  </div>`;
}

test("YG LIFE image archive matches only named individual Visual Photos to known eras", () => {
  const html = '<div class="archive-count">(267)</div>' + [
    card(1, "[BABYMONS7ER] VISUAL&nbsp;PHOTO | ASA"),
    card(2, "[BABYMONS7ER] VISUAL PHOTO | ASA"),
    card(3, "BABYMONSTER – VISUAL PHOTO | CHIQUITA", "2023.11.13"),
    card(4, "BABYMONSTER – VISUAL PHOTO | RAMI", "2024.01.04"),
    card(5, "[춤 (CHOOM)] ‘MOON’ VISUAL PHOTO | CHIQUITA"),
    card(6, "[춤 (CHOOM)] VISUAL PHOTO | ASA"),
    card(7, "[춤 (CHOOM)] ‘UNREGISTERED SONG’ VISUAL PHOTO | RAMI"),
    card(8, "[DRIP] VISUAL POSTER"),
    card(9, "2026 WORLD TOUR [CHOOM] VISUAL PHOTO | RAMI"),
    card(10, "[DRIP] VISUAL PHOTO"),
    card(11, "[DRIP] VISUAL PHOTO | SOMEONE"),
  ].join("");
  const listing = readYgLifeVisualPosts(html, archive);
  assert.equal(listing.total, 267);
  assert.equal(listing.pageSize, 11);
  const chosen = selectYgLifeAvatars(listing.posts, members, eras);
  assert.deepEqual(chosen.map(photo => [photo.memberId, photo.eraId, new URL(photo.sourceUrl).pathname]), [
    ["asa", "sheesh", "/archives/1"],
    ["chiquita", "batter-up", "/archives/3"],
    ["chiquita", "moon", "/archives/5"],
    ["asa", "choom", "/archives/6"],
  ]);
  assert.equal(ygLifeAvatarPage(12), "https://yg-life.com/archive/page/12?format=image&tag=babymonster&lang=en");
});

test("YG LIFE takes the portrait from the publication and rejects unrelated image sources", () => {
  const url = "https://yg-life.com/archives/187281?lang=en";
  const html = `<meta property="og:image" content="/wp-content/uploads/2024/03/landscape.jpg">
    <div class="single-title"><h1>[BABYMONS7ER] VISUAL&nbsp;PHOTO | ASA</h1><div>Tweet 2024-03-13</div></div>
    <div class="single-content">
      <img src="https://other.test/wp-content/uploads/2024/03/portrait.jpg">
      <img src="/wp-content/uploads/2024/03/portrait.jpg" srcset="/wp-content/uploads/2024/03/portrait-768.jpg 768w, /wp-content/uploads/2024/03/portrait-full.jpg 2500w">
    </div>`;
  assert.equal(readYgLifePortraitImage(html, url), "https://yg-life.com/wp-content/uploads/2024/03/portrait-768.jpg");
  assert.equal(readYgLifePortraitImage(html.replace("VISUAL&nbsp;PHOTO | ASA", "VISUAL PHOTO"), url), null);
  assert.equal(readYgLifePortraitImage(html, "https://other.test/archives/187281"), null);
  assert.equal(isYgLifeAvatarPost("/archives/187281"), false);
  assert.equal(isYgLifeAvatarPost("https://yg-life.com/archives/category/ygissue"), false);
});

test("an unavailable image does not cancel the rest of the import", async () => {
  const results = await Promise.allSettled([
    Promise.resolve("saved"),
    Promise.resolve("existing"),
    Promise.resolve("duplicate"),
    Promise.resolve("imageUnavailable"),
    Promise.reject(new Error("unexpected storage error")),
  ]);
  assert.deepEqual(countAvatarImports(results), { added: 1, duplicates: 2, failed: 2 });
});
