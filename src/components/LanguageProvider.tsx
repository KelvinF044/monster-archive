"use client";

import { createContext, use, useCallback, useContext, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { keepScroll } from "@/lib/app/keep-scroll";
import { baseLocale, isBeta, LOCALE_COOKIE, type Lang, type Locale } from "@/lib/i18n/config";
import { answerHint } from "@/lib/i18n/hint";
import { messages, type Dictionary } from "@/lib/i18n/messages";
import { hasLanguageAddress, localPath, readPath } from "@/lib/i18n/paths";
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
  /** True while the server texts of a language just chosen are still on the way. */
  changing: boolean;
  /** Same as setLang, for the screens that only offer Portuguese and English. */
  setLocale: (locale: Locale) => void;
  /** True when this English text of the database is on the screen as an automatic translation nobody checked yet. */
  isAutomatic: (english: string | null | undefined) => boolean;
  /** The interface texts and the translated database texts, to build a translator with more texts. */
  site: Table | null;
  content: ContentTexts[];
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function build(lang: Lang, site: Table | null, content: ContentTexts[], setLang: (lang: Lang) => void, changing: boolean): LanguageContextValue {
  const t = createTranslate(lang, site, ...content.map((item) => item.texts));
  const locale = baseLocale(lang);
  return {
    lang, locale, t, dictionary: t.all(messages[locale]), setLang, setLocale: setLang, changing, site, content,
    isAutomatic: (english) => Boolean(english) && content.some((item) => Object.hasOwn(item.texts, english!) && !item.reviewed.includes(english!)),
  };
}

/** The address on the screen, in another language. The page stays open: only the address changes. */
function moveTo(lang: Lang) {
  const { pathname, search, hash } = window.location;
  const next = localPath(pathname, lang);
  if (next === pathname) return false;
  window.history.replaceState(null, "", next + search + hash);
  return true;
}

/** Counts the choices of language made in this tab. */
let choices = 0;

export default function LanguageProvider({ children, initialLang, content }: { children: ReactNode; initialLang: Lang; content?: ContentTexts | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [choice, setChoice] = useState<{ lang: Lang; table: Table | null } | null>(null);
  const [changing, startRefresh] = useTransition();
  const lang = choice?.lang ?? initialLang;
  const table = choice ? choice.table : isBeta(lang) ? use(loadTable(lang)) : null;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // "Back" can reach a page opened before the language changed: it comes in the current language.
  // On the first page (a copy kept to open offline, for example) the texts already are in it.
  const opened = useRef(false);
  useEffect(() => {
    const first = !opened.current;
    opened.current = true;
    const { lang: shown, path } = readPath(pathname);
    if (!hasLanguageAddress(path) || (shown ?? "en") === lang) return;
    if (moveTo(lang) && !first) router.refresh();
  }, [pathname, lang, router]);

  const setLang = useCallback((next: Lang) => {
    // Only the last choice counts when the visitor changes again before a language file arrives.
    const turn = ++choices;
    if (next === lang) return;
    const show = (nextTable: Table | null) => {
      if (turn !== choices) return;
      // The choice is kept for the next visits.
      document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(next)}; Path=/; Max-Age=31536000; SameSite=Lax`;
      // The texts of the browser change at once. The server texts arrive with the refresh, which must not
      // hold the others back: inside the same transition the whole page would wait for the server.
      setChoice({ lang: next, table: nextTable });
      moveTo(next);
      answerHint();
      keepScroll();
      startRefresh(() => router.refresh());
    };
    if (!isBeta(next)) show(null);
    // Without connection the language file does not arrive: the page stays as it is.
    else loadTable(next).then(show, () => {});
  }, [lang, router]);

  // Right after a change of language the texts of the previous one are still here until the refresh arrives.
  const value = useMemo(
    () => build(lang, table, content?.lang === lang ? [content] : [], setLang, changing),
    [lang, table, content, setLang, changing],
  );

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
    () => (texts && texts.lang === parent.lang ? build(parent.lang, parent.site, [...parent.content, texts], parent.setLang, parent.changing) : parent),
    [texts, parent],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
