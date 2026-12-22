"use client";

import { useSiteRouter } from "@/lib/i18n/navigation";

import { canGoBack, forgetLastPage, haptic, parentPath } from "@/lib/app/native";
import type { Translate } from "@/lib/i18n/translate";

/**
 * Back arrow for inner pages of the installed app, which has no browser back button.
 * Goes to the previous page, or to the parent section when the app opened straight on this page.
 */
export default function AppBackButton({ pathname, t }: { pathname: string; t: Translate }) {
  const router = useSiteRouter();
  return (
    <button
      type="button"
      onClick={() => {
        haptic();
        if (canGoBack()) {
          forgetLastPage();
          router.back();
        } else {
          router.push(parentPath(pathname));
        }
      }}
      aria-label={t("Voltar", "Back")}
      className="tap-target -ml-1 mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white transition active:scale-95 lg:hidden"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m15 5-7 7 7 7" />
      </svg>
    </button>
  );
}
