"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n/config";

import { getLaunchCopy } from "../../content/launch-copy";
import { getCopy } from "../../copy";
import { CONCEPTS, theSeven } from "../../debut";
import { SOLO_TYPES, type GameState, type Rank } from "../../engine";
import { faceOf } from "../../face";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import type { Reply } from "../../launch";
import MemoryPhoto from "../../memories/MemoryPhoto";
import JobArt from "../../modals/JobArt";
import { debutCardOf, drawDebutCard } from "../../screens/debut/debut-card";
import ScreenRouter from "../../screens/ScreenRouter";
import { SfxProvider } from "../../sfx/useSfx";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import MotionRoot from "../../ui/MotionRoot";
import { nightGame, type NightAt, type NightOptions } from "./sample";

/** Lab of Fase 2, package 3: every state without playing. Address for pictures: ?v=out&concept=retro&lang=en */
export default function FaseLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

type Paint = (locale: Locale) => ReactNode;
type View = { group: string; pt: string; en: string; game?: () => GameState; sheet?: Sheet | null; paint?: Paint };
/** The address can change the concept, the answer, the grade and the names (long=1) of every view. */
const ask = (k: string) => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(k));
const look = () => CONCEPTS.find((c) => c === ask("concept")) ?? "dreamy", opt = (): NightOptions => ({ long: ask("long") === "1", reply: (ask("reply") ?? undefined) as Reply | undefined, grade: (ask("grade") ?? undefined) as Rank | undefined, days: Number(ask("days") ?? 2), read: Number(ask("read") ?? 0) });
const night = (at: NightAt, more: NightOptions = {}) => () => nightGame(at, look(), { ...opt(), ...more });
const VIEWS: Record<string, View> = {
  midnight: { group: "1", pt: "Meia-noite", en: "Midnight", game: night("eve") },
  "midnight-hint": { group: "1", pt: "Meia-noite, primeira vez", en: "Midnight, first time", game: night("eve", { first: true }) },
  out: { group: "1", pt: "A música saiu", en: "It is out", game: night("out") },
  door: { group: "1", pt: "Atrás da cortina", en: "Behind the curtain", game: night("replied") },
  result: { group: "2", pt: "Resultado", en: "Result", game: night("result") },
  cards: { group: "2", pt: "Imagem para compartilhar", en: "Picture to share", paint: (l) => <Cards locale={l} /> },
  fans: { group: "3", pt: "Mural dos fãs", en: "Fan wall", game: night("after"), sheet: { id: "fans" } },
  hub: { group: "4", pt: "Prédio depois do debut", en: "Building after the debut", game: night("after"), sheet: null },
  room: { group: "4", pt: "Sala do debut depois", en: "Debut room after it", game: night("after"), sheet: { id: "debut" } },
  road: { group: "4", pt: "Rumo ao debut depois", en: "Road after the debut", game: night("after"), sheet: { id: "road" } },
  photos: { group: "5", pt: "Fotos do álbum", en: "Album photos", paint: (l) => <Photos locale={l} /> },
  jobs: { group: "5", pt: "Trabalhos solo", en: "Solo jobs", paint: () => <Jobs /> },
};
const GROUPS: Record<string, [pt: string, en: string]> = { 1: ["A noite", "The night"], 2: ["Resultado", "Result"], 3: ["Mural", "Wall"], 4: ["Agência depois", "The agency after"], 5: ["Fotos e trabalhos", "Photos and jobs"] };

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
      <main className="relative flex min-h-0 flex-1 flex-col">{now.paint ? now.paint(locale) : <Play key={view} view={now} />}</main>
    </div>
  );
  return (
    <main data-testid="fase-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Fase 2, pacote 3" : "Fase 2, package 3"}</h1>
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

/** The real screens over the real rules: the step of the save picks the screen, like in the game. */
function Play({ view }: { view: View }) {
  const { locale } = useLanguage(), copy = getCopy(locale), [game, setGame] = useState<GameState>(view.game!), [sheet, setSheet] = useState<Sheet | null>(view.sheet ?? null);
  return (
    <>
      <ScreenRouter game={game} setGame={setGame} copy={copy} locale={locale} reset={() => setGame(view.game!())} />
      {sheet && game.step === "hub" ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
    </>
  );
}

function Photos({ locale }: { locale: Locale }) {
  const g = nightGame("eve", look()), cast = theSeven(g).map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) }));
  const list = CONCEPTS.flatMap((concept) => (["midnight", "firstStage"] as const).map((id) => ({ id, vars: { concept, grade: "A" } })));
  return <div className="absolute inset-0 grid grid-cols-2 content-start gap-3 overflow-y-auto p-3 lg:grid-cols-4">{list.map((v, i) => <MemoryPhoto key={i} memory={{ ...v, day: g.day, seen: true, cast: [...cast.slice(i % 7), ...cast.slice(0, i % 7)] } as unknown as Parameters<typeof MemoryPhoto>[0]["memory"]} locale={locale} />)}</div>;
}

/** The five pictures, as the file that is shared. */
function Cards({ locale }: { locale: Locale }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    const el = box.current;
    void (async () => { for (const c of CONCEPTS) { const input = debutCardOf(nightGame("result", c, opt()), locale); if (!input || dead) return; const view = await drawDebutCard(input); if (dead) return; view.style.cssText = "height:100%;width:auto;flex:none"; el?.append(view); } if (el) el.dataset.ready = "1"; })();
    return () => { dead = true; el?.replaceChildren(); };
  }, [locale]);
  return <div ref={box} data-testid="lab-cards" className="absolute inset-0 flex gap-2 overflow-x-auto p-2" />;
}

/** The five solo jobs, with somebody going and with the place still empty. */
function Jobs() {
  const { locale } = useLanguage(), g = nightGame("after", look()), seven = theSeven(g), c = getLaunchCopy(locale).solo.list;
  return <div className="absolute inset-0 grid grid-cols-2 content-start gap-3 overflow-y-auto p-3 sm:grid-cols-5">{SOLO_TYPES.flatMap((solo, i) => [seven[i], null].map((who) => <div key={`${solo}${who?.id}`} className="h-[18rem]"><JobArt kind="model" solo={solo} client={c[solo].client} who={who} /></div>))}</div>;
}
