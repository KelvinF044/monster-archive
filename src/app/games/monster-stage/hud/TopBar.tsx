import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { getSystemCopy } from "../system-copy";
import type { Copy } from "../ui/shared";
import ResourceBar from "./ResourceBar";
import SoundButton from "./SoundButton";

/** Top bar: back, title, resources (in the agency), sound, language, save/load, new game. */
export default function TopBar({ game, copy, locale, setLocale, onReset, onOpenSave }: {
  game: GameState | null; copy: Copy; locale: Locale; setLocale: (l: Locale) => void; onReset: () => void; onOpenSave: () => void;
}) {
  const saveLabel = getSystemCopy(locale).save.open;
  const inHub = game?.step === "hub";
  const phaseLabel = game?.phase ? copy.prototype.replace(/0$/, String(game.phase)) : copy.prototype;

  return (
    <header data-testid="topbar" className="relative z-10 flex h-11 shrink-0 items-center gap-2 border-b border-white/10 bg-black/40 px-2 text-xs backdrop-blur sm:px-3">
      <Link href="/games/daily-archive" data-testid="topbar-back" aria-label={copy.backToSite} className="rounded-full border border-white/15 px-2.5 py-1 text-zinc-300 hover:bg-white/10">
        ←<span className="hidden xl:inline"> {copy.backToSite}</span>
      </Link>
      <span className={`items-center gap-2 ${inHub ? "hidden lg:flex" : "flex"}`}>
        <span className="font-display text-base tracking-wide text-violet-200">{copy.title}</span>
        <span className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[0.65rem] text-zinc-300 sm:inline">{phaseLabel}</span>
      </span>
      {game && inHub ? <ResourceBar game={game} copy={copy} locale={locale} /> : <div className="flex-1" />}
      <SoundButton locale={locale} className={inHub ? "hidden lg:block" : ""} />
      <div className="flex shrink-0 rounded-full border border-white/15 p-0.5" role="group" aria-label="Idioma / Language">
        {(["pt-BR", "en"] as const).map((l) => (
          <button key={l} type="button" data-testid={`lang-${l === "pt-BR" ? "pt" : "en"}`} onClick={() => setLocale(l)} aria-pressed={locale === l}
            className={`rounded-full px-2 py-0.5 font-semibold ${locale === l ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-zinc-100"}`}>
            {l === "pt-BR" ? "PT" : "EN"}
          </button>
        ))}
      </div>
      {game ? (
        <button type="button" data-testid="topbar-save" onClick={onOpenSave} aria-label={saveLabel} title={saveLabel}
          className={`shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-zinc-400 hover:bg-white/10 ${inHub ? "hidden lg:block" : ""}`}>
          💾<span className="hidden xl:inline"> {saveLabel}</span>
        </button>
      ) : null}
      {game && game.step !== "intro" ? (
        <button type="button" data-testid="topbar-new-game" onClick={onReset} className="hidden shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-zinc-400 hover:bg-white/10 lg:block">
          {copy.newGame}
        </button>
      ) : null}
    </header>
  );
}
