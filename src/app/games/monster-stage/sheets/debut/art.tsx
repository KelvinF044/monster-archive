import type { SongStyle } from "../../stage/contract";

/** Drawings of the single: what each composer never leaves at home, and the three sizes of a recording. */
const INK = "#160c28";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Ban Sunok: pencils and a lamp that goes off. Ma Dori: tea, stairs and a count to eight. Bong Taeri: a pocket recorder at a door. */
export function ComposerArt({ style, on }: { style: SongStyle; on: boolean }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">
      {style === "ballad" ? (<>
        <path d="M22 18H178V120H22Z" fill="#1d2350" stroke={INK} strokeWidth="7" /><path d="M100 18V120M22 66H178" stroke={INK} strokeWidth="6" /><circle cx="142" cy="44" r="15" fill="#fff3c9" /><circle cx="149" cy="39" r="12" fill="#1d2350" />{[[42, 38], [70, 88], [120, 96], [160, 92], [60, 50]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.500" fill="#fff" />)}
        <path d="M0 146H200V200H0Z" fill="#8a5a44" stroke={INK} strokeWidth="7" /><g transform="rotate(-6 70 160)"><path d="M22 138H112V186H22Z" fill="#fffaf0" stroke={INK} strokeWidth="5" /><path d="M32 150H102M32 158H102M32 166H102M32 174H102" stroke="#b9a6cf" strokeWidth="2" /><path d="M42 166v-14l14-3v14M74 172v-14l14-3v14" fill="none" stroke={INK} strokeWidth="3.500" /><ellipse cx="38" cy="167" rx="5" ry="4" fill={INK} /><ellipse cx="70" cy="173" rx="5" ry="4" fill={INK} /></g>
        <path d="M104 186L150 150 158 160 112 196 100 198Z" fill="#ffb648" stroke={INK} strokeWidth="5" /><path d="M150 150l8 10 9-7-8-10Z" fill="#ff8fc0" stroke={INK} strokeWidth="5" />
        {on ? null : <path d="M176 110L150 186H202Z" fill="#ffe9a8" opacity="0.5" />}<path d="M170 190v-44l10-20" stroke={INK} strokeWidth="7" fill="none" /><path d="M160 130l12-26 24 12-8 24Z" fill="#5fe0c0" stroke={INK} strokeWidth="5" />
      </>) : style === "dance" ? (<>
        {range(8).map((i) => <g key={i}><path d={`M${-4 + i * 26} ${196 - i * 17}H210V${179 - i * 17}H${-4 + i * 26}Z`} fill={i % 2 ? "#ff8a5c" : "#ffb648"} stroke={INK} strokeWidth="5" /><text x={9 + i * 26} y={193 - i * 17} fontSize="14" fontWeight="900" fill={INK} textAnchor="middle" fontFamily="system-ui">{i + 1}</text></g>)}
        <g className={on ? "ms-hop" : ""} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}><path d="M34 62H104V96C104 122 34 122 34 96Z" fill="#fff" stroke={INK} strokeWidth="6" /><path d="M104 70c22-4 22 28 0 26" fill="none" stroke={INK} strokeWidth="7" /><ellipse cx="69" cy="62" rx="35" ry="8" fill="#c96a3a" stroke={INK} strokeWidth="5" /><path d="M22 122H116" stroke={INK} strokeWidth="7" /><path d="M54 82l9 8 18-16" fill="none" stroke="#ff5fa2" strokeWidth="7" /></g>
        <g fill="none" stroke="#fff" strokeWidth="6"><path className="ms-steam" d="M54 46c-8-10 8-16 0-28M80 46c-8-10 8-16 0-28" /></g>
      </>) : (<>
        <path d="M112 8H194V200H112Z" fill="#7a4d9c" stroke={INK} strokeWidth="7" /><path d="M126 24H180V88H126ZM126 106H180V176H126Z" fill="none" stroke={INK} strokeWidth="5" /><circle cx="124" cy="100" r="7" fill="#ffe27a" stroke={INK} strokeWidth="4" />
        <g transform="rotate(-9 66 110)"><path d="M26 44H104V176Q104 186 94 186H36Q26 186 26 176Z" fill="#3a4650" stroke={INK} strokeWidth="7" /><path d="M36 56H94V92H36Z" fill="#c8f03a" stroke={INK} strokeWidth="5" />{range(7).map((i) => <rect key={i} x={41 + i * 7.4} y={62} width="4.500" height="24" fill="#2a3a10" className={on ? "ms-eq origin-bottom" : ""} style={{ animationDelay: `${-i * 0.3}s`, transformBox: "fill-box" }} />)}<circle cx="65" cy="118" r="13" fill="#ff3b4e" stroke={INK} strokeWidth="5" className={on ? "ms-reclight" : ""} />{range(9).map((i) => <circle key={i} cx={46 + (i % 3) * 19} cy={144 + Math.floor(i / 3) * 12} r="3.500" fill={INK} />)}<path d="M44 44V26M86 44V26" stroke={INK} strokeWidth="9" /><circle cx="44" cy="24" r="9" fill="#a7b2bd" stroke={INK} strokeWidth="5" /><circle cx="86" cy="24" r="9" fill="#a7b2bd" stroke={INK} strokeWidth="5" /></g>
        <g fill="none" stroke="#ffe27a" strokeWidth="6"><path d="M104 74q9 8 0 18M112 62q18 20 0 42" transform="translate(-4 14)" className="ms-softlight" /></g>
      </>)}
    </svg>
  );
}

/** One microphone; strings and time; a choir, an orchestra and a lot of coffee. */
export function BudgetArt({ level, on, tone }: { level: number; on: boolean; tone: string }) {
  const mic = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 34V120M-26 122H26" stroke={INK} strokeWidth="11" /><path d="M0 34V120M-26 122H26" stroke="#b9aed2" strokeWidth="5" /><rect x="-17" y="-34" width="34" height="58" rx="17" fill={tone} stroke={INK} strokeWidth="6" /><path d="M-15 -14H15M-16 -2H16" stroke={INK} strokeWidth="4" /><path d="M-26 0c0 34 52 34 52 0" fill="none" stroke={INK} strokeWidth="6" /></g>;
  const violin = (x: number, y: number, r: number) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-4 -70H4V-20H-4Z" fill="#3a2024" stroke={INK} strokeWidth="4" /><path d="M0 -26C26 -26 24 -6 14 2 28 8 28 46 0 46S-28 8 -14 2C-24 -6 -26 -26 0 -26Z" fill="#d9763a" stroke={INK} strokeWidth="5" /><path d="M-3 -60V30M3 -60V30" stroke="#ffe9c0" strokeWidth="1.500" /><path d="M-10 6q-4 8 0 14M10 6q4 8 0 14" fill="none" stroke={INK} strokeWidth="3" /><path className={on ? "ms-lampswing" : ""} d="M-44 -6L48 26" stroke={INK} strokeWidth="6" /></g>;
  return (
    <svg viewBox="0 0 240 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 0H240V200H0Z" fill={["#4a3a7a", "#6a3a78", "#7a2f5a"][level]} />{range(12).map((i) => <path key={i} d={`M${i * 21} 0V150`} stroke={INK} strokeWidth="2" opacity="0.4" />)}<path d="M0 150H240V200H0Z" fill="#2c1c48" stroke={INK} strokeWidth="5" />
      <path d="M96 0H144L212 200H28Z" fill="#fff0b8" opacity={on ? 0.42 : 0.2} className={on ? "ms-softlight" : ""} />
      {level === 0 ? mic(120, 66, 1) : level === 1 ? <>{violin(52, 104, -16)}{violin(188, 104, 16)}{mic(120, 76, 0.86)}</> : <>
        {range(3).map((r) => range(5 + r).map((i) => { const x = 120 + (i - (4 + r) / 2) * 32, y = 52 + r * 26; return <g key={`${r}-${i}`}><path d={`M${x - 16} ${y + 40}q0-24 16-24t16 24Z`} fill={["#c9b6ff", "#ffd9ea", "#fff3c9"][r]} stroke={INK} strokeWidth="4" /><circle cx={x} cy={y + 4} r="11" fill={["#8a5a44", "#f0c49c", "#c98a64"][(i + r) % 3]} stroke={INK} strokeWidth="4" /><ellipse cx={x} cy={y + 8} rx="3" ry="4" fill={INK} /></g>; }))}
        {violin(36, 158, -20)}{violin(204, 158, 20)}{mic(120, 128, 0.66)}{range(3).map((i) => <path key={i} d={`M${70 + i * 12} ${184}h10v11h-10Z`} fill="#fff" stroke={INK} strokeWidth="3" />)}</>}
      {range(8).map((i) => <circle key={i} cx={(i * 61) % 240} cy={(i * 37) % 120} r="2" fill="#fff" className="ms-twinkle" style={{ animationDelay: `${-i * 0.5}s` }} />)}
    </svg>
  );
}
