"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getGuideCopy } from "../../content/guide-copy";
import { getCopy } from "../../copy";
import { dayOf, type GameState } from "../../engine";
import { GUIDE, type GuideId } from "../../guide";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import HubScreen from "../../screens/HubScreen";
import ScreenRouter from "../../screens/ScreenRouter";
import Feedback from "../../sheets/Feedback";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import { SfxProvider } from "../../sfx/useSfx";
import MotionRoot from "../../ui/MotionRoot";
import { doneGame, storyGame } from "../pacote-5/sample";

/** Lab of package P6: the guide, the opinion card and the end of Fase 0. Address for pictures: ?v=guide-hype&lang=en (or guide-early-hype, opinion, phase0). */
export default function PacoteLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

/** Early: the first month, with most of the guide still closed. */
const early = (): GameState => ({ ...storyGame("2022-10-10", 3), phase: 0, phaseDone: false, evals: [], road: undefined, plot: undefined, building: undefined, staff: undefined });
const phase0 = (): GameState => ({ ...storyGame("2022-12-30", 6), day: dayOf("2022-12-30"), phase: 0, step: "phase-done", phaseDone: true });

function gameOf(v: string): GameState {
  if (v === "phase0") return phase0();
  if (v.startsWith("guide-early") || v === "house-early") return early();
  return v === "done" ? doneGame() : storyGame("2023-09-10");
}

function Lab() {
  const { locale, setLocale } = useLanguage();
  const pt = locale === "pt-BR", c = getGuideCopy(locale);
  const [view, setView] = useState<string | null>(null), [ready, setReady] = useState(false);
  useFitRootFont();
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), lang = q.get("lang");
    if (lang) setLocale(lang.startsWith("pt") ? "pt-BR" : "en");
    /* eslint-disable react-hooks/set-state-in-effect -- the lab starts from the address, once */
    setView(q.get("v"));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);
  if (!ready) return null;
  if (view) return <div data-testid="monster-stage" className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100"><Play key={view} view={view} onLeave={() => setView(null)} /></div>;
  const views: [string, string][] = [
    ["guide", pt ? "Guia: assunto novo" : "Guide: a new topic"], ["guide-early", pt ? "Guia: no primeiro mês" : "Guide: in the first month"], ["opinion", pt ? "Cartão de opinião" : "Opinion card"],
    ["phase0", pt ? "Fase 0 concluída" : "Phase 0 complete"], ["done", pt ? "Fase 1 concluída" : "Phase 1 complete"], ["house", pt ? "Agência" : "Agency"],
    ...GUIDE.map((t): [string, string] => [`guide-${t.id}`, c.topicsText[t.id].title]),
  ];
  return (
    <main data-testid="pacote-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Pacote 6" : "Package 6"}</h1>
          <div className="flex gap-1">{(["pt-BR", "en"] as const).map((l) => <button key={l} type="button" data-testid={`lab-lang-${l}`} aria-pressed={locale === l} onClick={() => setLocale(l)} className={`h-11 min-w-11 rounded-full px-3 text-sm font-bold ${locale === l ? "bg-violet-600" : "bg-white/10"}`}>{l === "pt-BR" ? "PT" : "EN"}</button>)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {views.map(([id, name]) => <button key={id} type="button" data-testid={`lab-${id}`} onClick={() => setView(id)} className="min-h-11 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-left text-sm hover:bg-white/15">{name}</button>)}
        </div>
      </div>
    </main>
  );
}

/** The real screens with the real rules. */
function Play({ view, onLeave }: { view: string; onLeave: () => void }) {
  const { locale } = useLanguage(), copy = getCopy(locale);
  const [game, setGame] = useState(() => gameOf(view));
  const [opinion, setOpinion] = useState(view === "opinion");
  const topic = view.replace(/^guide-(early-?)?/, "") as GuideId;
  const [sheet, setSheet] = useState<Sheet | null>(view.startsWith("guide") ? { id: "guide", ...(GUIDE.some((t) => t.id === topic) ? { topic } : {}) } : null);
  const props = { game, setGame, copy, locale, reset: onLeave, openFeedback: () => setOpinion(true) };
  return (
    <>
      <button type="button" data-testid="lab-back" onClick={onLeave} className="h-7 shrink-0 bg-black/60 text-xs text-zinc-400">◂ lab</button>
      <main className="relative flex min-h-0 flex-1 flex-col">
        {game.step === "hub" ? <HubScreen {...props} /> : <ScreenRouter {...props} />}
        {sheet ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
        {opinion ? <Feedback game={game} locale={locale} onClose={() => setOpinion(false)} /> : null}
      </main>
    </>
  );
}
