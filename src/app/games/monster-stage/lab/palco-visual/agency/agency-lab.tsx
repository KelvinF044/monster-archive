"use client";

import { useEffect, useMemo, useState } from "react";

import { RoomArt } from "../../../agency/room-life";
import { skyAt, type SkyLayer } from "../../../agency/sky";
import Building from "../../../building";
import { getCopy } from "../../../copy";
import { newGame, type Activity, type GameState, type Look, type Teacher, type Trainee } from "../../../engine";

/** The building with a pretend game: pick the month, the time of day, who is where, and the good news. */

const look = (face: number): Look => ({ skin: 0, hair: 0, hairStyle: 0, bangs: 0, eyes: 0, outfit: 0, accessory: 0, face });
const PLAN: [string, number, Activity][] = [
  ["Chaewon", 2, { kind: "train", attr: "dance" }], ["Sumin", 23, { kind: "train", attr: "dance" }], ["Mariana", 16, { kind: "train", attr: "dance" }],
  ["Eunbi", 12, { kind: "train", attr: "vocal" }], ["Haneul", 8, { kind: "train", attr: "rap" }], ["Jiwoo", 27, { kind: "rest" }], ["Nari", 19, { kind: "job", jobId: "lab", daysLeft: 2 }],
];
const START_MONTH = 9; // the game starts on 1 October
const dayIn = (month: number) => Math.round(((month - START_MONTH + 12) % 12) * 30.44) + 12;

export default function AgencyLab() {
  const [month, setMonth] = useState(9);
  const [dayMs, setDayMs] = useState(10000);
  const [count, setCount] = useState(7);
  const [phase, setPhase] = useState(-1);
  const [selected, setSelected] = useState<string | null>(null);
  const [bare, setBare] = useState(false);
  const [ready, setReady] = useState(false);
  const [day, setDay] = useState(0);
  const [boost, setBoost] = useState(0);
  const [plan, setPlan] = useState<Activity[]>(PLAN.map((p) => p[2]));

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d);
    /* eslint-disable react-hooks/set-state-in-effect -- the lab starts from the address, once */
    setMonth(num("month", 9)); setDayMs(num("ms", 10000)); setCount(num("n", 7)); setPhase(num("phase", -1)); setBare(q.has("bare")); setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (dayMs <= 0) return;
    const t = window.setInterval(() => setDay((d) => d + 1), dayMs);
    return () => window.clearInterval(t);
  }, [dayMs]);

  // A fixed moment of the day, to look at it calmly.
  useEffect(() => {
    if (phase < 0) return;
    document.querySelectorAll<HTMLElement>("[data-sky]").forEach((el) => { el.getAnimations().filter((a) => a.id === "ms-sky").forEach((a) => a.cancel()); el.style.opacity = String(skyAt(el.dataset.sky as SkyLayer, phase)); });
  });

  const trainees = useMemo<Trainee[]>(() => PLAN.slice(0, count).map(([name, face], i) => {
    const v = 42 + i * 4 + (i === 0 ? boost * 15 : 0);
    return { id: `lab-${i}`, name, origin: "kr", age: 17, potential: 80, energy: i === 5 ? 20 : 80, mood: 70, attrs: { vocal: v, dance: v, rap: v, visual: v, charisma: v, variety: v }, look: look(face), activity: plan[i], joinedDay: 0, batch: 0 } as Trainee;
  }), [count, boost, plan]);
  const game = useMemo<GameState>(() => ({ ...newGame(), agencyName: "Monster Agency", day: dayIn(month) + (day % 12), trainees, teachers: (["dance", "vocal", "rap"] as const).map((role) => ({ id: `t-${role}`, role, name: role }) as unknown as Teacher) }), [month, day, trainees]);
  const copy = getCopy("pt-BR");
  const labels = { office: copy.rooms.office, practice: copy.rooms.practice, rest: copy.rooms.rest, studio: copy.rooms.studio, entrance: copy.rooms.entrance, locked: copy.rooms.locked, away: copy.rooms.away, vocalRoom: copy.rooms.vocalRoom, rapRoom: copy.rooms.rapRoom, dorm: copy.rooms.dorm, cafe: copy.rooms.cafe, attrs: copy.attrs };
  const set = (i: number, a: Activity) => setPlan((p) => p.map((x, k) => (k === i ? a : x)));
  if (!ready) return null;

  const B = "rounded border border-white/20 px-2 py-1";
  return (
    <main data-testid="agency-lab" className={`fixed inset-0 z-[70] overflow-y-auto bg-[#0b0814] text-xs text-zinc-200 ${bare ? "" : "p-3"}`}>
      <div className={bare ? "p-2" : "mx-auto max-w-5xl"}>
        <Building game={game} labels={labels} selectedId={selected} onSelect={setSelected} dayMs={phase < 0 ? dayMs : 0} />
      </div>
      {bare ? null : (
        <div className="mx-auto mt-3 flex max-w-5xl flex-wrap items-center gap-2">
          <label>Mês <input type="range" min={0} max={11} value={month} onChange={(e) => setMonth(Number(e.target.value))} /> {month + 1}</label>
          <label>Hora <input type="range" min={-0.05} max={1} step={0.05} value={phase} onChange={(e) => setPhase(Number(e.target.value))} /> {phase < 0 ? "relógio" : phase.toFixed(2)}</label>
          {[0, 10000, 5000, 2000].map((ms) => <button key={ms} type="button" className={`${B} ${dayMs === ms ? "bg-violet-600" : ""}`} onClick={() => setDayMs(ms)}>{ms ? `${ms / 1000} s` : "pausa"}</button>)}
          <button type="button" className={B} onClick={() => setBoost((b) => b + 1)}>Subir rank</button>
          <button type="button" className={B} onClick={() => set(6, { kind: "train", attr: "vocal" })}>Terminar trabalho</button>
          <button type="button" className={B} onClick={() => set(6, { kind: "job", jobId: "lab", daysLeft: 2 })}>Sair a trabalho</button>
          <button type="button" className={B} onClick={() => set(1, plan[1].kind === "rest" ? { kind: "train", attr: "dance" } : { kind: "rest" })}>Trocar de sala</button>
          <div className="mt-2 grid w-full grid-cols-3 gap-2">
            {(["cafe", "studio", "dorm"] as const).map((r) => <div key={r} className="relative aspect-[1.6] overflow-hidden rounded"><RoomArt room={r} busy locked={false} month={month} /></div>)}
          </div>
        </div>
      )}
    </main>
  );
}
