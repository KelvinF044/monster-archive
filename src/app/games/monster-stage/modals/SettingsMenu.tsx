import { useEffect } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getSettingsCopy } from "../finance-copy";
import { useSfx } from "../sfx/useSfx";

export type SettingsMenuProps = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** Opens the save/load window (the menu closes first). */
  onOpenSave: () => void;
  /** Asks to start a new game (the confirmation popup comes from the game root). */
  onNewGame: () => void;
  onClose: () => void;
  /** False before a game exists (save and new game are hidden). */
  hasGame?: boolean;
};

/**
 * ⚙ Settings (Etapa R2, decision 4a): language, sound (on/off + volume), save/load and new game.
 * State and logic only, plain markup: the visual pass styles it and places the ⚙ button in the
 * top bar, calling the root's `onOpenSettings` (see game.tsx). The clock stops while it is open.
 */
export default function SettingsMenu({ locale, setLocale, onOpenSave, onNewGame, onClose, hasGame = true }: SettingsMenuProps) {
  const t = getSettingsCopy(locale);
  const sfx = useSfx();
  const soundOn = sfx.ready && !sfx.muted;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const button = "rounded-full border border-white/20 px-3 py-1 text-xs hover:bg-white/10";

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-3" role="dialog" aria-modal="true" aria-label={t.title}
      data-testid="settings-menu" onClick={onClose}>
      <div className="w-full max-w-[22rem] rounded-2xl border border-white/15 bg-[#15101f] p-4 text-sm" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between">
          <h2 className="font-display text-lg text-violet-100">⚙ {t.title}</h2>
          <button type="button" data-testid="settings-close" onClick={onClose} aria-label={t.close} title={t.close} className="rounded-full px-2 hover:bg-white/10">✕</button>
        </header>

        <section className="mt-3" data-testid="settings-language">
          <h3 className="text-xs font-semibold text-zinc-400">{t.language}</h3>
          <div className="mt-1 flex gap-2" role="group" aria-label={t.language}>
            {(["pt-BR", "en"] as const).map((l) => (
              <button key={l} type="button" data-testid={`settings-lang-${l === "pt-BR" ? "pt" : "en"}`} aria-pressed={locale === l}
                onClick={() => setLocale(l)} className={`${button} ${locale === l ? "bg-violet-600" : ""}`}>
                {l === "pt-BR" ? "Português" : "English"}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-3" data-testid="settings-sound">
          <h3 className="text-xs font-semibold text-zinc-400">{t.sound}</h3>
          <div className="mt-1 flex items-center gap-3">
            <button type="button" data-testid="settings-sound-toggle" data-sound={soundOn ? "on" : "off"} aria-pressed={soundOn}
              onClick={sfx.toggleMuted} className={button}>
              {soundOn ? `🔊 ${t.soundOn}` : `🔇 ${t.soundOff}`}
            </button>
            <label className="flex flex-1 items-center gap-2 text-xs text-zinc-400">
              {t.volume}
              <input type="range" data-testid="settings-volume" min={0} max={1} step={0.05} value={sfx.volume} disabled={!soundOn}
                onChange={(e) => sfx.setVolume(Number(e.target.value))} className="flex-1 accent-violet-500" />
            </label>
          </div>
        </section>

        {hasGame ? (
          <section className="mt-3 space-y-2 border-t border-white/10 pt-3">
            <div>
              <button type="button" data-testid="settings-save" onClick={() => { onClose(); onOpenSave(); }} className={button}>💾 {t.save}</button>
              <p className="mt-1 text-[11px] text-zinc-500">{t.saveHint}</p>
            </div>
            <div>
              <button type="button" data-testid="settings-new-game" onClick={() => { onClose(); onNewGame(); }} className={button}>{t.newGame}</button>
              <p className="mt-1 text-[11px] text-zinc-500">{t.newGameHint}</p>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
