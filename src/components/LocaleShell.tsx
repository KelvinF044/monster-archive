
import type { ReactNode } from "react";
import { cookies } from "next/headers";

import LanguageProvider from "@/components/LanguageProvider";
import BirthdayTheme from "@/components/BirthdayTheme";
import { birthdayDay, birthdayProfiles } from "@/lib/editorial/birthdays";
import SiteHeader from "@/components/SiteHeader";
import AppRuntime from "@/components/app/AppRuntime";
import { getLang } from "@/lib/i18n/server";
import { members } from "@/data/members";
import { getSessionClaims } from "@/lib/auth/session";
import BetaNotice from "@/components/translations/BetaNotice";
import SeasonProvider from "@/components/season/SeasonProvider";
import { SEASON_CARD_COOKIE, SEASON_COOKIE, SEASON_OFF_COOKIE } from "@/lib/season";
import { shortContentTexts } from "@/lib/translations/content";
import SiteFooter from "@/components/SiteFooter";

export default async function LocaleShell({
  children,
}: {
  children: ReactNode;
}) {
  const [lang, claims, cookieStore] = await Promise.all([getLang(), getSessionClaims(), cookies()]);
  const content = await shortContentTexts(lang);
  // Preview/dev only: ?season=christmas|new-year|new-year-midnight|off pins the theme for testing (production always follows the date).
  const forced = process.env.VERCEL_ENV === "production" ? null : cookieStore.get(SEASON_COOKIE)?.value ?? null;

  const now = new Date();
  const choices = { off: cookieStore.get(SEASON_OFF_COOKIE)?.value ?? "", card: cookieStore.get(SEASON_CARD_COOKIE)?.value ?? "" };

  return (
    <LanguageProvider initialLang={lang} content={content}>
      <AppRuntime />
      <SeasonProvider now={now.toISOString()} forced={forced} choices={choices}>
      <BirthdayTheme birthdays={birthdayProfiles} initialMonthDay={birthdayDay(now).slice(5)}
        header={<SiteHeader signedIn={Boolean(claims)} memberLinks={members.map(({ slug, name }) => ({ slug, name }))} />}>
        {children}
        <BetaNotice />
        <SiteFooter />
      </BirthdayTheme>
      </SeasonProvider>
    </LanguageProvider>
  );
}
