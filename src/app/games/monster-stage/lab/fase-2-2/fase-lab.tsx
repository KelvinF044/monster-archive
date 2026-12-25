"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getCopy } from "../../copy";
import type { GameState } from "../../engine";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import HubScreen from "../../screens/HubScreen";
import { SfxProvider } from "../../sfx/useSfx";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import MotionRoot from "../../ui/MotionRoot";
import FilmView from "./film-view";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { theSeven, type Concept } from "../../debut";
import { faceOf } from "../../face";
import { SETS, type MvBudget } from "../../mv";
import { TEASERS } from "../../teasers";
import { drawPoster } from "../../mv/scene/poster";
import { posterOf } from "../../sheets/debut/share-mv";
import { countdownGame, mvGame, type MvAt } from "./sample";

/** Lab of Fase 2, package 2: every state without playing. Address for pictures: ?v=film&concept=retro&lang=en */
export default function FaseLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

type View = { group: string; pt: string; en: string; game?: () => GameState; sheet?: Sheet | null; paint?: () => ReactNode };
/** The address can change the concept, the budget and the names (long=1) of every view. */
const ask = (k: string) => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(k));
const look = () => (ask("concept") ?? "dreamy") as Concept, opt = () => ({ long: ask("long") === "1", budget: (ask("budget") ?? "full") as MvBudget });
const mv = (at: MvAt) => () => mvGame(at, look(), opt());
const VIDEO: Sheet = { id: "debut", at: "video" }, PREMIERE: Sheet = { id: "debut", at: "premiere" }, WALL: Sheet = { id: "debut" }, COUNT: Sheet = { id: "debut", at: "countdown" };
const ALL = [...TEASERS];
const VIEWS: Record<string, View> = {
  film: { group: "1", pt: "O MV (com régua)", en: "The video (scrubber)", paint: () => <FilmView /> },
  sheet: { group: "1", pt: "Folha de contato", en: "Contact sheet", paint: () => <FilmView sheet /> },
  studio: { group: "2", pt: "Estúdio", en: "Studio", game: mv("free"), sheet: VIDEO },
  "studio-poor": { group: "2", pt: "Sem dinheiro", en: "No money", game: mv("poor"), sheet: VIDEO },
  "studio-tired": { group: "2", pt: "Sem energia", en: "Too tired", game: mv("tired"), sheet: VIDEO },
  "studio-long": { group: "2", pt: "Nomes compridos", en: "Long names", game: () => mvGame("free", look(), { long: true }), sheet: VIDEO },
  editing: { group: "2", pt: "Na edição", en: "Being edited", game: mv("editing"), sheet: VIDEO },
  premiere: { group: "3", pt: "Estreia", en: "Premiere", game: mv("ready"), sheet: PREMIERE },
  watched: { group: "3", pt: "Já assistido", en: "Already watched", game: mv("watched"), sheet: PREMIERE },
  "count-locked": { group: "4", pt: "Contagem, faltam peças", en: "Countdown, pieces missing", game: () => countdownGame(look(), 0, [], { bare: true, ...opt() }), sheet: COUNT },
  "count-empty": { group: "4", pt: "Contagem vazia", en: "Countdown, empty", game: () => countdownGame(look(), 0, [], opt()), sheet: COUNT },
  "count-plan": { group: "4", pt: "Contagem planejada", en: "Countdown, planned", game: () => countdownGame(look(), 0, ALL, opt()), sheet: COUNT },
  "count-run": { group: "4", pt: "Contagem no ar", en: "Countdown, running", game: () => countdownGame(look(), Number(ask("posted") ?? 4), [...ALL.slice(0, 5), null, "cover"], opt()), sheet: COUNT },
  "count-over": { group: "4", pt: "Contagem terminada", en: "Countdown, over", game: () => countdownGame(look(), 7, ALL, opt()), sheet: COUNT },
  "wall-locked": { group: "5", pt: "Parede: MV trancado", en: "Wall: video locked", game: mv("single"), sheet: WALL },
  "wall-free": { group: "5", pt: "Parede: filmar", en: "Wall: time to film", game: mv("free"), sheet: WALL },
  "wall-editing": { group: "5", pt: "Parede: editando", en: "Wall: editing", game: mv("editing"), sheet: WALL },
  "wall-ready": { group: "5", pt: "Parede: MV pronto", en: "Wall: video ready", game: mv("ready"), sheet: WALL },
  "wall-count": { group: "5", pt: "Parede: contagem", en: "Wall: countdown", game: () => countdownGame(look(), 4, ALL, opt()), sheet: WALL },
  "hub-editing": { group: "5", pt: "Prédio: editando", en: "Building: editing", game: mv("editing"), sheet: null },
  "hub-count": { group: "5", pt: "Prédio: teaser no ar", en: "Building: teaser out", game: () => countdownGame(look(), Number(ask("posted") ?? 4), ALL, opt()), sheet: null },
  posters: { group: "6", pt: "Cartaz do MV", en: "Poster of the MV", paint: () => <Posters /> },
  photos: { group: "6", pt: "Fotos do álbum", en: "Album photos", paint: () => <Photos /> },
};
const GROUPS: Record<string, [pt: string, en: string]> = { 1: ["O MV", "The video"], 2: ["Gravação", "The shoot"], 3: ["Estreia", "Premiere"], 4: ["Contagem", "Countdown"], 5: ["Parede e prédio", "Wall and building"], 6: ["Fotos e pôster", "Photos and poster"] };

function Lab() {
  const { locale, setLocale } = useLanguage(), pt = locale === "pt-BR";
  const [view, setView] = useState<string | null>(null), [ready, setReady] = useState(false);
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
  const now = view ? VIEWS[view] : null, bare = new URLSearchParams(window.location.search).get("bare") === "1";
  const back = bare ? null : <button type="button" data-testid="lab-back" onClick={() => setView(null)} className="h-7 w-full shrink-0 bg-black/60 text-xs text-zinc-400">◂ lab</button>;
  if (now) return (
    <div data-testid="monster-stage" className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100">
      {back}
      <main className="relative flex min-h-0 flex-1 flex-col">{now.paint ? now.paint() : <Play key={view} view={now} />}</main>
    </div>
  );
  return (
    <main data-testid="fase-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Fase 2, pacote 2" : "Fase 2, package 2"}</h1>
          <div className="flex gap-1">{(["pt-BR", "en"] as const).map((l) => <button key={l} type="button" data-testid={`lab-lang-${l}`} aria-pressed={locale === l} onClick={() => setLocale(l)} className={`h-11 min-w-11 rounded-full px-3 text-sm font-bold ${locale === l ? "bg-violet-600" : "bg-white/10"}`}>{l === "en" ? "EN" : "PT"}</button>)}</div>
        </div>
        {Object.entries(GROUPS).map(([group, title]) => (
          <section key={group}>
            <h2 className="mb-2 text-lg font-bold">{title[pt ? 0 : 1]}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(VIEWS).filter(([, v]) => v.group === group).map(([id, v]) => <button key={id} type="button" data-testid={`lab-${id}`} onClick={() => setView(id)} className="min-h-11 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-left text-sm font-semibold hover:bg-white/15">{pt ? v.pt : v.en}</button>)}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

/** The real windows over the real agency, with the real rules. */
function Play({ view }: { view: View }) {
  const { locale } = useLanguage(), copy = getCopy(locale), [game, setGame] = useState<GameState>(view.game!), [sheet, setSheet] = useState<Sheet | null>(view.sheet === undefined ? { id: "debut" } : view.sheet);
  return (
    <>
      <HubScreen game={game} setGame={setGame} copy={copy} locale={locale} reset={() => setGame(view.game!())} />
      {sheet ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
    </>
  );
}

function Photos() {
  const { locale } = useLanguage(), g = mvGame("watched", look()), cast = theSeven(g).map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) }));
  const list = [...SETS.map((set) => ({ id: "mvSet", vars: { set, concept: look() } })), ...(["elegant", "rebel", "colorful", "retro", "dreamy"] as Concept[]).map((concept) => ({ id: "countdown", vars: { concept } }))];
  return <div className="absolute inset-0 grid grid-cols-2 content-start gap-3 overflow-y-auto p-3 lg:grid-cols-5">{list.map((v, i) => <MemoryPhoto key={i} memory={{ ...v, day: g.day, seen: true, cast } as unknown as Parameters<typeof MemoryPhoto>[0]["memory"]} locale={locale} />)}</div>;
}

/** The five posters, as the file that is shared. */
function Posters() {
  const { locale } = useLanguage(), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    void (async () => { for (const c of ["elegant", "rebel", "colorful", "retro", "dreamy"] as Concept[]) { const input = posterOf(mvGame("watched", c, opt()), locale); if (!input || dead) return; const view = await drawPoster(input); if (dead) return; view.style.cssText = "height:100%;width:auto;flex:none"; box.current?.append(view); } if (box.current) box.current.dataset.ready = "1"; })();
    const el = box.current; return () => { dead = true; el?.replaceChildren(); };
  }, [locale]);
  return <div ref={box} data-testid="lab-posters" className="absolute inset-0 flex gap-2 overflow-x-auto p-2" />;
}
