"use client";

import Link from "@/components/SiteLink";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Translate } from "@/lib/i18n/translate";
import { useLanguage } from "@/components/LanguageProvider";
import TrophyArt from "@/components/trophies/TrophyArt";
import { setUrlParams } from "@/lib/app/url-params";
import type { Trophy } from "@/lib/trophies/data";
import { trophyDesign, type TrophyKind } from "@/lib/trophies/designs";
import Icon from "@/components/Icon";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";

const KINDS: TrophyKind[] = ["music_show", "award", "certification", "honor"];

const TEXT = {
  pt: {
    title: "Sala de Troféus",
    intro: "As vitórias em music shows, prêmios e certificações do BABYMONSTER. Toque em um troféu para ver os detalhes e a fonte.",
    all: "Todos",
    kinds: { music_show: "Music shows", award: "Premiações", certification: "Certificações", honor: "Placas e marcos" } as Record<TrophyKind, string>,
    count: (n: number) => (n === 1 ? "1 troféu" : `${n} troféus`),
    empty: "A prateleira ainda está sendo montada. Volte em breve!",
    source: "Fonte",
    close: "Fechar",
    art: "Troféus desenhados pelo Monster Archive, inspirados em cada prêmio. Não são as peças oficiais.",
    open: (name: string) => `Ver detalhes: ${name}`,
  },
  en: {
    title: "Trophy Room",
    intro: "BABYMONSTER's music show wins, awards and certifications. Tap a trophy to see the details and the source.",
    all: "All",
    kinds: { music_show: "Music shows", award: "Awards", certification: "Certifications", honor: "Plaques and milestones" } as Record<TrophyKind, string>,
    count: (n: number) => (n === 1 ? "1 trophy" : `${n} trophies`),
    empty: "The shelf is still being built. Come back soon!",
    source: "Source",
    close: "Close",
    art: "Trophies drawn by Monster Archive, inspired by each award. They are not the official pieces.",
    open: (name: string) => `See details: ${name}`,
  },
};

/** Plaques are stored once, in Portuguese; the known ones follow the visitor's language and names of awards stay as they are. */
function plaqueText(plaque: string, t: Translate) {
  const known: Record<string, string> = {
    "Platina": t("Platina", "Platinum"),
    "2x Platina": t("2x Platina", "2x Platinum"),
    "Platina Nemo": t("Platina Nemo", "Nemo Platinum"),
    "2x Platina Nemo": t("2x Platina Nemo", "2x Nemo Platinum"),
    "RIAJ Ouro": t("RIAJ Ouro", "RIAJ Gold"),
    "RIAJ Platina": t("RIAJ Platina", "RIAJ Platinum"),
    "1M inscritos": t("1M inscritos", "1M subscribers"),
    "10M inscritos": t("10M inscritos", "10M subscribers"),
    "1 milhão vendido": t("1 milhão vendido", "1 million sold"),
  };
  return known[plaque] ?? plaque;
}

/** Continuous shelf behind every grid row (row height 13.5rem). */
const SHELF_BACKGROUND = {
  backgroundImage: [
    "linear-gradient(to bottom, transparent 0, transparent 9.25rem, rgba(255,255,255,0.22) 9.25rem, rgba(196,181,253,0.18) 9.5rem, #2b2139 9.5rem, #150f1f 10.25rem, rgba(0,0,0,0.55) 10.25rem, transparent 11.25rem, transparent 13.5rem)",
  ].join(","),
  backgroundSize: "100% 13.5rem",
  backgroundRepeat: "repeat-y",
} as const;

type Balloon = { id: string; left: number; top: number; below: boolean; pinned: boolean };

export default function TrophyRoom({ trophies }: { trophies: Trophy[] }) {
  const { t } = useLanguage();
  const text = t.all(t.pt ? TEXT.pt : TEXT.en);
  const chosen = useSearchParams().get("tipo");
  const filter: TrophyKind | "all" = KINDS.find((kind) => kind === chosen) ?? "all";
  const [balloon, setBalloon] = useState<Balloon | null>(null);
  const balloonRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLElement | null>(null);

  const counts = useMemo(() => Object.fromEntries(KINDS.map((kind) => [kind, trophies.filter((t) => t.kind === kind).length])) as Record<TrophyKind, number>, [trophies]);
  const shelves = KINDS.filter((kind) => (filter === "all" || filter === kind) && counts[kind] > 0);
  const active = balloon ? trophies.find((t) => t.id === balloon.id) ?? null : null;

  const open = useCallback((id: string, target: HTMLElement, pinned: boolean) => {
    anchorRef.current = target;
    const rect = target.getBoundingClientRect();
    const width = Math.min(288, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 12));
    const below = rect.top < 240;
    setBalloon({ id, left, top: below ? rect.bottom + 8 : rect.top - 8, below, pinned });
  }, []);

  useEffect(() => {
    if (!balloon) return;
    const close = () => setBalloon(null);
    // A pinned balloon follows its trophy while the page scrolls.
    const follow = () => {
      if (balloon.pinned && anchorRef.current) open(balloon.id, anchorRef.current, true);
      else close();
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      if (balloonRef.current?.contains(target) || target.closest("[data-trophy]")) return;
      close();
    };
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [balloon, open]);

  const dateLabel = (trophy: Trophy) => trophy.date
    ? new Intl.DateTimeFormat(t.tag, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${trophy.date}T00:00:00Z`))
    : String(trophy.year);
  const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className={`mx-auto max-w-6xl px-4 pb-14 sm:px-6 ${PAGE_TOP}`}>
        <PageHeader eyebrow="MONSTER ARCHIVE / STATUS" title={text.title} intro={text.intro}
          action={<Link href="/status/charts" className="chip text-zinc-300 hover:bg-white/10"><Icon name="chart" />Charts</Link>} />

        {/* score bar, game style */}
        <div role="tablist" aria-label={text.title} className="-mx-4 mt-5 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 sm:pb-0">
          {(["all", ...KINDS] as const).map((kind) => {
            const value = kind === "all" ? trophies.length : counts[kind];
            const selected = filter === kind;
            return (
              <button
                key={kind}
                role="tab"
                aria-selected={selected}
                onClick={() => setUrlParams({ tipo: kind === "all" ? null : kind })}
                className={`tap-target min-w-28 shrink-0 snap-start rounded-2xl border px-4 py-2.5 text-left transition sm:min-w-0 sm:py-3 ${selected ? "border-amber-300/60 bg-amber-300/10 shadow-[0_0_24px_rgba(251,191,36,0.15)]" : "border-white/10 bg-white/[0.03] hover:border-white/25"}`}
              >
                <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-400">{kind === "all" ? text.all : text.kinds[kind]}</span>
                <span className="mt-1 flex items-center gap-2 font-display text-3xl text-amber-200"><Icon name="trophy" className="size-6" />{value}</span>
              </button>
            );
          })}
        </div>

        {trophies.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-zinc-400">{text.empty}</p>
        ) : (
          <div className="mt-7 space-y-12 md:mt-10">
            {shelves.map((kind) => {
              const items = trophies.filter((trophy) => trophy.kind === kind);
              return (
                <section key={kind} aria-labelledby={`shelf-${kind}`}>
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <h2 id={`shelf-${kind}`} className="text-2xl md:text-3xl">{text.kinds[kind]}</h2>
                    <span className="text-sm text-zinc-400">{text.count(items.length)}</span>
                  </div>
                  <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_60%),linear-gradient(to_bottom,#120d1b,#0a0710)] px-2 pt-4 sm:px-4">
                    <ul className="grid auto-rows-[13.5rem] grid-cols-3 sm:grid-cols-4 lg:grid-cols-6" style={SHELF_BACKGROUND}>
                      {items.map((trophy) => {
                        const design = trophyDesign(trophy.design, trophy.kind);
                        const plaque = plaqueText(trophy.plaque ?? trophy.ceremony, t);
                        const selected = balloon?.id === trophy.id;
                        return (
                          <li key={trophy.id} className="flex flex-col items-center">
                            <button
                              type="button"
                              data-trophy
                              aria-label={text.open(`${trophy.ceremony} ${trophy.year}`)}
                              aria-expanded={selected}
                              onClick={(event) => (selected && balloon?.pinned ? setBalloon(null) : open(trophy.id, event.currentTarget, true))}
                              onMouseEnter={(event) => { if (!balloon?.pinned && window.matchMedia("(hover: hover)").matches) open(trophy.id, event.currentTarget, false); }}
                              onMouseLeave={() => { if (!balloon?.pinned) setBalloon(null); }}
                              className="group flex h-[9.25rem] w-full flex-col items-center justify-end rounded-xl focus-visible:outline-2 focus-visible:outline-amber-300"
                            >
                              <TrophyArt
                                design={design}
                                className={`h-[8.5rem] w-auto drop-shadow-[0_8px_10px_rgba(0,0,0,0.6)] transition duration-300 group-hover:-translate-y-1 group-hover:drop-shadow-[0_0_18px_rgba(251,191,36,0.45)] ${selected ? "-translate-y-1 drop-shadow-[0_0_18px_rgba(251,191,36,0.55)]" : ""}`}
                              />
                            </button>
                            {/* plaque under the trophy */}
                            <div className="mt-[1.6rem] max-w-[96%] rounded-[4px] border border-amber-200/40 bg-gradient-to-b from-amber-200 to-amber-500 px-1.5 py-0.5 text-center text-black shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                              <span className="block font-display text-sm leading-tight">{trophy.year}</span>
                              <span className="block truncate text-[11px] font-bold uppercase leading-tight tracking-tight">{plaque}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <p className="mt-10 text-xs text-zinc-400">{text.art}</p>
      </div>

      {active && balloon ? (
        <div
          ref={balloonRef}
          role="dialog"
          aria-label={`${active.ceremony} ${active.year}`}
          className="fixed z-50 w-72 max-w-[calc(100vw-24px)] rounded-2xl border border-amber-200/30 bg-[#17111f]/95 p-4 text-sm shadow-2xl backdrop-blur"
          style={{ left: balloon.left, top: balloon.top, transform: balloon.below ? undefined : "translateY(-100%)" }}
          onMouseLeave={() => { if (!balloon.pinned) setBalloon(null); }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200">{text.kinds[active.kind]} · {active.year}</p>
          <p className="mt-1 font-display text-xl leading-tight">{active.ceremony}</p>
          {t.pick({ pt: active.categoryPt, en: active.category }) ? (
            <p className="mt-1 text-zinc-200">{t.pick({ pt: active.categoryPt, en: active.category })}</p>
          ) : null}
          {active.work ? <p className="mt-1 font-bold text-purple-200">“{active.work}”</p> : null}
          <p className="mt-1 text-zinc-400">{dateLabel(active)}</p>
          {t.pick({ pt: active.notesPt, en: active.notesEn }) ? <p className="mt-2 text-zinc-300">{t.pick({ pt: active.notesPt, en: active.notesEn })}</p> : null}
          <div className="mt-3 flex items-center justify-between gap-3">
            <a href={active.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-purple-300 underline-offset-4 hover:underline">
              {text.source}: {host(active.sourceUrl)} ↗
            </a>
            {balloon.pinned ? (
              <button type="button" onClick={() => setBalloon(null)} className="rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300 hover:bg-white/10">{text.close}</button>
            ) : null}
          </div>
        </div>
      ) : null}
    </main>
  );
}
