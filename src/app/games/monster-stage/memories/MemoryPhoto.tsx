"use client";

import type { Locale } from "@/lib/i18n/config";

import { getMemoryText } from "../content/memories-copy";
import type { Memory } from "../memories";

/** One photo of the album, composed from the place, the people and the light of the moment. */
export default function MemoryPhoto({ memory, locale, className = "" }: { memory: Memory; locale: Locale; className?: string }) {
  return <figure className={className}><figcaption>{getMemoryText(locale, memory.id).title}</figcaption></figure>;
}
