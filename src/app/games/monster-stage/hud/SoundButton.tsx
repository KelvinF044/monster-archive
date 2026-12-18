import type { Locale } from "@/lib/i18n/config";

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
  return (
    <button type="button" data-testid={testId} data-sound={on ? "on" : "off"} onClick={sfx.toggleMuted} aria-pressed={on}
      aria-label={t.toggle} title={on ? t.on : t.off}
      className={`shrink-0 rounded-full border px-2 py-0.5 ${className} ${on ? "border-violet-400/50 text-violet-100" : "border-white/15 text-zinc-400"} hover:bg-white/10`}>
      <span aria-hidden="true">{on ? "🔊" : "🔇"}</span>
    </button>
  );
}
