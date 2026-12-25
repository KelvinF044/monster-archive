"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { dateOf } from "../../engine";
import { importSave } from "../../save";
import { backToOwnGame, forgetTests, isTesting, openTest, openedTests } from "./session";
import { GROUPS, type Stage, type Words } from "./stages";

type Item = { save: string; day: number };
const HEADING = "font-display tracking-wide";

/** One card per stage: a click puts that save in the browser and opens the game there. The tester's own game is kept and comes back with one button. */
export default function TestPage() {
  const { locale, setLocale } = useLanguage(), pt = locale === "pt-BR", say = (w: Words) => w[pt ? 0 : 1];
  const [items, setItems] = useState<Record<string, Item> | null>(null), [done, setDone] = useState<string[]>([]), [testing, setTesting] = useState(false), [opening, setOpening] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const read = () => { setDone(openedTests()); setTesting(isTesting()); setOpening(null); };
    read();
    // The browser's back button may bring the page back as it was.
    window.addEventListener("pageshow", read);
    void (async () => {
      const { TEST_SAVES } = await import("./saves");
      const all: Record<string, Item> = {};
      for (const [id, code] of Object.entries(TEST_SAVES)) {
        const back = await importSave(code);
        if (back.ok) all[id] = { save: JSON.stringify(back.game), day: back.game.day };
      }
      if (alive) setItems(all);
    })();
    return () => { alive = false; window.removeEventListener("pageshow", read); };
  }, []);

  const date = (day: number) => new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(dateOf(day));
  const card = (s: Stage) => {
    const item = items?.[s.id], seen = done.includes(s.id);
    return (
      <li key={s.id}>
        <button type="button" data-testid={`test-${s.id}`} data-opened={seen} disabled={!item || opening !== null} onClick={() => { if (item) { setOpening(s.id); openTest(s.id, item.save); } }}
          className="group flex h-full w-full overflow-hidden rounded-2xl border-2 border-white/15 bg-[#1b1230] text-left transition hover:-translate-y-0.5 hover:border-[#ff5fa8] focus-visible:border-[#ff5fa8] disabled:cursor-wait sm:flex-col">
          <span className="relative block w-28 shrink-0 overflow-hidden sm:h-32 sm:w-full">
            <i aria-hidden="true" className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(/games/monster-stage/bg/${s.bg}.webp)` }} />
            {seen ? <span className="absolute left-2 top-2 rounded-full bg-emerald-300 px-2 py-0.5 text-xs font-bold text-emerald-950">{pt ? "Já aberto" : "Opened"}</span> : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1 p-3">
            <span className="text-xs text-violet-300">{item ? date(item.day) : "…"}</span>
            <span className={`${HEADING} text-lg leading-tight text-white`}>{say(s.title)}</span>
            <span className="text-sm leading-snug text-zinc-300">{say(s.look)}</span>
            <span className="mt-auto self-start rounded-full bg-[#e0197d] px-4 py-1.5 text-sm font-bold text-white group-hover:bg-[#ff2e88]">{opening === s.id ? (pt ? "Abrindo…" : "Opening…") : pt ? "Testar" : "Test"}</span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <div data-testid="tests" data-ready={items !== null} className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] text-zinc-100">
      <i aria-hidden="true" className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-25" style={{ backgroundImage: "url(/games/monster-stage/bg/showcase.webp)" }} />
      <i aria-hidden="true" className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0b0814]/40 to-[#0b0814]" />
      <main className="relative mx-auto max-w-6xl px-4 py-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className={`${HEADING} text-3xl text-white`}>{pt ? "Testes do Monster Stage" : "Monster Stage tests"}</h1>
            <p className="mt-1 max-w-xl text-sm text-zinc-300">{pt ? "Clique em uma etapa e o jogo abre direto nela. Para voltar, use a aba amarela na lateral do jogo. O seu jogo fica guardado." : "Click a stage and the game opens right there. To come back, use the yellow tab on the side of the game. Your own game is kept."}</p>
          </div>
          <button type="button" data-testid="tests-lang" onClick={() => setLocale(pt ? "en" : "pt-BR")} className="min-h-10 rounded-full border border-white/25 px-4 text-sm hover:bg-white/10">{pt ? "English" : "Português"}</button>
        </header>
        <div className="mt-4 flex flex-wrap gap-2">
          {testing ? <button type="button" data-testid="tests-own" onClick={backToOwnGame} className="min-h-11 rounded-full bg-amber-300 px-5 text-sm font-bold text-[#2a1a05] hover:bg-amber-200">{pt ? "Voltar ao meu jogo" : "Back to my own game"}</button> : null}
          {done.length ? <button type="button" data-testid="tests-forget" onClick={() => { forgetTests(); setDone([]); }} className="min-h-11 rounded-full border border-white/25 px-5 text-sm hover:bg-white/10">{pt ? "Limpar as marcas de já aberto" : "Clear the opened marks"}</button> : null}
        </div>
        {GROUPS.map((g) => (
          <section key={g.id} data-testid={`tests-${g.id}`} className="mt-8">
            <h2 className={`${HEADING} text-2xl text-white`}>{say(g.title)}</h2>
            <p className="text-sm text-[#ff9ccb]">{say(g.text)}</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{g.stages.map(card)}</ul>
          </section>
        ))}
      </main>
    </div>
  );
}
