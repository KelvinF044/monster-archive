"use client";

import type { Locale } from "@/lib/i18n/config";

import { getMemoryText } from "../content/memories-copy";
import type { Memory } from "../memories";

/** One photo of the album, composed from the place, the people and the light of the moment. */
export default function MemoryPhoto({ memory, locale, className = "", size }: { memory: Memory; locale: Locale; className?: string; size?: "small" | "large" }) {
  return <figure data-size={size} className={className}><figcaption>{getMemoryText(locale, memory.id).title}</figcaption></figure>;
}
