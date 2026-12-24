"use client";

import { useEffect, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n/config";

import { getPromoCopy } from "../../content/promo-copy";
import { getCopy } from "../../copy";
import { CONCEPTS, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { ACTS, EXPRESSIONS, SHOWS } from "../../promo";
import { ActEmblem, PosePerson, SlotIcon, Trophy } from "../../screens/promo/promo-parts";
import ScreenRouter from "../../screens/ScreenRouter";
import { SfxProvider } from "../../sfx/useSfx";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import MotionRoot from "../../ui/MotionRoot";
import StageView from "../fase-2-1/stage-view";
import { promoGame, type PromoAt, type PromoOptions } from "./sample";

/** Lab of Fase 2, package 4: every state without playing. Address for pictures: ?v=pose&concept=retro&lang=en */
export default function FaseLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

type View = { group: string; pt: string; en: string; game?: () => GameState; sheet?: Sheet | null; paint?: (locale: Locale) => ReactNode };
/** The address can change the concept, the day, the week, the place and the names (long=1) of every view. */
const ask = (k: string) => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(k));
const num = (k: string) => (ask(k) === null ? undefined : Number(ask(k)));
const look = () => CONCEPTS.find((c) => c === ask("concept")) ?? "dreamy";
const own = (): PromoOptions => Object.fromEntries(Object.entries({ long: ask("long") === "1" || undefined, week: num("week"), on: num("on"), energy: num("energy"), place: num("place"), expression: ask("face") ?? undefined, noctyra: ask("noctyra") === "1" || undefined, viral: ask("viral") === null ? undefined : ask("viral") === "1", fans: num("fans") }).filter(([, v]) => v !== undefined));
const promo = (at: PromoAt, more: PromoOptions = {}) => () => promoGame(at, look(), { ...more, ...own() });
const WEEK: Sheet = { id: "promo" };
const VIEWS: Record<string, View> = {
  agenda: { group: "1", pt: "Primeira semana", en: "First week", game: promo("hub", { fresh: true }), sheet: WEEK },
  "agenda-mid": { group: "1", pt: "Sexta da semana 3", en: "Friday of week 3", game: promo("hub", { week: 3, on: 4 }), sheet: WEEK },
  "agenda-full": { group: "1", pt: "Semana cheia", en: "Full week", game: promo("hub", { week: 2, energy: 34, agenda: { votes: "go", plays: "go", live: "go", signing: "go", grand: "go" } }), sheet: WEEK },
  "agenda-extra": { group: "1", pt: "Semana extra", en: "Extra week", game: promo("hub", { week: 7 }), sheet: WEEK },
  "agenda-over": { group: "1", pt: "Promoção terminada", en: "Promotion over", game: promo("hub", { week: 7, fans: 64_000, over: true }), sheet: WEEK },
  "show-votes": { group: "2", pt: "Bastidores, terça", en: "Backstage, Tuesday", game: promo("show", { on: 1 }) },
  "show-plays": { group: "2", pt: "Bastidores, quinta", en: "Backstage, Thursday", game: promo("show", { week: 2, on: 3 }) },
  "show-live": { group: "2", pt: "Bastidores, sexta", en: "Backstage, Friday", game: promo("show", { week: 3, on: 4 }) },
  "show-grand": { group: "2", pt: "Bastidores, domingo", en: "Backstage, Sunday", game: promo("show", { week: 3, on: 6 }) },
  "show-tired": { group: "2", pt: "Cansadas e sem reservas", en: "Tired and no reserves", game: promo("show", { on: 1, energy: 22, alone: true }) },
  "pose-votes": { group: "3", pt: "Pose final, terça", en: "Final pose, Tuesday", game: promo("pose", { on: 1 }) },
  "pose-plays": { group: "3", pt: "Pose final, quinta", en: "Final pose, Thursday", game: promo("pose", { week: 2, on: 3 }) },
  "pose-live": { group: "3", pt: "Pose final, sexta", en: "Final pose, Friday", game: promo("pose", { week: 2, on: 4 }) },
  "pose-grand": { group: "3", pt: "Pose final, domingo", en: "Final pose, Sunday", game: promo("pose", { week: 3, on: 6 }) },
  "result-1": { group: "4", pt: "1º lugar", en: "1st place", game: promo("show-result", { on: 1, place: 1, viral: true, expression: "heart" }) },
  "result-2": { group: "4", pt: "2º lugar", en: "2nd place", game: promo("show-result", { week: 2, on: 3, place: 2, expression: "wink" }) },
  "result-3": { group: "4", pt: "3º lugar", en: "3rd place", game: promo("show-result", { week: 3, on: 4, place: 3, expression: "smile", noctyra: true }) },
  "result-grand": { group: "4", pt: "1º lugar no domingo", en: "1st place on Sunday", game: promo("show-result", { week: 3, on: 6, place: 1, expression: "serious", noctyra: true }) },
  ...Object.fromEntries(SHOWS.map((show) => [`stage-${show}`, { group: "8", pt: `Cenário: ${getPromoCopy("pt-BR").shows[show].name}`, en: `Set: ${getPromoCopy("en").shows[show].name}`, paint: () => <StageView concept={look()} place={show} backup={Number(ask("backup") ?? 4)} /> }])),
  signing: { group: "5", pt: "Autógrafos", en: "Autographs", game: promo("signing", { on: 5 }) },
  "signing-result": { group: "5", pt: "Autógrafos, resultado", en: "Autographs, result", game: promo("signing-result", { on: 5 }) },
  hub: { group: "6", pt: "Prédio em dia de programa", en: "Building on a show day", game: promo("hub", { week: 4, on: 1 }), sheet: null },
  fans: { group: "6", pt: "Mural dos fãs", en: "Fan wall", game: promo("hub", { week: 3, on: 2 }), sheet: { id: "fans" } },
  room: { group: "6", pt: "Sala do debut", en: "Debut room", game: promo("hub", { week: 2, on: 2 }), sheet: { id: "debut" } },
  road: { group: "6", pt: "Caminho", en: "Road", game: promo("hub", { week: 2, on: 2 }), sheet: { id: "road" } },
  photos: { group: "7", pt: "Fotos do álbum", en: "Album photos", paint: (l) => <Photos locale={l} /> },
  art: { group: "7", pt: "Troféus, artistas e poses", en: "Trophies, acts and poses", paint: (l) => <Art locale={l} /> },
};
const GROUPS: Record<string, [pt: string, en: string]> = { 1: ["Agenda", "Agenda"], 2: ["Bastidores", "Backstage"], 3: ["Pose final", "Final pose"], 4: ["Placar", "Scoreboard"], 5: ["Autógrafos", "Autographs"], 6: ["Agência", "Agency"], 7: ["Peças", "Pieces"], 8: ["Palco", "Stage"] };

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
  const now = view ? VIEWS[view] : null, bare = ask("bare") === "1";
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
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Fase 2, pacote 4" : "Fase 2, package 4"}</h1>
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
  // A window covers the whole agency: the building behind it is only made when it closes.
  const open = sheet !== null && game.step === "hub";
  return (
    <>
      {open ? null : <ScreenRouter game={game} setGame={setGame} copy={copy} locale={locale} reset={() => setGame(view.game!())} />}
      {open ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
    </>
  );
}

function Photos({ locale }: { locale: Locale }) {
  const g = promoGame("hub", look()), cast = theSeven(g).map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) }));
  const list = [...SHOWS.map((show) => ({ id: "trophy", vars: { show, concept: look(), place: 1 } })), ...SHOWS.slice(0, 2).map((show) => ({ id: "firstShow", vars: { show, concept: look(), place: 2 } })), { id: "signing", vars: { concept: look() } }];
  return <div className="absolute inset-0 grid grid-cols-2 content-start gap-3 overflow-y-auto p-3 lg:grid-cols-4">{list.map((v, i) => <MemoryPhoto key={i} memory={{ ...v, day: g.day, seen: true, cast: [...cast.slice(i % 7), ...cast.slice(0, i % 7)] } as unknown as Parameters<typeof MemoryPhoto>[0]["memory"]} locale={locale} />)}</div>;
}

/** The drawings, one by one. */
function Art({ locale }: { locale: Locale }) {
  const c = getPromoCopy(locale), seven = theSeven(promoGame("hub", look()));
  return (
    <div className="absolute inset-0 space-y-4 overflow-y-auto bg-[#2a1c4e] p-4">
      <div className="flex flex-wrap gap-6">{SHOWS.map((s) => <span key={s} className="text-center text-sm font-bold"><Trophy show={s} shine className="mx-auto h-40" /><SlotIcon slot={s} className="mx-auto h-10 w-10" />{c.shows[s].name}</span>)}<SlotIcon slot="signing" className="h-10 w-10" /></div>
      <div className="flex flex-wrap gap-4">{ACTS.map((a) => <span key={a} className="text-center text-sm font-bold"><ActEmblem act={a} className="h-28 w-28" />{c.acts[a].name}</span>)}</div>
      <div className="grid grid-cols-4 gap-3">{seven.slice(0, 3).flatMap((t) => EXPRESSIONS.map((e) => <span key={`${t.id}${e}`} className="relative block h-64 overflow-hidden rounded-xl bg-[#7a4fd0] [container-type:size]"><PosePerson face={faceOf(t.look)} outfit={look()} pose={e} y={36} half="21cqh" /></span>))}</div>
    </div>
  );
}
