"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import { prefersReducedMotion } from "./reduced";
import { useSfx } from "../sfx/useSfx";

/**
 * A number that counts from 0 to `value` (GSAP). Reduced motion or `instant` show the final value at once.
 * `onTick` fires on every whole step (sound "tick"), `onDone` when it lands.
 */
export default function CountUp({ value, duration = 0.8, delay = 0, instant = false, onTick, onDone, className, locale }: {
  value: number; duration?: number; delay?: number; instant?: boolean; onTick?: () => void; onDone?: () => void; className?: string;
  /** Big numbers: with the thousands separated. */
  locale?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const tick = useRef(onTick);
  const done = useRef(onDone);
  const { play } = useSfx();
  const sound = useRef(play);
  useLayoutEffect(() => { tick.current = onTick; done.current = onDone; sound.current = play; });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const text = (n: number) => (locale ? n.toLocaleString(locale) : String(n));
    if (instant || prefersReducedMotion() || value === 0) {
      el.textContent = text(value);
      done.current?.();
      return;
    }
    const o = { v: 0 };
    let last = 0;
    let lastSound = 0;
    el.textContent = "0";
    const tween = gsap.to(o, {
      v: value, duration, delay, ease: "power2.out",
      onUpdate: () => {
        const n = Math.round(o.v);
        el.textContent = text(n);
        if (n !== last && n % 3 === 0) {
          tick.current?.();
          const now = performance.now();
          if (now - lastSound > 90) { lastSound = now; sound.current("tick"); }
        }
        last = n;
      },
      onComplete: () => { el.textContent = text(value); done.current?.(); },
    });
    return () => { tween.kill(); };
  }, [value, duration, delay, instant, locale]);

  return <span ref={ref} className={`tabular-nums ${className ?? ""}`}>{locale ? value.toLocaleString(locale) : value}</span>;
}
