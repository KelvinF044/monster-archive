"use client";

import { useEffect, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { BM_NEWS } from "../../content/bm-news";
import { getPhase1Scenes } from "../../content/phase1-scenes";
import { eventView } from "../../content/event-text";
import { getCopy } from "../../copy";
import { dayOf, type GameState } from "../../engine";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { PHASE1_EVENT_IDS } from "../../content/phase1-events";
import type { EventId } from "../../phase0";
import HubScreen from "../../screens/HubScreen";
import ScreenRouter from "../../screens/ScreenRouter";
import { SfxProvider } from "../../sfx/useSfx";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import MotionRoot from "../../ui/MotionRoot";
import { debutGame, diaryGame, doneGame, eventGame, finalGame, lineupGame, newsGame, SCENES, sceneGame, storyGame } from "./sample";

/**
 * Lab of package P5: every scene, screen and window, without playing. Address for pictures: ?v=scene-newYear&lang=en
 * The names of the views are the keys of VIEWS.
 */
export default function PacoteLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

type View = { group: string; pt: string; en: string; game?: () => GameState; sheet?: Sheet; paint?: () => ReactNode; /** Something that arrives a moment later. */ after?: (g: GameState) => void };
const VIEWS: Record<string, View> = {
  ...Object.fromEntries(SCENES.map((id) => [`scene-${id}`, { group: "1", pt: getPhase1Scenes("pt-BR")[id].title + (id.endsWith("Late") ? " (depois)" : id === "investorSmall" ? " (nota baixa)" : ""), en: getPhase1Scenes("en")[id].title + (id.endsWith("Late") ? " (later)" : id === "investorSmall" ? " (low grade)" : ""), game: () => sceneGame(id) }])),
  "one-blossoms": { group: "1", pt: "Só uma trainee: flores", en: "Only one trainee: blossoms", game: () => sceneGame("blossoms", 1) },
  "one-noctyra": { group: "1", pt: "Só uma trainee: NOCTYRA", en: "Only one trainee: NOCTYRA", game: () => sceneGame("noctyra", 1) },
  "long-summerFair": { group: "1", pt: "Nome longo: festa", en: "Long name: the fair", game: () => sceneGame("summerFair", 11, 9) },
  "result-passed": { group: "2", pt: "Resultado: aprovadas", en: "Result: they passed", game: () => finalGame(true) },
  "result-failed": { group: "2", pt: "Resultado: ainda não", en: "Result: not yet", game: () => finalGame(false, 7) },
  "result-ten": { group: "2", pt: "Resultado: 10 trainees", en: "Result: 10 trainees", game: () => finalGame(true, 10) },
  ...Object.fromEntries([7, 8, 10].map((n) => [`lineup-${n}`, { group: "2", pt: `Escalação: ${n} trainees`, en: `Lineup: ${n} trainees`, game: () => lineupGame(n) }])),
  done: { group: "2", pt: "Fase 1 concluída", en: "Phase 1 complete", game: () => doneGame() },
  "done-long": { group: "2", pt: "Fase 1 concluída: nomes longos", en: "Phase 1 complete: long names", game: () => doneGame(true) },
  "house-news": { group: "3", pt: "Agência: chega uma notícia", en: "Agency: news arrives", game: () => newsGame("2023-05-14", 0), after: (g) => { const n = BM_NEWS.filter((v) => dayOf(v.date) > g.day)[0]; g.plot!.news.unshift({ id: n.id, day: g.day, seen: false }); } },
  "house-quiet": { group: "3", pt: "Agência: nada novo", en: "Agency: nothing new", game: () => newsGame("2023-05-14", 0) },
  "house-debut": { group: "3", pt: "Agência: depois da escolha", en: "Agency: after the choice", game: () => ({ ...doneGame(), step: "hub" }) },
  news: { group: "3", pt: "TV: notícia nova", en: "TV: fresh news", game: () => newsGame(), sheet: { id: "news" } },
  "news-one": { group: "3", pt: "TV: só uma trainee", en: "TV: only one trainee", game: () => newsGame("2023-06-01", 1, 1), sheet: { id: "news" } },
  "news-empty": { group: "3", pt: "TV: nada ainda", en: "TV: nothing yet", game: () => storyGame("2022-12-31"), sheet: { id: "news" } },
  ...Object.fromEntries(BM_NEWS.map((v) => [`news-${v.id}`, { group: "4", pt: v.text["pt-BR"].headline, en: v.text.en.headline, game: () => newsGame("2023-12-05", 0), sheet: { id: "news", item: v.id } as const }])),
  diary: { group: "3", pt: "Diário cheio", en: "Diary, full", game: () => diaryGame(), sheet: { id: "diary" } },
  "diary-few": { group: "3", pt: "Diário: 3 cenas", en: "Diary: 3 scenes", game: () => diaryGame(3), sheet: { id: "diary" } },
  "diary-empty": { group: "3", pt: "Diário em branco", en: "Diary, blank", game: () => diaryGame(0), sheet: { id: "diary" } },
  "diary-debut": { group: "3", pt: "Diário: até o debut", en: "Diary: up to the debut", game: () => ({ ...doneGame(), step: "hub" }), sheet: { id: "diary" } },
  "road-goals": { group: "3", pt: "Estrada: metas da final", en: "Road: goals of the final", game: () => storyGame("2023-10-20", 6), sheet: { id: "road" } },
  "road-today": { group: "3", pt: "Estrada: tudo pronto", en: "Road: all set", game: () => { const g = storyGame("2023-11-20"); return { ...g, evals: [...g.evals!, ...g.evals!] }; }, sheet: { id: "road" } },
  "road-debut": { group: "3", pt: "Estrada: as sete", en: "Road: the seven", game: () => ({ ...doneGame(), step: "hub" }), sheet: { id: "road" } },
  photos: { group: "3", pt: "As 5 fotos novas", en: "The 5 new photos", paint: () => <Photos /> },
  ...Object.fromEntries(PHASE1_EVENT_IDS.map((id: EventId, i: number) => [`event-${id}`, { group: "5", pt: eventView("pt-BR", id, "Lim Dasol", "Hikari Mori").title, en: eventView("en", id, "Lim Dasol", "Hikari Mori").title, game: () => eventGame(id, i % 7) }])),
  ...Object.fromEntries((["homesick", "cold", "vanta", "lateNight", "chicken"] as EventId[]).map((id, i) => [`event-${id}`, { group: "5", pt: eventView("pt-BR", id, "Lim Dasol", "Hikari Mori").title, en: eventView("en", id, "Lim Dasol", "Hikari Mori").title, game: () => eventGame(id, i) }])),
};
const GROUPS: Record<string, [pt: string, en: string]> = { 1: ["As cenas da Fase 1", "The scenes of Phase 1"], 2: ["A noite da final", "The final night"], 3: ["Agência, TV, diário e estrada", "Agency, TV, diary and road"], 4: ["Cada notícia", "Each piece of news"], 5: ["Eventos", "Events"] };

function Lab() {
  const { locale, setLocale } = useLanguage();
  const pt = locale === "pt-BR";
  const [view, setView] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useFitRootFont();
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), lang = q.get("lang"), v = q.get("v");
    if (lang) setLocale(lang.startsWith("pt") ? "pt-BR" : "en");
    /* eslint-disable react-hooks/set-state-in-effect -- the lab starts from the address, once */
    if (v && VIEWS[v]) setView(v);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);
  if (!ready) return null;
  const now = view ? VIEWS[view] : null;
  if (now?.paint) return <main className="fixed inset-0 z-[100] overflow-y-auto bg-[#1a0f2b] p-3 text-zinc-100"><button type="button" onClick={() => setView(null)} className="mb-3 h-11 rounded-full bg-white/10 px-4 text-sm">◂ lab</button>{now.paint()}</main>;
  if (now) return <div data-testid="monster-stage" className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100"><Play key={view} view={now} onLeave={() => setView(null)} /></div>;
  return (
    <main data-testid="pacote-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Pacote 5" : "Package 5"}</h1>
          <div className="flex gap-1">{(["pt-BR", "en"] as const).map((l) => <button key={l} type="button" data-testid={`lab-lang-${l}`} aria-pressed={locale === l} onClick={() => setLocale(l)} className={`h-11 min-w-11 rounded-full px-3 text-sm font-bold ${locale === l ? "bg-violet-600" : "bg-white/10"}`}>{l === "en" ? "EN" : "PT"}</button>)}</div>
        </div>
        {Object.entries(GROUPS).map(([group, name]) => (
          <section key={group}>
            <h2 className="mb-2 text-lg font-bold">{name[pt ? 0 : 1]}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(VIEWS).filter(([, v]) => v.group === group).map(([id, v]) => <button key={id} type="button" data-testid={`lab-${id}`} onClick={() => setView(id)} className="min-h-11 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-left text-sm font-semibold hover:bg-white/15">{pt ? v.pt : v.en}</button>)}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

/** The real game with the real rules: a choice made here really leads to the next screen. */
function Play({ view, onLeave }: { view: View; onLeave: () => void }) {
  const { locale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState(() => (view.game ?? storyGame)());
  const [sheet, setSheet] = useState<Sheet | null>(view.sheet ?? null);
  const { after } = view;
  useEffect(() => {
    if (!after) return;
    const id = window.setTimeout(() => setGame((g) => { const next = structuredClone(g); after(next); return next; }), 1500);
    return () => window.clearTimeout(id);
  }, [after]);
  return (
    <>
      <button type="button" data-testid="lab-back" onClick={onLeave} className="h-7 shrink-0 bg-black/60 text-xs text-zinc-400">◂ lab</button>
      <main className="relative flex min-h-0 flex-1 flex-col">
        {game.step === "hub" ? <HubScreen game={game} setGame={setGame} copy={copy} locale={locale} reset={onLeave} /> : <ScreenRouter game={game} setGame={setGame} copy={copy} locale={locale} reset={onLeave} />}
        {sheet ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
      </main>
    </>
  );
}

function Photos() {
  const { locale } = useLanguage();
  const g = debutGame(), cast = g.trainees.map((t) => ({ id: t.id, name: t.name, face: t.look.face ?? 0 }));
  const list = [7, 2].flatMap((n) => (["blossoms", "fair", "radio", "finalNight", "ourSeven"] as const).map((id, i) => ({ id, day: g.day - 200 + i * 40, seen: true, cast: cast.slice(0, Math.min(n, [5, 4, 3, 7, 7][i])) })));
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{list.map((v, i) => <MemoryPhoto key={i} memory={v} locale={locale} />)}</div>;
}
