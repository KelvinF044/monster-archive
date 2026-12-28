/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";

import { photoUrl } from "@/lib/app/site-photos";
import type { RankingItem } from "@/lib/ranking/items";

export type Photos = Record<string, string>;

/** Address of the picture of an item, or null when it has none. */
export function pictureOf(item: RankingItem, photos: Photos, width: number) {
  if (item.videoId) return `https://i.ytimg.com/vi/${item.videoId}/${width > 320 ? "hqdefault" : "mqdefault"}.jpg`;
  return photos[item.slug] ? photoUrl(photos[item.slug], width) : null;
}

/** Photo of the member or frame of the official video, over the color of the item. Fills its parent. */
export default function ItemPicture({ item, photos, width, lettering = true }: { item: RankingItem; photos: Photos; width: number; lettering?: boolean }) {
  const src = pictureOf(item, photos, width);
  return (
    <span aria-hidden="true" style={{ "--accent": item.accent } as CSSProperties}
      className="absolute inset-0 grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_75%_15%,color-mix(in_oklab,var(--accent)_70%,transparent),transparent_65%),linear-gradient(150deg,#1d1230,#07060b)]">
      {src
        ? <img key={src} src={src} alt="" draggable={false} onError={(event) => { event.currentTarget.hidden = true; }} style={{ objectPosition: `${item.focus * 100}% ${item.videoId ? "50%" : "0%"}`, height: `${100 / (item.used ?? 1)}%` }} className="absolute inset-x-0 top-0 w-full object-cover" />
        : lettering ? <span className="px-3 text-center font-display text-2xl leading-tight text-white/90 sm:text-4xl">{item.name}</span> : null}
    </span>
  );
}
