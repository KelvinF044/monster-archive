"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { isPhase2 } from "../debut";
import type { GameState } from "../engine";
import { IconSave, IconSettings } from "../icons";
import { getSystemCopy } from "../system-copy";
import type { Copy } from "../ui/shared";
import { getHudCopy } from "./hud-copy";
import ResourceBar from "./ResourceBar";
import SoundButton from "./SoundButton";

/**
 * Top bar: back, title, resources (in the agency), sound, save/load, new game and the ⚙ button.
 * PT/EN no longer lives here: it goes in the settings menu.
 * TODO(Programação): when modals/SettingsMenu.tsx exists, pass `onOpenSettings` from game.tsx. Until then
 * the ⚙ button opens a small language popover (same data-testids lang-pt / lang-en) so nobody loses the switch.
 */
export default function TopBar({ game, copy, locale, setLocale, onReset, onOpenSave, onOpenSettings }: {
  game: GameState | null; copy: Copy; locale: Locale; setLocale: (l: Locale) => void; onReset: () => void; onOpenSave: () => void;
  /** Opens the settings menu (language, sound, save...). Provided by game.tsx once SettingsMenu exists. */
  onOpenSettings?: () => void;
}) {
  const saveLabel = getSystemCopy(locale).save.open;
  const h = getHudCopy(locale);
  const inHub = game?.step === "hub";
  // Fase 2 starts when the seven are chosen (debut.ts); the save still says 1.
  const phaseLabel = game?.phase ? copy.prototype.replace(/0$/, String(isPhase2(game) ? 2 : game.phase)) : copy.prototype;
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!fallbackOpen) return;
    const close = (e: Event) => { if (!wrap.current?.contains(e.target as Node)) setFallbackOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setFallbackOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", key); };
  }, [fallbackOpen]);

  return (
    <header data-testid="topbar" className="relative z-10 flex h-12 shrink-0 items-center gap-1.5 border-b border-white/10 bg-black/40 px-2 text-xs sm:px-3">
      <Link href="/games" data-testid="topbar-back" aria-label={copy.backToSite} className="grid h-8 min-w-8 shrink-0 place-items-center rounded-full border border-white/15 px-1.5 text-zinc-300 sm:px-2 hover:bg-white/10">
        <span>←<span className="hidden xl:inline"> {copy.backToSite}</span></span>
      </Link>
      <span className={`items-center gap-2 ${inHub ? "hidden lg:flex" : "flex"}`}>
        <span className="font-display text-base tracking-wide text-violet-200">{copy.title}</span>
        <span className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[0.65rem] text-zinc-300 sm:inline">{phaseLabel}</span>
      </span>
      {game && inHub ? <ResourceBar game={game} copy={copy} locale={locale} /> : <div className="flex-1" />}
      <SoundButton locale={locale} className={inHub ? "hidden lg:grid" : ""} />
      {game ? (
        <button type="button" data-testid="topbar-save" onClick={onOpenSave} aria-label={saveLabel} title={saveLabel}
          className={`h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-2.5 text-zinc-400 hover:bg-white/10 ${inHub ? "hidden lg:flex" : "flex"}`}>
          <IconSave size={16} duo={false} /><span className="hidden xl:inline">{saveLabel}</span>
        </button>
      ) : null}
      {game && game.step !== "intro" ? (
        <button type="button" data-testid="topbar-new-game" onClick={onReset} className="hidden h-8 shrink-0 rounded-full border border-white/15 px-2.5 text-zinc-400 hover:bg-white/10 lg:block">
          {copy.newGame}
        </button>
      ) : null}
      <div ref={wrap} className="relative shrink-0">
        <button type="button" data-testid="topbar-settings" aria-label={h.settings} title={h.settings} aria-haspopup="dialog" aria-expanded={onOpenSettings ? undefined : fallbackOpen}
          onClick={() => (onOpenSettings ? onOpenSettings() : setFallbackOpen((v) => !v))}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-zinc-200 hover:bg-white/10">
          <IconSettings size={20} duo={false} />
        </button>
        {!onOpenSettings && fallbackOpen ? (
          <div role="group" aria-label={h.settingsFallbackTitle} className="absolute right-0 top-11 z-50 w-36 rounded-xl border border-white/15 bg-[#15101f] p-2 shadow-2xl">
            <p className="mb-1 px-1 text-[0.7rem] font-semibold uppercase tracking-wider text-[#ff7ab8]">{h.settingsFallbackTitle}</p>
            <div className="flex gap-1">
              {(["pt-BR", "en"] as const).map((l) => (
                <button key={l} type="button" data-testid={`lang-${l === "pt-BR" ? "pt" : "en"}`} onClick={() => { setLocale(l); setFallbackOpen(false); }} aria-pressed={locale === l}
                  className={`h-11 flex-1 rounded-lg text-sm font-semibold ${locale === l ? "bg-violet-600 text-white" : "bg-white/10 text-zinc-300 hover:bg-white/15"}`}>
                  {l === "pt-BR" ? "PT" : "EN"}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
