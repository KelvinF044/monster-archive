"use client";

import { useSnow } from "@/lib/design/season-prefs";

// Horizontal offsets of the three reindeer in the drawing below.
const REINDEER = [150, 230, 310];

/**
 * Santa's sleigh crossing the top of the screen now and then (about every 40 seconds).
 * Our own drawing, animated only with CSS transforms: no JavaScript loop, never catches clicks,
 * hidden for reduced motion and switched off together with the snow.
 */
export default function SleighFlyover() {
  const [snow] = useSnow();
  if (snow === "off") return null;
  return (
    <div aria-hidden="true" className="sleigh-flight">
      <div className="sleigh-bob">
        <svg viewBox="-90 0 500 130" className="block h-auto w-full overflow-visible">
          <defs>
            <linearGradient id="ma-sl-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fb4f6e" />
              <stop offset="1" stopColor="#be123c" />
            </linearGradient>
            <linearGradient id="ma-sl-deer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c89064" />
              <stop offset="1" stopColor="#8a5534" />
            </linearGradient>
            <linearGradient id="ma-sl-mon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#c4b5fd" />
              <stop offset="1" stopColor="#ff2e88" />
            </linearGradient>
          </defs>

          {/* Sparkle trail behind the sleigh */}
          <g className="sl-trail" fill="#fde68a">
            <circle cx="-8" cy="86" r="2.2" />
            <circle cx="-26" cy="92" r="1.6" />
            <circle cx="-44" cy="96" r="2" />
            <circle cx="-62" cy="101" r="1.3" />
            <circle cx="-80" cy="104" r="1.1" />
            <path d="M-18 78l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2Z" />
            <path d="M-52 86l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z" />
          </g>

          {/* Reins */}
          <path d="M104 60 C150 52 200 66 238 70 M104 60 C170 50 250 64 318 68" fill="none" stroke="#fbbf24" strokeWidth="1.6" />

          {/* Runner */}
          <path d="M4 112 H112 C126 112 132 104 128 96 C126 92 121 92 120 96" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          <path d="M30 94 L26 112 M92 94 L96 112" stroke="#fbbf24" strokeWidth="3" />

          {/* Gift sack with the archive monster peeking out */}
          <path d="M14 76 C8 54 22 40 36 42 C52 44 58 60 50 78 Z" fill="#7c3aed" />
          <path d="M24 46 C30 41 40 41 46 46" stroke="#a78bfa" strokeWidth="2.5" fill="none" />
          <g transform="translate(26 22) scale(1.05)">
            <path d="M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6Z" fill="url(#ma-sl-mon)" />
            <path d="M15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z" fill="url(#ma-sl-mon)" />
            <circle cx="10" cy="13" r="6.5" fill="url(#ma-sl-mon)" />
            <circle cx="7.8" cy="12.5" r="1" fill="#1e1b2e" />
            <circle cx="12.2" cy="12.5" r="1" fill="#1e1b2e" />
          </g>

          {/* Sleigh body */}
          <path d="M10 70 C10 64 14 62 20 62 H104 C114 62 118 70 116 78 L110 94 H30 C18 94 10 84 10 70 Z" fill="url(#ma-sl-body)" />
          <path d="M16 70 H108" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />

          {/* Santa */}
          <path d="M60 64 C60 46 70 40 80 40 C92 40 100 48 100 64 Z" fill="#e11d48" />
          <rect x="60" y="56" width="40" height="5" rx="2" fill="#1f1a17" />
          <rect x="77" y="55.5" width="6" height="6" rx="1" fill="#fbbf24" />
          <path d="M96 50 C102 52 104 56 104 60" stroke="#e11d48" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="104" cy="60" r="3.2" fill="#f8fafc" />
          <circle cx="82" cy="30" r="9" fill="#f5c9a8" />
          <path d="M72 31 C72 44 92 46 93 31 C90 35 75 35 72 31 Z" fill="#f8fafc" />
          <circle cx="86" cy="28" r="1.2" fill="#1e1b2e" />
          <circle cx="90" cy="31" r="2" fill="#f0a590" />
          <path d="M72 25 C72 14 84 8 92 14 C96 17 98 22 100 26 L95 26 C93 22 90 21 88 22 Z" fill="#e11d48" />
          <rect x="71" y="22" width="22" height="5" rx="2.5" fill="#f8fafc" />
          <circle cx="99" cy="27" r="3" fill="#f8fafc" />

          {/* Reindeer */}
          {REINDEER.map((x, index) => (
            <g key={x} transform={`translate(${x} ${44 - index * 4})`}>
              <g className="sl-legs sl-legs-b">
                <path d="M14 46 l-4 16 M22 46 l3 16" stroke="#6b4026" strokeWidth="3.2" strokeLinecap="round" />
              </g>
              <g className="sl-legs sl-legs-f">
                <path d="M40 46 l6 15 M47 45 l-2 16" stroke="#6b4026" strokeWidth="3.2" strokeLinecap="round" />
              </g>
              <ellipse cx="30" cy="40" rx="22" ry="9.5" fill="url(#ma-sl-deer)" />
              <path d="M14 44 C22 48 38 48 46 44" stroke="#f3e2c7" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".7" />
              <path d="M8 36 c-4 -2 -6 -5 -4 -8 c2 2 4 3 6 3Z" fill="#f8fafc" />
              <path d="M44 36 C48 28 52 22 56 20 L62 24 C58 28 54 34 50 40 Z" fill="url(#ma-sl-deer)" />
              <ellipse cx="61" cy="21" rx="7.5" ry="5.5" fill="#b47d55" />
              <ellipse cx="68" cy="23" rx="3.4" ry="2.6" fill="#7c4a2d" />
              <circle cx="62" cy="19" r="1.1" fill="#1e1b2e" />
              <path d="M56 16 l-4 -3" stroke="#7c4a2d" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M59 15 C57 8 55 4 50 2 M56 9 l-5 1 M60 15 C61 8 64 5 68 3 M62 9 l4 -3" stroke="#f0dcb8" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M42 34 C46 38 50 38 52 35" stroke="#e11d48" strokeWidth="3" fill="none" />
              <circle cx="47" cy="39" r="2.2" fill="#fbbf24" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
