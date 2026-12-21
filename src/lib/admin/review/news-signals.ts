/**
 * Hints that help the editor triage news candidates faster. They never change
 * a candidate by themselves: the editor still accepts or discards.
 */
type Item = { id: string; original_title: string; source_published_at: string | null; created_at: string };

const GROUP = /babymonster|baby ?monster|베이비몬스터|베몬|ベビモン|ベイビーモンスター/i;
const MEMBERS = /\b(pharita|ahyeon|chiquita|ruka)\b|파리타|아현|치키타|루카|라미|로라|아사/i;

/** True when the title itself is about the group or one of its members. */
export const titleIsAboutGroup = (title: string) => GROUP.test(title) || MEMBERS.test(title);

const STOP = new Set([
  "the", "and", "with", "for", "from", "into", "its", "her", "their", "new", "after", "ahead", "over", "more", "than",
  "babymonster", "베이비몬스터", "ベイビーモンスター", "baby", "monster", "group", "kpop", "k-pop", "music", "video", "veja", "aqui", "com", "para", "que", "dos", "das",
]);

function tokens(title: string) {
  return new Set(title.normalize("NFKC").toLocaleLowerCase().replace(/[’']s\b/g, "").replace(/[‘’'"“”]/g, "").split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length >= 3 && !STOP.has(word)));
}

function similarity(a: Set<string>, b: Set<string>) {
  let shared = 0;
  for (const word of a) if (b.has(word)) shared++;
  return shared / Math.max(1, Math.min(a.size, b.size));
}

const day = (item: Item) => new Date(item.source_published_at ?? item.created_at).getTime();
const NEAR = 5 * 86_400_000;

/** For each candidate, the earlier candidate that most likely tells the same story. */
export function likelyRepeats(items: Item[]): Record<string, string> {
  const sorted = [...items].sort((a, b) => day(a) - day(b));
  const words = new Map(sorted.map((item) => [item.id, tokens(item.original_title)]));
  const repeats: Record<string, string> = {};
  sorted.forEach((item, index) => {
    for (let i = index - 1; i >= 0; i--) {
      const earlier = sorted[i];
      if (day(item) - day(earlier) > NEAR) break;
      const a = words.get(item.id)!, b = words.get(earlier.id)!;
      if (a.size >= 2 && b.size >= 2 && similarity(a, b) >= 0.5) {
        repeats[item.id] = earlier.id;
        break;
      }
    }
  });
  return repeats;
}
