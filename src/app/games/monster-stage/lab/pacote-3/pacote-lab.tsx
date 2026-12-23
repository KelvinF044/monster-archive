"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getCopy } from "../../copy";
import { FACE_COUNT, type GameState } from "../../engine";
import { EXPRESSIONS, type Expression } from "../../expressions";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import { MEMORY_IDS, type Memory, type MemoryId } from "../../memories";
import MemoryPhoto from "../../memories/MemoryPhoto";
import MoodMarks from "../../mood-marks";
import { GROUP_CHAT } from "../../phone";
import Portrait from "../../portrait";
import HubScreen from "../../screens/HubScreen";
import { SfxProvider } from "../../sfx/useSfx";
import { getP3ExtraCopy } from "../../sheets/p3-extra-copy";
import { lookOf } from "../../sheets/phone/data";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import MotionRoot from "../../ui/MotionRoot";
import { memoriesOf, sampleP3, SCENARIOS, type Scenario } from "./sample";

/**
 * Lab of package P3. Address for pictures: ?s=cheio&open=phone&chat=lab-0&lang=en
 * s: vazio | comeco | cheio · open: phone | album | daily | hub | faces | photos (n=1..7: how many people) · chat: a trainee id, "group" or "gone" ·
 * memory: an id of MEMORY_IDS · left=1: the other Vanta photo · new=message | memory | both: what arrives after a moment.
 */
type View = { game: GameState; sheet: Sheet | null; key: number; news: string | null };

export default function PacoteLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

const vantaLeft = (g: GameState): GameState => ({ ...g, memories: g.memories?.map((m) => (m.id === "vanta" ? { ...m, vars: { choice: "left" } } : m)) });

function Lab() {
  const { locale, setLocale } = useLanguage();
  const pt = locale === "pt-BR";
  const [scenario, setScenario] = useState<Scenario>("cheio");
  const [view, setView] = useState<View | null>(null);
  const [faces, setFaces] = useState(false);
  const [photos, setPhotos] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  useFitRootFont();

  const show = (s: Scenario, sheet: Sheet | null, news: string | null = null, change: (g: GameState) => GameState = (g) => g) => setView((v) => ({ game: change(sampleP3(s)), sheet, news, key: (v?.key ?? 0) + 1 }));

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- the lab starts from the address, once */
    const lang = q.get("lang");
    if (lang) setLocale(lang.startsWith("pt") ? "pt-BR" : "en");
    const s = (q.get("s") as Scenario) ?? "cheio", open = q.get("open");
    if (q.has("s")) setScenario(s);
    if (open === "faces") setFaces(true);
    else if (open === "photos") setPhotos(Number(q.get("n") ?? 0));
    else if (open) {
      const sheet: Sheet | null = open === "phone" ? { id: "phone", chat: q.get("chat") ?? undefined } : open === "album" ? { id: "album", memory: (q.get("memory") as MemoryId) ?? undefined } : open === "daily" ? { id: "daily" } : null;
      show(s, sheet, q.get("new"), q.has("left") ? vantaLeft : undefined);
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);

  if (!ready) return null;
  if (view) {
    return (
      <div data-testid="monster-stage" className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100">
        <LabHub key={view.key} view={view} onLeave={() => setView(null)} />
      </div>
    );
  }
  if (photos !== null) return <Photos n={photos} onChange={setPhotos} />;
  if (faces) return <Faces onLeave={() => setFaces(false)} />;
  const B = "min-h-11 rounded-xl border border-white/20 bg-white/5 px-4 text-left text-sm font-semibold hover:bg-white/15";
  return (
    <main data-testid="pacote-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-3xl space-y-5 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Pacote 3" : "Package 3"}</h1>
          <div className="flex gap-1">{(["pt-BR", "en"] as const).map((l) => <button key={l} type="button" data-testid={`lab-lang-${l}`} aria-pressed={locale === l} onClick={() => setLocale(l)} className={`h-11 min-w-11 rounded-full px-3 text-sm font-bold ${locale === l ? "bg-violet-600" : "bg-white/10"}`}>{l === "en" ? "EN" : "PT"}</button>)}</div>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {SCENARIOS.map((s) => <button key={s.id} type="button" data-testid={`lab-scenario-${s.id}`} aria-pressed={scenario === s.id} onClick={() => setScenario(s.id)} className={`${B} ${scenario === s.id ? "!border-[#ff2e88] !bg-[#ff2e88]/20" : ""}`}>{pt ? s.pt : s.en}</button>)}
        </div>
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button type="button" data-testid="lab-hub" className={B} onClick={() => show(scenario, null)}>{pt ? "Agência" : "Agency"}</button>
          <button type="button" data-testid="lab-phone" className={B} onClick={() => show(scenario, { id: "phone" })}>{pt ? "Celular" : "Phone"}</button>
          <button type="button" data-testid="lab-album" className={B} onClick={() => show(scenario, { id: "album" })}>{pt ? "Álbum" : "Album"}</button>
          <button type="button" data-testid="lab-daily" className={B} onClick={() => show(scenario, { id: "daily" })}>{pt ? "Audição do dia" : "Daily audition"}</button>
          <button type="button" data-testid="lab-faces" className={B} onClick={() => setFaces(true)}>{pt ? "Todas as expressões" : "All expressions"}</button>
          <button type="button" data-testid="lab-photos" className={B} onClick={() => setPhotos(0)}>{pt ? "Todas as fotos" : "All photos"}</button>
        </section>
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button type="button" className={B} onClick={() => show("cheio", { id: "phone", chat: "lab-0" })}>{pt ? "Conversa com resposta" : "Chat to answer"}</button>
          <button type="button" className={B} onClick={() => show("cheio", { id: "phone", chat: GROUP_CHAT })}>{pt ? "Grupo" : "Group"}</button>
          <button type="button" className={B} onClick={() => show("cheio", { id: "phone", chat: "gone" })}>{pt ? "Quem saiu" : "Who left"}</button>
          <button type="button" data-testid="lab-new-message" className={B} onClick={() => show(scenario, null, "message")}>{pt ? "Chega mensagem" : "A message arrives"}</button>
          <button type="button" data-testid="lab-new-memory" className={B} onClick={() => show(scenario, null, "memory")}>{pt ? "Chega foto" : "A photo arrives"}</button>
          <button type="button" className={B} onClick={() => show(scenario, null, "both")}>{pt ? "Chegam as duas" : "Both arrive"}</button>
          <button type="button" className={B} onClick={() => show("cheio", { id: "album", memory: "vanta" })}>{pt ? "Vanta: ficou" : "Vanta: stayed"}</button>
          <button type="button" className={B} onClick={() => show("cheio", { id: "album", memory: "vanta" }, null, vantaLeft)}>{pt ? "Vanta: foi embora" : "Vanta: left"}</button>
        </section>
      </div>
    </main>
  );
}

/** A message for the first trainee and a photo, as the rules would add them. */
const withMessage = (g: GameState): GameState => {
  const t = g.trainees[2] ?? g.trainees[0], phone = g.phone!, old = phone.chats[t.id], n = Math.max(phone.nextN, 200);
  return { ...g, phone: { ...phone, nextN: n + 1, chats: { ...phone.chats, [t.id]: { name: t.name, face: t.look.face ?? 0, readTo: old?.readTo ?? 0, entries: [...(old?.entries ?? []), { n, day: g.day, id: "morning-cheerful" }] } } } };
};
const withMemory = (g: GameState): GameState => {
  const id = MEMORY_IDS.find((v) => !g.memories?.some((m) => m.id === v)), fresh: Memory[] = id ? memoriesOf(g, [id], 1) : [];
  return { ...g, memories: id ? [...(g.memories ?? []), ...fresh] : g.memories?.map((m, i, l) => (i === l.length - 1 ? { ...m, seen: false } : m)) };
};

/** The real agency under the window, so nothing is judged alone. */
function LabHub({ view, onLeave }: { view: View; onLeave: () => void }) {
  const { locale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState(view.game);
  const [sheet, setSheet] = useState<Sheet | null>(view.sheet);
  const { news } = view;
  useEffect(() => {
    if (!news) return;
    const id = window.setTimeout(() => setGame((g) => (news === "message" ? withMessage(g) : news === "memory" ? withMemory(g) : withMemory(withMessage(g)))), 1200);
    return () => window.clearTimeout(id);
  }, [news]);
  return (
    <>
      <button type="button" data-testid="lab-back" onClick={onLeave} className="h-7 shrink-0 bg-black/60 text-xs text-zinc-400">◂ lab</button>
      <main className="relative flex min-h-0 flex-1 flex-col">
        <HubScreen game={game} setGame={setGame} copy={copy} locale={locale} reset={onLeave} />
        {sheet ? <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
      </main>
    </>
  );
}

/** Every photo with the usual people, or with 1 to 7 of them, and both ends of Vanta's. */
function Photos({ n, onChange }: { n: number; onChange: (n: number | null) => void }) {
  const { locale } = useLanguage();
  const g = sampleP3("cheio"), list = [...(g.memories ?? []), ...(vantaLeft(g).memories ?? []).filter((m) => m.id === "vanta")];
  const cast = g.trainees.map((t) => ({ id: t.id, name: t.name, face: t.look.face ?? 0 }));
  return (
    <main data-testid="lab-photos-sheet" className="fixed inset-0 z-[100] overflow-y-auto bg-[#241433] p-3 text-zinc-100">
      <div className="mb-3 flex flex-wrap gap-2 text-xs"><button type="button" onClick={() => onChange(null)} className="h-11 rounded-full bg-white/10 px-4">◂ lab</button>{[0, 1, 2, 3, 4, 5, 6, 7].map((v) => <button key={v} type="button" aria-pressed={n === v} onClick={() => onChange(v)} className={`h-11 min-w-11 rounded-full px-3 ${n === v ? "bg-violet-600" : "bg-white/10"}`}>{v || "·"}</button>)}</div>
      <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {list.map((m, i) => <MemoryPhoto key={`${m.id}-${i}-${n}`} locale={locale} memory={n && m.cast.length ? { ...m, cast: Array.from({ length: n }, (_, k) => cast[(k + i * 2) % cast.length]) } : m} />)}
      </div>
    </main>
  );
}

/** Every face in every expression: the picture in a card, the cutout on a room, and the marks. */
function Faces({ onLeave }: { onLeave: () => void }) {
  const { locale } = useLanguage();
  const words = getP3ExtraCopy(locale).mood;
  const [one, setOne] = useState<Expression | null>(null);
  return (
    <main data-testid="lab-faces-sheet" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-3 text-zinc-100">
      <div className="mb-3 flex flex-wrap gap-2 text-xs"><button type="button" onClick={onLeave} className="h-11 rounded-full bg-white/10 px-4">◂ lab</button>{[null, ...EXPRESSIONS].map((e) => <button key={e ?? "all"} type="button" aria-pressed={one === e} onClick={() => setOne(e)} className={`h-11 rounded-full px-4 ${one === e ? "bg-violet-600" : "bg-white/10"}`}>{e ? words[e] : "×5"}</button>)}</div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: FACE_COUNT }, (_, face) => (
          <div key={face} className="rounded-xl bg-white/5 p-2">
            <p className="mb-1 text-[0.7rem] text-zinc-400">f{String(face + 1).padStart(2, "0")}</p>
            <div className="grid grid-cols-5 gap-1">
              {EXPRESSIONS.map((e) => (
                <div key={e} className="relative aspect-[448/608] bg-[url(/games/monster-stage/rooms/practice.webp)] bg-cover bg-center">
                  <Portrait look={lookOf(face)} crop="full" cutout expression={one ?? e} className="h-full w-full" /><MoodMarks look={lookOf(face)} expression={one ?? e} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
