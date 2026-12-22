"use client";

import { useLanguage } from "@/components/LanguageProvider";
import ReportTranslation from "@/components/translations/ReportTranslation";

/**
 * "Automatic translation" seal of a news article or event, with the report button. It shows while any of
 * the page's texts is an automatic translation, and goes away when a person marks them all as reviewed.
 */
export default function AutomaticSeal({ of: texts, className = "" }: { of: (string | null | undefined)[]; className?: string }) {
  const { t, isAutomatic } = useLanguage();
  if (!texts.some(isAutomatic)) return null;
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs ${className}`}>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-sky-400/10 px-2.5 py-1 font-bold text-sky-200">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h9M8.5 3v2c0 4-2 7-4.5 8.5M6 9c1 2.5 3 4 5.5 5M12.5 21l4-10 4 10M14 17.5h5" /></svg>
        {t("Tradução automática", "Automatic translation")}
      </span>
      <ReportTranslation />
    </div>
  );
}
