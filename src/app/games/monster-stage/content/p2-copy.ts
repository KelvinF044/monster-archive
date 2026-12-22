import type { Locale } from "@/lib/i18n/config";

/**
 * STUB from the programming role, so this branch builds alone. The story role writes the real file
 * (same signature): when merging, keep theirs.
 */
export function p2Text(_locale: Locale, _e: { key: string; vars?: Record<string, string | number> }, _money: (n: number) => string): string | null {
  return null;
}
