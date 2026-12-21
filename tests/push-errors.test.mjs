import assert from "node:assert/strict";
import test from "node:test";

import { describePushError, pushTopicHeader } from "../src/lib/push/push-errors.ts";

test("push topic header is always 32 base64url characters and stable per tag", () => {
  for (const tag of ["daily", "videos", "birthday-chiquita", "news-3c517a23-80c8-4d78-98a4-9b6e01ddad03"]) {
    const topic = pushTopicHeader(tag);
    assert.match(topic, /^[A-Za-z0-9_-]{32}$/);
    assert.equal(topic, pushTopicHeader(tag));
  }
  assert.notEqual(pushTopicHeader("daily"), pushTopicHeader("videos"));
});

test("push errors keep the status and the service's reason, never the address", () => {
  assert.equal(describePushError({ statusCode: 400, body: '{"reason":"BadWebPushTopic"}' }), "400 BadWebPushTopic");
  assert.equal(describePushError({ statusCode: 403, body: '{"error":{"status":"PERMISSION_DENIED"}}' }), "403 PERMISSION_DENIED");
  assert.equal(describePushError({ statusCode: 429, body: "" }), "429");
  assert.equal(describePushError({ statusCode: 500, body: "<html>oops</html>" }), "500");
  assert.equal(describePushError(new Error("Socket timeout")), "timeout");
  assert.equal(describePushError(new Error("connect ECONNRESET https://web.push.apple.com/abc")), "connect ECONNRESET");
  assert.equal(describePushError(null), "error");
});
