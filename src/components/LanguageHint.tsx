"use client";

import { useCallback, useSyncExternalStore } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { isRobot } from "@/lib/crawlers";
import { languageOf, type Lang } from "@/lib/i18n/config";
import { answerHint, currentHint, subscribeHint } from "@/lib/i18n/hint";
import { useSitePath } from "@/lib/i18n/navigation";
import { preloadLanguage } from "@/lib/i18n/tables";

const HIDDEN_ON = /^\/(admin|offline|auth|games\/monster-stage)(\/|$)/;

/** Written in the language being offered, not in the one on the screen. */
const TEXTS = new Map<Lang, { question: string; accept: string; close: string }>([
  ["en", { question: "View the site in English?", accept: "Switch", close: "Close" }],
  ["pt-BR", { question: "Ver o site em português?", accept: "Mudar", close: "Fechar" }],
  ["ko", { question: "한국어로 볼까요?", accept: "변경", close: "닫기" }],
  ["ja", { question: "日本語で表示しますか?", accept: "切り替え", close: "閉じる" }],
]);

/** Language to offer to this visitor on this page, or null. */
export function useLanguageHint(): Lang | null {
  const { lang } = useLanguage();
  const pathname = useSitePath();
  const read = useCallback(() => (isRobot(navigator.userAgent) ? null : currentHint(lang)), [lang]);
  const offer = useSyncExternalStore(subscribeHint, read, () => null);
  return HIDDEN_ON.test(pathname) ? null : offer;
}

/** Small card once per browser, above the tab bar on phones and under the header on computers: the site also exists in the visitor's language. */
export default function LanguageHint() {
  const { setLang } = useLanguage();
  const offer = useLanguageHint();
  if (!offer) return null;
  const text = TEXTS.get(offer)!;

  return (
    <aside
      lang={languageOf(offer).tag}
      aria-label={text.question}
      data-testid="language-hint"
      className="install-card fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[45] mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-violet-400/30 bg-night-800/95 py-2 pl-4 pr-1.5 text-white shadow-2xl shadow-black/60 backdrop-blur-xl lg:bottom-auto lg:left-auto lg:right-6 lg:top-[5.5rem] lg:mx-0"
    >
      <p className="min-w-0 flex-1 text-sm font-semibold leading-snug">{text.question}</p>
      <button
        type="button"
        onPointerEnter={() => preloadLanguage(offer)}
        onClick={() => setLang(offer)}
        className="min-h-10 shrink-0 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
      >
        {text.accept}
      </button>
      <button type="button" onClick={answerHint} aria-label={text.close} className="flex size-10 shrink-0 items-center justify-center rounded-full text-zinc-300 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </aside>
  );
}
