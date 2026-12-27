"use client";

import type { CSSProperties } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { useNewYearShow } from "@/lib/design/new-year";
import { useSitePath } from "@/lib/i18n/navigation";
import { useSeason, type ActiveSeason } from "./SeasonProvider";

const GOLD = "#fbbf24", CHAMPAGNE = "#fde68a", PINK = "#ff2e88", ROSE = "#ff7ab8", VIOLET = "#a78bfa", SKY = "#7dd3fc";

type Shell = { x: number; y: number; size: number; colors: [string, string]; delay: number };

// One firework every ~2.4 s, always in the top half of the screen. Phones show the first three.
const SHELLS: Shell[] = [
  { x: 20, y: 17, size: 1, colors: [GOLD, PINK], delay: 0.8 },
  { x: 78, y: 23, size: 1.1, colors: [ROSE, CHAMPAGNE], delay: 5.4 },
  { x: 48, y: 12, size: 0.8, colors: [VIOLET, SKY], delay: 9.6 },
  { x: 88, y: 10, size: 0.7, colors: [CHAMPAGNE, VIOLET], delay: 3 },
  { x: 8, y: 32, size: 0.75, colors: [SKY, ROSE], delay: 7.6 },
];

// The big show (at midnight and on the first visit of the day to the Home): once, over the regular ones.
const SHOW: Shell[] = [
  { x: 50, y: 24, size: 1.5, colors: [GOLD, PINK], delay: 0 },
  { x: 22, y: 34, size: 1.1, colors: [VIOLET, CHAMPAGNE], delay: 0.7 },
  { x: 80, y: 30, size: 1.2, colors: [ROSE, SKY], delay: 1.2 },
  { x: 36, y: 14, size: 0.9, colors: [CHAMPAGNE, VIOLET], delay: 2.2 },
  { x: 66, y: 12, size: 1, colors: [PINK, GOLD], delay: 2.9 },
  { x: 12, y: 18, size: 1, colors: [SKY, ROSE], delay: 3.8 },
  { x: 90, y: 16, size: 1, colors: [GOLD, VIOLET], delay: 4.5 },
  { x: 50, y: 36, size: 1.4, colors: [ROSE, CHAMPAGNE], delay: 5.6 },
  { x: 26, y: 22, size: 1.2, colors: [GOLD, SKY], delay: 6.8 },
  { x: 74, y: 24, size: 1.3, colors: [VIOLET, PINK], delay: 7.4 },
];

// Fixed seed: always the same drawing. CSS shows 12 pieces on phones, 20 on tablets and 30 on desktop.
const random = (() => {
  let seed = 27;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
})();
const PAPER = [GOLD, PINK, VIOLET, CHAMPAGNE, ROSE, SKY];
const CONFETTI = Array.from({ length: 30 }, (_, index) => ({
  x: random() * 100, delay: -random() * 22, duration: 13 + random() * 9, drift: (random() - 0.5) * 120, turn: 2 + random() * 2.5,
  width: index % 3 === 0 ? 6 : 5, height: index % 3 === 0 ? 6 : 10, round: index % 3 === 0, color: PAPER[index % PAPER.length],
}));
// Sparks fly out with a short tail: [angle, where the tail starts, where the spark is].
const sparks = (count: number, from: number, to: number) => Array.from({ length: count }, (_, index) => {
  const tip = from + random() * (to - from);
  return [+((index + random() * 0.45) * (360 / count)).toFixed(1), +(tip * 0.52).toFixed(1), +tip.toFixed(1)];
});
const OUTER = sparks(30, 36, 47);
const INNER = sparks(18, 16, 27);
const STARS = Array.from({ length: 14 }, (_, index) => {
  const angle = (index / 14) * Math.PI * 2 + random() * 0.4;
  const radius = 14 + random() * 28;
  return { x: +(Math.cos(angle) * radius).toFixed(1), y: +(Math.sin(angle) * radius).toFixed(1), size: +(1.4 + random() * 1.6).toFixed(1) };
});

/** Fireworks and slow confetti. Pure CSS animation (only transform and opacity): no clicks blocked, hidden for reduced motion. */
export default function NewYearEffects() {
  const season = useSeason();
  return season ? <Show season={season} /> : null;
}

function Show({ season }: { season: ActiveSeason }) {
  const showing = useNewYearShow(season, useSitePath() === "/");
  const { t } = useLanguage();
  return (
    <div aria-hidden="true" className="new-year-sky">
      <Shapes />
      {CONFETTI.map((piece, index) => (
        <i
          key={index}
          className="ny-paper"
          style={{ "--x": `${piece.x.toFixed(2)}vw`, "--d": `${piece.duration.toFixed(2)}s`, "--delay": `${piece.delay.toFixed(2)}s`, "--drift": `${piece.drift.toFixed(0)}px` } as CSSProperties}
        >
          <b style={{ width: piece.width, height: piece.height, background: piece.color, borderRadius: piece.round ? 99 : 1.5, animationDuration: `${piece.turn.toFixed(2)}s` }} />
        </i>
      ))}
      {SHELLS.map((shell) => <Firework key={shell.delay} shell={shell} />)}
      {showing && (
        <>
          {SHOW.map((shell) => <Firework key={shell.delay} shell={shell} once />)}
          <div className="ny-dusk" />
          <p className="ny-shout font-display">
            <span>{t("Feliz", "Happy")}</span>
            <strong>{season.year}</strong>
          </p>
        </>
      )}
    </div>
  );
}

function Firework({ shell, once = false }: { shell: Shell; once?: boolean }) {
  const style = { "--x": `${shell.x}vw`, "--y": `${shell.y}vh`, "--size": shell.size, "--delay": `${shell.delay}s`, "--c1": shell.colors[0], "--c2": shell.colors[1] } as CSSProperties;
  return (
    <div className={`ny-firework ${once ? "ny-once" : ""}`} style={style}>
      <i className="ny-rocket" />
      <svg viewBox="-50 -50 100 100" className="ny-outer"><use href="#ny-outer" /></svg>
      <svg viewBox="-50 -50 100 100" className="ny-inner"><use href="#ny-inner" /></svg>
      <svg viewBox="-50 -50 100 100" className="ny-stars"><use href="#ny-stars" /></svg>
    </div>
  );
}

/** The drawings, once in the page: every firework reuses them with its own colors. */
function Shapes() {
  return (
    <svg width="0" height="0" className="absolute">
      <defs>
        <g id="ny-outer">
          {OUTER.map(([angle, tail, tip]) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d={`M0 -${tail} L.6 -${tip} A.6 .6 0 0 0 -.6 -${tip}Z`} fill="currentColor" opacity=".85" />
              <circle cy={-tip} r=".75" fill="#fff" />
            </g>
          ))}
        </g>
        <g id="ny-inner">
          {INNER.map(([angle, tail, tip]) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d={`M0 -${tail} L.55 -${tip} A.55 .55 0 0 0 -.55 -${tip}Z`} fill="currentColor" opacity=".9" />
              <circle cy={-tip} r=".7" fill="#fff" />
            </g>
          ))}
        </g>
        <g id="ny-stars" fill="currentColor">
          {STARS.map(({ x, y, size }) => <path key={`${x},${y}`} transform={`translate(${x} ${y}) scale(${size})`} d="M0-1 .25-.25 1 0 .25.25 0 1-.25.25-1 0-.25-.25Z" />)}
        </g>
      </defs>
    </svg>
  );
}
