"use client";

import { useEffect, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n/config";

import { PHASE2_EVENT_LIST } from "../../content/phase2-events";
import { PHASE2_SCENE_IDS } from "../../content/phase2-scenes";
import { getCopy } from "../../copy";
import { CONCEPTS } from "../../debut";
import type { GameState } from "../../engine";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import { HALL_IDS, LETTERS, MEETING_GAMES, MEETING_SONGS, type Hall, type Letter, type MeetingGame, type MeetingSong } from "../../meeting";
import MemoryPhoto from "../../memories/MemoryPhoto";
import EventModal from "../../modals/EventModal";
import { resolveEvent } from "../../phase0";
import ScreenRouter from "../../screens/ScreenRouter";
import { SfxProvider } from "../../sfx/useSfx";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import MotionRoot from "../../ui/MotionRoot";
import StageView from "../fase-2-1/stage-view";
import { doneGame, eventGame, livedGame, meetingGame, photosOf, storyGame, weekGame, type MeetingAt, type StoryOptions } from "./sample";

/** Lab of Fase 2, package 5: every state without playing. Address for pictures: ?v=letter&concept=retro&lang=en */
export default function FaseLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

type View = { group: string; pt: string; en: string; game?: () => GameState; sheet?: Sheet | null; event?: true; paint?: (locale: Locale) => ReactNode };
/** The address can change the concept, the programme, the fans, the money and the names (long=1) of every view. */
const ask = (k: string) => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(k));
const num = (k: string) => (ask(k) === null ? undefined : Number(ask(k)));
const look = () => CONCEPTS.find((c) => c === ask("concept")) ?? "dreamy";
const own = (): StoryOptions => Object.fromEntries(Object.entries({
  long: ask("long") === "1" || undefined, alone: ask("alone") === "1" || undefined, fans: num("fans"), money: num("money"), hits: num("hits"), accuracy: num("accuracy"), writer: num("writer"), harmony: num("harmony"),
  hall: HALL_IDS.find((x) => x === ask("hall")) as Hall | undefined, song: MEETING_SONGS.find((x) => x === ask("song")) as MeetingSong | undefined, game: MEETING_GAMES.find((x) => x === ask("game")) as MeetingGame | undefined, letter: LETTERS.find((x) => x === ask("letter")) as Letter | undefined,
}).filter(([, v]) => v !== undefined)) as StoryOptions;
const meet = (at: MeetingAt, more: StoryOptions = {}) => () => meetingGame(at, look(), { ...more, ...own() });
const PLAN: Sheet = { id: "meeting" };
const VIEWS: Record<string, View> = {
  ...Object.fromEntries(PHASE2_SCENE_IDS.map((id) => [`scene-${id}`, { group: "1", pt: id, en: id, game: () => storyGame(id, look(), own()) }])),
  plan: { group: "2", pt: "Programa do encontro", en: "Programme of the meeting", game: meet("plan"), sheet: PLAN },
  "plan-small": { group: "2", pt: "Poucos fãs, data nova", en: "Few fans, new date", game: meet("plan", { fans: 14_000, moved: true, hall: "large" }), sheet: PLAN },
  "plan-poor": { group: "2", pt: "Falta dinheiro", en: "Short of money", game: meet("plan", { money: 4, hall: "medium" }), sheet: PLAN },
  "plan-booked": { group: "2", pt: "Reservado", en: "Booked", game: meet("plan", { booked: true, hall: "medium" }), sheet: PLAN },
  arrive: { group: "3", pt: "Chegada e música", en: "Arrival and song", game: meet("song") },
  quiz: { group: "3", pt: "Quem de nós?", en: "Which of us?", game: meet("game", { game: "quiz" }) },
  steps: { group: "3", pt: "Siga os passos", en: "Follow the steps", game: meet("game", { game: "steps" }) },
  letter: { group: "3", pt: "A carta", en: "The letter", game: meet("letter", { hits: 4 }) },
  result: { group: "4", pt: "Como foi a tarde", en: "How the afternoon went", game: meet("result", { hits: 5, accuracy: 0.94, harmony: 88 }) },
  "result-low": { group: "4", pt: "Lugar grande, meio vazio", en: "Big hall, half empty", game: meet("result", { hits: 0, accuracy: 0.2, harmony: 20, hall: "large", fans: 20_000 }) },
  done: { group: "5", pt: "Fase 2 concluída", en: "Phase 2 complete", game: () => doneGame(look(), own()) },
  "done-long": { group: "5", pt: "Fase 2 concluída, nomes longos", en: "Phase 2 complete, long names", game: () => doneGame(look(), { long: true, ...own() }) },
  ...Object.fromEntries(PHASE2_EVENT_LIST.map((id) => [`event-${id}`, { group: "6", pt: id, en: id, game: () => eventGame(id, look(), own()), event: true as const }])),
  hub: { group: "7", pt: "Prédio com o cartaz", en: "Building with the poster", game: meet("hub"), sheet: null },
  "hub-booked": { group: "7", pt: "Prédio, reservado", en: "Building, booked", game: meet("hub", { booked: true }), sheet: null },
  agenda: { group: "7", pt: "Agenda com o encontro", en: "Agenda with the meeting", game: meet("hub", { booked: true }), sheet: { id: "promo" } },
  "agenda-week": { group: "7", pt: "Agenda, sábado do fã-clube", en: "Agenda, Saturday of the fan club", game: () => weekGame(look(), own()), sheet: { id: "promo" } },
  "agenda-week-booked": { group: "7", pt: "Agenda, sábado reservado", en: "Agenda, Saturday booked", game: () => weekGame(look(), { booked: true, ...own() }), sheet: { id: "promo" } },
  diary: { group: "7", pt: "Diário", en: "Diary", game: () => livedGame(look(), own()), sheet: { id: "diary" } as Sheet },
  stage: { group: "7", pt: "Palco do encontro", en: "Stage of the meeting", paint: () => <StageView concept={look()} place="meeting" /> },
  photos: { group: "7", pt: "Fotos do álbum", en: "Album photos", paint: (l) => <Photos locale={l} /> },
};
const GROUPS: Record<string, [pt: string, en: string]> = { 1: ["Cenas", "Scenes"], 2: ["Programa", "Programme"], 3: ["A tarde", "The afternoon"], 4: ["Resultado", "Result"], 5: ["Fim da Fase", "End of the Fase"], 6: ["Eventos das sete", "Events of the seven"], 7: ["Agência e peças", "Agency and pieces"] };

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
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Fase 2, pacote 5" : "Fase 2, package 5"}</h1>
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
  if (view.event) return game.event ? <EventModal game={game} copy={copy} locale={locale} onChoose={(c, v, n) => setGame(resolveEvent(game, c, v, n))} /> : null;
  return (
    <>
      {open ? null : <ScreenRouter game={game} setGame={setGame} copy={copy} locale={locale} reset={() => setGame(view.game!())} openFeedback={() => undefined} />}
      {open ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
    </>
  );
}

function Photos({ locale }: { locale: Locale }) {
  const c = look(), g = meetingGame("hub", c);
  return <div className="absolute inset-0 grid grid-cols-2 content-start gap-3 overflow-y-auto p-3 lg:grid-cols-4">{photosOf(g, c).map((m) => <MemoryPhoto key={m.id} memory={m} locale={locale} />)}</div>;
}
