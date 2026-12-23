import { getSettingsCopy } from "../finance-copy";
import { getFeedbackCopy } from "../content/feedback-copy";
import { IconClipboard, IconClose, IconSave, IconSettings, IconSparkle, IconSoundOff, IconSoundOn } from "../icons";
import { useSfx } from "../sfx/useSfx";
import ModalFrame from "../ui/ModalFrame";
import type { Locale } from "@/lib/i18n/config";

export type SettingsMenuProps = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** Opens the save/load window (the menu closes first). */
  onOpenSave: () => void;
  /** Opens the opinion card of the testers (the menu closes first). */
  onOpenFeedback: () => void;
  /** Asks to start a new game (the confirmation popup comes from the game root). */
  onNewGame: () => void;
  onClose: () => void;
  /** False before a game exists (save and new game are hidden). */
  hasGame?: boolean;
};

/**
 * Settings (Etapa R2, decision 4a, styled in R3): language, sound (on/off + volume), save/load and new game.
 * Same look as the HUD: dark panel, violet active state, 44 px touch targets, drawn icons. The clock stops while it is open.
 */
export default function SettingsMenu({ locale, setLocale, onOpenSave, onOpenFeedback, onNewGame, onClose, hasGame = true }: SettingsMenuProps) {
  const t = getSettingsCopy(locale), f = getFeedbackCopy(locale);
  const sfx = useSfx();
  const soundOn = sfx.ready && !sfx.muted;
  const row = "flex min-h-11 w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 text-left text-sm text-zinc-100 hover:bg-white/10";

  return (
    <ModalFrame label={t.title} testId="settings-menu" z="z-[110]" onClose={onClose} onBackdrop cardClass="w-full max-w-[24rem]">
      {(close) => (
        <div className="w-full overflow-hidden rounded-2xl border border-white/15 bg-[#15101f] text-sm shadow-2xl">
          <header className="flex items-center justify-between gap-2 border-b border-white/10 bg-gradient-to-r from-violet-600/30 to-[#ff2e88]/20 px-4 py-2.5">
            <h2 className="flex items-center gap-2 font-display text-lg tracking-wide text-violet-100"><IconSettings size={20} duo={false} />{t.title}</h2>
            <button type="button" data-testid="settings-close" onClick={close} aria-label={t.close} title={t.close} className="grid h-11 w-11 place-items-center rounded-full text-zinc-200 hover:bg-white/10">
              <IconClose size={20} duo={false} />
            </button>
          </header>

          <div className="space-y-4 p-4">
            <section data-testid="settings-language">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#ff7ab8]">{t.language}</h3>
              <div className="mt-2 grid grid-cols-2 gap-1 rounded-full bg-black/40 p-1" role="group" aria-label={t.language}>
                {(["pt-BR", "en"] as const).map((l) => (
                  <button key={l} type="button" data-testid={`settings-lang-${l === "pt-BR" ? "pt" : "en"}`} aria-pressed={locale === l}
                    onClick={() => setLocale(l)} className={`h-10 rounded-full text-sm font-semibold ${locale === l ? "bg-violet-600 text-white" : "text-zinc-300 hover:bg-white/10"}`}>
                    {l === "pt-BR" ? "Português" : "English"}
                  </button>
                ))}
              </div>
            </section>

            <section data-testid="settings-sound">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#ff7ab8]">{t.sound}</h3>
              <div className="mt-2 flex items-center gap-3">
                <button type="button" data-testid="settings-sound-toggle" data-sound={soundOn ? "on" : "off"} aria-pressed={soundOn}
                  onClick={sfx.toggleMuted} className={`flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 font-semibold ${soundOn ? "border-violet-400 bg-violet-600 text-white" : "border-white/20 bg-white/5 text-zinc-300"}`}>
                  {soundOn ? <IconSoundOn size={18} duo={false} /> : <IconSoundOff size={18} duo={false} />}
                  {soundOn ? t.soundOn : t.soundOff}
                </button>
                <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-zinc-400">
                  {t.volume}
                  <input type="range" data-testid="settings-volume" min={0} max={1} step={0.05} value={sfx.volume} disabled={!soundOn}
                    onChange={(e) => sfx.setVolume(Number(e.target.value))} className="h-6 w-full accent-violet-500 disabled:opacity-40" />
                </label>
              </div>
            </section>

            {hasGame ? (
              <section className="space-y-2 border-t border-white/10 pt-4">
                <div>
                  <button type="button" data-testid="settings-feedback" onClick={() => { onOpenFeedback(); close(); }} className={`${row} border-[#ff7ab8]/50 bg-[#ff2e88]/15 hover:bg-[#ff2e88]/25`}>
                    <span className="text-[#ffb3d4]"><IconClipboard size={20} duo={false} /></span><span className="font-semibold">{f.open}</span>
                  </button>
                  <p className="mt-1 px-1 text-xs text-zinc-400">{f.openHint}</p>
                </div>
                <div>
                  <button type="button" data-testid="settings-save" onClick={() => { onOpenSave(); close(); }} className={row}>
                    <span className="text-violet-200"><IconSave size={20} duo={false} /></span><span className="font-semibold">{t.save}</span>
                  </button>
                  <p className="mt-1 px-1 text-xs text-zinc-500">{t.saveHint}</p>
                </div>
                <div>
                  <button type="button" data-testid="settings-new-game" onClick={() => { onNewGame(); close(); }} className={`${row} border-red-400/30 text-red-100 hover:bg-red-500/10`}>
                    <span className="text-red-300"><IconSparkle size={20} duo={false} /></span><span className="font-semibold">{t.newGame}</span>
                  </button>
                  <p className="mt-1 px-1 text-xs text-zinc-500">{t.newGameHint}</p>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      )}
    </ModalFrame>
  );
}
