/**
 * Pure helpers that suggest links between agenda events, news, videos and
 * members. They only suggest: every link is created by an admin decision.
 */

export type MatchEvent = { id: string; title: string; category: string; startsOn: string | null; endsOn: string | null; eraId: string | null };
export type MatchVideo = { id: string; title: string; publishedAt: string | null; eraId: string | null };
export type MatchArticle = { id: string; title: string; text: string; publishedAt: string | null };
export type MatchMember = { id: string; name: string; slug: string };

export type VideoSuggestion = { eventId: string; videoId: string; score: number; reason: "same_day_show" | "same_day" | "next_day_show" };
export type EventArticleSuggestion = { eventId: string; articleId: string; words: string[] };

const DAY = 86_400_000;
/** Only TV and radio appearances get "same day" suggestions; concerts would match unrelated uploads. */
const TV_CATEGORIES = new Set(["music_show", "broadcast", "awards"]);

/** Broadcasters and programs, each with the spellings seen in event and video titles. */
const PROGRAMS: string[][] = [
  ["m countdown", "mcountdown", "엠카운트다운", "mnet"],
  ["music core", "musiccore", "음악중심", "mbc"],
  ["inkigayo", "인기가요", "sbs"],
  ["music bank", "뮤직뱅크", "kbs"],
  ["show champion", "쇼챔피언"],
  ["the show", "더쇼"],
  ["mama"],
  ["fuji", "フジ"],
];

const MEMBER_ALIASES: Record<string, string[]> = {
  ruka: ["루카", "ルカ"],
  pharita: ["파리타", "パリタ"],
  asa: ["아사", "アサ"],
  ahyeon: ["아현", "アヒョン"],
  rami: ["라미", "ラミ"],
  rora: ["로라", "ローラ"],
  chiquita: ["치키타", "チキータ"],
};

const normalize = (value: string) => value.toLowerCase().normalize("NFKC");

function dayValue(value: string | null) {
  if (!value) return null;
  const time = Date.parse(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(time) ? null : Math.floor(time / DAY);
}

function programsIn(title: string) {
  const text = normalize(title);
  return PROGRAMS.flatMap((names, index) => names.some((name) => text.includes(name)) ? [index] : []);
}

/**
 * Videos published on the day of an event (or the day after, for shows that
 * air late at night), ranked higher when both name the same program.
 */
export function suggestEventVideos(events: MatchEvent[], videos: MatchVideo[], linked: Set<string>, limitPerEvent = 3): VideoSuggestion[] {
  const byDay = new Map<number, MatchVideo[]>();
  for (const video of videos) {
    const day = dayValue(video.publishedAt);
    if (day === null) continue;
    byDay.set(day, [...(byDay.get(day) ?? []), video]);
  }
  const suggestions: VideoSuggestion[] = [];
  for (const event of events) {
    const start = dayValue(event.startsOn);
    if (start === null) continue;
    const end = dayValue(event.endsOn) ?? start;
    if (end - start > 7) continue; // long tours: too many unrelated videos
    const programs = programsIn(event.title);
    const found: VideoSuggestion[] = [];
    for (let day = start; day <= end + 1; day += 1) {
      for (const video of byDay.get(day) ?? []) {
        if (linked.has(`${event.id}:${video.id}`)) continue;
        const sameProgram = programs.some((program) => programsIn(video.title).includes(program));
        const sameDay = day <= end;
        if (!sameProgram && (!sameDay || !TV_CATEGORIES.has(event.category))) continue;
        found.push({
          eventId: event.id,
          videoId: video.id,
          score: (sameProgram ? 2 : 0) + (sameDay ? 1 : 0),
          reason: sameProgram ? (sameDay ? "same_day_show" : "next_day_show") : "same_day",
        });
      }
    }
    found.sort((a, b) => b.score - a.score);
    suggestions.push(...found.slice(0, limitPerEvent));
  }
  return suggestions;
}

/** Members named in a text, by their official name or Korean/Japanese spelling. */
export function membersMentioned(text: string, members: MatchMember[]) {
  const value = normalize(text);
  return members.filter((member) => {
    const names = [member.name, ...(MEMBER_ALIASES[member.slug] ?? [])].map(normalize);
    return names.some((name) => new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "u").test(value));
  });
}

const STOP_WORDS = new Set([
  "babymonster", "baby", "monster", "the", "and", "with", "for", "from", "show", "live", "world", "tour", "2025", "2026", "2027",
  "com", "para", "que", "uma", "seu", "sua", "nos", "das", "dos", "como", "após", "apos", "mais", "novo", "nova", "primeiro",
  "primeira", "grupo", "girl", "group", "kpop", "k-pop", "geração", "geracao", "quinta", "anuncia", "show", "turnê", "turne",
  "milhões", "milhoes", "bilhões", "visualizações", "youtube", "vídeo", "video", "videoclipe", "noite", "dia", "festival",
  "music", "concert", "concerto", "japão", "japao", "brasil", "em", "no", "na", "de", "do", "da",
]);

function keywords(title: string) {
  return new Set(
    normalize(title)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length >= 4 && !STOP_WORDS.has(word)),
  );
}

/** News and events that share a distinctive word (a venue, festival or city). */
export function suggestEventArticles(events: MatchEvent[], articles: MatchArticle[], linked: Set<string>): EventArticleSuggestion[] {
  const eventWords = events.map((event) => ({ event, words: keywords(event.title) }));
  // A word shared by many events (a tour name) says nothing about which date the news is about.
  const frequency = new Map<string, number>();
  for (const { words } of eventWords) for (const word of words) frequency.set(word, (frequency.get(word) ?? 0) + 1);
  const suggestions: EventArticleSuggestion[] = [];
  for (const article of articles) {
    const words = keywords(article.title);
    for (const { event, words: candidate } of eventWords) {
      if (linked.has(`${event.id}:${article.id}`)) continue;
      const shared = [...candidate].filter((word) => words.has(word) && (frequency.get(word) ?? 0) <= 3);
      if (shared.length) suggestions.push({ eventId: event.id, articleId: article.id, words: shared });
    }
  }
  return suggestions;
}

/** The era shared by every suggested video of an event, when there is exactly one. */
export function eraFromVideos(videoIds: string[], videos: Map<string, MatchVideo>) {
  const eras = new Set(videoIds.map((id) => videos.get(id)?.eraId).filter((era): era is string => Boolean(era)));
  return eras.size === 1 ? [...eras][0] : null;
}
