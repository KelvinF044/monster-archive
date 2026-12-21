
import type { ReactNode } from "react";
import { cookies } from "next/headers";

import LanguageProvider from "@/components/LanguageProvider";
import BirthdayTheme from "@/components/BirthdayTheme";
import { birthdayDay, birthdayProfiles } from "@/lib/editorial/birthdays";
import SiteHeader from "@/components/SiteHeader";
import AppRuntime from "@/components/app/AppRuntime";
import { getLocale } from "@/lib/i18n/server";
import { members } from "@/data/members";
import { getSessionClaims } from "@/lib/auth/session";
import SeasonProvider from "@/components/season/SeasonProvider";
import { SEASON_COOKIE, activeSeason } from "@/lib/season";

export default async function LocaleShell({
  children,
}: {
  children: ReactNode;
}) {
  const [locale, claims, cookieStore] = await Promise.all([getLocale(), getSessionClaims(), cookies()]);
  // Preview/dev only: ?season=christmas|off pins the theme for testing (production always follows the date).
  const forced = process.env.VERCEL_ENV === "production" ? null : cookieStore.get(SEASON_COOKIE)?.value ?? null;

  return (
    <LanguageProvider initialLocale={locale}>
      <AppRuntime />
      <SeasonProvider initial={activeSeason(new Date(), forced)} forced={forced}>
      <BirthdayTheme birthdays={birthdayProfiles} initialMonthDay={birthdayDay(new Date()).slice(5)}
        header={<SiteHeader signedIn={Boolean(claims)} memberLinks={members.map(({ slug, name }) => ({ slug, name }))} />}>
        {children}
      </BirthdayTheme>
      </SeasonProvider>
    </LanguageProvider>
  );
}
