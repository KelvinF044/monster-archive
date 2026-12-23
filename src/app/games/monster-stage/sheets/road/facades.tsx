import type { ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT, Lightstick, type Tones } from "../../agency/fans";
import { songSheet } from "../../content/road-copy";
import type { GameState, Rank } from "../../engine";
import { faceOf } from "../../face";
import RankBadge from "../../ui/RankBadge";
import { roadOf, type GroupSong, type IntroVideo } from "../../road";
import SingleCover from "../../stage/SingleCover";
import { VideoCover } from "./Clip";
import Person from "./person";

/** The six houses of the road (sheets/Road.tsx). Each one fills its box and shows the state of its stop. */
const INK = "#160c28";
const Svg = ({ children, box = "0 0 300 300", fit = "xMidYMax slice" }: { children: ReactNode; box?: string; fit?: string }) => <svg viewBox={box} preserveAspectRatio={fit} aria-hidden="true" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">{children}</svg>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const Box = ({ children, className = "" }: { children: ReactNode; className?: string }) => <span aria-hidden="true" className={`absolute inset-0 block overflow-hidden [container-type:size] ${className}`}>{children}</span>;

/** Our door, with the name of the group in neon over it. */
export const AgencyFacade = ({ name, empty }: { name?: string; empty: string }) => (
  <Box className="bg-[#7b3560]">
    <Svg>
      <path d="M0 0H300V300H0Z" fill="#8a3f66" /><g stroke="#5e2649" strokeWidth="2.500" opacity="0.7">{range(15).map((i) => <path key={i} d={`M0 ${i * 20}H300`} />)}{range(75).map((i) => <path key={i} d={`M${(i % 5) * 64 + (Math.floor(i / 5) % 2) * 32} ${Math.floor(i / 5) * 20}v20`} />)}</g>
      <path d="M22 128H92V214H22ZM208 128H278V214H208Z" fill="#ffd98a" stroke={INK} strokeWidth="7" /><path d="M57 128V214M22 168H92M243 128V214M208 168H278" stroke={INK} strokeWidth="5" />
      <path d="M22 128h26v86H22Z" fill="#ff7eb6" opacity="0.7" /><path d="M252 128h26v86h-26Z" fill="#ff7eb6" opacity="0.7" />
      <path d="M108 140H192V300H108Z" fill="#2c1440" stroke={INK} strokeWidth="8" /><path d="M116 150H184V300H116Z" fill="#ffe6a6" /><path d="M150 150V300" stroke={INK} strokeWidth="6" /><path d="M140 226v22M160 226v22" stroke={INK} strokeWidth="6" />
      <path d="M94 142H206L194 116H106Z" fill="#ff2e88" stroke={INK} strokeWidth="7" /><path d="M0 284H300V300H0Z" fill="#4a2340" /><path d="M116 300L96 330H204L184 300Z" fill="#ffe6a6" opacity="0.5" />
      <path d="M30 284c-6-24 0-40 14-44 14 4 20 20 14 44ZM242 284c-6-24 0-40 14-44 14 4 20 20 14 44Z" fill="#3f9a6b" stroke={INK} strokeWidth="6" />
    </Svg>
    <span className={`absolute inset-x-[6%] top-[9%] flex h-[24%] items-center justify-center rounded-[0.4em] border-[max(2px,1cqh)] bg-[#1b0a2c] px-[3%] ${name ? "border-[#ff8fc0] shadow-[0_0_1.4rem_rgba(255,80,160,0.75),inset_0_0_1rem_rgba(255,80,160,0.4)]" : "border-dashed border-white/50"}`}>
      <b className={`max-w-full whitespace-nowrap font-display font-normal leading-none ${name ? "ms-neon text-white [text-shadow:0_0_0.25em_#ff4a9d,0_0_0.6em_#ff2e88]" : "text-white/70"}`} style={{ fontSize: `min(15cqh, ${(150 / Math.max(6, (name ?? "????????").length)).toFixed(1)}cqw)` }}>{name ?? empty}</b>
    </span>
  </Box>
);

/** Seven televisions in a shop window. */
export const ScreensFacade = ({ videos, faces }: { videos: IntroVideo[]; faces: number[] }) => (
  <Box className="bg-[#2b2f74]">
    <Svg box="0 0 440 300" fit="none"><path d="M0 0H440V300H0Z" fill="#363b8c" /><path d="M0 0H440V34H0Z" fill="#ffc83d" stroke={INK} strokeWidth="7" />{range(11).map((i) => <path key={i} d={`M${i * 44} 0h22v34h-22Z`} fill="#ff7a4d" />)}<path d="M12 46H428V280H12Z" fill="#12112e" stroke={INK} strokeWidth="8" /><path d="M0 280H440V300H0Z" fill="#23265e" /></Svg>
    <span className="absolute inset-x-[5.5%] bottom-[10%] top-[18%] grid grid-cols-4 grid-rows-2 gap-[2.5%]">
      {range(7).map((i) => {
        const v = videos[i];
        return (
          <span key={i} className={`relative block overflow-hidden rounded-[0.25rem] border-2 ${v ? (v.out ? "border-white" : "border-[#ffd86b]") : "border-white/40"}`} style={i === 6 ? { gridColumn: "3 / span 2" } : undefined}>
            {v ? <><VideoCover video={v} play={false} className="!absolute inset-0" />{v.out ? null : <span className="absolute inset-0 grid place-items-center bg-[#140a26]/60"><svg viewBox="0 0 40 40" className="ms-spinslow h-[60%] max-h-10 w-[60%] max-w-10"><circle cx="20" cy="20" r="15" fill="#ffd86b" stroke={INK} strokeWidth="3" />{range(5).map((k) => <circle key={k} cx={20 + 8 * Math.cos((k * 6.283) / 5)} cy={20 + 8 * Math.sin((k * 6.283) / 5)} r="3.200" fill={INK} />)}</svg></span>}</>
              : <span className="ms-static absolute inset-0 bg-[repeating-linear-gradient(#2a2c5c_0_3px,#3b3e78_3px_6px)] [container-type:size]">{faces[i - videos.length] !== undefined ? <span className="absolute inset-0 opacity-45 [filter:brightness(0.25)]"><Person face={faces[i - videos.length]} y={50} half="22cqh" /></span> : null}</span>}
          </span>
        );
      })}
    </span>
  </Box>
);

/** The record shop: the cover of our song in the window, or an empty stand. */
export const RecordFacade = ({ song, group, locale, open }: { song?: GroupSong; group: string; locale: Locale; open: boolean }) => (
  <Box className="bg-[#146a6a]">
    <Svg fit="none"><path d="M0 0H300V300H0Z" fill="#178080" /><path d="M0 0H300V50H0Z" fill="#0c4d54" /><path d="M20 66H280V256H20Z" fill={open ? "#ffe2ae" : "#24304a"} stroke={INK} strokeWidth="8" /><path d="M20 214H280V256H20Z" fill="#a2603a" stroke={INK} strokeWidth="6" />
      <path d="M0 50H300L288 86H12Z" fill="#ff5f8f" stroke={INK} strokeWidth="7" />{range(5).map((i) => <path key={i} d={`M${30 + i * 60} 50h30l-2 36h-28Z`} fill="#fff2f7" />)}<path d="M0 262H300V300H0Z" fill="#0f5358" />
      <g fill="#ffe27a" stroke={INK} strokeWidth="4">{[60, 150, 240].map((x) => <path key={x} d={`M${x - 14} 36V14l22-5V31a7 7 0 1 1-5-7V17l-12 3v16a7 7 0 1 1-5-7Z`} />)}</g>
      {song ? null : open ? <g><path d="M150 108a22 22 0 0 1 22 22v28a22 22 0 0 1-44 0v-28a22 22 0 0 1 22-22Z" fill="#d5d9ea" stroke={INK} strokeWidth="6" /><path d="M130 128h40M130 142h40M114 152c0 48 72 48 72 0M150 190v24" fill="none" stroke={INK} strokeWidth="6" /><path d="M96 126c-10 14-10 30 0 44M204 126c10 14 10 30 0 44" fill="none" stroke="#ff2e88" strokeWidth="6" className="ms-reclight" /></g>
        : <g fill="none" stroke="#7f8fb8" strokeWidth="5">{range(8).map((i) => <path key={i} d={`M24 ${92 + i * 16}H276`} />)}<circle cx="150" cy="160" r="26" fill="#24304a" /><path d="M150 146v30M138 164l12 12 12-12" /></g>}</Svg>
    {song ? (
      <>
        <span className="ms-spinslow absolute left-[62%] top-[49%] -ml-[min(26cqw,20cqh)] -mt-[min(26cqw,20cqh)] block aspect-square w-[min(52cqw,40cqh)] rounded-full border-[3px] border-[#160c28] bg-[repeating-radial-gradient(circle,#22182f_0_3px,#3a2c4d_3px_6px)]"><i className="absolute inset-[34%] rounded-full bg-[#ff5f8f]" /></span>
        <span className="absolute left-[42%] top-[50%] -ml-[min(28cqw,22cqh)] -mt-[min(28cqw,22cqh)] block w-[min(56cqw,44cqh)] rotate-[-4deg] shadow-[0_0.4rem_1rem_rgba(20,4,40,0.6)]"><SingleCover genre={song.genre} theme={song.theme} title={songSheet(locale, song.genre, song.theme, song.killing).title} group={group} faces={song.cast.map((c) => c.face)} className="rounded-sm" /></span>
      </>
    ) : null}
  </Box>
);

/** The kiosk of the fan club: shut until there are people waiting. */
export const KioskFacade = ({ tones, open }: { tones?: Tones; open: boolean }) => {
  const t = tones ?? ANY_LIGHT;
  return (
    <Box className="bg-[#4a2f7e]">
      <Svg fit="none"><path d="M0 0H300V300H0Z" fill="#5a3a96" /><g fill="#6d4bb0">{range(8).map((i) => <circle key={i} cx={20 + i * 38} cy={24 + (i % 2) * 20} r="6" />)}</g><path d="M26 92H274V230H26Z" fill={open ? "#2a1446" : "#8d86a8"} stroke={INK} strokeWidth="8" />{open ? null : <g stroke="#5f5880" strokeWidth="5">{range(8).map((i) => <path key={i} d={`M30 ${106 + i * 16}H270`} />)}</g>}
        <path d="M14 226H286V292H14Z" fill={open ? t[0] : "#6b6488"} stroke={INK} strokeWidth="8" /><path d="M14 246H286" stroke={open ? t[2] : "#8d86a8"} strokeWidth="8" /><path d="M10 56H290L276 100H24Z" fill="#fff6e0" stroke={INK} strokeWidth="8" />{range(4).map((i) => <path key={i} d={`M${40 + i * 62} 58h32l-3 40h-28Z`} fill={open ? t[i % 2] : "#a79fc4"} />)}</Svg>
      {open ? <span className="absolute inset-x-[14%] bottom-[24%] top-[30%] flex items-end justify-around">{[0, 1, 2].map((i) => <Lightstick key={i} tones={tones ? t : [t[i], t[i], "#fff"]} className={`ms-stick w-auto ${i === 1 ? "h-[100%]" : "h-[76%]"}`} />)}</span> : <Padlock className="left-1/2 top-[53%]" />}
    </Box>
  );
};

/** The hall of the judges: a lamp for each monthly evaluation already done. */
export const HallFacade = ({ done, goal, grade }: { done: number; goal: number; grade?: Rank }) => (
  <Box className="bg-[#8f5a2c]">
    <Svg fit="none"><path d="M0 0H300V300H0Z" fill="#2b2352" /><path d="M10 96L150 18 290 96Z" fill="#fff0d0" stroke={INK} strokeWidth="8" /><path d="M10 96H290V118H10Z" fill="#e8c890" stroke={INK} strokeWidth="7" /><path d="M24 118H276V262H24Z" fill="#7a2c4a" stroke={INK} strokeWidth="7" />
      {[34, 92, 178, 236].map((x) => <g key={x}><path d={`M${x} 118h30v136h-30Z`} fill="#fff0d0" stroke={INK} strokeWidth="6" /><path d={`M${x + 11} 126v120M${x + 20} 126v120`} stroke="#d9b987" strokeWidth="3" /></g>)}
      <path d="M126 160H174V262H126Z" fill="#ffd98a" stroke={INK} strokeWidth="6" /><path d="M8 254H292V274H8ZM0 274H300V300H0Z" fill="#e8c890" stroke={INK} strokeWidth="6" />
      <g stroke={INK} strokeWidth="3.500">{range(goal).map((i) => <circle key={i} cx={42 + (i * 216) / (goal - 1)} cy="138" r="11" fill={i < done ? "#ffe27a" : "#4a2a4c"} />)}</g>{range(Math.min(done, goal)).map((i) => <circle key={i} cx={42 + (i * 216) / (goal - 1)} cy="138" r="20" fill="#ffe27a" opacity="0.3" className="ms-softlight" />)}</Svg>
    {grade ? <span className="absolute left-1/2 top-[17%] -translate-x-1/2 scale-125 lg:scale-[1.7]"><RankBadge rank={grade} /></span> : null}
  </Box>
);

/** The arena at the end of the road, still dark. */
export const ArenaFacade = () => (
  <Box className="bg-[#120a2c]">
    <Svg fit="none"><path d="M0 0H300V300H0Z" fill="#1a1040" /><g className="ms-beam" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}><path d="M140 190L70 0H130Z" fill="#ff9fcb" opacity="0.28" /></g><g className="ms-beam" style={{ transformBox: "fill-box", transformOrigin: "50% 100%", animationDelay: "-4s" }}><path d="M160 190L170 0H236Z" fill="#9fc6ff" opacity="0.28" /></g>
      <path d="M10 250C10 140 80 108 150 108s140 32 140 142Z" fill="#4a3392" stroke={INK} strokeWidth="8" /><g fill="none" stroke="#7a62cf" strokeWidth="5"><path d="M150 108V250M88 122C62 150 54 200 54 250M212 122c26 28 34 78 34 128M22 200C90 180 210 180 278 200" /></g>
      <path d="M0 250H300V300H0Z" fill="#2c1f66" stroke={INK} strokeWidth="7" /><path d="M110 206H190V280H110Z" fill="#150b30" stroke={INK} strokeWidth="7" /><g fill="#ffe27a">{range(9).map((i) => <circle key={i} cx={22 + i * 32} cy="264" r="4.500" className="ms-softlight" style={{ animationDelay: `${-i * 0.5}s` }} />)}</g></Svg>
    <Padlock className="left-1/2 top-[56%]" />
  </Box>
);
const Padlock = ({ className }: { className: string }) => <svg viewBox="0 0 60 70" aria-hidden="true" className={`absolute w-[min(22cqw,22cqh)] -translate-x-1/2 -translate-y-1/2 ${className}`}><path d="M16 32V22a14 14 0 0 1 28 0v10" fill="none" stroke={INK} strokeWidth="13" /><path d="M16 32V22a14 14 0 0 1 28 0v10" fill="none" stroke="#d5d9ea" strokeWidth="6" /><rect x="7" y="30" width="46" height="35" rx="7" fill="#ffd86b" stroke={INK} strokeWidth="5" /><path d="M30 42v12" stroke={INK} strokeWidth="7" strokeLinecap="round" /></svg>;

/** The van of the agency with three of them inside: it stands where the hype is. */
export function Van({ game, className = "" }: { game: GameState; className?: string }) {
  const song = roadOf(game).song, faces = (song ? song.cast.map((c) => c.face) : game.trainees.map((t) => faceOf(t.look))).slice(0, 3);
  return (
    <span aria-hidden="true" className={`ms-idle-van relative block aspect-[220/130] [container-type:size] ${className}`}>
      <svg viewBox="0 0 220 130" className="absolute inset-0 h-full w-full overflow-visible" strokeLinejoin="round"><path d="M214 84l86-26v66Z" fill="#fff3c4" opacity="0.4" /><path d="M8 40Q8 14 34 14H146Q164 14 174 32L188 58 206 64Q214 67 214 76V102H8Z" fill="#ff5fa2" stroke={INK} strokeWidth="6" /><path d="M8 78H214V102H8Z" fill="#fff" stroke={INK} strokeWidth="6" /><path d="M152 26h2q10 2 16 14l9 18H152Z" fill="#c9ecff" stroke={INK} strokeWidth="5" /><path d="M20 26H144V64H20Z" fill="#fff0c4" stroke={INK} strokeWidth="5" /><circle cx="210" cy="84" r="6" fill="#ffe27a" stroke={INK} strokeWidth="4" /></svg>
      <span className="absolute left-[10%] top-[21%] flex h-[27%] w-[55%] gap-[2%] overflow-hidden">{faces.map((f, i) => <span key={i} className="relative block h-full flex-1 overflow-hidden [container-type:size]"><Person face={f} expression="happy" y={58} half="44cqh" /></span>)}</span>
      <svg viewBox="0 0 220 130" className="absolute inset-0 h-full w-full overflow-visible">{[54, 164].map((x) => <g key={x} className="ms-wheel" style={{ transformOrigin: `${x}px 104px` }}><circle cx={x} cy="104" r="19" fill="#241833" stroke={INK} strokeWidth="5" /><circle cx={x} cy="104" r="9" fill="#e6e8f4" /><path d={`M${x} 96v16M${x - 8} 104h16`} stroke={INK} strokeWidth="3" /></g>)}</svg>
    </span>
  );
}
