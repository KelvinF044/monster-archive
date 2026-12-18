"use client";

import { useState } from "react";

import Confetti from "../../fx/Confetti";
import CountUp from "../../fx/CountUp";
import Stamp from "../../fx/Stamp";
import Toasts from "../../hud/Toasts";
import MotionRoot from "../../ui/MotionRoot";

/** Buttons that fire the R3 effects on their own, to compare and to screenshot. */
export default function FxLab() {
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [run, setRun] = useState(0);
  const push = () => setToasts((l) => [{ id: Math.random(), text: `Aviso ${l.length + 1}: contas pagas, show fechado, nova trainee animada.` }, ...l].slice(0, 2));
  return (
    <MotionRoot>
      <main className="min-h-dvh bg-[#0b0814] p-4 text-zinc-100">
        <div className="flex flex-wrap gap-2">
          <button type="button" data-testid="lab-toast" onClick={push} className="rounded-full bg-violet-600 px-4 py-2">Toast</button>
          <button type="button" data-testid="lab-toast-3" onClick={() => { push(); push(); push(); }} className="rounded-full bg-violet-600 px-4 py-2">3 toasts</button>
          <button type="button" data-testid="lab-fx" onClick={() => setRun((n) => n + 1)} className="rounded-full bg-[#ff2e88] px-4 py-2">Stamp + count + confetti</button>
        </div>
        <div key={run} className="relative mt-6 flex h-64 items-center justify-center gap-6">
          {run > 0 ? <><Stamp tone="gold">Mês histórico</Stamp><span className="font-display text-5xl text-amber-200"><CountUp value={92} duration={1.2} /></span><Confetti delay={0.4} /></> : null}
        </div>
        <Toasts toasts={toasts} />
      </main>
    </MotionRoot>
  );
}
