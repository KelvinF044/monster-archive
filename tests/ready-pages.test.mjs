import assert from "node:assert/strict";
import { test } from "node:test";

import { readyPath, readySeconds, readyTarget, sameForEveryone, worthKeeping } from "../src/lib/ready-pages.ts";

test("only pages that are the same for everybody are kept ready", () => {
  for (const path of ["/which-member", "/watch/music-videos/drip", "/songs/batter-up", "/discography", "/discography/drip", "/offline", "/watch", "/watch/music-videos", "/members", "/members/ruka", "/members/ruka/videos/variety", "/news/some-news"]) assert.ok(readySeconds(path), path);
  for (const path of ["/", "/account", "/admin", "/schedule", "/schedule/some-event", "/news", "/members/ruka/og", "/discography/og", "/discography/drip/og", "/news/some-news/og", "/watch/music-videos/drip/og", "/which-member/og", "/api/track", "/library"]) assert.equal(readySeconds(path), null, path);
});

test("a session or any choice of the visitor opens the page itself", () => {
  assert.equal(sameForEveryone([]), true);
  assert.equal(sameForEveryone(["monster_locale"]), true);
  for (const name of ["sb-abc-auth-token", "sb-abc-auth-token.0", "ma-season-off", "ma-season-card", "something-new"]) assert.equal(sameForEveryone(["monster_locale", name]), false, name);
});

test("the copy is made from the public address of the page", () => {
  assert.equal(readyPath("/which-member", "pt-BR"), "/ready/pt/which-member");
  assert.equal(readyPath("/which-member", "en"), "/ready/en/which-member");
  assert.equal(readyTarget("ja", ["watch", "music-videos", "drip"]).address, "/ja/watch/music-videos/drip");
  assert.equal(readyTarget("en", ["songs", "drip"]).address, "/songs/drip");
  assert.equal(readyTarget("pt", ["offline"]).address, "/offline");
  assert.equal(readyTarget("xx", ["which-member"]), null);
  assert.equal(readyTarget("pt", ["account"]), null);
});

test("a page that was not found or failed is not kept", () => {
  const page = (body) => `<html><body>${body}</body></html>`;
  assert.equal(worthKeeping("/songs/drip", page('<template data-dgst="BAILOUT_TO_CLIENT_SIDE_RENDERING"></template>')), true);
  assert.equal(worthKeeping("/songs/drip", page('<!--$!--><template data-dgst=""></template><!--/$-->')), true, "effects of a seasonal theme");
  assert.equal(worthKeeping("/songs/drip", page('<meta name="robots" content="noindex"/>')), false);
  assert.equal(worthKeeping("/offline", page('<meta name="robots" content="noindex, nofollow"/>')), true);
  assert.equal(worthKeeping("/songs/drip", page('<template data-dgst="123"></template>')), false);
  assert.equal(worthKeeping("/songs/drip", page("<section data-failed-view></section>")), false);
  assert.equal(worthKeeping("/songs/drip", "<html><body>cut"), false);
});
