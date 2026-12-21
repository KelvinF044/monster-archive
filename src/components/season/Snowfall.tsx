"use client";

import type { CSSProperties } from "react";

import { useSnow } from "@/lib/design/season-prefs";

// Fixed seed: the same flakes on the server and in the browser. CSS shows 30 on phones, 48 on tablets, 70 on desktop.
// Every sixth flake is a bigger, slowly spinning snowflake shape.
const FLAKES = (() => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 70 }, (_, index) => {
    const star = index % 6 === 0;
    return {
      star,
      x: random() * 100,
      size: star ? 10 + random() * 5 : 3.5 + random() * 4.5,
      duration: (star ? 14 : 10) + random() * 10,
      delay: -random() * 24,
      drift: (random() - 0.5) * 80,
      opacity: star ? 0.7 + random() * 0.25 : 0.5 + random() * 0.45,
    };
  });
})();

/** Snowfall over the page. Pure CSS animation: no JavaScript loop, no clicks blocked, hidden for reduced motion. */
export default function Snowfall() {
  const [snow] = useSnow();
  if (snow === "off") return null;
  return (
    <div aria-hidden="true" className="snowfall">
      {FLAKES.map((flake, index) => (
        <i
          key={index}
          className={flake.star ? "flake-star" : undefined}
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
