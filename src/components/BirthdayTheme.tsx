"use client";

import Link from "@/components/SiteLink";
import { useSitePath } from "@/lib/i18n/navigation";
import { useEffect, useState, type ReactNode } from "react";
import type { BirthdayProfile } from "@/lib/editorial/birthdays";
import { useLanguage } from "./LanguageProvider";
import Icon from "@/components/Icon";

const seoul = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

export default function BirthdayTheme({ children, header, birthdays, initialMonthDay }: {
  children: ReactNode; header: ReactNode; birthdays: BirthdayProfile[]; initialMonthDay: string;
}) {
  const pathname = useSitePath();
  const { t } = useLanguage();
  const [monthDay, setMonthDay] = useState(initialMonthDay);

  useEffect(() => {
    const sync = () => setMonthDay(seoul.format(new Date()).slice(5));
    sync();
    const timer = window.setInterval(sync, 30_000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const birthday = pathname.startsWith("/admin") ? undefined : birthdays.find(profile => profile.monthDay === monthDay);
  return <div className="contents" data-member-celebration={birthday?.slug}>
    {header}
    {birthday&&pathname==="/"&&<Link href={`/members/${birthday.slug}`} className="block shrink-0 border-b border-purple-400/35 bg-zinc-950 px-4 py-2.5 text-center text-sm font-black text-purple-200 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-purple-400"
      aria-label={t("Aniversário de {name} · Ver perfil", "{name}'s birthday · View profile", { name: birthday.name })}>
      <Icon name="cake" className="mr-1.5" />{birthday.name} DAY
    </Link>}
    {children}
  </div>;
}
