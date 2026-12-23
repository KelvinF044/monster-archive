"use client";

import { useLanguage } from "@/components/LanguageProvider";

import { IconSoundOff, IconSoundOn } from "../icons";
import { useSfx } from "../sfx/useSfx";
import { getStageCopy } from "./stage-copy";
import { getStageExtraCopy } from "./stage-ui-copy";

/**
 * Sound of the stage. It is the same preference as the ⚙ menu, so the player has only one switch to
 * think about. Muted, it asks clearly: this is the one screen where sound changes the game.
 */
export default function SoundSwitch() {
  const { locale } = useLanguage();
  const t = getStageCopy(locale).start;
  const x = getStageExtraCopy(locale);
  const { muted, setMuted } = useSfx();
  if (muted) {
    return (
      <button type="button" data-testid="stage-sound" data-sound="off" onClick={() => setMuted(false)}
        className="flex w-full items-center gap-3 rounded-xl border border-amber-300/50 bg-amber-300/10 px-3 py-2.5 text-left hover:bg-amber-300/20">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-300 text-black"><IconSoundOff size={20} duo={false} /></span>
        <span className="min-w-0"><span className="block font-semibold text-amber-100">{x.soundTurnOn}</span><span className="block text-xs text-zinc-300">{t.soundHint}</span></span>
      </button>
    );
  }
  return (
    <button type="button" data-testid="stage-sound" data-sound="on" onClick={() => setMuted(true)}
      className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 text-left text-sm hover:bg-white/10">
      <span className="text-violet-200"><IconSoundOn size={20} duo={false} /></span>{x.soundIsOn}
    </button>
  );
}
