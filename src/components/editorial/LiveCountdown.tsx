"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

/**
 * Ticking countdown (days, hours, minutes, seconds) to an exact start time.
 * Renders nothing on the server and once the moment has passed.
 */
export default function LiveCountdown({ target, className = "" }: { target: string | null; className?: string }) {
  const { t } = useLanguage();
  const [now, setNow] = useState<number | null>(null);
  const end = target ? Date.parse(target) : NaN;

  useEffect(() => {
    if (!Number.isFinite(end)) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [end]);

  if (now === null || !Number.isFinite(end) || end <= now) return null;
  const total = Math.floor((end - now) / 1000);
  const parts = [
    { value: Math.floor(total / 86400), label: t("d", "d") },
    { value: Math.floor((total % 86400) / 3600), label: "h" },
    { value: Math.floor((total % 3600) / 60), label: "m" },
    { value: total % 60, label: "s" },
  ];
  return (
    <span className={`inline-flex items-baseline gap-1.5 tabular-nums ${className}`} role="timer" aria-live="off">
      {parts.map((part, index) => (
        <span key={part.label} className="inline-flex items-baseline">
          <span className="font-display text-[1.15em] leading-none">{index === 0 ? part.value : String(part.value).padStart(2, "0")}</span>
          <span className="ml-0.5 text-[0.75em] opacity-60">{part.label}</span>
        </span>
      ))}
    </span>
  );
}
