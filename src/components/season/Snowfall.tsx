"use client";

import type { CSSProperties } from "react";

import { useSnow } from "@/lib/design/season-prefs";

// Fixed seed: the same flakes on the server and in the browser. CSS shows 18 on phones, 28 on tablets, 40 on desktop.
const FLAKES = (() => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 40 }, () => ({
    x: random() * 100,
    size: 3 + random() * 3,
    duration: 11 + random() * 10,
    delay: -random() * 21,
    drift: (random() - 0.5) * 60,
    opacity: 0.35 + random() * 0.45,
  }));
})();

/** Light snowfall over the page. Pure CSS animation: no JavaScript loop, no clicks blocked, hidden for reduced motion. */
export default function Snowfall() {
  const [snow] = useSnow();
  if (snow === "off") return null;
  return (
    <div aria-hidden="true" className="snowfall">
      {FLAKES.map((flake, index) => (
        <i
          key={index}
          style={{
            "--x": `${flake.x.toFixed(2)}vw`,
            "--s": `${flake.size.toFixed(2)}px`,
            "--d": `${flake.duration.toFixed(2)}s`,
            "--delay": `${flake.delay.toFixed(2)}s`,
            "--drift": `${flake.drift.toFixed(1)}px`,
            "--o": flake.opacity.toFixed(2),
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
