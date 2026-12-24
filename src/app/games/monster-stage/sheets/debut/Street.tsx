import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { INK, range } from "./mv-parts";

/** The picture, and the four corners of its big screen (from the upper left, clockwise), in its own pixels. */
const PW = 1344, PH = 768, QUAD: [number, number][] = [[440, 254], [939, 99], [939, 461], [435, 516]], MID = [689, 308];
/** Flat size of what is shown on the screen. */
const SW = 640, SH = 420;

/** The transform that lays a flat rectangle on four points (a matrix3d): the picture on the billboard has the perspective of the street. */
function layOn(w: number, h: number, [p0, p1, p2, p3]: [number, number][]) {
  const [x0, y0] = p0, [x1, y1] = p1, [x2, y2] = p2, [x3, y3] = p3, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((v) => v.toFixed(8)).join()})`;
}

/**
 * The snowy crossing with the big screen. The screen stays at `at` (parts of the window) and is as wide as `width` allows;
 * what is inside it follows the picture in any window. `glow`: colour that the screen throws on the snow. `over`: more things
 * drawn on the picture, in its own pixels (1344 x 768).
 */
export default function Street({ at, width, height, glow, screen, over, children, className = "", crowd = true }: { at: [number, number]; /** Most of the window that the screen may take. */ width: number; height: number; glow: string; screen: ReactNode; over?: ReactNode; children?: ReactNode; className?: string; crowd?: boolean }) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState<[number, number] | null>(null);
  useEffect(() => { const el = box.current; if (!el) return; const fit = () => setSize([el.clientWidth, el.clientHeight]), watch = new ResizeObserver(fit); watch.observe(el); fit(); return () => watch.disconnect(); }, []);
  const [ax, ay] = at, view = useMemo(() => {
    if (!size) return null;
    const [w, h] = size, s = Math.max(w / PW, h / PH, Math.min((w * width) / 504, (h * height) / 417)), clamp = (v: number, low: number) => Math.min(0, Math.max(low, v));
    return { s, x: clamp(w * ax - MID[0] * s, w - PW * s), y: clamp(h * ay - MID[1] * s, h - PH * s) };
  }, [size, ax, ay, width, height]);
  return (
    <div ref={box} aria-hidden="true" className={`overflow-hidden bg-[#1a1036] ${className}`}>
      {view ? (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: PW, height: PH, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}>
          <i className="absolute inset-0 bg-[url(/games/monster-stage/mv/billboard.webp)] bg-cover" />
          <div data-testid="teaser-screen" className="absolute left-0 top-0 origin-top-left overflow-hidden bg-[#120a26] brightness-110 saturate-[1.15]" style={{ width: SW, height: SH, transform: layOn(SW, SH, QUAD) }}>
            {screen}
            {/* It is made of small lights, and the glass shines. */}
            <i className="absolute inset-0 bg-[radial-gradient(circle,transparent_46%,rgba(8,2,20,0.26)_76%)] bg-[length:4px_4px]" /><i className="absolute inset-0 bg-[linear-gradient(112deg,rgba(255,255,255,0.2)_0_16%,transparent_16.4%_26%,rgba(255,255,255,0.08)_26.4%_32%,transparent_32.4%)]" />
          </div>
          {/* Light of the screen on the street, on the walls and in the air. */}
          <i className="ms-softlight absolute left-[14%] top-[-2%] block h-[96%] w-[74%] mix-blend-screen" style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${glow} 50%, transparent), transparent)` }} />
          <i className="ms-softlight absolute bottom-0 left-[10%] block h-[17%] w-[78%] mix-blend-color-dodge" style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${glow} 55%, transparent), transparent)` }} />
          <svg viewBox={`0 0 ${PW} ${PH}`} className="absolute inset-0 h-full w-full" fill="none" stroke={INK} strokeWidth="2.500"><path d="M120 236C300 330 470 346 640 332S1040 300 1262 90" opacity="0.4" /></svg>
          {over}
          {crowd ? <Crowd glow={glow} /> : null}
          {range(34).map((i) => <i key={i} className="ms-snowfall absolute top-[-3%] block rounded-full bg-white" style={{ left: `${(i * 61.8) % 100}%`, width: `${3 + (i % 4) * 1.6}px`, height: `${3 + (i % 4) * 1.6}px`, opacity: 0.55 + (i % 4) * 0.14, "--drift": `${((i * 37) % 90) - 30}px`, animationDuration: `${9 + ((i * 7) % 9)}s`, animationDelay: `${-((i * 3.7) % 17)}s` } as CSSProperties} />)}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** People who stopped to look up: only their backs, some with the phone in the air. */
const Crowd = ({ glow }: { glow: string }) => (
  <svg viewBox={`0 0 ${PW} ${PH}`} className="absolute inset-0 h-full w-full" strokeLinejoin="round">
    {range(23).map((i) => {
      const x = 60 + i * 56 + ((i * 29) % 22), z = 0.9 + ((i * 13) % 7) * 0.07, y = 742 - ((i * 17) % 26), up = i % 5 === 2;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${z})`}><g className="ms-breathe" style={{ transformBox: "fill-box", animationDelay: `${-i * 0.4}s` }}>
          <path d={i % 3 === 1 ? "M-30 90C-32 30 -26 8 0 6S32 30 30 90Z" : "M-34 90C-36 34 -24 14 0 14S36 34 34 90Z"} fill={["#241345", "#2f1a55", "#1b0f38"][i % 3]} stroke={glow} strokeWidth="2" strokeOpacity="0.55" />
          {i % 3 === 0 ? <path d="M-17 -8C-18 -34 18 -34 17 -8 17 10 -17 10 -17 -8ZM-6 -30a6 6 0 1 1 12 0" fill="#1b0f38" stroke={glow} strokeWidth="2" strokeOpacity="0.7" /> : i % 3 === 1 ? <path d="M-19 26C-24 -40 24 -40 19 26Z" fill="#160c30" stroke={glow} strokeWidth="2" strokeOpacity="0.7" /> : <path d="M-16 -8C-16 -32 16 -32 16 -8 16 8 -16 8 -16 -8Z" fill="#241345" stroke={glow} strokeWidth="2" strokeOpacity="0.7" />}
          {up ? <g><path d="M24 34L34 -26" stroke="#2f1a55" strokeWidth="11" strokeLinecap="round" /><rect x="23" y="-58" width="22" height="34" rx="4" fill={INK} /><rect x="26" y="-54" width="16" height="25" rx="2" fill={glow} className="ms-softlight" /></g> : null}
        </g></g>
      );
    })}
  </svg>
);
