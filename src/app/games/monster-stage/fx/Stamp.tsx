"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef, type ReactNode } from "react";

import { GSAP_EASE } from "../motion-tokens";
import { prefersReducedMotion } from "./reduced";
import { useSfx } from "../sfx/useSfx";

const TONES = {
  hot: "border-[#ff2e88] text-[#ff7ab8] bg-[#2a0f22]/80",
  gold: "border-amber-300 text-amber-200 bg-[#2a2008]/80",
  green: "border-emerald-400 text-emerald-300 bg-[#082a1c]/80",
  violet: "border-violet-300 text-violet-200 bg-[#1a1038]/80",
} as const;

/** A rubber stamp that slams onto the screen (GSAP back ease). Reduced motion: appears without moving. */
export default function Stamp({ children, tone = "hot", rotate = -6, delay = 0, instant = false, onLand, className, testId }: {
  children: ReactNode; tone?: keyof typeof TONES; rotate?: number; delay?: number; instant?: boolean; onLand?: () => void; className?: string; testId?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const land = useRef(onLand);
  const { play } = useSfx();
  const sound = useRef(play);
  useLayoutEffect(() => { land.current = onLand; sound.current = play; });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (instant || prefersReducedMotion()) {
      gsap.set(el, { autoAlpha: 1, rotation: rotate, scale: 1 });
      land.current?.();
      return;
    }
    const tween = gsap.fromTo(el, { autoAlpha: 0, scale: 2.4, rotation: rotate - 10 }, {
      autoAlpha: 1, scale: 1, rotation: rotate, duration: 0.42, delay, ease: GSAP_EASE.stamp,
      onStart: () => { land.current?.(); sound.current("stamp"); },
    });
    return () => { tween.kill(); };
  }, [rotate, delay, instant]);

  return (
    <div ref={ref} data-testid={testId} style={{ visibility: "hidden" }}
      className={`inline-block select-none rounded-lg border-[3px] px-3 py-1 font-display text-lg uppercase tracking-widest shadow-[inset_0_0_0_2px_rgba(255,255,255,0.08)] sm:text-xl ${TONES[tone]} ${className ?? ""}`}>
      {children}
    </div>
  );
}
