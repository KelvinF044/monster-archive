
export const DEFAULT_LOCALE = "en" as const;

export const LOCALE_COOKIE = "monster_locale";

/** Languages with every text written by hand. Korean and Japanese build on English (see Lang). */
export type Locale = "en" | "pt-BR";

export function isLocale(value: string | undefined): value is Locale {
  return value === "en" || value === "pt-BR";
}

/** Languages the visitor can choose. "ko" and "ja" are in beta: a text without translation shows in English. */
export type Lang = Locale | "ko" | "ja";
export type BetaLang = Exclude<Lang, Locale>;

export const LANGUAGES: { code: Lang; short: string; name: string; tag: string; query: string }[] = [
  { code: "en", short: "EN", name: "English", tag: "en-US", query: "en" },
  { code: "pt-BR", short: "PT", name: "Português", tag: "pt-BR", query: "pt" },
  { code: "ko", short: "한", name: "한국어", tag: "ko-KR", query: "ko" },
  { code: "ja", short: "日", name: "日本語", tag: "ja-JP", query: "ja" },
];

export const isBeta = (lang: Lang): lang is BetaLang => lang === "ko" || lang === "ja";
export const isLang = (value: string | undefined): value is Lang => LANGUAGES.some((item) => item.code === value);
export const baseLocale = (lang: Lang): Locale => (lang === "pt-BR" ? "pt-BR" : "en");
export const languageOf = (lang: Lang) => LANGUAGES.find((item) => item.code === lang)!;

/** Language asked by a shared link (?lang=pt). */
export const langFromQuery = (value: string | null | undefined): Lang | null => LANGUAGES.find((item) => item.query === value)?.code ?? null;
