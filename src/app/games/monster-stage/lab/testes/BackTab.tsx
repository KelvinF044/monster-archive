import { useSyncExternalStore } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getHudCopy } from "../../hud/hud-copy";
import { TESTS_PATH, isTesting, openTests } from "./session";

/** Only while a save of the test page is open (never on the official site): a tab on the edge of the screen, over everything, that leads back to the list. */
export default function BackTab({ locale }: { locale: Locale }) {
  const testing = useSyncExternalStore(() => () => {}, isTesting, () => false), text = getHudCopy(locale).backToTests;
  if (!testing) return null;
  return (
    <a href={TESTS_PATH} data-testid="tests-back" aria-label={text} title={text} onClick={(e) => { e.preventDefault(); openTests(); }}
      className="fixed right-0 top-1/2 z-[400] flex -translate-y-1/2 items-center rounded-l-xl border-2 border-r-0 border-[#2a1a05] bg-amber-300 px-0.5 py-3 sm:px-1 text-xs font-bold text-[#2a1a05] opacity-90 [writing-mode:vertical-rl] hover:opacity-100">
      {locale === "pt-BR" ? "Testes" : "Tests"}
    </a>
  );
}
