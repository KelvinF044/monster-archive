/** Words separated by "|"; a title matches when it contains any of them. */
export const TITLE_FILTER_LIMIT = 300;

const fold = (value: string) => value.normalize("NFKC").toLocaleLowerCase();

export function parseTitleFilter(value: unknown): string | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return undefined;
  const terms = value.split("|").map((term) => term.trim()).filter(Boolean);
  if (!terms.length) return null;
  const clean = terms.join(" | ");
  return clean.length <= TITLE_FILTER_LIMIT ? clean : undefined;
}

export function titleMatchesFilter(title: string, filter: string | null | undefined) {
  if (!filter) return true;
  const folded = fold(title);
  return filter.split("|").some((term) => {
    const word = fold(term.trim());
    return word.length > 0 && folded.includes(word);
  });
}

/** Channel sources only look at their newest uploads (50 per page). */
export const CHANNEL_PAGE_LIMIT = 2;

/** YouTube channel URLs: /@handle, /channel/UC..., /c/name or /user/name. */
export function parseChannelUrl(value: string): { handle: string } | { channelId: string } | { username: string } | null {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.replace(/^(www|m)\./i, "").toLowerCase();
    if (host !== "youtube.com" || url.protocol !== "https:") return null;
    const [first, second] = url.pathname.split("/").filter(Boolean);
    if (first?.startsWith("@") && /^@[A-Za-z0-9._-]{3,100}$/.test(first)) return { handle: first };
    if (first === "channel" && second && /^UC[A-Za-z0-9_-]{22}$/.test(second)) return { channelId: second };
    if ((first === "c" || first === "user") && second && /^[A-Za-z0-9._-]{1,100}$/.test(second)) return { username: second };
    return null;
  } catch {
    return null;
  }
}

/** The uploads playlist of channel UCxxxx is UUxxxx. */
export const uploadsPlaylistId = (channelId: string) => `UU${channelId.slice(2)}`;

/** Uploads of the group's own channel: every video is about the group, even without its name in the title. */
export const OFFICIAL_UPLOADS = "UUqwUnggBBct-AY2lAdI88jQ";
