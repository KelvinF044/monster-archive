import type { RankingItem } from "../ranking/items.ts";
import type { MemberSlug } from "./quiz.ts";

const CATALOG = "https://zkqmkifkthtkbrdoxijw.supabase.co/storage/v1/object/public/archive-images/avatars/catalog";

/**
 * Photos of the quiz: from the SHEESH era in our storage (Admin > Visual > era photos), all with the same framing.
 * RORA's one there is too close, so hers is from the DRIP era.
 * The profile photos are too close for the image that fans post. `face` is the center of the face, from left to right.
 */
const PHOTOS: Record<MemberSlug, { file: string; face: number }> = {
  ruka: { file: "489b56c8b8b769db49e40528ffc51c0d", face: 0.44 },
  pharita: { file: "c990ceb234328c85493c86eb59572bf2", face: 0.5 },
  asa: { file: "e522294d7bfb79bce9d4561f7bc1a895", face: 0.46 },
  ahyeon: { file: "dcc0f77ccc43ef9b1d74247e75536c99", face: 0.5 },
  rami: { file: "ff7fdc72ee85723d7aecb02783444136", face: 0.6 },
  rora: { file: "4a4d62c5596890cb5d6daa8f75568eff", face: 0.48 },
  chiquita: { file: "7f17c7d8e387e99b9e3d968d9fd44f53", face: 0.53 },
};

export const QUIZ_PHOTOS: Record<string, string> = Object.fromEntries(Object.entries(PHOTOS).map(([slug, { file }]) => [slug, `${CATALOG}/${file}.webp`]));

/** The album name is printed on the last tenth of the SHEESH photos. */
const USED = 0.89;
/** Part of the width that the narrow strips of the first screen show. */
const STRIP = 0.35;

export function withQuizPhoto(item: RankingItem): RankingItem {
  const { face } = PHOTOS[item.slug as MemberSlug];
  return { ...item, videoId: null, face, used: USED, focus: Math.min(Math.max((face - STRIP / 2) / (1 - STRIP), 0), 1) };
}
