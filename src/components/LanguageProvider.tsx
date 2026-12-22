"use client";

import { createContext, startTransition, use, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { baseLocale, isBeta, LOCALE_COOKIE, type Lang, type Locale } from "@/lib/i18n/config";
import { messages, type Dictionary } from "@/lib/i18n/messages";
import { loadTable } from "@/lib/i18n/tables";
import { createTranslate, type Table, type Translate } from "@/lib/i18n/translate";
import type { ContentTexts } from "@/lib/translations/content";

type LanguageContextValue = {
  /** Language on the screen. */
  lang: Lang;
  /** Portuguese or English; English when the language is Korean or Japanese. */
  locale: Locale;
  t: Translate;
  dictionary: Dictionary;
  setLang: (lang: Lang) => void;
  /** Same as setLang, for the screens that only offer Portuguese and English. */
  setLocale: (locale: Locale) => void;
  /** True when this English text of the database is on the screen as an automatic translation nobody checked yet. */
  isAutomatic: (english: string | null | undefined) => boolean;
  /** The interface texts and the translated database texts, to build a translator with more texts. */
  site: Table | null;
  content: ContentTexts[];
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function build(lang: Lang, site: Table | null, content: ContentTexts[], setLang: (lang: Lang) => void): LanguageContextValue {
  const t = createTranslate(lang, site, ...content.map((item) => item.texts));
  const locale = baseLocale(lang);
  return {
    lang, locale, t, dictionary: t.all(messages[locale]), setLang, setLocale: setLang, site, content,
    isAutomatic: (english) => Boolean(english) && content.some((item) => Object.hasOwn(item.texts, english!) && !item.reviewed.includes(english!)),
  };
}

export default function LanguageProvider({ children, initialLang, content }: { children: ReactNode; initialLang: Lang; content?: ContentTexts | null }) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(initialLang);
  const table = isBeta(lang) ? use(loadTable(lang)) : null;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    if (next === lang) return;
    // The choice is kept for the next visits.
    document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(next)}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = next;
    // Client components change at once, after the language file arrives (a transition keeps the page
    // on the screen meanwhile). The refresh makes the server components read the same language.
    startTransition(() => setLangState(next));
    router.refresh();
  }, [lang, router]);

  // Right after a change of language the texts of the previous one are still here until the refresh arrives.
  const value = useMemo(() => build(lang, table, content?.lang === lang ? [content] : [], setLang), [lang, table, content, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider.");
  return context;
}

/** Gives a page the long translated texts (summaries, articles) that only it shows. */
export function PageTexts({ texts, children }: { texts: ContentTexts | null; children: ReactNode }) {
  const parent = useLanguage();
  const value = useMemo(
    () => (texts && texts.lang === parent.lang ? build(parent.lang, parent.site, [...parent.content, texts], parent.setLang) : parent),
    [texts, parent],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
