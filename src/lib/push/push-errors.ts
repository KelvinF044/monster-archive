import { createHash } from "node:crypto";

/**
 * Value for the Web Push `Topic` header, which lets the push service replace an older notification with the same tag.
 * Always 32 characters of base64url (a whole number of base64 blocks): Apple's service refused short topics such
 * as "daily" (5 characters can't be decoded as base64), so every Daily Archive notification failed on iPhones.
 */
export function pushTopicHeader(tag: string) {
  return createHash("sha256").update(tag).digest("base64url").slice(0, 32);
}

/** Short, endpoint-free description of a failed send, e.g. "400 BadWebPushTopic" or "timeout". */
export function describePushError(error: unknown) {
  const failure = (error ?? {}) as { statusCode?: unknown; body?: unknown; message?: unknown };
  if (typeof failure.statusCode === "number") {
    const body = typeof failure.body === "string" ? failure.body.trim() : "";
    let reason = "";
    try {
      const parsed = JSON.parse(body) as { reason?: unknown; error?: { status?: unknown } };
      reason = typeof parsed.reason === "string" ? parsed.reason
        : typeof parsed.error?.status === "string" ? parsed.error.status : "";
    } catch {
      reason = body.startsWith("<") ? "" : body.replace(/\s+/g, " ");
    }
    return `${failure.statusCode}${reason ? ` ${reason}` : ""}`.slice(0, 80);
  }
  const message = typeof failure.message === "string" ? failure.message : "";
  if (/timeout/i.test(message)) return "timeout";
  return (message.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim() || "error").slice(0, 80);
}
