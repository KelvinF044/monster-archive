"use client";

import { useCallback, useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getCopy } from "../../copy";
import type { GameState } from "../../engine";
import { STAFF_CANDIDATES, type StaffId } from "../../content/facilities-copy";
import { STAFF_LEVEL, WORKS, type WorkId } from "../../facilities";
import { useFitRootFont } from "../../hooks/useFitRootFont";
import HubScreen from "../../screens/HubScreen";
import { SfxProvider } from "../../sfx/useSfx";
import Sheets, { type Sheet } from "../../sheets/Sheets";
import MotionRoot from "../../ui/MotionRoot";
import { allResting, sampleGame, SCENARIOS, type Scenario } from "./sample";

/**
 * Lab of package P2. Address for pictures: ?s=tudo&open=planner&lang=en
 * s: fase0 | fase1 | obra | tudo · open: planner | group | harmony | works | staff | hub ·
 * who: a trainee id · opening: a room · poach: someone of the team (with s=tudo) · moment: click | clash · rest=1: everybody rests · tab: a tab of the agency.
 */
type View = { game: GameState; sheet: Sheet | null; key: number };

export default function PacoteLab() {
  return <SfxProvider><MotionRoot><Lab /></MotionRoot></SfxProvider>;
}

function Lab() {
  const { locale, setLocale } = useLanguage();
  const pt = locale === "pt-BR";
  const copy = getCopy(locale);
  const [scenario, setScenario] = useState<Scenario>("fase1");
  const [view, setView] = useState<View | null>(null);
  const [ready, setReady] = useState(false);
  useFitRootFont();

  const show = useCallback((s: Scenario, sheet: Sheet | null, change: (g: GameState) => GameState = (g) => g, work?: WorkId) => setView((v) => ({ game: change(sampleGame(s, work)), sheet, key: (v?.key ?? 0) + 1 })), []);
  const opening = (id: WorkId) => (g: GameState): GameState => ({ ...g, building: { done: [...(g.building?.done ?? []), id], now: null, opening: id } });
  const poach = (staffId: StaffId) => (g: GameState): GameState => {
    const { role, level } = STAFF_CANDIDATES[staffId];
    // Anyone can be asked for: whoever is not in the sample team takes the place of the one who is.
    const staff = g.staff?.some((p) => p.id === staffId) ? g.staff : [...(g.staff ?? []).filter((p) => p.role !== role), { id: staffId, role, level, salary: STAFF_LEVEL[level].salary, hiredDay: g.day - 80 }];
    return { ...g, staff, poach: { staffId, day: g.day } };
  };
  const moment = (kind: "click" | "clash", version = 0) => (g: GameState): GameState => ({ ...g, moment: { n: g.trainees[0].id, o: g.trainees[2].id, kind, version, day: g.day } });

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- the lab starts from the address, once */
    const lang = q.get("lang");
    if (lang) setLocale(lang.startsWith("pt") ? "pt-BR" : "en");
    const s = (q.get("s") as Scenario) ?? "fase1", open = q.get("open");
    if (q.has("s")) setScenario(s);
    if (open || q.has("opening") || q.has("poach") || q.has("moment")) {
      const id = open && open !== "hub" ? (open as Sheet["id"]) : null;
      const sheet = id === "planner" ? { id, traineeId: q.get("who") ?? undefined } : id === "works" ? { id, work: (q.get("work") as WorkId) ?? undefined } : id ? ({ id } as Sheet) : null;
      show(s, sheet, (g) => {
        let next = g;
        if (q.has("rest")) next = allResting(next);
        if (q.has("opening")) next = opening(q.get("opening") as WorkId)(next);
        if (q.has("poach")) next = poach(q.get("poach") as StaffId)(next);
        if (q.has("moment")) next = moment(q.get("moment") as "click" | "clash", Number(q.get("v") ?? 0))(next);
        if (q.has("day")) next = { ...next, day: Number(q.get("day")) };
        if (q.has("harmony")) next = { ...next, harmony: Number(q.get("harmony")) };
        return next;
      }, (q.get("now") as WorkId) ?? undefined);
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
  const B = "min-h-11 rounded-xl border border-white/20 bg-white/5 px-4 text-left text-sm font-semibold hover:bg-white/15";
  const rooms = copy.rooms;
  const ROOM: Record<WorkId, string> = { cafe: rooms.cafe, dorm: rooms.dorm, studio: rooms.studio, "practice-dance": rooms.practice, "practice-vocal": rooms.vocalRoom, "practice-rap": rooms.rapRoom };
  return (
    <main data-testid="pacote-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] p-4 text-zinc-100">
      <div className="mx-auto max-w-3xl space-y-5 pb-10">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl">Monster Stage · {pt ? "Pacote 2" : "Package 2"}</h1>
          <div className="flex gap-1">{(["pt-BR", "en"] as const).map((l) => <button key={l} type="button" data-testid={`lab-lang-${l}`} aria-pressed={locale === l} onClick={() => setLocale(l)} className={`h-11 min-w-11 rounded-full px-3 text-sm font-bold ${locale === l ? "bg-violet-600" : "bg-white/10"}`}>{l === "en" ? "EN" : "PT"}</button>)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SCENARIOS.map((s) => <button key={s.id} type="button" data-testid={`lab-scenario-${s.id}`} aria-pressed={scenario === s.id} onClick={() => setScenario(s.id)} className={`${B} ${scenario === s.id ? "!border-[#ff2e88] !bg-[#ff2e88]/20" : ""}`}>{pt ? s.pt : s.en}</button>)}
        </div>
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button type="button" data-testid="lab-hub" className={B} onClick={() => show(scenario, null)}>{pt ? "Agência" : "Agency"}</button>
          {(["planner", "group", "harmony", "works", "staff"] as const).map((id) => (
            <button key={id} type="button" data-testid={`lab-${id}`} className={B} onClick={() => show(scenario, { id })}>{{ planner: pt ? "Agenda" : "Planner", group: pt ? "Treino em grupo" : "Group practice", harmony: pt ? "Harmonia" : "Harmony", works: pt ? "Reformas" : "Renovations", staff: pt ? "Equipe" : "Staff" }[id]}</button>
          ))}
          <button type="button" className={B} onClick={() => show(scenario, null, moment("click"))}>{pt ? "Momento: combina" : "Moment: click"}</button>
          <button type="button" className={B} onClick={() => show(scenario, null, moment("clash"))}>{pt ? "Momento: se estranha" : "Moment: clash"}</button>
          <button type="button" className={B} onClick={() => show(scenario, null, allResting)}>{pt ? "Todas descansando" : "Everybody rests"}</button>
          <button type="button" data-testid="lab-poach" className={B} onClick={() => show("tudo", null, poach("gil-dongpil"))}>{pt ? "Convite da Vanta" : "Vanta's invitation"}</button>
        </section>
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {WORKS.map((id) => <button key={id} type="button" data-testid={`lab-opening-${id}`} className={B} onClick={() => show(scenario, null, opening(id))}>{pt ? "Abertura: " : "Opening: "}{ROOM[id]}</button>)}
        </section>
      </div>
    </main>
  );
}

/** The real agency under the window, so nothing is judged alone. The extra window is the one asked for. */
function LabHub({ view, onLeave }: { view: View; onLeave: () => void }) {
  const { locale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState(view.game);
  const [sheet, setSheet] = useState<Sheet | null>(view.sheet);
  const { opening, ...building } = game.building ?? { done: [], now: null, opening: null };
  return (
    <>
      <button type="button" data-testid="lab-back" onClick={onLeave} className="h-7 shrink-0 bg-black/60 text-xs text-zinc-400">◂ lab</button>
      <main className="relative flex min-h-0 flex-1 flex-col">
        <HubScreen game={game} setGame={setGame} copy={copy} locale={locale} reset={onLeave} />
        {sheet && !opening && !game.poach ? <Sheets game={{ ...game, building, moment: null }} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} /> : null}
      </main>
    </>
  );
}
