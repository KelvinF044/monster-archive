"use client";

import { useEffect, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getDebutCopy } from "../../content/debut-copy";
import { singleSheet } from "../../content/debut-songs";
import { getCopy } from "../../copy";
import { COMPOSERS, CONCEPTS, theSeven, type Concept } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import MemoryPhoto from "../../memories/MemoryPhoto";
import Portrait from "../../portrait";
import HubScreen from "../../screens/HubScreen";
import { SfxProvider } from "../../sfx/useSfx";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import { DebutCover } from "../../stage/SingleCover";
import MotionRoot from "../../ui/MotionRoot";
import { debutRoomGame, type RoomOptions } from "./sample";
import StageView from "./stage-view";

/**
 * Lab of Fase 2, package 1: every state without playing. Address for pictures: ?v=room-empty&lang=en
 * The names of the views are the keys of VIEWS. The stage takes more from the address: see stage-view.tsx.
 */
export default function FaseLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

type View = { group: string; pt: string; en: string; game?: RoomOptions; sheet?: Sheet | null; paint?: () => ReactNode; stage?: Concept | null };
const name = (c: Concept, l: "pt-BR" | "en") => getDebutCopy(l).concept.list[c].name;
const each = (f: (c: Concept) => [string, View]) => Object.fromEntries(CONCEPTS.map(f));
const VIEWS: Record<string, View> = {
  "room-empty": { group: "1", pt: "Parede vazia", en: "Empty wall", game: {} },
  "room-moved": { group: "1", pt: "A data mudou", en: "The date moved", game: { at: "concept", concept: "retro", moved: true } },
  ...each((c) => [`room-${c}`, { group: "1", pt: `Conceito: ${name(c, "pt-BR")}`, en: `Concept: ${name(c, "en")}`, game: { at: "concept", concept: c } }]),
  "room-recording": { group: "1", pt: "Gravando", en: "Recording", game: { at: "recording", concept: "rebel", style: "hiphop" } },
  "room-ready": { group: "1", pt: "Single pronto", en: "Single ready", game: { at: "ready", concept: "dreamy" } },
  "room-long": { group: "1", pt: "Nomes longos", en: "Long names", game: { at: "ready", concept: "colorful", long: true } },
  choose: { group: "2", pt: "Escolher o conceito", en: "Choose the concept", game: {}, sheet: { id: "debut", at: "concept" } },
  "choose-again": { group: "2", pt: "Mudar o conceito", en: "Change the concept", game: { at: "concept", concept: "retro" }, sheet: { id: "debut", at: "concept" } },
  "choose-fixed": { group: "2", pt: "Conceito fixo (gravando)", en: "Concept fixed (recording)", game: { at: "recording", concept: "elegant" }, sheet: { id: "debut", at: "concept" } },
  ...each((c) => [`single-${c}`, { group: "3", pt: `Demos: ${name(c, "pt-BR")}`, en: `Demos: ${name(c, "en")}`, game: { at: "concept", concept: c }, sheet: { id: "debut", at: "single" } }]),
  "single-poor": { group: "3", pt: "Sem dinheiro", en: "No money", game: { at: "concept", concept: "dreamy", poor: true }, sheet: { id: "debut", at: "single" } },
  "single-recording": { group: "3", pt: "Gravando", en: "Recording", game: { at: "recording", concept: "retro" }, sheet: { id: "debut", at: "single" } },
  "single-ready": { group: "3", pt: "Pronto", en: "Ready", game: { at: "ready", concept: "dreamy" }, sheet: { id: "debut", at: "single" } },
  "single-ready-long": { group: "3", pt: "Pronto: nomes longos", en: "Ready: long names", game: { at: "ready", concept: "elegant", long: true, budget: "grand" }, sheet: { id: "debut", at: "single" } },
  rehearsal: { group: "3", pt: "Ensaio geral", en: "Dress rehearsal", game: { at: "ready", concept: "rebel" }, sheet: { id: "debut", at: "rehearsal" } },
  "house-chosen": { group: "4", pt: "Prédio: as sete escolhidas", en: "Building: the seven are chosen", game: {}, sheet: null },
  "house-concept": { group: "4", pt: "Prédio: com conceito", en: "Building: with a concept", game: { at: "concept", concept: "colorful" }, sheet: null },
  "house-recording": { group: "4", pt: "Prédio: gravando", en: "Building: recording", game: { at: "recording", concept: "rebel" }, sheet: null },
  "house-ready": { group: "4", pt: "Prédio: single pronto", en: "Building: single ready", game: { at: "ready", concept: "dreamy" }, sheet: null },
  ...each((c) => [`stage-${c}`, { group: "5", pt: `Palco: ${name(c, "pt-BR")}`, en: `Stage: ${name(c, "en")}`, stage: c }]),
  "stage-none": { group: "5", pt: "Palco sem conceito", en: "Stage without a concept", stage: null },
  covers: { group: "6", pt: "As 15 capas", en: "The 15 covers", paint: () => <Covers /> },
  outfits: { group: "6", pt: "Figurinos (33 x 5)", en: "Stage clothes (33 x 5)", paint: () => <Outfits /> },
  photos: { group: "6", pt: "Fotos do álbum", en: "Photos of the album", paint: () => <Photos /> },
};
const GROUPS: Record<string, [pt: string, en: string]> = { 1: ["A sala", "The room"], 2: ["Conceito", "Concept"], 3: ["Single", "Single"], 4: ["O prédio", "The building"], 5: ["As sete no palco", "The seven on stage"], 6: ["Capas, figurinos e fotos", "Covers, clothes and photos"] };

function Lab() {
  const { locale, setLocale } = useLanguage();
  const pt = locale === "pt-BR";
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
  if (now?.paint) return <main className="fixed inset-0 z-[100] overflow-y-auto bg-[#1a0f2b] p-3 text-zinc-100">{back}{now.paint()}</main>;
  if (now) return (
    <div data-testid="monster-stage" className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100">
      {back}
      <main className="relative flex min-h-0 flex-1 flex-col">{now.stage !== undefined ? <StageView concept={now.stage} /> : <Play key={view} view={now} />}</main>
    </div>
  );
  return (
    <main data-testid="fase-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Fase 2, pacote 1" : "Fase 2, package 1"}</h1>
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

/** The real windows over the real agency, with the real rules: choosing here really changes the sample game. */
function Play({ view }: { view: View }) {
  const { locale } = useLanguage(), copy = getCopy(locale);
  const [game, setGame] = useState<GameState>(() => debutRoomGame(view.game));
  const [sheet, setSheet] = useState<Sheet | null>(view.sheet === undefined ? { id: "debut" } : view.sheet);
  return (
    <>
      <HubScreen game={game} setGame={setGame} copy={copy} locale={locale} reset={() => setGame(debutRoomGame(view.game))} />
      {sheet ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
    </>
  );
}

function Covers() {
  const { locale } = useLanguage(), faces = theSeven(debutRoomGame()).map((t) => faceOf(t.look)), other = [16, 8, 24, 12, 1, 28, 18];
  return (
    <div className="grid grid-cols-2 gap-3 pt-3 lg:grid-cols-5">
      {COMPOSERS.flatMap((style, r) => CONCEPTS.map((c) => <DebutCover key={`${c}-${style}`} concept={c} title={singleSheet(locale, c, style).title} group={["LUNARIS", "MIDNIGHT MOCHI W", "NOVA"][r]} faces={r % 2 ? other : faces} className="rounded-md" />))}
      <div className="col-span-full flex items-end gap-3">{CONCEPTS.flatMap((c) => [48, 96].map((w) => <span key={`${c}${w}`} style={{ width: w }}><DebutCover concept={c} title={singleSheet(locale, c, "dance").title} group="LUNARIS" faces={faces} className="rounded" /></span>))}</div>
    </div>
  );
}

function Outfits() {
  const look = theSeven(debutRoomGame())[0].look;
  return (
    <div className="grid grid-cols-5 gap-2 pt-3 lg:grid-cols-10">
      {Array.from({ length: 33 }, (_, face) => CONCEPTS.map((c) => <span key={`${face}-${c}`} className="relative block aspect-[448/608] overflow-hidden rounded-lg bg-[linear-gradient(#6b4a9c,#d9a7c7)]"><Portrait look={{ ...look, face }} crop="full" outfit={c} className="absolute inset-0 h-full w-full" /><i className="absolute left-1 top-0 text-xs not-italic">{c === "elegant" ? `f${face + 1}` : ""}</i></span>))}
    </div>
  );
}

function Photos() {
  const { locale } = useLanguage(), g = debutRoomGame(), cast = theSeven(g).map((t) => ({ id: t.id, name: t.name, face: faceOf(t.look) }));
  const list = [...CONCEPTS.map((concept) => ({ id: "concept", vars: { concept } })), { id: "firstRehearsal", vars: { concept: "dreamy", grade: "A" } }, { id: "firstRehearsal", vars: { concept: "rebel", grade: "S" } }];
  return <div className="grid grid-cols-2 gap-3 pt-3 lg:grid-cols-4">{list.map((v, i) => <MemoryPhoto key={i} memory={{ ...v, day: g.day, seen: true, cast } as unknown as Parameters<typeof MemoryPhoto>[0]["memory"]} locale={locale} />)}</div>;
}
