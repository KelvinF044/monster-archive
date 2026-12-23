import * as m from "motion/react-m";
import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT, Fans, Lightstick } from "../agency/fans";
import { getP4Copy } from "../content/p4-copy";
import type { GameState } from "../engine";
import { faceOf } from "../face";
import Confetti from "../fx/Confetti";
import { IconCheck } from "../icons";
import { SPRING } from "../motion-tokens";
import { FAN_COLORS, FAN_TONES, FANDOM_NAME_MAX, GROUP_NAME_MAX, hypeStep, nameFandom, nameGroup, roadOf, songStep, type FanColor } from "../road";
import { useSfx } from "../sfx/useSfx";
import type { Copy } from "../ui/shared";
import { getP4ExtraCopy } from "./p4-extra-copy";
import { bgUrl } from "./road/IdeaSet";
import Person from "./road/person";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

/** The name of the group (the sign of the agency lights up while it is written) or of the fan club (its light, with the crowd that waits). */
export default function Naming({ what, game, setGame, locale, onClose, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void;
  what: "groupName" | "fandom";
}) {
  const c = getP4Copy(locale).naming, x = getP4ExtraCopy(locale).naming, road = roadOf(game), fans = what === "fandom";
  const { play } = useSfx();
  const words = fans ? c.fandom : c.group, max = fans ? FANDOM_NAME_MAX : GROUP_NAME_MAX, ideas = (fans ? c.fandomIdeas : c.groupIdeas).filter((n) => n.length <= max);
  const [name, setName] = useState((fans ? road.fandom?.name : road.groupName) ?? "");
  const [color, setColor] = useState<FanColor>(road.fandom?.color ?? "rose");
  const [saved, setSaved] = useState(false);
  const clean = name.replace(/\s+/g, " ").trim(), ready = clean.length > 0;
  const save = () => {
    if (!ready || saved) return;
    play("fanfare");
    setSaved(true);
    setGame(fans ? nameFandom(game, clean, color) : nameGroup(game, clean));
    // A moment to see it lit; then the song that was waiting for the name, or the road.
    window.setTimeout(() => onOpen(!fans && songStep(game) === "ready" && !road.groupName ? { id: "studio" } : { id: "road" }), 1500);
  };
  return (
    <SheetFrame id="naming" label={words.title} onClose={onClose} className="bg-[#1a0c34]">
      <i aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: bgUrl("city") }} />
      <SheetHead title={words.title} hint={words.hint} onClose={onClose} className="z-20" />
      <div className="pointer-events-none relative min-h-0 flex-1">
        {fans ? <Night tones={FAN_TONES[color]} step={Math.max(3, hypeStep(game))} name={clean} group={road.groupName} calm={!ready} /> : <Door name={clean} empty={x.placeholder.group} game={game} lit={saved} />}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="relative z-10 max-h-[62%] shrink-0 overflow-y-auto border-t-4 border-[#0c0618] bg-[#1b0d36]/95 px-4 pt-3.5 shadow-[0_-1rem_2.4rem_rgba(0,0,0,0.5)] lg:absolute lg:right-[4%] lg:max-h-[82%] lg:top-1/2 lg:-translate-y-1/2 lg:w-[29rem] lg:rounded-3xl lg:border-4 lg:border-white/70 lg:px-6 lg:pt-6">
        <label htmlFor="ms-naming" className="flex items-baseline justify-between gap-3 text-base font-bold text-white lg:text-lg">{words.label}<span className="text-xs font-semibold text-zinc-200 lg:text-sm">{c.left(max - name.length)}</span></label>
        <input id="ms-naming" data-testid="naming-input" type="text" value={name} maxLength={max} disabled={saved} autoComplete="off" enterKeyHint="done" placeholder={fans ? x.placeholder.fandom : x.placeholder.group}
          onChange={(e) => { setName(e.target.value.slice(0, max)); play("tick"); }}
          className="mt-1.5 block h-14 w-full rounded-2xl border-[3px] border-white bg-white px-4 font-display text-2xl text-[#2a1636] outline-none placeholder:text-[#8b7a9c] focus:border-[#ff5fa2] focus:shadow-[0_0_0_0.3rem_rgba(255,95,162,0.45)] lg:h-16 lg:text-3xl" />
        {fans ? (
          <fieldset disabled={saved} className="mt-3.5"><legend className="text-base font-bold text-white lg:text-lg">{c.fandom.color}</legend>
            <div className="mt-1.5 grid grid-cols-6 gap-1.5 lg:gap-2.5">{FAN_COLORS.map((k) => (
              <button key={k} type="button" data-testid={`naming-color-${k}`} aria-pressed={color === k} onClick={() => { setColor(k); play("click"); }} className={`flex flex-col items-center gap-1 rounded-xl border-[3px] px-0.5 pb-1.5 pt-2 text-white ${color === k ? "border-white bg-white/20" : "border-transparent hover:bg-white/10"}`}>
                <span aria-hidden="true" className="relative block h-9 w-9 rounded-full border-[3px] border-[#0c0618] lg:h-11 lg:w-11" style={{ background: `radial-gradient(circle at 40% 35%, ${FAN_TONES[k][2]}, ${FAN_TONES[k][0]} 70%)`, boxShadow: color === k ? `0 0 1.2rem ${FAN_TONES[k][0]}` : undefined }}>{color === k ? <IconCheck size={20} strokeWidth={4} className="absolute inset-0 m-auto text-[#2a1636]" /> : null}</span>
                <span className="text-[0.68rem] font-semibold leading-tight lg:text-sm">{c.colors[k]}</span>
              </button>
            ))}</div></fieldset>
        ) : null}
        {ideas.length ? (
          <div className="mt-3.5"><p className="text-base font-bold text-white lg:text-lg">{words.ideas}</p>
            <div className="mt-1.5 flex flex-wrap gap-2">{ideas.map((idea, i) => <button key={idea} type="button" data-testid={`naming-idea-${i}`} disabled={saved} aria-pressed={clean === idea} onClick={() => { setName(idea); play("click"); }} className={`min-h-11 rounded-full border-2 px-4 text-sm font-bold lg:text-base ${clean === idea ? "border-[#ffe27a] bg-[#ffe27a] text-[#3a2400]" : "border-white/60 bg-white/10 text-white hover:bg-white/20"}`}>{idea}</button>)}</div></div>
        ) : null}
        {/* Always in sight: the ideas scroll behind it. */}
        <div className="sticky bottom-0 z-10 -mx-4 bg-[#1b0d36] px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-3 lg:-mx-6 lg:rounded-b-3xl lg:px-6 lg:pb-6"><button type="submit" data-testid="naming-save" disabled={!ready || saved} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#e01b74] text-lg font-extrabold text-white shadow-[0_0.5rem_1.6rem_rgba(255,46,136,0.5)] hover:bg-[#f0338a] disabled:bg-[#4b3a60] disabled:text-[#cbbfda] disabled:shadow-none lg:text-xl">{saved ? <IconCheck size={26} strokeWidth={3.400} /> : words.save}</button></div>
      </form>
      {saved ? <Confetti originY={45} /> : null}
    </SheetFrame>
  );
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const INK = "#160c28";

/** Our front door by night. Every letter is a neon tube that wakes up when it is written. */
function Door({ name, empty, game, lit }: { name: string; empty: string; game: GameState; lit: boolean }) {
  const letters = [...name], on = letters.length > 0, faces = game.trainees.slice(0, 5).map((t) => faceOf(t.look));
  // The size of one letter: the sign has room for sixteen wide ones.
  const size = (n: number) => `min(${(84 / Math.max(5, n) / 0.56).toFixed(2)}cqw, 46cqh)`;
  return (
    <div className="absolute inset-x-0 -top-28 bottom-0 overflow-hidden" aria-hidden="true">
      <i className="absolute inset-0 bg-[linear-gradient(rgba(20,8,52,0.8),rgba(58,20,88,0.55))]" />
      <div className="absolute inset-x-0 bottom-0 top-[7.600rem] lg:right-[32%] lg:top-[9.2rem]">
        <svg viewBox="0 0 900 820" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">
          <defs><linearGradient id="nm-w" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8f4270" /><stop offset="1" stopColor="#55264e" /></linearGradient><linearGradient id="nm-d" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff0c0" /><stop offset="1" stopColor="#ffb86b" /></linearGradient></defs>
          <path d="M-300 26H1200V820H-300Z" fill="url(#nm-w)" stroke={INK} strokeWidth="10" /><g stroke="#4a1f42" strokeWidth="4" opacity="0.55">{range(22).map((i) => <path key={i} d={`M-300 ${60 + i * 34}H1200`} />)}{range(22 * 16).map((i) => <path key={i} d={`M${-300 + (i % 16) * 96 + (Math.floor(i / 16) % 2) * 48} ${26 + Math.floor(i / 16) * 34}v34`} />)}</g>
          <path d="M-300 10H1200V46H-300Z" fill="#c98bb0" stroke={INK} strokeWidth="9" />
          {[-190, 650].map((x) => <g key={x}><path d={`M${x} 360H${x + 230}V620H${x}Z`} fill="url(#nm-d)" stroke={INK} strokeWidth="13" /><path d={`M${x + 115} 360V620M${x} 480H${x + 230}`} stroke={INK} strokeWidth="10" /><path d={`M${x} 360h64q-10 150-64 200ZM${x + 230} 360h-64q10 150 64 200Z`} fill="#ff7eb6" stroke={INK} strokeWidth="7" /><path d={`M${x - 18} 620H${x + 248}V648H${x - 18}Z`} fill="#c98bb0" stroke={INK} strokeWidth="9" /></g>)}
          <path d="M300 372H600V820H300Z" fill="#2c1440" stroke={INK} strokeWidth="13" /><path d="M322 392H578V820H322Z" fill="url(#nm-d)" /><path d="M450 392V820" stroke={INK} strokeWidth="12" /><path d="M428 560v84M472 560v84" stroke={INK} strokeWidth="13" />
          <path d="M258 372H642L606 316H294Z" fill="#ff2e88" stroke={INK} strokeWidth="11" /><path d="M294 344H606" stroke="#ffb3d3" strokeWidth="6" /><path d="M-300 760H1200V820H-300Z" fill="#6f5b8e" stroke={INK} strokeWidth="9" /><path d="M322 764H578L700 820H200Z" fill="#ffe6a6" opacity="0.55" />
          {[232, 668].map((x) => <g key={x}><path d={`M${x} 760c-46-90-30-190 0-230 30 40 46 140 0 230Z`} fill="#3f9a6b" stroke={INK} strokeWidth="9" /><path d={`M${x - 36} 700h72l-10 70h-52Z`} fill="#d97a4d" stroke={INK} strokeWidth="9" /></g>)}
        </svg>
        {/* The sign. */}
        <div className={`absolute inset-x-[5%] top-[9.5%] h-[25%] rounded-[1rem] border-[5px] bg-[#1b0a2c] transition-shadow duration-500 [container-type:size] lg:inset-x-[12%] lg:rounded-[1.4rem] lg:border-[8px] ${on ? "border-[#ff8fc0] shadow-[0_0_3rem_rgba(255,80,160,0.8),inset_0_0_2rem_rgba(255,80,160,0.35)]" : "border-[#5e4a7a]"}`}>
          <span className={`absolute inset-0 flex items-center justify-center whitespace-pre font-display leading-none ${lit ? "ms-reclight" : ""}`} style={{ fontSize: size(on ? letters.length : empty.length) }}>
            {on ? letters.map((ch, i) => <b key={`${i}${ch}`} className="ms-tube font-normal text-white [text-shadow:0_0_0.12em_#fff,0_0_0.3em_#ff4a9d,0_0_0.7em_#ff2e88]">{ch}</b>) : <b className="font-normal text-white/30">{empty}</b>}
          </span>
          {range(12).map((i) => <i key={i} className="ms-softlight absolute block h-2 w-2 rounded-full bg-[#ffe27a] shadow-[0_0_0.6rem_#ffe27a] lg:h-3 lg:w-3" style={{ left: `${3 + (i % 6) * 18.2}%`, top: i < 6 ? "4%" : "calc(96% - 0.7rem)", animationDelay: `${-i * 0.5}s`, opacity: on ? 1 : 0.2 }} />)}
        </div>
        {/* They look up at it. */}
        <div className="absolute inset-x-[2%] bottom-0 h-[46%] [container-type:size]">{faces.map((f, i) => <Person key={f} face={f} expression={on ? (lit ? "excited" : "happy") : "normal"} x={[50, 27, 73, 8, 92][i]} y={i === 0 ? 44 : i < 3 ? 40 : 46} half="min(19cqh, 9.500cqw)" move={lit ? "ms-live-fun" : "ms-live-idle"} />)}</div>
        {on ? <i className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_22%,rgba(255,80,160,0.32),transparent)]" /> : null}
      </div>
    </div>
  );
}

/** The street at night in the colour of the fan club, seen from the door. */
function Night({ tones, step, name, group, calm }: { tones: [string, string, string]; step: number; name: string; group?: string; calm: boolean }) {
  return (
    <div className="absolute inset-x-0 -top-28 bottom-0 overflow-hidden" aria-hidden="true">
      <i className="absolute inset-0 bg-[linear-gradient(rgba(16,6,44,0.86),rgba(40,14,78,0.6)_60%,rgba(16,6,40,0.9))]" />
      <i className="absolute inset-0 transition-[background] duration-500" style={{ background: `radial-gradient(70% 46% at 50% 46%, ${tones[0]}88, transparent)` }} />
      <div className="absolute inset-x-0 bottom-0 top-12 lg:right-[34%]">
        {[0, 1, 2, 3].map((i) => <i key={i} className="ms-beam absolute -top-[6%] h-[120%] w-[22%] origin-top [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)]" style={{ left: `${4 + i * 24}%`, background: `linear-gradient(${tones[i % 3]}66, transparent 78%)`, animationDelay: `${-i * 2.1}s` }} />)}
        <m.div key={tones[0]} initial={{ scale: 0.82, rotate: -8 }} animate={{ scale: 1, rotate: 0, transition: SPRING.pop }} className="absolute bottom-[20%] left-1/2 top-[19%] -translate-x-1/2 lg:bottom-[24%] lg:top-[15%]"><Lightstick tones={calm ? [tones[0], tones[1], tones[2]] : tones} className="ms-live-idle h-full w-auto" /></m.div>
        <span className="absolute inset-x-[4%] bottom-[25%] text-center lg:bottom-[27%]"><b className="inline-block max-w-full truncate rounded-2xl border-4 border-white bg-[#1b0a2c]/92 px-5 py-1 font-display text-3xl font-normal leading-tight text-white lg:px-8 lg:py-2 lg:text-6xl" style={{ boxShadow: `0 0 2rem ${tones[0]}`, visibility: name ? "visible" : "hidden" }}>{name || "·"}</b></span>
        <Fans step={step} tones={tones ?? ANY_LIGHT} name={group} size="clamp(2.200rem, 5.4vw, 6rem)" className="lg:!bottom-0" />
      </div>
    </div>
  );
}
