import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { photoUrl, photoWidths, readPhotoPath } from "../src/lib/app/site-photos.ts";

const base = "https://abcproject.supabase.co/storage/v1/object/public/archive-images/";

test("a stored photo is served by the site in the asked width", () => {
  assert.equal(photoUrl(`${base}member/ruka-1.jpg`, 640), "/photo/640/abcproject/member/ruka-1.jpg");
  assert.equal(photoUrl("/games/bg/city.webp", 640), "/games/bg/city.webp");
  assert.equal(photoUrl("https://example.com/a.jpg", 640), "https://example.com/a.jpg");
});

test("the address leads back to the same photo", () => {
  assert.deepEqual(readPhotoPath("640", ["abcproject", "member", "ruka-1.jpg"], ["abcproject"]), { width: 640, source: `${base}member/ruka-1.jpg` });
});

test("other widths, projects and paths are refused", () => {
  assert.equal(readPhotoPath("641", ["abcproject", "a.jpg"], ["abcproject"]), null);
  assert.equal(readPhotoPath("640", ["other", "a.jpg"], ["abcproject"]), null);
  assert.equal(readPhotoPath("640", ["abcproject", "..", "secret", "a.jpg"], ["abcproject"]), null);
  assert.equal(readPhotoPath("640", ["abcproject", "a.jpg?x=1"], ["abcproject"]), null);
  assert.equal(readPhotoPath("640", ["abcproject"], ["abcproject"]), null);
});

test("the widths match the ones in next.config.ts", () => {
  const config = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  const read = (name) => config.match(new RegExp(`${name}: \\[([^\\]]+)\\]`))[1].split(",").map(Number);
  assert.deepEqual([...read("imageSizes"), ...read("deviceSizes")], photoWidths);
});
