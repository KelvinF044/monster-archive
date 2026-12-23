import type { CSSProperties, ReactNode } from "react";

import type { Attr } from "../../engine";
import { sparklePath } from "../../icons";
import { roomUrl } from "../look";

/**
 * The six places of the introduction videos, one for each idea (content/road-copy.ts). The same set is behind the
 * camera while filming, moving in the premiere and still in the covers. Everything that matters stays in the middle
 * third, which is what a phone held upright sees.
 */
const ART = "absolute inset-0 h-full w-full";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const url = (dir: string, name: string) => `url(/games/monster-stage/${dir}/${name}.webp)`;
const Paint = ({ src, at = "50% 50%", className = "" }: { src: string; at?: string; className?: string }) => <i className={`absolute inset-0 bg-cover ${className}`} style={{ backgroundImage: src, backgroundPosition: at }} />;
const Svg = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={ART} strokeLinejoin="round" strokeLinecap="round">{children}</svg>;
const Dust = ({ colour = "#fff0c4" }: { colour?: string }) => range(9).map((i) => <i key={i} className="ms-mote absolute aspect-square w-[0.7%] min-w-[3px] rounded-full" style={{ left: `${22 + ((i * 37) % 56)}%`, top: `${34 + ((i * 23) % 50)}%`, background: colour, animationDelay: `${-i * 0.93}s` }} />);

/** The back stairs: concrete steps, a moon in the window, and a door that slams. */
function Stairs() {
  const INK = "#17142e";
  return (
    <>
      <Svg>
        <defs><linearGradient id="st-w" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#5b6fb0" /><stop offset="0.5" stopColor="#4a4a8c" /><stop offset="1" stopColor="#2a2456" /></linearGradient><linearGradient id="st-l" x1="0" y1="0" x2="0.5" y2="1"><stop stopColor="#dff1ff" stopOpacity="0.6" /><stop offset="1" stopColor="#dff1ff" stopOpacity="0" /></linearGradient></defs>
        <path d="M0 0H1600V1000H0Z" fill="url(#st-w)" />
        <g stroke="#1f1c40" strokeWidth="3" opacity="0.35">{range(12).map((i) => <path key={i} d={`M0 ${i * 86}H1600`} />)}{range(60).map((i) => <path key={i} d={`M${(i % 12) * 140 + (Math.floor(i / 12) % 2) * 70} ${Math.floor(i / 12) * 172}v86`} />)}</g>
        {/* Window and the light it lets in. */}
        <path d="M560 70H760V340H560Z" fill="#a9d4ff" stroke={INK} strokeWidth="14" /><circle cx="694" cy="150" r="38" fill="#fff8dc" /><path d="M660 70V340M560 205H760" stroke={INK} strokeWidth="9" /><path d="M546 340H774V362H546Z" fill="#8f9ad6" stroke={INK} strokeWidth="9" />
        <path d="M568 340H756L1240 1000H820Z" fill="url(#st-l)" />
        {/* The flight goes up to the right; the one of the next floor hangs over. */}
        <path d="M1600 0V300L1010 0Z" fill="#332d66" stroke={INK} strokeWidth="10" />{range(6).map((i) => <path key={i} d={`M${1070 + i * 98} ${i * 50}h98v50`} fill="none" stroke="#8088c8" strokeWidth="8" />)}
        {range(9).map((i) => { const x = 250 + i * 150, y = 930 - i * 78; return <g key={i}><path d={`M${x} ${y}H1600V${y + 78}H${x}Z`} fill={i % 2 ? "#59559c" : "#66629f"} stroke={INK} strokeWidth="7" /><path d={`M${x} ${y}H1600V${y + 20}H${x}Z`} fill="#a5a6dd" stroke={INK} strokeWidth="6" /></g>; })}
        <g stroke={INK} strokeWidth="22">{range(8).map((i) => <path key={i} d={`M${300 + i * 150} ${920 - i * 78}V${700 - i * 78}`} />)}<path d="M286 706L1500 74" strokeWidth="32" /></g>
        <g stroke="#ff9f6e" strokeWidth="11">{range(8).map((i) => <path key={i} d={`M${300 + i * 150} ${916 - i * 78}V${704 - i * 78}`} />)}<path d="M288 704L1498 74" strokeWidth="19" /></g><path d="M300 690L1490 72" stroke="#ffd9ae" strokeWidth="5" />
        {/* The door. */}
        <path d="M70 330H330V930H70Z" fill="#141029" stroke={INK} strokeWidth="14" /><path d="M96 350H320V930H96Z" fill="#ffd98a" opacity="0.9" />
        <g className="ms-door"><path d="M70 330H330V930H70Z" fill="#c2506e" stroke={INK} strokeWidth="14" /><path d="M110 380H290V560H110ZM110 620H290V880H110Z" fill="#d9708a" stroke={INK} strokeWidth="7" /><circle cx="292" cy="640" r="15" fill="#ffd98a" stroke={INK} strokeWidth="7" /></g>
        <path d="M918 60h64l14 54h-92Z" fill="#ffd98a" stroke={INK} strokeWidth="9" /><circle cx="950" cy="120" r="120" fill="#ffe2a0" opacity="0.22" />
      </Svg>
      <Echo />
      <Dust colour="#dcecff" />
    </>
  );
}
/** Her voice going round the stairs. */
const Echo = () => range(4).map((i) => <i key={i} className="ms-echo absolute left-1/2 top-[40%] aspect-square w-[min(92cqw,92cqh)] rounded-full border-[max(3px,0.6cqh)] border-[#ffe6a6]" style={{ animationDelay: `${-i * 0.9}s` }} />);

/** The dance room at night with a single lamp. */
const OneLamp = () => (
  <>
    <Paint src={roomUrl("practice")} at="42% 60%" className="scale-110" />
    <i className="absolute inset-0 bg-[linear-gradient(rgba(16,12,62,0.86),rgba(22,10,58,0.72)_60%,rgba(12,6,34,0.85))]" />
    <Svg>
      <defs><linearGradient id="ol-b" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffe6a6" stopOpacity="0.85" /><stop offset="1" stopColor="#ffb86b" stopOpacity="0.04" /></linearGradient></defs>
      <g className="ms-lampswing"><path d="M800 -120V70" stroke="#140c26" strokeWidth="9" /><path d="M782 108H818L1160 1010H440Z" fill="url(#ol-b)" /><path d="M722 118C722 70 760 58 800 58s78 12 78 60Z" fill="#ff5fa2" stroke="#140c26" strokeWidth="9" /><ellipse cx="800" cy="120" rx="50" ry="14" fill="#fff8dc" /></g>
      <ellipse cx="800" cy="930" rx="430" ry="90" fill="#ffcf8a" opacity="0.38" />
      {/* One sock already lost the other. */}
      <path d="M560 880l40-14 14 50 62 14c26 8 22 40-4 40h-74c-22 0-24-12-28-30Z" fill="#fff" stroke="#140c26" strokeWidth="7" /><path d="M560 880l40-14 6 22-40 13Z" fill="#ff5fa2" stroke="#140c26" strokeWidth="6" />
    </Svg>
    {range(3).map((i) => <i key={i} className="ms-pool absolute bottom-[-8%] left-1/2 h-[30%] w-[min(90cqw,90cqh)] -translate-x-1/2 rounded-[50%] border-2 border-[#ffd98a]/60" style={{ animationDelay: `${-i * 0.6}s`, scale: String(0.6 + i * 0.25) }} />)}
    <Dust />
  </>
);

/** An aisle of the supermarket, drawn in perspective. */
const GOODS = ["#ff5f7a", "#ffc83d", "#4fc98a", "#5fb8ff", "#ff9a4a", "#b394ff", "#fff3d0", "#ff8fc0", "#3fd6c4"];
const VX = 800, VY = 400;
const pt = (x: number, y: number, z: number) => `${(VX + x / z).toFixed(1)} ${(VY + y / z).toFixed(1)}`;
const SHELF_Z = range(11).map((i) => 0.86 * 1.175 ** i);
const AISLE: ReactNode = [-1, 1].flatMap((side) => {
  const X = side * 720, list: ReactNode[] = [], far = SHELF_Z[SHELF_Z.length - 1], near = SHELF_Z[0];
  list.push(<path key={`b${side}`} d={`M${pt(X, -520, near)}L${pt(X, -520, far)}L${pt(X, 560, far)}L${pt(X, 560, near)}Z`} fill="#5c6f9e" stroke="#2a2050" strokeWidth="6" />);
  for (let level = 0; level < 5; level += 1) {
    const y = -300 + level * 200;
    for (let i = SHELF_Z.length - 2; i >= 0; i -= 1) for (let half = 1; half >= 0; half -= 1) {
      const step = SHELF_Z[i + 1] - SHELF_Z[i], z1 = SHELF_Z[i] + step * half * 0.5, z2 = z1 + step * 0.42, h = 88 + ((i * 7 + level * 5 + half * 3) % 5) * 17, c = GOODS[(i * 3 + level * 2 + half + (side > 0 ? 4 : 0)) % GOODS.length];
      list.push(<path key={`${side}${level}${i}${half}`} d={`M${pt(X, y - h, z1)}L${pt(X, y - h, z2)}L${pt(X, y, z2)}L${pt(X, y, z1)}Z`} fill={c} stroke="#2a2050" strokeWidth={3.4 / z1} />,
        <path key={`l${side}${level}${i}${half}`} d={`M${pt(X, y - h * 0.62, z1)}L${pt(X, y - h * 0.62, z2)}L${pt(X, y - h * 0.3, z2)}L${pt(X, y - h * 0.3, z1)}Z`} fill="#fff" opacity="0.75" />);
    }
    list.push(<path key={`s${side}${level}`} d={`M${pt(X, y, near)}L${pt(X, y, far)}L${pt(X, y + 26, far)}L${pt(X, y + 26, near)}Z`} fill="#f4f7ff" stroke="#2a2050" strokeWidth="4" />);
  }
  return list;
});
const Market = () => (
  <>
    <Svg>
      <path d="M0 0H1600V1000H0Z" fill="#dff3f0" />
      <path d={`M0 -200L${pt(-720, -520, 4.300)}L${pt(720, -520, 4.300)}L1600 -200Z`} fill="#eefaff" />
      <path d={`M-900 1300L${pt(-720, 560, 4.300)}L${pt(720, 560, 4.300)}L2500 1300Z`} fill="#c8dce8" />
      <g stroke="#8fb0c8" strokeWidth="4">{[-720, -480, -240, 0, 240, 480, 720].map((x) => <path key={x} d={`M${pt(x, 560, 0.8)}L${pt(x, 560, 4.300)}`} />)}{SHELF_Z.map((z) => <path key={z} d={`M${pt(-720, 560, z)}L${pt(720, 560, z)}`} />)}</g>
      {/* Cold cabinets at the end. */}
      <path d={`M${pt(-720, -520, 4.300)}L${pt(720, -520, 4.300)}L${pt(720, 560, 4.300)}L${pt(-720, 560, 4.300)}Z`} fill="#8fe0ff" stroke="#2a2050" strokeWidth="5" />{range(4).map((i) => <path key={i} d={`M${640 + i * 84} 292h70v220h-70Z`} fill="#eafaff" stroke="#2a2050" strokeWidth="5" />)}
      {AISLE}
      <g fill="#ffffff" stroke="#9fc4d8" strokeWidth="4">{[-300, 300].flatMap((x) => [0.95, 1.400, 2.100, 3.100].map((z) => <path key={`${x}${z}`} d={`M${pt(x - 90, -520, z)}L${pt(x + 90, -520, z)}L${pt(x + 90, -520, z * 1.280)}L${pt(x - 90, -520, z * 1.280)}Z`} />))}</g>
      {[[-1, 640], [1, 960]].map(([s, x]) => <g key={x} transform={`translate(${x} 176)`}><path d="M0 -60V-30" stroke="#2a2050" strokeWidth="6" /><path d="M-62 -30H62V22H-62Z" fill={s < 0 ? "#ff5fa2" : "#ffc83d"} stroke="#2a2050" strokeWidth="7" /><path d={sparklePath(0, -4, 20, 0.3)} fill="#fff" stroke="#2a2050" strokeWidth="4" /></g>)}
    </Svg>
    <i className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_36%,rgba(255,255,255,0.45),transparent),linear-gradient(rgba(255,120,180,0.1),rgba(70,30,130,0.4))]" />
    {range(4).map((i) => <svg key={i} viewBox="0 0 40 40" className="ms-note absolute w-[min(7cqw,7cqh)] min-w-6" style={{ left: `${26 + i * 15}%`, top: "56%", animationDelay: `${-i * 1.1}s` }}><path d="M12 30V8l20-5v21" fill="none" stroke="#2a2050" strokeWidth="6.500" strokeLinejoin="round" /><path d="M12 30V8l20-5v21" fill="none" stroke="#ff2e88" strokeWidth="3" /><ellipse cx="8" cy="31" rx="7" ry="5" fill="#ff2e88" stroke="#2a2050" strokeWidth="2" /><ellipse cx="28" cy="25" rx="7" ry="5" fill="#ff2e88" stroke="#2a2050" strokeWidth="2" /></svg>)}
  </>
);

/** The paper roll of the photographer, two big lights and a flash. */
const Photo = () => (
  <>
    <Paint src={roomUrl("studio")} className="opacity-60" />
    <Svg>
      <defs><linearGradient id="ph-p" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffd3e6" /><stop offset="0.66" stopColor="#ff9fca" /><stop offset="0.8" stopColor="#ffc4de" /><stop offset="1" stopColor="#ff8dbf" /></linearGradient></defs>
      <path d="M300 60H1300V760Q1330 900 1480 1010H120Q270 900 300 760Z" fill="url(#ph-p)" stroke="#2a1636" strokeWidth="8" /><path d="M260 24H1340V76H260Z" fill="#f4e4ee" stroke="#2a1636" strokeWidth="9" /><path d="M300 758Q800 806 1300 758" fill="none" stroke="#e86aa6" strokeWidth="5" opacity="0.6" />
      <circle cx="800" cy="420" r="330" fill="#fff" opacity="0.3" />
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(${800 - s * 330} 0) scale(${s} 1)`}>
          <path d="M-6 380V1000M-6 820L-90 1000M-6 820L70 1000" stroke="#2a1636" strokeWidth="17" /><path d="M-6 380V1000M-6 820L-90 1000M-6 820L70 1000" stroke="#8d83a6" strokeWidth="7" />
          <path d="M-150 110L70 170V390L-150 440Z" fill="#241733" stroke="#2a1636" strokeWidth="10" /><path className="ms-softlight" d="M70 156L112 170V392L70 404Z" fill="#fffbe6" stroke="#2a1636" strokeWidth="8" /><path d="M112 176L520 40V640L112 388Z" fill="#fffbe0" opacity="0.2" />
        </g>
      ))}
      {[[640, 180, 24], [990, 250, 30], [1010, 640, 20], [600, 560, 18]].map(([x, y, s]) => <path key={x} d={sparklePath(x, y, s)} fill="#fff" />)}
    </Svg>
    <i className="ms-flash absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#fff,rgba(255,255,255,0.4)_40%,transparent_75%)]" />
  </>
);

/** A chair, a light and nothing else. */
const Dark = () => (
  <>
    <i className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_30%,#3a1230,#14060f_60%,#070308)]" />
    <Svg>
      <defs><linearGradient id="dk-b" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff3d6" stopOpacity="0.8" /><stop offset="1" stopColor="#ff8a5a" stopOpacity="0.05" /></linearGradient></defs>
      <g stroke="#6d2338" strokeWidth="5" opacity="0.6">{range(17).map((i) => <path key={i} d={`M${i * 100} 0Q${i * 100 + 26} 330 ${i * 100 - 8} 760`} fill="none" />)}</g>
      <path d="M0 760H1600V1000H0Z" fill="#1c0a14" /><path d="M0 760H1600" stroke="#8a2d44" strokeWidth="5" />
      <path className="ms-softlight" d="M770 -20H830L1230 1000H370Z" fill="url(#dk-b)" /><ellipse cx="800" cy="900" rx="440" ry="80" fill="#ffb27a" opacity="0.42" />
      <path d="M740 -30H860L880 40H720Z" fill="#241018" stroke="#0a0408" strokeWidth="9" /><ellipse cx="800" cy="42" rx="66" ry="15" fill="#fff6dc" />
      {/* The back of the chair shows on both sides of her. */}
      <g fill="none" stroke="#0a0408" strokeWidth="38"><path d="M560 1000V470Q560 420 610 420H990Q1040 420 1040 470V1000" /></g><g fill="none" stroke="#c23a55" strokeWidth="24"><path d="M560 1000V470Q560 420 610 420H990Q1040 420 1040 470V1000M560 610H1040M560 800H1040" /></g><path d="M566 560V474Q568 430 612 428H980" fill="none" stroke="#ff9aa8" strokeWidth="6" />
    </Svg>
    <Dust colour="#ffd9b0" />
  </>
);

const TOUR: { src: string; at: string }[] = [{ src: roomUrl("lobby"), at: "46% 50%" }, { src: roomUrl("rest-day"), at: "50% 50%" }, { src: roomUrl("dorm"), at: "46% 50%" }];
/** The mansion: our own rooms, with a chandelier nobody ordered and Dolores, the speaker. */
const Mansion = ({ beat }: { beat: number }) => (
  <>
    {TOUR.map((r, i) => <Paint key={r.src} src={r.src} at={r.at} className={`transition-[translate,opacity] duration-500 ease-out motion-reduce:transition-none ${i === beat ? "opacity-100" : i < beat ? "-translate-x-full opacity-0" : "translate-x-full opacity-0"}`} />)}
    <i className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_10%,rgba(255,226,150,0.5),transparent),linear-gradient(transparent_55%,rgba(70,20,90,0.55))]" />
    <Svg>
      {/* Curtains with gold ropes. */}
      {[1, -1].map((s) => <g key={s} transform={s < 0 ? "translate(1600 0) scale(-1 1)" : undefined}><path d="M-20 -20H640Q600 60 470 90T300 330Q250 640 150 1020H-20Z" fill="#a81f4e" stroke="#2a1636" strokeWidth="9" /><g stroke="#6d0f33" strokeWidth="9" fill="none" opacity="0.75"><path d="M470 -10Q430 60 330 120T180 420L90 1000M330 -10Q300 90 200 190T90 480L20 900M200 -10Q180 90 80 230" /></g><path d="M640 -14Q600 66 474 96T306 336" fill="none" stroke="#ffd45e" strokeWidth="13" /></g>)}
      <g className="ms-lampswing"><path d="M800 -60V60" stroke="#2a1636" strokeWidth="13" /><path d="M800 -60V60" stroke="#ffd45e" strokeWidth="6" /><path d="M640 130Q660 190 800 190T960 130M700 96Q716 150 800 150T900 96M800 50V200" fill="none" stroke="#2a1636" strokeWidth="19" /><path d="M640 130Q660 190 800 190T960 130M700 96Q716 150 800 150T900 96M800 50V200" fill="none" stroke="#ffd45e" strokeWidth="9" />
        {[640, 700, 800, 900, 960].map((x, i) => <g key={x} transform={`translate(${x} ${[118, 84, 40, 84, 118][i]})`}><circle r="42" fill="#fff0b8" opacity="0.35" /><path d="M0 -30C12 -12 10 4 0 6S-12 -12 0 -30Z" fill="#fff6cf" stroke="#ff9a2a" strokeWidth="4" /></g>)}{[690, 745, 800, 855, 910].map((x, i) => <path key={x} d={`M${x} ${[186, 194, 206, 194, 186][i]}l11 20-11 16-11-16Z`} fill="#c9f0ff" stroke="#2a1636" strokeWidth="4" />)}</g>
      {/* Dolores. */}
      <g transform="translate(962 690)"><rect x="-70" y="0" width="150" height="250" rx="16" fill="#3a2a4e" stroke="#2a1636" strokeWidth="9" /><rect x="-54" y="16" width="118" height="218" rx="10" fill="#56406f" /><circle cx="5" cy="160" r="50" fill="#1b1026" stroke="#c9b6ff" strokeWidth="7" /><circle className="ms-together-soft" cx="5" cy="160" r="26" fill="#8f7fc0" />
        <g><circle cx="-22" cy="62" r="17" fill="#fff" /><circle cx="32" cy="62" r="17" fill="#fff" /><circle cx="-19" cy="65" r="8" fill="#2a1636" /><circle cx="29" cy="65" r="8" fill="#2a1636" /><path d="M-42 48L-34 40M-26 40L-24 30M52 48L44 40M36 40L34 30" stroke="#2a1636" strokeWidth="6" /></g><path d="M-40 0Q-34 -26 -4 -12Q0 -40 18 -14Q44 -28 46 0" fill="#ff5fa2" stroke="#2a1636" strokeWidth="7" /></g>
    </Svg>
    {range(2).map((i) => <i key={i} className="ms-steam absolute left-[62%] top-[68%] aspect-[3/2] w-[12%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.8),transparent)]" style={{ animationDelay: `${-i * 1.7}s` }} />)}
  </>
);

/** `beat` 0 to 2: the moment of the clip (only the mansion changes room). `live` = false: a still picture. */
export default function IdeaSet({ format, beat = 0, live = true, className = "", style }: { format: Attr; beat?: number; live?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden="true" data-idea={format} style={style} className={`absolute inset-0 block overflow-hidden [container-type:size] ${live ? "" : "ms-still"} ${className}`}>
      {format === "vocal" ? <Stairs /> : format === "dance" ? <OneLamp /> : format === "rap" ? <Market /> : format === "visual" ? <Photo /> : format === "charisma" ? <Dark /> : <Mansion beat={beat} />}
    </span>
  );
}
export const bgUrl = (name: string) => url("bg", name);
/** The colour of each idea, for frames and buttons: dark enough for white text. */
export const IDEA_INK: Record<Attr, string> = { vocal: "#3c4596", dance: "#7a2a8c", rap: "#0f7a6c", visual: "#c2226f", charisma: "#a02038", variety: "#8a5200" };
