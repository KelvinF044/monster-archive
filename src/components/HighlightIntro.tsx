"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "@/components/SiteLink";
import { haptic } from "@/lib/app/native";
import { saveCookieChoice, useCookieChoice } from "@/lib/design/cookie-choice";
import { HIGHLIGHT_INTRO_COOKIE, type HomeHighlight } from "@/lib/home/highlight";

// Fixed seed: the same confetti on the server and in the browser. Phones show the first 26.
const PAPER = (() => {
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = ["#8b5cf6", "#ff2e88", "#fde68a", "#7dd3fc", "#ffffff"];
  return Array.from({ length: 60 }, (_, index) => ({
    fall: { "--x": `${(random() * 100).toFixed(2)}vw`, "--d": `${(7 + random() * 7).toFixed(2)}s`, "--delay": `${(-random() * 14).toFixed(2)}s`, "--drift": `${Math.round((random() - 0.5) * 140)}px` } as CSSProperties,
    bit: { width: 5 + Math.round(random() * 5), height: 8 + Math.round(random() * 8), background: colors[index % colors.length], animationDuration: `${(1.8 + random() * 2.4).toFixed(2)}s` },
  }));
})();

/**
 * Full-screen opening of a big mark, once per device: the Home waits behind it until one of the two buttons.
 * It comes open from the server and "Continue" is a form of the dialog itself, so it closes even before the
 * page's code arrives. Once the code is here it becomes modal: focus stays inside and the rest is inert.
 */
export default function HighlightIntro({ highlight, image, seen }: { highlight: HomeHighlight; image: string | null; seen: string }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const started = useRef(false);
  const leaving = useRef(false);
  const hidden = useCookieChoice(HIGHLIGHT_INTRO_COOKIE, seen) === highlight.id;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    // Closed by the fan before this code arrived.
    if (!started.current && !element.open) {
      saveCookieChoice(HIGHLIGHT_INTRO_COOKIE, highlight.id);
      return;
    }
    started.current = true;
    element.removeAttribute("open");
    element.showModal();
    // The whole opening is read first, and no button looks pressed.
    element.focus();
    // Leaving with the browser's back button: the next page must not stay blocked, and this one was not seen yet.
    return () => {
      leaving.current = true;
      element.close();
    };
  }, [highlight.id, hidden]);

  if (hidden) return null;
  const done = () => saveCookieChoice(HIGHLIGHT_INTRO_COOKIE, highlight.id);
  const short = t.pt ? "3B" : new Intl.NumberFormat(t.tag, { notation: "compact" }).format(highlight.goal);

  return (
    <dialog
      ref={dialog}
      open
      tabIndex={-1}
      aria-labelledby="highlight-intro-title"
      className="highlight-intro"
      onClose={() => {
        if (leaving.current) leaving.current = false;
        else done();
      }}
    >
      <div aria-hidden="true" className="highlight-intro-back">
        {image && <Image src={image} alt="" fill sizes="100vw" className="object-cover object-top opacity-50" />}
        <div className="highlight-intro-shade" />
        {PAPER.map(({ fall, bit }, index) => <i key={index} className="ny-paper" style={fall}><b className="rounded-xs" style={bit} /></i>)}
      </div>

      <div className="relative flex min-h-full flex-col items-center justify-center px-5 py-10 text-center [@media(max-height:480px)]:py-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-200 sm:text-sm">{t("BABYMONSTER no Spotify", "BABYMONSTER on Spotify")}</p>
        <h2 id="highlight-intro-title" className="text-white">
          <span className="highlight-intro-number block whitespace-nowrap font-display leading-none">{short}</span>
          <span className="mt-1 block text-2xl font-black sm:text-4xl">{t("Mais de 3 bilhões de streams", "Over 3 billion streams")}</span>
        </h2>
        <p className="mt-3 max-w-md text-balance text-sm leading-6 text-zinc-300 sm:text-base">{t("Parabéns, BABYMONSTER! E obrigado a cada MONSTIEZ que deu play.", "Congratulations, BABYMONSTER! And thank you to every MONSTIEZ who pressed play.")}</p>
        <div className="mt-7 flex w-full max-w-sm flex-col items-stretch gap-3 sm:w-auto sm:max-w-none sm:flex-row">
          <form method="dialog" className="contents">
            <button type="submit" onClick={() => haptic()} className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-8 text-base font-black text-black transition hover:bg-violet-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300">
              {t("Continuar", "Continue")}
            </button>
          </form>
          <Link href="/status/charts" onClick={done} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 bg-black/30 px-6 text-base font-bold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-purple-300">
            <Icon name="chart" />{t("Ver as mais ouvidas", "See the most played")}
          </Link>
        </div>
      </div>
    </dialog>
  );
}
