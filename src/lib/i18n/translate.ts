import { baseLocale, isBeta, languageOf, type Lang, type Locale } from "./config.ts";

/** English text -> translated text. {name} marks a value that is filled in later. */
export type Table = Readonly<Record<string, string>>;

type Values = Record<string, string | number>;

export type Translate = {
  /** The text in the visitor's language. Korean and Japanese are found by the English text. */
  (pt: string, en: string, values?: Values): string;
  lang: Lang;
  /** Portuguese or English: the base of the language. */
  locale: Locale;
  /** True only in Portuguese. For data that has its own Portuguese and English columns, prefer pick(). */
  pt: boolean;
  /** Language tag for dates and numbers. */
  tag: string;
  /** Text that exists only in English or comes from outside: translated when the table has it. */
  en: (text: string) => string;
  /** One of two texts kept side by side, such as the ones in the content files or two columns. An empty one falls back to the other. */
  pick: (text: { pt: string | null | undefined; en: string | null | undefined }) => string;
  /** A whole dictionary at once. The same object comes back in English and in Portuguese. */
  all: <T>(dictionary: T) => T;
};

const fill = (text: string, values?: Values) =>
  values ? text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole)) : text;

type TextFunction = (...args: unknown[]) => unknown;

/**
 * Dictionaries also hold functions, such as (n) => `${n} trophies`. The table keeps the text they give for
 * these very values ("1 trophy") or with the values marked by position ("{0} trophies").
 */
function translateFunction(original: TextFunction, find: (en: string) => string): TextFunction {
  return (...args) => {
    const english = original(...args);
    if (typeof english !== "string") return english;
    const exact = find(english);
    if (exact !== english) return exact;
    try {
      const marked = original(...args.map((arg, index) => (typeof arg === "string" || typeof arg === "number" ? `{${index}}` : arg)));
      if (typeof marked !== "string" || find(marked) === marked) return english;
      return fill(find(marked), Object.fromEntries(args.map((arg, index) => [index, String(arg)])));
    } catch {
      return english;
    }
  };
}

const EMPTY: Table = {};

export function createTranslate(lang: Lang, ...tables: (Table | null | undefined)[]): Translate {
  const pt = baseLocale(lang) === "pt-BR";
  const known = isBeta(lang) ? tables.filter((table): table is Table => Boolean(table)) : [];
  const find = (en: string) => {
    for (const table of known) if (Object.hasOwn(table, en)) return table[en];
    return en;
  };
  const cache = new WeakMap<object, unknown>();

  const all = <T,>(value: T): T => {
    if (!known.length) return value;
    if (typeof value === "string") return find(value) as T;
    if (typeof value === "function") return translateFunction(value as unknown as TextFunction, find) as unknown as T;
    if (value === null || typeof value !== "object") return value;
    const ready = cache.get(value);
    if (ready) return ready as T;
    const copy = Array.isArray(value) ? value.map((item) => all(item)) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, all(item)]));
    cache.set(value, copy);
    return copy as T;
  };

  return Object.assign((ptText: string, en: string, values?: Values) => fill(pt ? ptText : find(en), values), {
    lang, locale: baseLocale(lang), pt, tag: languageOf(lang).tag,
    en: find,
    pick: (text: { pt: string | null | undefined; en: string | null | undefined }) => (pt ? text.pt || text.en : find(text.en || text.pt || "")) || "",
    all,
  });
}

/** Translators without any table, for the languages that need none (e-mails, tests, share images). */
export const PORTUGUESE = createTranslate("pt-BR", EMPTY);
export const ENGLISH = createTranslate("en", EMPTY);
export const plainTranslate = (pt: boolean) => (pt ? PORTUGUESE : ENGLISH);
/** Helpers shared with the admin take a plain locale too. */
export const asTranslate = (who: Translate | Locale) => (typeof who === "string" ? plainTranslate(who === "pt-BR") : who);

/** Messages kept as two objects (English and Portuguese). A plain locale is enough where Korean and Japanese do not exist, like the admin. */
export const pickMessages = <T,>(who: Translate | Locale, en: T, pt: T): T =>
  typeof who === "string" ? (who === "pt-BR" ? pt : en) : who.pt ? pt : who.all(en);
