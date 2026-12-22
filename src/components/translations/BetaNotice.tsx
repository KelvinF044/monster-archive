"use client";

import { useSitePath } from "@/lib/i18n/navigation";

import { useLanguage } from "@/components/LanguageProvider";
import ReportTranslation from "@/components/translations/ReportTranslation";
import { isBeta } from "@/lib/i18n/config";

/** End of every page in Korean and Japanese: the language is in beta, with a way to report a mistake. */
export default function BetaNotice() {
  const { t, lang } = useLanguage();
  const pathname = useSitePath();
  if (!isBeta(lang) || pathname.startsWith("/admin") || pathname.startsWith("/games/monster-stage")) return null;
  return (
    <aside aria-label={t("Idioma em beta", "Language in beta")} className="border-t border-white/10 bg-black/20 px-6 py-5 text-center text-xs leading-5 text-zinc-400">
      <span className="mr-2 inline-block rounded-full border border-white/20 px-2 py-0.5 text-[11px] font-black tracking-widest text-zinc-200">BETA</span>
      {t("Este idioma está em beta: os textos foram traduzidos automaticamente e podem ter erros.", "This language is in beta: the texts were translated automatically and may have mistakes.")}{" "}
      <ReportTranslation />
    </aside>
  );
}
