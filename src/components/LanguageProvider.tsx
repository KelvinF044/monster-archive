"use client";

import { createContext, startTransition, use, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { baseLocale, isBeta, LOCALE_COOKIE, type Lang, type Locale } from "@/lib/i18n/config";
import { messages, type Dictionary } from "@/lib/i18n/messages";
import { loadTable } from "@/lib/i18n/tables";
import { createTranslate, type Translate } from "@/lib/i18n/translate";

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
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export default function LanguageProvider({ children, initialLang }: { children: ReactNode; initialLang: Lang }) {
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

  const value = useMemo<LanguageContextValue>(() => {
    const t = createTranslate(lang, table);
    const locale = baseLocale(lang);
    return { lang, locale, t, dictionary: t.all(messages[locale]), setLang, setLocale: setLang };
  }, [lang, table, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider.");
  return context;
}
