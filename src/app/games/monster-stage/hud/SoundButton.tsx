import type { Locale } from "@/lib/i18n/config";

import { IconSoundOff, IconSoundOn } from "../icons";
import { useSfx } from "../sfx/useSfx";
import { getSystemCopy } from "../system-copy";

/**
 * Mute / unmute. The choice is remembered on this device. In the agency on phones it sits in the
 * top strip next to the popups toggle (the header is full there); elsewhere in the header.
 */
export default function SoundButton({ locale, className = "", testId = "sound-toggle" }: { locale: Locale; className?: string; testId?: string }) {
  const sfx = useSfx();
  const t = getSystemCopy(locale).sound;
  const on = sfx.ready && !sfx.muted;
  const Icon = on ? IconSoundOn : IconSoundOff;
  return (
    <button type="button" data-testid={testId} data-sound={on ? "on" : "off"} onClick={sfx.toggleMuted} aria-pressed={on}
      aria-label={t.toggle} title={on ? t.on : t.off}
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${className} ${on ? "border-violet-400/50 text-violet-100" : "border-white/15 text-zinc-400"} hover:bg-white/10`}>
      <Icon size={18} duo={false} />
    </button>
  );
}
