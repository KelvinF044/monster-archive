
import type { ReactNode } from "react";

import LanguageProvider from "@/components/LanguageProvider";
import BirthdayTheme from "@/components/BirthdayTheme";
import { birthdayDay, birthdayProfiles } from "@/lib/editorial/birthdays";
import SiteHeader from "@/components/SiteHeader";
import AppRuntime from "@/components/app/AppRuntime";
import { getLocale } from "@/lib/i18n/server";
import { members } from "@/data/members";
import { getSessionClaims } from "@/lib/auth/session";

export default async function LocaleShell({
  children,
}: {
  children: ReactNode;
}) {
  const [locale, claims] = await Promise.all([getLocale(), getSessionClaims()]);

  return (
    <LanguageProvider initialLocale={locale}>
      <AppRuntime />
      <BirthdayTheme birthdays={birthdayProfiles} initialMonthDay={birthdayDay(new Date()).slice(5)}
        header={<SiteHeader signedIn={Boolean(claims)} memberLinks={members.map(({ slug, name }) => ({ slug, name }))} />}>
        {children}
      </BirthdayTheme>
    </LanguageProvider>
  );
}
