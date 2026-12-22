import { cookies } from "next/headers";
import { baseLocale, DEFAULT_LOCALE, isBeta, isLang, LOCALE_COOKIE, type Lang } from "./config";
import { messages } from "./messages";
import { loadTable } from "./tables";
import { createTranslate, type Translate } from "./translate";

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
  return createTranslate(lang, isBeta(lang) ? await loadTable(lang) : null);
}

export async function getDictionary() {
  const [locale, t] = await Promise.all([getLocale(), getTranslate()]);
  return { locale, t, dictionary: t.all(messages[locale]) };
}
