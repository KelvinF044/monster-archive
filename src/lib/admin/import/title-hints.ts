import type { ImportReviewOverride } from "./review";

/**
 * Free, deterministic classification hints from a video title. They only
 * pre-fill the review form: the editor still confirms everything (and must
 * still confirm an official MV) before importing.
 */
type Catalog = {
  collections: { id: string; slug: string }[];
  eras: { id: string; name: string; is_active?: boolean }[];
  members: { id: string; slug: string; name: string }[];
};

const BEHIND = /behind|making|vlog|비하인드|메이킹|メイキング|recording|sketch|photo ?shoot|monsterz? ?(log|cam)|documentary|다큐/i;

/** First match wins. "unless" keeps, for example, a music show behind out of the stages. */
const COLLECTION_RULES: { slug: string; pattern: RegExp; unless?: RegExp }[] = [
  // TV music shows number their episodes ("#엠카운트다운 EP.840"): check them before the episode rule.
  { slug: "music-show-stages", pattern: /music bank|뮤직뱅크|inkigayo|인기가요|m ?countdown|엠카운트다운|music ?core|음악중심|the show|더쇼|show champion|쇼챔피언|직캠|fan ?cam|stage mix|교차편집|comeback stage|컴백무대|\| ?SBS \d{6}|SBS \d{6} 방송/i, unless: BEHIND },
  { slug: "awards", pattern: /award|시상식|(?:\b|(?<=\d))MAMA\b|\bMMA\b|golden disc|골든디스크|\bAAA\b|\bSMA\b|서울가요대상/i, unless: BEHIND },
  { slug: "music-show-stages", pattern: /performance video|dance practice|안무 ?영상|special stage|live stage|band live(?! concert)|it[’']s ?(kpop )?live|the first take|live clip|band ver|dingo live|쿨룩 live|allive|\[live\]|dance performance|live performance(?!.*\(#\d)/i, unless: BEHIND },
  { slug: "variety-interviews", pattern: /reaction|리액션|interview|인터뷰|weekly idol|주간아이돌|knowing bros|아는 ?형님|running man|런닝맨|dingo|딩고|killing voice|킬링보이스|radio|라디오|예능|variety|talk show|podcast|workdol|워크돌|리무진서비스|비긴어게인|돌들의침묵|인간극장|동네스타|news 7/i, unless: BEHIND },
  { slug: "behind-the-scenes", pattern: /visual film|concept film|track sampler|spot video|announcement|behind|making|vlog|비하인드|메이킹|メイキング|\bep\.?\s?\d|episode|recording|sketch|photo ?shoot|monsterz? ?(log|cam)|documentary|다큐|spoiler/i },
  { slug: "live-events", pattern: /concert|콘서트|world tour|월드투어|festival|페스티벌|coachella|fan ?meeting|팬미팅|showcase|쇼케이스|\blive at\b/i },
  { slug: "music-videos", pattern: /\bM\/V\b|\[MV\]|\bMV\b(?!.*(behind|making|reaction))|official music video|뮤직비디오|pre-debut song/i },
];

const NOT_THE_MV = /teaser|티저|highlight|하이라이트|\bclip\b|preview|spoiler|behind|making|reaction|dance practice|안무/i;

const MEMBER_ALIASES: Record<string, string[]> = {
  ruka: ["ruka", "루카"],
  pharita: ["pharita", "파리타"],
  asa: ["asa", "아사"],
  ahyeon: ["ahyeon", "아현"],
  rami: ["rami", "라미", "haram", "하람"],
  rora: ["rora", "로라"],
  chiquita: ["chiquita", "치키타"],
};

const ERA_ALIASES: Record<string, string[]> = { "CLIK CLAK": ["click clack"] };

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// "RUKAㅣCharacter Playlist": a Korean letter right after a Latin name still ends the word.
const wordPattern = (word: string) => {
  const letters = /\p{Script=Hangul}/u.test(word) ? "\\p{Script=Hangul}" : "\\p{Script=Latin}\\p{N}";
  return new RegExp(`(^|[^${letters}])${escape(word)}($|[^${letters}])`, "iu");
};

export type TitleHint = { override: ImportReviewOverride; found: boolean };

export function titleHint(title: string, catalog: Catalog): TitleHint {
  const override: ImportReviewOverride = {};

  // Teasers and highlight clips mention "M/V" but are not the music video.
  const rule = COLLECTION_RULES.find((item) => item.pattern.test(title)
    && !item.unless?.test(title)
    && !(item.slug === "music-videos" && NOT_THE_MV.test(title)));
  const collection = rule && catalog.collections.find((item) => item.slug === rule.slug);
  if (collection) override.collectionId = collection.id;

  const era = [...catalog.eras]
    .filter((item) => item.is_active !== false && item.name.trim().length >= 3)
    .sort((a, b) => b.name.length - a.name.length)
    .find((item) => [item.name, ...(ERA_ALIASES[item.name.toUpperCase()] ?? [])].some((name) => wordPattern(name.trim()).test(title)));
  if (era) override.eraId = era.id;

  // Only tag members when the title names one or two of them (fancams,
  // solo stages). Group videos keep the batch default.
  const named = catalog.members.filter((member) =>
    [member.name, ...(MEMBER_ALIASES[member.slug] ?? [])].some((name) => wordPattern(name).test(title)));
  if (named.length > 0 && named.length <= 2) override.memberIds = named.map((member) => member.id);

  return { override, found: Object.keys(override).length > 0 };
}

const MV_WORDS = /\bM\/V\b|\[MV\]|\bMV\b|official music video|뮤직비디오/i;
const QUOTED = /['‘’"“”「『]([^'‘’"“”」』]{2,40})['‘’"“”」』]/;
const normalizeName = (value: string) => value.normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "").toLocaleLowerCase();

/**
 * Song name of a music video (or its teaser) that is not an era yet, for
 * example "BABYMONSTER - 'NEW SONG' M/V TEASER" -> "NEW SONG". The editor
 * decides whether it becomes a new era.
 */
export function newEraName(title: string, catalog: Pick<Catalog, "eras">) {
  if (!MV_WORDS.test(title)) return null;
  const name = QUOTED.exec(title)?.[1]?.trim();
  if (!name) return null;
  const key = normalizeName(name);
  if (!key) return null;
  const known = catalog.eras.some((era) => [era.name, ...(ERA_ALIASES[era.name.toUpperCase()] ?? [])].some((alias) => normalizeName(alias) === key));
  return known ? null : name;
}
