import type { CSSProperties, ReactNode } from "react";

import { Body } from "../../agency/fans";
import { sparklePath } from "../../icons";

/**
 * What the office TV and the phone show (package P5): animated graphics of our own, one idea per piece of news.
 * People are always silhouettes. Never a photo, a logo, the look of a real channel or a member's face.
 * Never rays around a centre either: they read as the Rising Sun flag. The backdrop is made of slanted stripes.
 */
export type Theme = "reveal" | "dance" | "voice" | "rap" | "seven" | "social" | "curtain" | "record" | "chart" | "views" | "calendar" | "batter" | "noctyra" | "midnight" | "album" | "studio";
const THEME: Record<string, Theme> = {
  name: "reveal", haram: "voice", ahyeon: "voice", "dance-video": "dance", chiquita: "voice", asa: "rap", rora: "voice", pharita: "voice", ruka: "rap", socials: "social", "last-evaluation-teaser": "curtain", "last-evaluation": "curtain",
  seven: "seven", dream: "record", "dream-billboard": "chart", "september-plan": "calendar", "three-million": "views", "dream-50": "views", "november-plan": "calendar", "debut-date": "midnight", "batter-up": "batter",
  "batter-up-out": "batter", "batter-up-24h": "views", "batter-up-billboard": "chart", "batter-up-100": "views", "plan-2024": "calendar", "batter-up-200": "views", "seven-versions": "seven", "stuck-in-the-middle": "studio", "mini-album-name": "album", "fan-meeting-tour": "curtain", babymons7er: "album",
};
export const themeOf = (id: string): Theme => THEME[id] ?? "reveal";

/** Sky, light and accent of each one. */
const TONE: Record<Theme, [deep: string, mid: string, hot: string, pale: string]> = {
  reveal: ["#1a0633", "#7a1147", "#ff3d8f", "#ffd9ea"], dance: ["#0c1450", "#3b2bb5", "#35d0ff", "#e2f8ff"], voice: ["#3b0a4a", "#a3246e", "#ffb14a", "#fff0cf"], rap: ["#12103f", "#4a2fb8", "#ffd23d", "#fff3c8"],
  seven: ["#2c0a3e", "#c21f68", "#ffe27a", "#fff7d8"], social: ["#0a3a4a", "#12808a", "#ff7ab8", "#e6fff8"], curtain: ["#2a0410", "#8d0f2c", "#ffd98a", "#fff2d4"], record: ["#180a4a", "#5b34c9", "#ff8fd0", "#f0e6ff"],
  chart: ["#06303a", "#0f7a6c", "#ffe27a", "#eafff6"], views: ["#33083f", "#9a1f8e", "#ff6fae", "#ffe6f6"], calendar: ["#4a1408", "#d8622a", "#fff0a8", "#fff8e2"], batter: ["#0b2a5a", "#1f66c9", "#ff4d5e", "#eaf4ff"],
  noctyra: ["#03040f", "#1c2a66", "#9db8ff", "#e6ecff"], midnight: ["#0b0630", "#3a1a8a", "#ff5fa2", "#fff0f8"],
  album: ["#3a0626", "#b81f5c", "#ffd23d", "#fff6d8"], studio: ["#08303f", "#157a86", "#ffb14a", "#e8fffb"],
};
/** The colour a screen throws on the room. */
export const lightOf = (theme: Theme) => TONE[theme][2];
const INK = "#160c28";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const Crew = ({ n, dark, rim, move = "ms-hop", size = 17, bottom = -4, kind }: { kind?: number; n: number; dark: string; rim: string; move?: string; size?: number; bottom?: number }) => range(n).map((i) => {
  const mid = (n - 1) / 2, far = Math.abs(i - mid);
  return <i key={i} className="absolute block" style={{ left: `${50 + (i - mid) * (84 / Math.max(5, n))}%`, bottom: `calc(${(bottom - far * 1.4).toFixed(1)}cqh + ${n > 1 ? "var(--lift, 0cqh)" : "0cqh"})`, width: `${size}cqh`, height: `${size * 1.67}cqh`, marginLeft: `${-size / 2}cqh`, zIndex: 9 - Math.round(far) }}><i className={`absolute inset-0 block ${move}`} style={{ animationDelay: `${-i * 0.24}s`, "--d": i * 0.2 } as CSSProperties}><Body kind={kind ?? i * 5 + 1} dark={dark} rim={rim} /></i></i>;
});
const Svg = ({ children, box = "0 0 320 200" }: { children: ReactNode; box?: string }) => <svg viewBox={box} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">{children}</svg>;
/** SVG groups that turn or beat around their own middle. */
const own = { transformBox: "fill-box", transformOrigin: "center" } as const;

function Art({ theme, digits }: { theme: Theme; digits?: string }) {
  const [deep, mid, hot, pale] = TONE[theme];
  switch (theme) {
    case "reveal": return <><Svg><g className="ms-beatdot" style={own}><path d={sparklePath(160, 74, 62)} fill={hot} stroke={INK} strokeWidth="5" /><path d={sparklePath(160, 74, 34)} fill={pale} /></g></Svg><Crew n={7} dark={deep} rim={pale} size={27} bottom={2} /></>;
    case "dance": return <><Svg><g opacity="0.9">{range(5).map((i) => <path key={i} className="ms-softlight" style={{ animationDelay: `${-i * 0.5}s` }} d={`M${30 + i * 65} 200l-26-200h52Z`} fill={i % 2 ? hot : "#ff5fc4"} opacity="0.35" />)}</g><path d="M0 168H320V200H0Z" fill={INK} opacity="0.55" /></Svg><Crew n={5} dark={deep} rim={hot} move="ms-live-dance" size={33} bottom={6} /></>;
    case "voice": return <><Svg>{range(4).map((i) => <circle key={i} cx="160" cy="84" r={34 + i * 24} fill="none" stroke={hot} strokeWidth="6" opacity={0.85 - i * 0.18} className="ms-beatdot" style={{ ...own, animationDelay: `${-i * 0.18}s` }} />)}<g fill={pale} stroke={INK} strokeWidth="3.500">{[[52, 60], [262, 44], [280, 118], [34, 128]].map(([x, y], i) => <path key={i} className="ms-badge" style={{ ...own, animationDelay: `${-i * 0.4}s` }} d={`M${x} ${y}V${y - 34}l20-5V${y - 6}a7 7 0 1 1-6-7V${y - 26}l-8 2V${y}a7 7 0 1 1-6-7Z`} />)}</g></Svg><Crew n={1} dark={deep} rim={pale} move="ms-live-sing" kind={26} size={54} bottom={2} /><Svg><g transform="translate(160 118) rotate(18)"><path d="M-6 6h12l-3 70h-6Z" fill="#40335c" stroke={INK} strokeWidth="4" /><circle r="14" fill={pale} stroke={INK} strokeWidth="4" /><path d="M-10-4h20M-11 3h22" stroke={INK} strokeWidth="2.500" /></g></Svg></>;
    case "rap": return <><Svg><g className="ms-beatdot" style={own}><path d="M160 6l24 40 44-20-8 46 52 4-36 34 36 34-52 4 8 40-44-18-24 32-24-32-44 18 8-40-52-4 36-34-36-34 52-4-8-46 44 20Z" fill={hot} stroke={INK} strokeWidth="6" /></g>{range(6).map((i) => <path key={i} className="ms-ear" style={{ animationDelay: `${i * 0.14}s` }} d={i % 2 ? `M${14 + i * 6} ${40 + i * 22}h44` : `M${262 - i * 4} ${40 + i * 22}h44`} stroke={pale} strokeWidth="9" />)}</Svg><Crew n={1} dark={deep} rim={pale} move="ms-live-rap" kind={16} size={54} bottom={2} /><Svg><g transform="translate(166 116) rotate(-24)"><path d="M-6 6h12l-3 70h-6Z" fill="#40335c" stroke={INK} strokeWidth="4" /><circle r="14" fill={pale} stroke={INK} strokeWidth="4" /></g></Svg></>;
    case "seven": return <><Svg>{range(7).map((i) => <g key={i} className="ms-badge" style={{ ...own, animationDelay: `${-i * 0.2}s` }}><path d={sparklePath(40 + i * 40, i % 2 ? 44 : 62, 25)} fill={i % 2 ? pale : hot} stroke={INK} strokeWidth="4.500" /></g>)}</Svg><Crew n={7} dark={deep} rim={hot} size={29} bottom={2} /></>;
    case "social": return <Svg>{[[70, 70, "#ff5f8f"], [250, 58, "#ffd23d"], [58, 142, "#8a6bff"], [262, 138, "#5fd4ff"]].map(([x, y, c], i) => <g key={i} className="ms-badge" style={{ ...own, animationDelay: `${-i * 0.35}s` }}><rect x={Number(x) - 26} y={Number(y) - 24} width="52" height="48" rx="13" fill={String(c)} stroke={INK} strokeWidth="5" />{i % 2 ? <path d={`M${Number(x) - 14} ${Number(y) - 6}h28M${Number(x) - 14} ${Number(y) + 6}h18`} stroke="#fff" strokeWidth="6" /> : <path d={`M${x} ${Number(y) + 13}c-20-13-16-26-8-26 5 0 8 5 8 5s3-5 8-5c8 0 12 13-8 26Z`} fill="#fff" />}</g>)}<g className="ms-live-sing"><rect x="118" y="24" width="84" height="152" rx="16" fill={INK} /><rect x="126" y="36" width="68" height="126" rx="7" fill={pale} /><circle cx="160" cy="78" r="22" fill={hot} stroke={INK} strokeWidth="5" /><path d={sparklePath(160, 78, 15)} fill="#fff" /><path d="M136 118h48M136 132h34" stroke={mid} strokeWidth="7" /><rect x="136" y="144" width="48" height="12" rx="6" fill={hot} /></g></Svg>;
    case "curtain": return <><Svg><path className="ms-softlight" d="M128 0h64l62 200H66Z" fill={pale} opacity="0.55" /><ellipse cx="160" cy="172" rx="86" ry="16" fill={pale} opacity="0.8" /><g transform="translate(160 118)"><path d="M-6 6h12v52h20v8h-52v-8h20Z" fill="#40335c" stroke={INK} strokeWidth="4" /><circle r="16" fill={hot} stroke={INK} strokeWidth="5" /></g>{[0, 1].map((s) => <g key={s} transform={s ? "translate(320 0) scale(-1 1)" : undefined}>{range(4).map((i) => <path key={i} d={`M${i * 27 - 6} -6h30c6 60-2 140-14 212h-24c10-70 14-140 8-212Z`} fill={i % 2 ? "#b3183c" : "#d42a50"} stroke={INK} strokeWidth="4" />)}<path d="M-4 118c40 10 74 4 92-10" stroke={hot} strokeWidth="9" fill="none" /></g>)}<path d="M-4-4H324V24c-22 18-42 18-54 0-14 18-42 18-56 0-12 18-42 18-54 0-14 18-42 18-54 0-14 18-42 18-56 0-12 18-34 18-50 0Z" fill="#e23b5f" stroke={INK} strokeWidth="5" /></Svg></>;
    case "record": return <Svg><g className="ms-spinslow" style={{ transformBox: "fill-box", transformOrigin: "center" }}><circle cx="160" cy="98" r="78" fill="#1b1026" stroke={INK} strokeWidth="6" /><g fill="none" stroke="#fff" strokeWidth="2" opacity="0.28"><circle cx="160" cy="98" r="66" /><circle cx="160" cy="98" r="55" /><circle cx="160" cy="98" r="44" /></g><circle cx="160" cy="98" r="30" fill={hot} stroke={INK} strokeWidth="5" /><path d={sparklePath(160, 98, 20)} fill={pale} /><path d="M112 54c10-14 26-22 42-24" fill="none" stroke="#fff" strokeWidth="7" opacity="0.6" /></g>{[[36, 60], [276, 70], [48, 150], [282, 156]].map(([x, y], i) => <path key={i} className="ms-badge" style={{ ...own, animationDelay: `${-i * 0.4}s` }} d={`M${x} ${y}c-10-2-16-10-12-18 5-9 18-6 20 2 8-4 18 2 16 11-2 6-10 7-24 5Z`} fill={pale} stroke={INK} strokeWidth="4" />)}</Svg>;
    case "chart": return <Svg>{[60, 92, 74, 118, 140].map((h, i) => <rect key={i} className="ms-growup" style={{ animationDelay: `${i * 0.16}s` }} x={36 + i * 52} y={184 - h} width="38" height={h} rx="6" fill={i === 4 ? hot : pale} stroke={INK} strokeWidth="5" />)}<path className="ms-drawline" d="M40 126L104 96 150 112 214 66 276 26" fill="none" stroke="#ff5fa2" strokeWidth="10" /><path className="ms-badge" style={own} d={sparklePath(270, 30, 27)} fill="#fff" stroke={INK} strokeWidth="5" /></Svg>;
    case "views": return <Svg><g className="ms-beatdot" style={own}><rect x="78" y="34" width="164" height="116" rx="26" fill={hot} stroke={INK} strokeWidth="7" /><path d="M140 64l50 28-50 28Z" fill="#fff" stroke={INK} strokeWidth="5" /></g>{range(8).map((i) => <path key={i} className="ms-floatup" style={{ animationDelay: `${-i * 0.42}s` }} transform={`translate(${28 + i * 38} ${176 - (i % 3) * 12})`} d="M0 10C-15 0-12-11-6-11c4 0 6 4 6 4s2-4 6-4c6 0 9 11-6 21Z" fill={i % 2 ? pale : "#ffe27a"} stroke={INK} strokeWidth="3" />)}</Svg>;
    case "calendar": return <><Svg><g className="ms-badge" style={own}><rect x="88" y="26" width="144" height="146" rx="14" fill="#fffaf0" stroke={INK} strokeWidth="7" /><path d="M88 40a14 14 0 0 1 14-14h116a14 14 0 0 1 14 14v26H88Z" fill="#e01b5a" stroke={INK} strokeWidth="7" /><path d="M122 16v24M198 16v24" stroke={INK} strokeWidth="12" /><path d="M122 18v20M198 18v20" stroke="#fff" strokeWidth="5" />{digits ? null : range(12).map((i) => <circle key={i} cx={112 + (i % 4) * 32} cy={90 + Math.floor(i / 4) * 27} r="7" fill={i === 6 ? hot : "#d9cbe0"} />)}<circle cx="176" cy="117" r="17" fill="none" stroke="#ff2e88" strokeWidth="6" strokeDasharray="90 14" /></g></Svg></>;
    case "batter": return <Svg>{range(9).map((i) => <path key={i} className="ms-ear" style={{ animationDelay: `${i * 0.12}s` }} d={`M${-10 + i * 6} ${30 + i * 18}h${70 - i * 3}`} stroke={pale} strokeWidth="6" opacity="0.8" />)}<g className="ms-live-pose"><path d="M96 176L226 30c8-9 24-9 32 0s8 22-2 30L114 188Z" fill="#e8a45a" stroke={INK} strokeWidth="7" /><path d="M96 176l18 12-12 12c-8 4-20-6-16-14Z" fill={hot} stroke={INK} strokeWidth="6" /><path d="M150 132L232 42" stroke="#ffd9a0" strokeWidth="7" /></g><g className="ms-spinslow" style={{ transformBox: "fill-box", transformOrigin: "center" }}><circle cx="112" cy="72" r="34" fill="#fff" stroke={INK} strokeWidth="7" /><path d="M90 50c12 14 12 32 0 46M134 50c-12 14-12 32 0 46" fill="none" stroke={hot} strokeWidth="5" strokeDasharray="7 5" /></g></Svg>;
    case "noctyra": return <><Svg><circle cx="160" cy="76" r="62" fill={hot} opacity="0.2" /><path className="ms-softlight" d="M186 22a58 58 0 1 0 22 92 48 48 0 1 1-22-92Z" fill={pale} />{range(12).map((i) => <path key={i} className="ms-twinkle" style={{ animationDelay: `${-i * 0.5}s` }} d={sparklePath(20 + ((i * 67) % 290), 14 + ((i * 41) % 104), 4 + (i % 3) * 3)} fill="#fff" />)}<path d="M0 200c40-34 60-20 90-34s40-30 70-30 40 18 70 30 50 0 90 34Z" fill="#000" opacity="0.6" /></Svg><Crew n={6} dark="#04050f" rim={hot} move="ms-breathe" size={29} bottom={3} /></>;
    // A record that slides out of its sleeve: seven stars on the cover, no name and no picture.
    case "album": return <Svg>{[[34, 46], [288, 60], [30, 152], [292, 150]].map(([x, y], i) => <path key={i} className="ms-badge" style={{ ...own, animationDelay: `${-i * 0.4}s` }} d={sparklePath(x, y, 15)} fill={pale} stroke={INK} strokeWidth="4" />)}<g className="ms-spinslow" style={own}><circle cx="206" cy="102" r="66" fill="#1b1026" stroke={INK} strokeWidth="6" /><g fill="none" stroke="#fff" strokeWidth="2" opacity="0.28"><circle cx="206" cy="102" r="54" /><circle cx="206" cy="102" r="43" /></g><circle cx="206" cy="102" r="24" fill={hot} stroke={INK} strokeWidth="5" /><path d="M206 50c18 0 34 9 43 24" fill="none" stroke="#fff" strokeWidth="6" opacity="0.6" /></g><g className="ms-badge" style={{ ...own, animationDuration: "5s" }}><rect x="66" y="32" width="138" height="138" rx="8" fill={hot} stroke={INK} strokeWidth="7" /><rect x="77" y="43" width="116" height="116" rx="4" fill={mid} stroke={INK} strokeWidth="4" />{[[100, 72], [135, 62], [170, 72], [94, 108], [176, 108], [116, 138], [154, 138]].map(([x, y], i) => <path key={i} className="ms-twinkle" style={{ animationDelay: `${-i * 0.45}s` }} d={sparklePath(x, y, 14)} fill={pale} stroke={INK} strokeWidth="3" />)}<circle cx="135" cy="104" r="15" fill={hot} stroke={INK} strokeWidth="4" /></g></Svg>;
    // A microphone of a recording room, and the sound going through.
    case "studio": return <Svg>{range(13).map((i) => <rect key={i} className="ms-beatdot" style={{ ...own, animationDelay: `${-i * 0.17}s` }} x={14 + i * 23} y={100 - 14 - ((i * 37) % 44)} width="13" height={28 + ((i * 37) % 44) * 2} rx="6" fill={i % 2 ? hot : pale} stroke={INK} strokeWidth="4" opacity="0.85" />)}<path d="M160 142v34M130 184h60" stroke={INK} strokeWidth="13" /><path d="M160 142v34M132 184h56" stroke={pale} strokeWidth="5" /><rect x="130" y="24" width="60" height="96" rx="30" fill={hot} stroke={INK} strokeWidth="7" /><path d="M132 56h56M132 74h56M132 92h56" stroke={INK} strokeWidth="4" opacity="0.6" /><path d="M116 84c0 34 18 52 44 52s44-18 44-52" fill="none" stroke={INK} strokeWidth="7" /><path d="M146 40c-5 6-6 14-6 24" fill="none" stroke="#fff" strokeWidth="6" opacity="0.8" /></Svg>;
    case "midnight": return <Svg><circle cx="160" cy="96" r="80" fill={pale} stroke={INK} strokeWidth="8" /><circle cx="160" cy="96" r="66" fill="#fff" stroke={mid} strokeWidth="4" />{range(12).map((i) => <path key={i} transform={`rotate(${i * 30} 160 96)`} d={`M160 38v${i % 3 ? 7 : 13}`} stroke={INK} strokeWidth={i % 3 ? 4 : 7} />)}<path d="M160 96V58" stroke={INK} strokeWidth="10" /><path className="ms-clockhand" style={{ transformOrigin: "160px 96px" }} d="M160 96V44" stroke={hot} strokeWidth="6" /><circle cx="160" cy="96" r="8" fill={hot} stroke={INK} strokeWidth="4" />{range(8).map((i) => <path key={i} className="ms-twinkle" style={{ animationDelay: `${-i * 0.45}s` }} d={sparklePath(i < 4 ? 26 + i * 12 : 252 + (i - 4) * 14, 26 + ((i * 53) % 140), 8 + (i % 3) * 4)} fill={i % 2 ? hot : "#ffe27a"} />)}</Svg>;
  }
}

/** Fills its parent. `digits`: a day written on the calendar. `off`: nothing on yet, only the glow of the tube. */
export default function Broadcast({ theme, digits, still = false, className = "", children }: { theme: Theme; digits?: string; still?: boolean; className?: string; children?: ReactNode }) {
  const [deep, mid, hot] = TONE[theme];
  return (
    <span className={`absolute inset-0 block overflow-hidden [container-type:size] ${still ? "ms-paused" : ""} ${className}`} style={{ background: `radial-gradient(90% 90% at 50% 40%, ${mid}, ${deep})` }}>
      <i aria-hidden="true" className="ms-slant absolute inset-y-0 left-[-30%] block w-[160%] opacity-25" style={{ background: `repeating-linear-gradient(115deg, ${hot} 0 9cqh, transparent 9cqh 30cqh)`, maskImage: "linear-gradient(#000 20%, transparent)" }} />
      <i aria-hidden="true" className="absolute inset-0 opacity-25" style={{ backgroundImage: `radial-gradient(${hot} 28%, transparent 30%)`, backgroundSize: "3.600cqh 3.600cqh", maskImage: "linear-gradient(to top left, #000, transparent 46%)" }} />
      {/* With words over it, a group stands higher. */}
      <span aria-hidden="true" className="absolute inset-0 isolate" style={{ "--lift": children ? "23cqh" : "0cqh" } as CSSProperties}><Art theme={theme} digits={digits} /></span>
      {/* The glass: lines of the tube and a reflection. */}
      <i aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(transparent_0_2px,rgba(10,2,30,0.16)_2px_4px)]" />
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.22)_0_10%,transparent_10.3%_16%,rgba(255,255,255,0.1)_16.2%_20%,transparent_20.3%)]" />
      {children}
    </span>
  );
}

/** The old TV of the office: a plump pink set with two antennas, on its feet. Width comes from the parent. */
export function TvSet({ children, className = "", legs = true }: { children: ReactNode; className?: string; legs?: boolean }) {
  return (
    <span className={`relative block ${className}`}>
      <svg viewBox="0 0 400 60" aria-hidden="true" className="absolute bottom-[97%] left-0 w-full overflow-visible" strokeLinecap="round" strokeLinejoin="round"><path d="M196 62L132 6M204 62L276 -4" stroke={INK} strokeWidth="11" /><path d="M196 62L132 6M204 62L276 -4" stroke="#d9d2ee" strokeWidth="4.500" /><circle cx="132" cy="6" r="8" fill="#ffe27a" stroke={INK} strokeWidth="4" /><circle cx="276" cy="-4" r="8" fill="#ff7ab8" stroke={INK} strokeWidth="4" /><path d="M160 64c6-20 74-20 80 0Z" fill="#8a2a6a" stroke={INK} strokeWidth="6" /></svg>
      <span className="relative block rounded-[7%/11%] border-[max(3px,0.3rem)] border-[#160c28] bg-[linear-gradient(170deg,#ff8fc4,#e0488f_55%,#a92a72)] p-[2.6%] pb-[7.5%] shadow-[0_1.2rem_2.6rem_rgba(8,0,30,0.6),inset_0_0.4rem_0_rgba(255,255,255,0.35)]">
        <span className="relative block aspect-[16/10] overflow-hidden rounded-[5%/8%] border-[max(3px,0.3rem)] border-[#160c28] bg-black shadow-[0_0_3rem_rgba(150,190,255,0.35)]">{children}</span>
        <i aria-hidden="true" className="absolute bottom-[2.2%] left-[8%] flex h-[3.4%] w-[38%] flex-col justify-between">{range(3).map((i) => <i key={i} className="block h-[2px] rounded-full bg-[#5a1240]" />)}</i>
        <i aria-hidden="true" className="absolute bottom-[1.8%] right-[8%] block aspect-square h-[4.4%] rounded-full border-2 border-[#160c28] bg-[#ffe27a]" /><i aria-hidden="true" className="absolute bottom-[1.8%] right-[14%] block aspect-square h-[4.4%] rounded-full border-2 border-[#160c28] bg-[#8ff0b8]" />
      </span>
      {legs ? <svg viewBox="0 0 400 34" aria-hidden="true" className="relative -mt-px block w-full"><path d="M70 0h26l-14 32H66ZM304 0h26l4 32h-16Z" fill="#6b2350" stroke={INK} strokeWidth="6" strokeLinejoin="round" /></svg> : null}
    </span>
  );
}

/** Somebody's phone, held sideways so that everybody sees. */
export function PhoneSet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`relative block ${className}`}>
      <span className="relative block rounded-[6%/10%] border-[max(3px,0.3rem)] border-[#160c28] bg-[linear-gradient(135deg,#fff2fb,#d9b8ff_35%,#ff9fcf_65%,#a98bff)] p-[1.7%] px-[5.5%] shadow-[0_1.2rem_2.6rem_rgba(8,0,30,0.6)]">
        <i aria-hidden="true" className="absolute left-[2.2%] top-1/2 block h-[16%] w-[1.6%] -translate-y-1/2 rounded-full bg-[#160c28]" />
        <span className="relative block aspect-[16/9] overflow-hidden rounded-[2.500%/4.500%] border-2 border-[#160c28] bg-black">{children}</span>
      </span>
      <svg viewBox="0 0 60 150" aria-hidden="true" className="absolute -right-[4%] top-[84%] w-[12%] overflow-visible" strokeLinecap="round"><path d="M10 0c30 20 12 60 26 96" fill="none" stroke={INK} strokeWidth="9" /><path d="M10 0c30 20 12 60 26 96" fill="none" stroke="#ffd9ec" strokeWidth="4" />{["#ff5fa2", "#ffe27a", "#5fd4ff"].map((c, i) => <circle key={c} cx={36 + i * 2} cy={104 + i * 18} r="9" fill={c} stroke={INK} strokeWidth="4" />)}</svg>
    </span>
  );
}
