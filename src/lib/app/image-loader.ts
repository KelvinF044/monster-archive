"use client";

import { photoUrl } from "./site-photos";

/** Used by every `next/image` on the site (see `images` in next.config.ts). */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return photoUrl(src, width);
}
