"use client";

import gsap from "gsap";
import { useLayoutEffect, useMemo, useRef } from "react";

import { PARTICLES } from "../motion-tokens";
import { isPhone, prefersReducedMotion } from "./reduced";

const COLORS = ["#ff2e88", "#fde68a", "#a78bfa", "#7dd3fc", "#ff7ab8"];

/**
 * A short burst of confetti (GSAP, transform and opacity only). `light` uses half the particles.
 * Particle limits follow the guide (12 on phones, 24 on computers). Nothing at all with reduced motion.
 */
export default function Confetti({ light = false, delay = 0, originY = 62, className }: { light?: boolean; delay?: number; originY?: number; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useMemo(() => {
    const max = typeof window === "undefined" || !isPhone() ? PARTICLES.computer : PARTICLES.phone;
    return light ? Math.ceil(max / 2) : max;
  }, [light]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".ms-confetti-p").forEach((p, i) => {
        const dir = gsap.utils.random(-1, 1);
        gsap.timeline({ delay: delay + i * 0.015 })
          .fromTo(p, { x: 0, y: 0, scale: 0.4, autoAlpha: 0, rotation: 0 }, {
            x: dir * gsap.utils.random(60, 190), y: -gsap.utils.random(90, 210), scale: 1, autoAlpha: 1,
            rotation: gsap.utils.random(-220, 220), duration: 0.65, ease: "power3.out",
          })
          .to(p, { y: `+=${gsap.utils.random(220, 340)}`, x: `+=${dir * 40}`, autoAlpha: 0, rotation: `+=${gsap.utils.random(-200, 200)}`, duration: 1.5, ease: "power1.in" });
      });
    }, el);
    return () => ctx.revert();
  }, [delay]);

  if (typeof window !== "undefined" && prefersReducedMotion()) return null;
  return (
    <div ref={root} aria-hidden="true" data-testid="confetti" className={`pointer-events-none absolute inset-0 z-30 overflow-hidden ${className ?? ""}`}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="ms-confetti-p absolute left-1/2 h-2.5 w-2 rounded-[2px] opacity-0"
          style={{ top: `${originY}%`, background: COLORS[i % COLORS.length], visibility: "hidden" }} />
      ))}
    </div>
  );
}
