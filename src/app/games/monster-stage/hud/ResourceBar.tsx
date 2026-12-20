"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { RESOURCE_ICONS } from "../icons";
import { DUR, EASE } from "../motion-tokens";
import type { Copy } from "../ui/shared";
import { getHudCopy, shortNumber } from "./hud-copy";

type Id = keyof typeof RESOURCE_ICONS;

const TINT: Record<Id, string> = {
  money: "bg-amber-300/15 text-amber-300",
  fame: "bg-violet-400/20 text-violet-300",
  fans: "bg-[#ff7ab8]/15 text-[#ff7ab8]",
  members: "bg-sky-400/15 text-sky-300",
};

/** Money, fame, fans and team size in the top bar (only inside the agency). */
export default function ResourceBar({ game, copy, locale }: { game: GameState; copy: Copy; locale: Locale }) {
  const h = getHudCopy(locale);
  return (
    <div data-tut="resources" data-testid="resource-bar" className="flex min-w-0 flex-1 items-center justify-center gap-0.5 sm:gap-3">
      <Resource id="money" testId="resource-money" label={copy.money} value={game.money} warn={game.money < 0}
        format={(n) => shortNumber(n, locale)} formatDelta={(n) => `${n > 0 ? "+" : "−"}₩ ${shortNumber(Math.abs(n), locale)}`} />
      <Resource id="fame" testId="resource-fame" label={copy.fame} value={game.fame} format={(n) => String(Math.round(n))} />
      <Resource id="fans" testId="resource-fans" label={copy.fans} value={game.fans} format={(n) => shortNumber(n, locale)} />
      <Resource id="members" testId="resource-trainees" label={h.members} value={game.trainees.length} format={(n) => (Math.round(n) > 7 ? `7+${Math.round(n) - 7}` : `${Math.round(n)}/7`)}
        steps={{ filled: Math.min(game.trainees.length, 7), total: 7 }} />
    </div>
  );
}

/** Text that counts from the old value to the new one (instantly with reduced motion). */
export function CountTo({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  const fmt = useRef(format);
  const reduce = useReducedMotion();
  useLayoutEffect(() => { fmt.current = format; });
  useLayoutEffect(() => {
    const node = ref.current;
    const start = from.current;
    from.current = value;
    if (!node || reduce || start === value) return;
    const controls = animate(start, value, {
      duration: DUR.count, ease: EASE.out,
      onUpdate: (v) => { node.textContent = fmt.current(v); },
      onComplete: () => { node.textContent = fmt.current(value); },
    });
    return () => { controls.stop(); node.textContent = fmt.current(value); };
  }, [value, reduce]);
  return <span ref={ref}>{format(value)}</span>;
}

export function Resource({ id, label, value, warn, testId, format, formatDelta, steps }: {
  id: Id; label: string; value: number; warn?: boolean; testId?: string; format: (n: number) => string;
  formatDelta?: (n: number) => string; steps?: { filled: number; total: number };
}) {
  const Icon = RESOURCE_ICONS[id];
  // Difference against the value shown before (derived while rendering, no effect needed).
  const [prev, setPrev] = useState(value);
  const [bubble, setBubble] = useState<{ n: number; amount: number } | null>(null);
  if (value !== prev) {
    setPrev(value);
    setBubble({ n: (bubble?.n ?? 0) + 1, amount: value - prev });
  }
  const bubbleId = bubble?.n;
  useEffect(() => {
    if (bubbleId === undefined) return;
    const timer = window.setTimeout(() => setBubble(null), 1500);
    return () => window.clearTimeout(timer);
  }, [bubbleId]);
  const fmtDelta = formatDelta ?? ((n: number) => `${n > 0 ? "+" : "−"}${format(Math.abs(n))}`);
  return (
    <span title={label} data-testid={testId} data-value={value}
      className={`relative flex items-center gap-1 rounded-full py-0.5 pl-0.5 pr-1.5 sm:pr-3 shrink-0 ${warn ? "bg-red-500/15 ring-1 ring-red-400/60" : "bg-white/[0.06]"}`}>
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full sm:h-6 sm:w-6 ${warn ? "bg-red-400/20 text-red-300" : TINT[id]}`}>
        <Icon size={14} duo={false} className="sm:h-4 sm:w-4" />
      </span>
      <span className="flex min-w-0 flex-col leading-none">
        <span className="sr-only">{label}</span>
        <span className={`whitespace-nowrap text-[0.8125rem] font-bold tabular-nums sm:text-sm ${warn ? "text-red-200" : "text-zinc-50"}`}>
          <CountTo value={value} format={format} />
        </span>
        {steps ? (
          <span className="mt-0.5 flex gap-[2px]" aria-hidden="true">
            {Array.from({ length: steps.total }, (_, i) => (
              <span key={i} className={`h-[3px] w-1 rounded-full ${i < steps.filled ? "bg-sky-300" : "bg-white/15"}`} />
            ))}
          </span>
        ) : null}
      </span>
      {bubble && bubble.amount !== 0 ? (
        <span key={bubble.n} data-testid={testId ? `${testId}-delta` : undefined}
          className={`ms-delta pointer-events-none absolute -top-3 right-0 z-10 rounded-full px-1.5 py-px text-[0.65rem] font-bold tabular-nums text-black shadow ${bubble.amount > 0 ? "bg-emerald-400" : "bg-red-300"}`}>
          {fmtDelta(bubble.amount)}
        </span>
      ) : null}
    </span>
  );
}
