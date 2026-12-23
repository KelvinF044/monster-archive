"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { SONG_THEMES, songSheet, type SongTheme } from "../../content/road-copy";
import { getCopy } from "../../copy";
import type { GameState } from "../../engine";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import { chatList, GROUP_CHAT } from "../../phone";
import { FAN_TONES } from "../../road";
import ScreenRouter from "../../screens/ScreenRouter";
import HubScreen from "../../screens/HubScreen";
import { SfxProvider } from "../../sfx/useSfx";
import AgencyDoors from "../../sheets/AgencyDoors";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import type { SongStyle, StageSceneHandle } from "../../stage/contract";
import MemoryPhoto from "../../memories/MemoryPhoto";
import StageScene from "../../stage/scene/StageScene";
import SingleCover from "../../stage/SingleCover";
import { ATTRS } from "../../engine";
import Clip, { VideoCover } from "../../sheets/road/Clip";
import MotionRoot from "../../ui/MotionRoot";
import { albumGame, evalGame, premiereGame, roadGame, videoFor } from "./sample";

/**
 * Lab of package P4: every window and state, without playing. Address for pictures: ?v=road-2&lang=en
 * The names of the views are the keys of VIEWS.
 */
export default function PacoteLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

type View = { pt: string; en: string; game?: () => GameState; sheet?: Sheet; screen?: string; paint?: (g: GameState) => ReactNode; /** Something that arrives a moment later. */ after?: (g: GameState) => void };
const ROADS = [
  roadGame.bind(null, { step: 0, videos: 0, name: null, studio: false }), roadGame.bind(null, { step: 1, videos: 1, editing: true, name: null }), roadGame.bind(null, { step: 2, videos: 3, song: "recording" }),
  roadGame.bind(null, { step: 3, videos: 5, song: "ready", fandom: "mint" }), roadGame.bind(null, { step: 4, videos: 7, song: "out", fandom: "gold" }),
];
const VIEWS: Record<string, View> = {
  ...Object.fromEntries(ROADS.map((game, i) => [`house-${i}`, { pt: `Agência: rua ${i + 1}`, en: `Agency: street ${i + 1}`, game }])),
  "house-message": { pt: "Agência: chegou mensagem", en: "Agency: a message arrives", game: ROADS[2], after: (g) => { const chat = chatList(g).find((v) => v.key !== GROUP_CHAT); if (chat) { chat.last.n = g.phone!.nextN; g.phone!.nextN += 1; chat.thread.readTo = chat.last.n - 1; } } },
  "house-hint": { pt: "Agência: primeira dica", en: "Agency: first hint", game: () => ({ ...ROADS[1](), helpSeen: [] }) },
  "road-hint": { pt: "Estrada: primeira dica", en: "Road: first hint", game: () => ({ ...ROADS[1](), helpSeen: [] }), sheet: { id: "road" } },
  "house-photo": { pt: "Agência: virou memória", en: "Agency: a new memory", game: () => ({ ...ROADS[3](), memories: (albumGame().memories ?? []).map((v) => ({ ...v, seen: v.id !== "fandom" })) }) },
  ...Object.fromEntries(ROADS.map((game, i) => [`road-${i}`, { pt: `Estrada: parada ${i + 1}`, en: `Road: stop ${i + 1}`, game, sheet: { id: "road" } as const }])),
  film: { pt: "Filmar: quem", en: "Film: who", game: () => roadGame({ videos: 3 }), sheet: { id: "film" } },
  "film-her": { pt: "Filmar: a ideia e as tomadas", en: "Film: the idea and the takes", game: () => roadGame({ videos: 3 }), sheet: { id: "film", traineeId: "lab-4" } },
  "film-busy": { pt: "Filmar: edição ocupada", en: "Film: editing room busy", game: () => roadGame({ videos: 3, editing: true }), sheet: { id: "film" } },
  ...Object.fromEntries(ATTRS.map((a, i) => [`premiere-${a}`, { pt: `Estreia: ${a}`, en: `Premiere: ${a}`, game: () => premiereGame(i) }])),
  studio: { pt: "Estúdio: fazer a música", en: "Studio: make the song", game: () => roadGame({ videos: 5 }), sheet: { id: "studio" } },
  "studio-poor": { pt: "Estúdio: sem dinheiro", en: "Studio: no cash", game: () => roadGame({ videos: 5, poor: true }), sheet: { id: "studio" } },
  "studio-recording": { pt: "Estúdio: gravando", en: "Studio: recording", game: () => roadGame({ song: "recording" }), sheet: { id: "studio" } },
  "studio-ready": { pt: "Estúdio: pronta", en: "Studio: ready", game: () => roadGame({ song: "ready", genre: "ballad", theme: "home" }), sheet: { id: "studio" } },
  "studio-noname": { pt: "Estúdio: pronta, sem nome", en: "Studio: ready, no name", game: () => roadGame({ song: "ready", name: null, genre: "hiphop", theme: "dare" }), sheet: { id: "studio" } },
  "studio-out": { pt: "Estúdio: lançada", en: "Studio: out", game: () => roadGame({ song: "out", genre: "hiphop", theme: "us" }), sheet: { id: "studio" } },
  "name-group": { pt: "Nome do grupo", en: "Group name", game: () => roadGame({ name: null }), sheet: { id: "groupName" } },
  "name-fandom": { pt: "Fã-clube", en: "Fan club", game: () => roadGame({ step: 3 }), sheet: { id: "fandom" } },
  result: { pt: "Noite de lançamento", en: "Release night", game: () => ({ ...roadGame({ step: 3, song: "out", fandom: "gold" }), step: "song-result" as const }) },
  "result-b": { pt: "Lançamento: nome longo", en: "Release: long name", game: () => ({ ...roadGame({ step: 3, song: "out", genre: "ballad", theme: "us", name: "MIDNIGHT MOCHI W" }), step: "song-result" as const }) },
  "eval-stage": { pt: "Avaliação com música", en: "Evaluation with a song", game: () => evalGame(true) },
  "eval-plain": { pt: "Avaliação sem música", en: "Evaluation, judges only", game: () => evalGame(false, "B") },
  album: { pt: "Álbum: A nossa vez", en: "Album: Our turn", game: () => albumGame(), sheet: { id: "album", memory: "firstVideo" } },
  "album-page": { pt: "Álbum: a página", en: "Album: the page", game: () => albumGame(), sheet: { id: "album" } },
  doors: { pt: "As portas da agência", en: "The agency doors", paint: () => <Doors /> },
  photos: { pt: "As 5 fotos novas", en: "The 5 new photos", paint: () => <Photos /> },
  sticks: { pt: "Palco: luz do fã-clube", en: "Stage: the fan club's light", paint: (g) => <Sticks game={g} /> },
  covers: { pt: "As 12 capas", en: "The 12 covers", paint: (g) => <Covers game={g} /> },
  clips: { pt: "Os 6 vídeos", en: "The 6 videos", paint: (g) => <Clips game={g} /> },
};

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
  if (now?.paint) return <main className="fixed inset-0 z-[100] overflow-y-auto bg-[#1a0f2b] p-3 text-zinc-100"><button type="button" onClick={() => setView(null)} className="mb-3 h-11 rounded-full bg-white/10 px-4 text-sm">◂ lab</button>{now.paint(roadGame())}</main>;
  if (now) {
    return (
      <div data-testid="monster-stage" className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100">
        <Play key={view} view={now} onLeave={() => setView(null)} />
      </div>
    );
  }
  return (
    <main data-testid="pacote-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-5 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Pacote 4" : "Package 4"}</h1>
          <div className="flex gap-1">{(["pt-BR", "en"] as const).map((l) => <button key={l} type="button" data-testid={`lab-lang-${l}`} aria-pressed={locale === l} onClick={() => setLocale(l)} className={`h-11 min-w-11 rounded-full px-3 text-sm font-bold ${locale === l ? "bg-violet-600" : "bg-white/10"}`}>{l === "en" ? "EN" : "PT"}</button>)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Object.entries(VIEWS).map(([id, v]) => <button key={id} type="button" data-testid={`lab-${id}`} onClick={() => setView(id)} className="min-h-11 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-left text-sm font-semibold hover:bg-white/15">{pt ? v.pt : v.en}</button>)}
        </div>
      </div>
    </main>
  );
}

/** The real agency under the window, so nothing is judged alone. */
function Play({ view, onLeave }: { view: View; onLeave: () => void }) {
  const { locale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState(() => (view.game ?? roadGame)());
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

function Covers({ game }: { game: GameState }) {
  const { locale } = useLanguage();
  const [n, setN] = useState(7);
  const faces = game.trainees.map((t) => t.look.face ?? 0);
  return (
    <>
      <div className="mb-3 flex gap-1">{[0, 1, 3, 5, 7].map((v) => <button key={v} type="button" aria-pressed={n === v} onClick={() => setN(v)} className={`h-11 min-w-11 rounded-full ${n === v ? "bg-violet-600" : "bg-white/10"}`}>{v}</button>)}</div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["ballad", "dance", "hiphop"] as SongStyle[]).flatMap((genre) => SONG_THEMES.map((theme: SongTheme) => <SingleCover key={genre + theme} genre={genre} theme={theme} title={songSheet(locale, genre, theme, "voice").title} group="Lunaris" faces={faces.slice(0, n)} className="rounded-lg shadow-2xl" />))}
      </div>
    </>
  );
}

/** The same stage twice: light of the song, light of the fan club. */
function Sticks({ game }: { game: GameState }) {
  const performers = game.trainees.slice(0, 3).map((t) => ({ id: t.id, name: t.name, look: t.look, energy: 80, mood: 70 }));
  const [from] = useState(() => performance.now()), all = useRef<(StageSceneHandle | null)[]>([]);
  useEffect(() => { const id = window.setInterval(() => all.current.forEach((v) => { v?.setHype(1); v?.setSection("chorus"); }), 400); return () => window.clearInterval(id); }, []);
  return <div className="grid gap-3 lg:grid-cols-2">{[undefined, FAN_TONES.gold, FAN_TONES.mint, FAN_TONES.coral].map((sticks, i) => <div key={i} className="relative h-[24rem] overflow-hidden rounded-xl"><StageScene venue="showcase" style="dance" beat={0.5} performers={performers} laneOf={[0, 1, 2]} killing={1} time={() => (performance.now() - from) / 1000} paused={false} sticks={sticks} ref={(v) => { all.current[i] = v; }} /></div>)}</div>;
}

function Doors() {
  const { locale } = useLanguage();
  return <div className="grid gap-4 sm:grid-cols-3">{[0, 2, 4].map((i) => <AgencyDoors key={i} game={ROADS[i]()} copy={getCopy(locale)} locale={locale} onOpen={() => {}} />)}</div>;
}

function Photos() {
  const { locale } = useLanguage();
  const list = [albumGame(), albumGame(3)].flatMap((g) => (g.memories ?? []).slice(-5));
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{list.map((v, i) => <MemoryPhoto key={i} memory={v} locale={locale} />)}</div>;
}

function Clips({ game }: { game: GameState }) {
  const { locale } = useLanguage();
  const [round, setRound] = useState(0);
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {ATTRS.map((a, i) => { const v = videoFor(game, i, true, a); return <div key={a} className="grid grid-cols-[1fr_5rem] gap-2"><span className="relative block aspect-video"><Clip key={round} video={v} locale={locale} playing onEnd={() => setRound(round + 1)} /></span><VideoCover video={v} className="aspect-[3/4]" /></div>; })}
    </div>
  );
}
