import assert from "node:assert/strict";
import test from "node:test";
import { avatarFileExtension, avatarObjectPath, avatarUploadLimit } from "../src/lib/admin/avatars/files.ts";

test("manual uploads check raster content and the existing Storage size limit", () => {
  const bytes = new Uint8Array(avatarUploadLimit);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(avatarFileExtension(bytes), "png");
  assert.equal(avatarFileExtension(bytes.subarray(0, 15)), null);
  assert.equal(avatarFileExtension(new Uint8Array(avatarUploadLimit + 1)), null);
  assert.equal(avatarFileExtension(Buffer.from('<svg height="96"></svg>')), null);
  assert.equal(avatarFileExtension(Buffer.from('RIFFabcdWEBPefgh')), "webp");
  assert.equal(avatarFileExtension(Buffer.from([255, 216, 255, ...Array(13).fill(0)])), "jpg");
});

test("manual uploads use immutable catalog paths scoped to supported images", () => {
  assert.equal(avatarObjectPath.test(`avatars/catalog/${"0".repeat(32)}.jpg`), true);
  assert.equal(avatarObjectPath.test(`members/${"0".repeat(32)}.jpg`), false);
  assert.equal(avatarObjectPath.test(`avatars/catalog/${"0".repeat(32)}.svg`), false);
});
