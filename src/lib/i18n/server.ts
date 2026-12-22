import { cookies } from "next/headers";
import { baseLocale, DEFAULT_LOCALE, isBeta, isLang, LOCALE_COOKIE, type Lang } from "./config";
import { messages } from "./messages";
import { loadTable } from "./tables";
import { createTranslate, type Translate } from "./translate";
import { allContentTexts } from "../translations/content";

/** Language chosen by the visitor, Korean and Japanese included. */
export async function getLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const stored = cookieStore.get(LOCALE_COOKIE)?.value;
  return isLang(stored) ? stored : DEFAULT_LOCALE;
}

/** Portuguese or English: the base of the other languages. */
export async function getLocale() {
  return baseLocale(await getLang());
}

/** t("Português", "English") for server components and page titles. */
export async function getTranslate(): Promise<Translate> {
  const lang = await getLang();
  if (!isBeta(lang)) return createTranslate(lang);
  const [site, content] = await Promise.all([loadTable(lang), allContentTexts(lang)]);
  return createTranslate(lang, site, content);
}

export async function getDictionary() {
  const [locale, t] = await Promise.all([getLocale(), getTranslate()]);
  return { locale, t, dictionary: t.all(messages[locale]) };
}
