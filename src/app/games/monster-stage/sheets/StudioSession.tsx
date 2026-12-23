import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP4Copy, type P4Copy } from "../content/p4-copy";
import { getRoadCopy, getRoadWindows, KILLING_OF, KILLING_STYLES, SONG_ROLES, SONG_THEMES, songSheet, type KillingStyle, type SongTheme } from "../content/road-copy";
import { formatWon } from "../copy";
import { ATTRS, type GameState, type Trainee } from "../engine";
import { expressionOf } from "../expressions";
import { faceOf } from "../face";
import Confetti from "../fx/Confetti";
import { ATTR_ICONS, IconCheck } from "../icons";
import { DUR, EASE, SPRING } from "../motion-tokens";
import { SONG_ATTRS } from "../phase0";
import { shortName } from "../phone";
import { demoSeeds, roadOf, SONG, SONG_BUDGETS, songCost, songDays, songStep, startSong, type GroupSong, type SongBudget } from "../road";
import { useSfx } from "../sfx/useSfx";
import type { SongStyle } from "../stage/contract";
import { playDemo } from "../stage/music/demo";
import { buildSong } from "../stage/music/song";
import SingleCover, { COVER_LOOK, CoverArt } from "../stage/SingleCover";
import { RankTag } from "../proposal";
import type { Copy } from "../ui/shared";
import { roomUrl } from "./look";
import { getP4ExtraCopy, type P4ExtraCopy } from "./p4-extra-copy";
import Person from "./road/person";
import Said from "./road/Said";
import { nextSongNotes } from "../stage/p5-stage-copy";
import SheetFrame, { CashChip, SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

const STEPS = ["genre", "theme", "demo", "voices", "budget"] as const;
type Step = (typeof STEPS)[number];
const STYLES: SongStyle[] = ["ballad", "dance", "hiphop"];
const PINK = "flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-[#e01b74] px-6 text-lg font-extrabold leading-tight text-white shadow-[0_0.5rem_1.6rem_rgba(255,46,136,0.5)] hover:bg-[#f0338a] disabled:bg-[#4b3a60] disabled:text-[#cbbfda] disabled:shadow-none";
const LIGHT = ["#ff5fa2", "#ffc83d", "#5fe0c0", "#5fb8ff", "#b79aff"];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** The studio: making the song of the group, the days of recording, and the night it is ready (package P4). */
export default function StudioSession({ game, setGame, copy, locale, onClose, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void;
}) {
  const c = getP4Copy(locale).studio, x = getP4ExtraCopy(locale).studio, at = songStep(game), song = roadOf(game).song;
  return (
    <SheetFrame id="studio" label={c.title} onClose={onClose} className="bg-[#0e0822]">
      {song && at !== "free" ? <Made game={game} song={song} at={at} setGame={setGame} c={c} x={x} locale={locale} onClose={onClose} onOpen={onOpen} />
        : <Desk game={game} setGame={setGame} copy={copy} c={c} x={x} locale={locale} onClose={onClose} />}
    </SheetFrame>
  );
}

/** The room behind the glass, with the lamps of the machines alive. */
const Room = ({ dim = "", hot = "#ff5fa2" }: { dim?: string; hot?: string }) => (
  <div aria-hidden="true" className="absolute inset-0 overflow-hidden [container-type:size]">
    <div className="absolute left-1/2 top-0 h-full min-w-full -translate-x-1/2" style={{ aspectRatio: "720 / 468" }}>
      <i className="absolute inset-0 bg-[length:100%_100%]" style={{ backgroundImage: roomUrl("studio-night") }} />
      {/* Levels on the two screens. */}
      {[24.6, 36.2].map((left, k) => <span key={left} className="absolute top-[45.500%] flex h-[10.5%] w-[11%] items-end gap-[4%] overflow-hidden" style={{ left: `${left}%` }}>{range(8).map((i) => <i key={i} className="ms-eq block h-full flex-1 origin-bottom" style={{ background: LIGHT[(i + k) % 5], animationDuration: `${2.6 + ((i * 7 + k * 3) % 5) * 0.55}s` }} />)}</span>)}
      {range(22).map((i) => <i key={i} className="ms-softlight absolute block h-[0.9%] w-[0.6%] rounded-full" style={{ left: `${24 + i * 2.45}%`, top: `${61.500 + (i % 3) * 1.7}%`, background: LIGHT[i % 5], boxShadow: `0 0 0.5rem ${LIGHT[i % 5]}`, animationDelay: `${-(i * 0.77) % 6}s` }} />)}
      {range(8).map((i) => <i key={i} className="ms-softlight absolute block h-[0.9%] w-[0.6%] rounded-full" style={{ left: `${5.500 + (i % 4) * 1.9}%`, top: `${[43.500, 69][i >> 2]}%`, background: LIGHT[(i + 2) % 5], animationDelay: `${-(i * 1.3) % 6}s` }} />)}
    </div>
    <i className="absolute inset-0 mix-blend-soft-light transition-colors duration-700" style={{ background: hot }} />
    <i className={`absolute inset-0 ${dim}`} />
  </div>
);

/* ---------- The desk ---------- */

function Desk({ game, setGame, copy, c, x, locale, onClose }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; c: P4Copy["studio"]; x: P4ExtraCopy["studio"]; locale: Locale; onClose: () => void }) {
  const { play } = useSfx();
  const words = getRoadCopy(locale);
  const [step, setStep] = useState<Step>("genre");
  const [genre, setGenre] = useState<SongStyle | null>(null), [theme, setTheme] = useState<SongTheme | null>(null), [demo, setDemo] = useState<number | null>(null);
  const [voices, setVoices] = useState<string[]>([]), [killing, setKilling] = useState<KillingStyle | null>(null), [budget, setBudget] = useState<SongBudget>("full");
  const seeds = useMemo(() => (genre && theme ? demoSeeds(game, genre, theme) : []), [game, genre, theme]);
  const few = game.trainees.length < 3, cost = songCost(game, budget), poor = game.money < cost, n = STEPS.indexOf(step);
  const filled: Record<Step, boolean> = { genre: genre !== null, theme: theme !== null, demo: demo !== null, voices: voices.length === 3 && killing !== null, budget: true };
  const to = (s: Step) => { setStep(s); play("click"); };
  const cast = [...voices.flatMap((id) => game.trainees.filter((t) => t.id === id)), ...game.trainees.filter((t) => !voices.includes(t.id))].slice(0, 7);
  const look = genre ? COVER_LOOK[genre][theme ?? "night"] : null;

  const pickVoice = (t: Trainee) => {
    play("tick");
    const next = voices.includes(t.id) ? voices.filter((id) => id !== t.id) : voices.length < 3 ? [...voices, t.id] : [...voices.slice(0, 2), t.id];
    setVoices(next);
    const star = game.trainees.find((v) => v.id === next[2]);
    // The style of the killing part follows whoever has it; the player can still change it.
    if (star && star.id !== voices[2]) setKilling(KILLING_OF[ATTRS.reduce((a, b) => (star.attrs[b] > star.attrs[a] ? b : a))]);
    if (!star) setKilling(null);
  };
  const start = () => {
    if (!genre || !theme || demo === null || !killing || voices.length !== 3) return;
    play("stamp");
    setGame(startSong(game, { genre, theme, killing, seed: seeds[demo], voices: [voices[0], voices[1], voices[2]], budget }));
  };
  const said: Record<Step, string | null> = {
    genre: genre && copy.songs[genre], theme: theme && words.themes[theme].name, demo: demo === null ? null : c.demo(demo + 1),
    voices: voices.length ? voices.map((id) => shortName(game.trainees.find((t) => t.id === id)?.name ?? "")).join(", ") : null, budget: step === "budget" ? c.budget[budget].name : null,
  };

  return (
    <>
      <Room hot={look?.b ?? "#8a4bd0"} dim="bg-[linear-gradient(rgba(10,4,28,0.72),rgba(10,4,28,0.4)_40%,rgba(10,4,28,0.86))]" />
      <SheetHead title={c.title} hint={step === "demo" ? c.demoHint : step === "voices" ? c.voicesHint : undefined} onClose={onClose}><CashChip money={game.money} /></SheetHead>
      <div className="relative min-h-0 flex-1 lg:grid lg:grid-cols-[1fr_19rem] lg:gap-8 lg:px-8 lg:pt-4 xl:grid-cols-[1fr_22rem]">
        <div className="relative h-full min-h-0 overflow-y-auto px-3 pb-4 pt-3 lg:px-2">
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={step} data-testid={`studio-step-${step}`} initial={{ opacity: 0, x: 34 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel, ease: EASE.out } }} exit={{ opacity: 0, x: -26, transition: { duration: DUR.exit, ease: EASE.in } }} className="lg:flex lg:min-h-full lg:flex-col lg:justify-center">
              {step === "genre" ? (
                <div className="grid gap-3 lg:grid-cols-3 lg:gap-6">
                  {STYLES.map((s) => <Tile key={s} testid={`studio-genre-${s}`} on={genre === s} onClick={() => { setGenre(s); if (s !== genre) setDemo(null); play("click"); }} art={<CoverArt genre={s} theme={theme ?? (s === "ballad" ? "home" : s === "dance" ? "night" : "dare")} />}
                    title={copy.songs[s]} text={copy.songAttrs[s]} icons={SONG_ATTRS[s].map((a) => { const Icon = ATTR_ICONS[a]; return <Icon key={a} size={20} />; })} tall />)}
                </div>
              ) : step === "theme" && genre ? (
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
                  {SONG_THEMES.map((t) => <Tile key={t} testid={`studio-theme-${t}`} on={theme === t} onClick={() => { setTheme(t); if (t !== theme) setDemo(null); play("click"); }} art={<CoverArt genre={genre} theme={t} />}
                    title={words.themes[t].name} text={`“${songSheet(locale, genre, t, "voice").title}”`} more={words.themes[t].hint} column />)}
                </div>
              ) : step === "demo" && genre && theme ? <Demos genre={genre} theme={theme} seeds={seeds} picked={demo} onPick={(i) => { setDemo(i); play("click"); }} c={c} x={x} />
                : step === "voices" ? <Voices game={game} voices={voices} killing={killing} onVoice={pickVoice} onKilling={(k) => { setKilling(k); play("click"); }} c={c} words={words} genre={genre!} few={few} last={genre && theme && killing ? songSheet(locale, genre, theme, killing).chorus[3] : null} />
                  : (
                    <div className="grid gap-3 lg:grid-cols-3 lg:gap-6">
                      {/* What the story changed in this recording (the studio Vanta took). */}
                      {nextSongNotes(game, locale).length ? <p data-testid="studio-notes" className="flex flex-wrap gap-2 text-sm font-bold lg:col-span-3 lg:text-base">{nextSongNotes(game, locale).map((n) => <span key={n} className="rounded-full bg-[#ffe9a3] px-3 py-1 text-[#4a3000]">{n}</span>)}</p> : null}
                      {SONG_BUDGETS.map((b, i) => (
                        <button key={b} type="button" data-testid={`studio-budget-${b}`} aria-pressed={budget === b} onClick={() => { setBudget(b); play("click"); }}
                          className={`relative flex min-h-[7.4rem] items-center gap-3 overflow-hidden rounded-2xl border-[3px] bg-[#1c0f36]/95 p-3 text-left transition-transform hover:-translate-y-1 lg:flex-col lg:items-stretch lg:p-5 ${budget === b ? "border-[#ffe27a] shadow-[0_0_2rem_rgba(255,226,122,0.4)]" : "border-white/35"}`}>
                          <Reels n={i + 1} on={budget === b} />
                          <span className="min-w-0 flex-1"><b className="block font-display text-xl font-normal leading-tight text-white lg:text-3xl">{c.budget[b].name}</b><span className="block text-sm leading-snug text-zinc-200 lg:mt-1 lg:text-lg">{c.budget[b].hint}</span>
                            <span className="mt-2 flex flex-wrap gap-1.5 text-sm font-extrabold lg:mt-4 lg:text-base"><i className={`rounded-full px-2.5 py-1 not-italic ${game.money < songCost(game, b) ? "bg-[#ffd3e4] text-[#7a0f42]" : "bg-[#ffe9a3] text-[#4a3000]"}`}>{formatWon(songCost(game, b), locale)}</i><i className="rounded-full bg-[#d9f2ff] px-2.5 py-1 not-italic text-[#0a4460]">{c.days(songDays(game, b))}</i>{SONG[b].points ? <i className="rounded-full bg-[#c9f7dc] px-2.5 py-1 not-italic text-[#0c4a2a]">{x.plus(SONG[b].points)}</i> : null}</span></span>
                        </button>
                      ))}
                    </div>
                  )}
            </m.div>
          </AnimatePresence>
        </div>
        {/* The single so far. */}
        <aside className="hidden min-h-0 flex-col items-center justify-center gap-4 lg:flex">
          <div className="relative w-full max-w-[20rem] rotate-2"><span aria-hidden="true" className={`absolute inset-y-[4%] -right-[16%] aspect-square rounded-full border-4 border-[#0c0618] bg-[repeating-radial-gradient(circle,#1c1328_0_3px,#33264a_3px_7px)] ${genre ? "ms-spinslow" : "opacity-50"}`}><i className="absolute inset-[36%] rounded-full" style={{ background: look?.hot ?? "#6b5a86" }} /></span>
            {genre ? <SingleCover genre={genre} theme={theme ?? "night"} title={theme ? songSheet(locale, genre, theme, "voice").title : "..."} group={roadOf(game).groupName ?? "?"} faces={cast.map((t) => faceOf(t.look))} className="relative rounded-md shadow-[0_1rem_2.4rem_rgba(0,0,0,0.6)]" />
              : <span className="relative grid aspect-square w-full place-items-center rounded-md border-4 border-dashed border-white/50 bg-[#1c0f36] font-display text-8xl text-white/60">?</span>}
          </div>
          <span className="rounded-full bg-black/60 px-4 py-1 text-base font-semibold text-zinc-100">{x.preview}</span>
          {genre && theme ? <p className="max-w-[20rem] text-balance text-center text-lg leading-snug text-[#ffe9a3]">{songSheet(locale, genre, theme, "voice").mood}</p> : null}
        </aside>
      </div>

      {/* The mixing desk: one channel for each decision. */}
      <div className="relative z-10 shrink-0 border-t-4 border-[#0c0618] bg-[linear-gradient(#4a3f63,#2c2342_22%,#1d1631)] px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-1rem_2.4rem_rgba(0,0,0,0.55)] lg:flex lg:items-center lg:gap-8 lg:px-8 lg:pb-5 lg:pt-4">
        <ol aria-label={x.desk} className="grid flex-1 grid-cols-5 gap-1.5 lg:gap-3">
          {STEPS.map((s, i) => {
            const open = i <= n || STEPS.slice(0, i).every((k) => filled[k]), on = s === step, set = said[s] !== null && filled[s];
            return (
              <li key={s}>
                <button type="button" data-testid={`studio-channel-${s}`} disabled={!open} aria-current={on ? "step" : undefined} onClick={() => to(s)}
                  className={`flex w-full min-w-0 flex-col items-center gap-1 rounded-xl border-2 px-0.5 py-1.5 transition-colors lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 ${on ? "border-[#ffe27a] bg-[#3b2d5e]" : "border-[#0c0618] bg-[#241b3b] enabled:hover:bg-[#33274f]"} disabled:opacity-60`}>
                  <span aria-hidden="true" className="relative block h-9 w-6 shrink-0 rounded bg-[#0c0618] lg:h-14 lg:w-8"><i className="absolute inset-y-1 left-1/2 w-0.5 -translate-x-1/2 bg-white/25" /><i className="absolute inset-x-0.5 block h-2 rounded-sm border border-[#0c0618] transition-[bottom] duration-300 lg:h-3" style={{ bottom: set ? "68%" : on ? "38%" : "8%", background: set || on ? LIGHT[i] : "#8a7fa3" }} /></span>
                  <span className="min-w-0 max-w-full lg:text-left"><b className="block text-[0.66rem] font-extrabold leading-tight tracking-tight text-white lg:truncate lg:text-base lg:tracking-normal">{c.steps[s]}</b><span className="hidden truncate text-sm leading-tight text-[#ffe9a3] lg:block">{said[s] ?? "\u00a0"}</span></span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-2.5 flex items-center gap-2.5 lg:mt-0 lg:w-[23rem]">
          {genre ? <SingleCover genre={genre} theme={theme ?? "night"} title={theme ? songSheet(locale, genre, theme, "voice").title : "..."} group={roadOf(game).groupName ?? "?"} faces={cast.map((t) => faceOf(t.look))} className="w-14 shrink-0 rounded lg:hidden" /> : null}
          {n > 0 ? <button type="button" data-testid="studio-back" onClick={() => to(STEPS[n - 1])} className="min-h-14 shrink-0 rounded-full border-2 border-white/60 bg-black/50 px-5 text-base font-bold text-white hover:bg-black/80">{c.back}</button> : null}
          {step === "budget" ? <button type="button" data-testid="studio-start" disabled={poor || few} onClick={start} className={`${PINK} min-w-0 flex-1`}><span aria-hidden="true" className="ms-reclight h-3 w-3 shrink-0 rounded-full bg-current" />{few ? c.fewPeople : poor ? c.poor : c.start}</button>
            : <button type="button" data-testid="studio-next" disabled={!filled[step] || few} onClick={() => to(STEPS[n + 1])} className={`${PINK} min-w-0 flex-1`}>{few ? c.fewPeople : c.next}</button>}
        </div>
      </div>
    </>
  );
}

/** A choice with a piece of its cover. `column`: picture over text, two by two on the phone. */
const Tile = ({ testid, on, onClick, art, title, text, more, icons, tall, column }: { testid: string; on: boolean; onClick: () => void; art: ReactNode; title: string; text: string; more?: string; icons?: ReactNode; tall?: boolean; column?: boolean }) => (
  <button type="button" data-testid={testid} aria-pressed={on} onClick={onClick}
    className={`group relative flex overflow-hidden rounded-2xl border-[3px] bg-[#1c0f36] text-left shadow-[0_0.9rem_2rem_rgba(4,0,16,0.6)] transition-transform hover:-translate-y-1 lg:flex-col ${column ? "flex-col" : "items-stretch"} ${on ? "border-[#ffe27a] shadow-[0_0_2rem_rgba(255,226,122,0.45)]" : "border-white/70"}`}>
    <span className={`relative block shrink-0 overflow-hidden ${column ? "aspect-[4/3.1] w-full lg:aspect-square" : "w-[42%] lg:aspect-square lg:w-full"} ${tall ? "min-h-[9.4rem]" : ""}`}><span className="absolute inset-0 grid place-items-center transition-transform duration-500 [&>svg]:h-full [&>svg]:w-full [&>svg]:object-cover group-hover:scale-110">{art}</span>{on ? <span className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#ffe27a] text-[#3a2400] lg:h-10 lg:w-10"><IconCheck size={20} strokeWidth={3.400} /></span> : null}</span>
    <span className="flex min-w-0 flex-1 flex-col justify-center p-2.5 lg:p-4">
      <b className={`font-display font-normal leading-tight text-white ${tall ? "text-3xl lg:text-4xl" : "text-lg lg:text-2xl"}`}>{title}</b>
      <span className="mt-0.5 block text-sm font-semibold leading-snug text-[#ffe9a3] lg:text-base">{text}</span>
      {more ? <span className="mt-1 block text-xs leading-snug text-zinc-200 lg:text-base">{more}</span> : null}
      {icons ? <span className="mt-2 flex gap-2 text-[#ffb8d8]">{icons}</span> : null}
    </span>
  </button>
);

/** Two reels of tape that turn; more reels for more money. */
const Reels = ({ n, on }: { n: number; on: boolean }) => (
  <span aria-hidden="true" className="relative block h-20 w-24 shrink-0 lg:h-36 lg:w-full">
    <svg viewBox="0 0 200 130" className="h-full w-full" strokeLinejoin="round"><path d="M10 14H190V122H10Z" fill="#3b2d5e" stroke="#0c0618" strokeWidth="6" /><path d="M34 98H166" stroke="#0c0618" strokeWidth="5" />
      {(n === 1 ? [100] : n === 2 ? [62, 138] : [46, 100, 154]).map((cx, i) => <g key={cx}><circle cx={cx} cy="60" r={n === 3 ? 25 : 33} fill={LIGHT[i + 1]} stroke="#0c0618" strokeWidth="5" /><g className={on ? "ms-spinslow" : ""} style={{ transformOrigin: `${cx}px 60px` }}>{range(3).map((k) => <circle key={k} cx={cx + 14 * Math.cos(k * 2.094)} cy={60 + 14 * Math.sin(k * 2.094)} r="6" fill="#0c0618" />)}</g><circle cx={cx} cy="60" r="4" fill="#fff" /></g>)}
      <circle cx="100" cy="110" r="5" fill={on ? "#ff3b4e" : "#6b5a86"} /></svg>
  </span>
);

/* ---------- The demo, by ear ---------- */

function Demos({ genre, theme, seeds, picked, onPick, c, x }: { genre: SongStyle; theme: SongTheme; seeds: number[]; picked: number | null; onPick: (n: number) => void; c: P4Copy["studio"]; x: P4ExtraCopy["studio"] }) {
  const { muted, volume } = useSfx();
  const [on, setOn] = useState<number | null>(null);
  const handle = useRef<ReturnType<typeof playDemo> | null>(null), needles = useRef<(HTMLElement | null)[]>([]);
  const stop = useCallback(() => { handle.current?.stop(); handle.current = null; setOn(null); }, []);
  useEffect(() => () => { handle.current?.stop(); }, []);
  useEffect(() => { const hide = () => { if (document.hidden) stop(); }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, [stop]);
  const listen = (i: number) => {
    const again = on === i;
    stop();
    if (again) return;
    handle.current = playDemo(genre, seeds[i], { muted, volume, onEnd: () => { handle.current = null; setOn(null); } });
    setOn(i);
  };
  useEffect(() => {
    if (on === null) return;
    let id = 0;
    const tick = () => { const el = needles.current[on]; if (el && handle.current) el.style.transform = `translateX(${(handle.current.progress() * 100).toFixed(2)}%)`; id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [on]);
  const look = COVER_LOOK[genre][theme];
  return (
    <ul className="grid gap-3 lg:gap-5">
      {seeds.map((seed, i) => {
        const song = buildSong(genre, seed), chorus = song.sections.find((s) => s.id === "chorus")!, playing = on === i, chosen = picked === i;
        // Every bar is the strength of the music in that slice of the chorus, so each demo has its own drawing.
        const BARS = 44, step = (chorus.end - chorus.start) / BARS, bars = range(BARS).map((k) => song.cues.reduce((h, q) => { const d = Math.abs(q.t - (chorus.start + (k + 0.5) * step)); return d < step ? Math.max(h, q.strength * (1 - d / step) + (q.pitch ? (q.pitch % 12) / 40 : 0)) : h; }, 0.14 + ((seed >> (k % 11)) & 1) * 0.12));
        const wave = (fill: string) => <svg viewBox={`0 0 ${BARS * 10} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">{bars.map((h, k) => <rect key={k} x={k * 10 + 2} y={50 - h * 46} width="6" height={h * 92} rx="3" fill={fill} />)}</svg>;
        return (
          <li key={seed} className={`flex flex-wrap items-center gap-2.5 rounded-2xl border-[3px] bg-[#1c0f36]/95 p-2.5 lg:flex-nowrap lg:gap-5 lg:p-4 ${chosen ? "border-[#ffe27a] shadow-[0_0_2rem_rgba(255,226,122,0.4)]" : "border-white/45"}`}>
            <button type="button" data-testid={`studio-listen-${i}`} aria-pressed={playing} aria-label={`${playing ? c.stop : c.listen}: ${c.demo(i + 1)}`} onClick={() => listen(i)} className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-full border-[3px] border-white text-white lg:h-[4.6rem] lg:w-[4.6rem] ${playing ? "bg-[#e01b74]" : "bg-[#6a2bd0] hover:bg-[#7d3fe6]"}`}>
              {playing ? <i aria-hidden="true" className="ms-echo absolute left-1/2 top-1/2 aspect-square w-[170%] rounded-full border-[3px] border-[#ff8fc0]" /> : null}
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7" fill="currentColor">{playing ? <path d="M6 5h4v14H6ZM14 5h4v14h-4Z" /> : <path d="M7 4l13 8-13 8Z" />}</svg>
            </button>
            <span className="relative block h-14 min-w-0 flex-1 overflow-hidden rounded-xl bg-[#0c0618] lg:h-20" aria-hidden="true">
              <span className={`absolute inset-x-2 inset-y-1.5 ${playing ? "ms-wavebeat" : ""}`} style={{ animationDuration: `${song.beat}s` }}>{wave(playing || chosen ? look.c : "#8d7fb5")}</span>
              {playing ? <span ref={(el) => { needles.current[i] = el; }} className="absolute inset-y-0 left-0 block w-full"><i className="absolute inset-y-0 left-0 w-[3px] bg-white shadow-[0_0_0.8rem_#fff]" /></span> : null}
            </span>
            <button type="button" data-testid={`studio-demo-${i}`} aria-pressed={chosen} onClick={() => onPick(i)} className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 text-left lg:min-h-[4.6rem] lg:w-[14rem] ${chosen ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white/15 text-white hover:bg-white/25"}`}><span><b className="block font-display text-xl font-normal leading-tight lg:text-2xl">{c.demo(i + 1)}</b><span className="block text-xs font-semibold lg:text-sm">{x.bpm(song.bpm)}</span></span>{chosen ? <IconCheck size={26} strokeWidth={3.200} /> : <i aria-hidden="true" className="h-6 w-6 rounded-full border-[3px] border-current" />}</button>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- The voices ---------- */

function Voices({ game, voices, killing, onVoice, onKilling, c, words, genre, few, last }: { game: GameState; voices: string[]; killing: KillingStyle | null; onVoice: (t: Trainee) => void; onKilling: (k: KillingStyle) => void; c: P4Copy["studio"]; words: ReturnType<typeof getRoadCopy>; genre: SongStyle; few: boolean; last: string | null }) {
  const [a, b] = SONG_ATTRS[genre], A = ATTR_ICONS[a], B = ATTR_ICONS[b];
  return (
    <div className="grid gap-3 lg:gap-5">
      {/* Three microphones. */}
      <ol className="grid grid-cols-3 gap-2 lg:gap-5">
        {c.voices.map((part, i) => {
          const t = game.trainees.find((v) => v.id === voices[i]), star = i === 2;
          return (
            <li key={part} className={`relative overflow-hidden rounded-2xl border-[3px] ${t ? (star ? "border-[#ffe27a]" : "border-white") : "border-dashed border-white/50"} bg-[linear-gradient(#2a1a52,#4a2a86)]`}>
              <span className="relative block h-28 overflow-hidden [container-type:size] lg:h-44">
                <i aria-hidden="true" className={`absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(255,240,190,0.65),transparent)] ${t ? "" : "opacity-25"}`} />
                {t ? <m.span key={t.id} initial={{ y: "40%", opacity: 0 }} animate={{ y: 0, opacity: 1, transition: SPRING.pop }} className="absolute inset-0"><Person face={faceOf(t.look)} expression={star ? "excited" : "happy"} y={50} half="21cqh" move="ms-live-sing" /></m.span> : null}
                <svg viewBox="0 0 60 120" aria-hidden="true" className="absolute bottom-0 right-[8%] h-[62%]" strokeLinejoin="round"><path d="M30 46v74" stroke="#0c0618" strokeWidth="9" /><path d="M30 46v74" stroke="#a79cc4" strokeWidth="4" /><rect x="17" y="4" width="26" height="42" rx="13" fill={star ? "#ffe27a" : "#e4dcf6"} stroke="#0c0618" strokeWidth="5" /><path d="M20 20h20M20 30h20" stroke="#0c0618" strokeWidth="3" /></svg>
              </span>
              <span className={`block px-1 py-1.5 text-center ${star ? "bg-[#ffe27a] text-[#3a2400]" : "bg-[#0c0618] text-white"}`}><b className="block text-xs font-extrabold leading-tight lg:text-base">{part}</b><span className="block truncate text-xs leading-tight lg:text-base">{t ? shortName(t.name) : "—"}</span></span>
            </li>
          );
        })}
      </ol>
      <ul className="grid grid-cols-5 gap-1.5 lg:grid-cols-9 lg:gap-3">
        {game.trainees.map((t) => {
          const i = voices.indexOf(t.id);
          return (
            <li key={t.id}><button type="button" data-testid={`studio-voice-${t.id}`} aria-pressed={i >= 0} aria-label={`${t.name}${i >= 0 ? `: ${c.voices[i]}` : ""}`} disabled={few} onClick={() => onVoice(t)}
              className={`relative block w-full overflow-hidden rounded-xl border-[3px] bg-[linear-gradient(#ffd3e6,#ff9fca)] pb-0 text-center ${i === 2 ? "border-[#ffe27a]" : i >= 0 ? "border-white" : "border-transparent"}`}>
              <span className="relative block aspect-square overflow-hidden [container-type:size]"><Person face={faceOf(t.look)} expression={expressionOf(t)} y={52} half="25cqh" /></span>
              <span className="block bg-[#1c0f36] px-0.5 py-1 text-white"><b className="block truncate text-[0.7rem] leading-tight lg:text-sm">{shortName(t.name)}</b><span className="mt-0.5 flex items-center justify-center gap-1 text-[0.68rem] font-bold tabular-nums leading-none text-[#ffc9de] lg:text-xs"><A size={12} duo={false} />{Math.round(t.attrs[a])}<B size={12} duo={false} />{Math.round(t.attrs[b])}</span></span>
              {i >= 0 ? <span aria-hidden="true" className={`absolute right-0.5 top-0.5 grid h-6 w-6 place-items-center rounded-full font-display text-sm ${i === 2 ? "bg-[#ffe27a] text-[#3a2400]" : "bg-[#0c0618] text-white"}`}>{i + 1}</span> : null}
            </button></li>
          );
        })}
      </ul>
      <fieldset disabled={voices.length < 3} className="rounded-2xl border-[3px] border-white/35 bg-[#1c0f36]/95 p-2.5 transition-opacity disabled:opacity-55 lg:p-4">
        <legend className="ml-2 rounded-full bg-[#ffe27a] px-3 py-0.5 text-sm font-extrabold text-[#3a2400] lg:text-base">{c.killing}</legend>
        <div className="grid grid-cols-3 gap-2 lg:gap-4">{KILLING_STYLES.map((k) => <button key={k} type="button" data-testid={`studio-killing-${k}`} aria-pressed={killing === k} onClick={() => onKilling(k)} className={`min-h-14 rounded-xl px-1.5 py-2 text-center ${killing === k ? "bg-[#ffe27a] text-[#3a2400]" : "bg-white/15 text-white enabled:hover:bg-white/25"}`}><b className="block text-[0.92rem] font-extrabold leading-tight lg:text-lg">{words.killing[k].name}</b><span className="block text-[0.7rem] leading-tight lg:text-sm">{words.killing[k].hint}</span></button>)}</div>
        {last ? <p className="mt-2.5 text-center font-display text-lg leading-tight text-[#ffe9a3] lg:text-2xl">“{last}”</p> : null}
      </fieldset>
    </div>
  );
}

/* ---------- Recording, ready, out ---------- */

function Made({ game, setGame, song, at, c, x, locale, onClose, onOpen }: { game: GameState; setGame: (g: GameState) => void; song: GroupSong; at: "studio" | "free" | "recording" | "ready" | "out"; c: P4Copy["studio"]; x: P4ExtraCopy["studio"]; locale: Locale; onClose: () => void; onOpen: (s: Sheet | null) => void }) {
  const { play } = useSfx();
  const p = getP4Copy(locale), sheet = songSheet(locale, song.genre, song.theme, song.killing), look = COVER_LOOK[song.genre][song.theme], group = roadOf(game).groupName;
  const left = Math.max(0, song.readyDay - game.day), all = Math.max(1, song.readyDay - song.startDay), rec = at === "recording", singers = song.cast.slice(0, 3);
  const booth = getRoadWindows(locale).booth[song.killing], lines = [0, 1].flatMap((n) => singers.map((t, i) => [shortName(t.name), booth[SONG_ROLES[i]][n]] as const));
  const release = () => {
    play("fanfare");
    if (!group) { onOpen({ id: "groupName" }); return; }
    // The first stage: ScreenRouter shows it, and road.ts writes the result when it ends.
    onOpen(null);
    setGame({ ...game, step: "song-stage" });
  };
  const cover = <SingleCover genre={song.genre} theme={song.theme} title={sheet.title} group={group ?? "?"} faces={song.cast.map((t) => t.face)} className="relative rounded-md shadow-[0_1rem_2.4rem_rgba(0,0,0,0.65)]" />;
  return (
    <>
      <Room hot={look.b} dim={rec ? "bg-[linear-gradient(rgba(10,4,28,0.6),rgba(10,4,28,0.15)_35%,rgba(10,4,28,0.9))]" : "bg-[radial-gradient(60%_60%_at_50%_45%,rgba(255,220,150,0.35),transparent),linear-gradient(rgba(10,4,28,0.72),rgba(10,4,28,0.45)_45%,rgba(10,4,28,0.92))]"} />
      <SheetHead title={c.title} hint={`${p.road.songSteps[at]} · “${sheet.title}”`} onClose={onClose}>{rec ? <span className="flex h-11 shrink-0 items-center gap-2 rounded-xl border-2 border-[#ff8a94] bg-[#b3122a] px-3 text-sm font-extrabold text-white shadow-[0_0_1.6rem_rgba(255,59,78,0.7)] lg:h-12 lg:px-5 lg:text-lg"><i aria-hidden="true" className="ms-reclight h-3 w-3 rounded-full bg-white" />{x.onAir}</span> : null}</SheetHead>
      {rec ? (
        <div data-testid="studio-recording" className="relative flex min-h-0 flex-1 flex-col">
          {/* Behind the glass: the three of them at the microphone. */}
          <div className="relative min-h-0 flex-1">
            <div className="absolute inset-x-3 bottom-0 top-3 overflow-hidden rounded-t-[1.4rem] border-[5px] border-b-0 border-[#1d1631] shadow-[inset_0_0_3rem_rgba(0,0,0,0.6)] [container-type:size] lg:inset-x-[16%] lg:border-[8px] lg:border-b-0">
              <i aria-hidden="true" className="absolute inset-0 opacity-90" style={{ background: `radial-gradient(70% 70% at 50% 20%, ${look.c}, ${look.b} 55%, ${look.a})` }} />
              <i aria-hidden="true" className="absolute inset-0 bg-[repeating-conic-gradient(rgba(255,255,255,0.12)_0_25%,rgba(0,0,0,0.1)_0_50%)] bg-[length:3.6rem_3.6rem] lg:bg-[length:5rem_5rem]" />
              {singers.slice(0, 2).map((t, i) => <Person key={t.id} face={t.face} expression="happy" x={i ? 79 : 21} y={30} half="min(14.500cqh, 21cqw)" loose move="ms-live-sing" name={t.name} />)}
              {/* The low wall of the booth: the two in the back are behind it. */}
              <i aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[34%] border-t-[6px] border-[#1d1631] bg-[repeating-linear-gradient(90deg,#6b4a3a_0_2.2rem,#5a3c30_2.2rem_4.4rem)] shadow-[0_-0.6rem_1.4rem_rgba(0,0,0,0.4)]" />
              {singers[2] ? <Person face={singers[2].face} expression="excited" y={54} half="min(16cqh, 17cqw)" move="ms-live-sing" name={singers[2].name} /> : null}
              <svg viewBox="0 0 120 300" aria-hidden="true" className="absolute bottom-0 left-1/2 h-[33%] -translate-x-1/2 lg:h-[44%]" strokeLinejoin="round"><path d="M60 60V300" stroke="#0c0618" strokeWidth="16" /><path d="M60 60V300" stroke="#a79cc4" strokeWidth="7" /><circle cx="60" cy="52" r="46" fill="none" stroke="#0c0618" strokeWidth="9" /><circle cx="60" cy="52" r="46" fill="#ffffff22" stroke="#e4dcf6" strokeWidth="4" /><rect x="38" y="12" width="44" height="78" rx="20" fill="#ffd86b" stroke="#0c0618" strokeWidth="7" /><path d="M42 36h36M42 52h36M42 68h36" stroke="#0c0618" strokeWidth="4" /></svg>
              {range(6).map((i) => <svg key={i} viewBox="0 0 24 30" aria-hidden="true" className="ms-floatup absolute w-6 lg:w-10" style={{ left: `${10 + i * 15}%`, bottom: `${28 + (i % 3) * 12}%`, animationDelay: `${-i * 0.55}s` }}><path d="M8 24V5l12-3v18" fill="none" stroke="#fff" strokeWidth="3" /><circle cx="5" cy="24" r="4" fill={look.hot} stroke="#fff" strokeWidth="1.500" /><circle cx="17" cy="20" r="4" fill={look.hot} stroke="#fff" strokeWidth="1.500" /></svg>)}
              <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.22)_36%,transparent_43%,transparent_60%,rgba(255,255,255,0.12)_64%,transparent_70%)]" />
              <Said testId="studio-said" lines={lines} start={game.day} className="absolute inset-x-3 top-3 z-[2] flex justify-center lg:inset-x-[18%] lg:top-5" />
            </div>
          </div>
          <div className="relative z-10 flex shrink-0 flex-col items-center gap-3 border-t-4 border-[#0c0618] bg-[linear-gradient(#4a3f63,#2c2342_18%,#1d1631)] px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 lg:flex-row lg:gap-8 lg:px-[16%] lg:pb-7 lg:pt-6">
            <div className="flex w-full items-center gap-4 lg:contents"><span className="block w-24 shrink-0 -rotate-3 lg:w-40">{cover}</span>
              <div className="min-w-0 flex-1">
                <b data-testid="studio-days" className="block font-display text-3xl font-normal leading-tight text-white lg:text-5xl">{c.recording(left)}</b>
                <span className="mt-1 block text-sm leading-snug text-[#ffe9a3] lg:text-xl">“{sheet.chorus[0]} {sheet.chorus[1]}”</span>
              </div></div>
            <Tape value={1 - left / all} hot={look.c} />
          </div>
        </div>
      ) : (
        <div data-testid={at === "ready" ? "studio-ready" : "studio-out"} className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 lg:flex lg:items-center lg:justify-center lg:gap-[12vw] lg:overflow-hidden">
          <m.div initial={{ opacity: 0, y: -60, rotate: -14 }} animate={{ opacity: 1, y: 0, rotate: -3, transition: SPRING.modal }} className="relative mx-auto mt-3 w-[min(66vw,36dvh)] lg:mx-0 lg:mt-0 lg:w-[min(32vw,56dvh)]">
            <span aria-hidden="true" className="absolute inset-[-30%] rounded-full bg-[radial-gradient(closest-side,rgba(255,226,122,0.5),transparent)]" />
            <span aria-hidden="true" className="ms-spinslow absolute inset-y-[3%] -right-[26%] aspect-square rounded-full border-4 border-[#0c0618] bg-[repeating-radial-gradient(circle,#1c1328_0_3px,#33264a_3px_7px)]"><i className="absolute inset-[34%] rounded-full" style={{ background: look.hot }} /><i className="absolute left-1/2 top-[14%] h-3 w-3 rounded-full bg-white/70" /></span>{cover}
          </m.div>
          <div className="mx-auto mt-6 max-w-[34rem] text-center lg:mx-0 lg:mt-0 lg:text-left">
            <h3 className="text-balance font-display text-[2.1rem] font-normal leading-[1.05] text-white lg:text-6xl">{at === "ready" ? c.ready : sheet.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-[#fff0c4] lg:text-xl">{sheet.chorus.slice(0, 3).map((l) => <span key={l} className="block">{l}</span>)}<b className="mt-1 block font-display text-xl font-normal text-[#ffe27a] lg:text-3xl">{sheet.chorus[3]}</b></p>
            {at === "ready" ? (
              <div className="mt-5 lg:mt-8">
                <button type="button" data-testid="song-release" onClick={release} className={`${PINK} w-full max-w-[24rem] lg:min-h-16 lg:text-2xl`}>{c.release}</button>
                {group ? null : <p className="mt-2.5 text-sm font-semibold text-[#ffd86b] lg:text-lg">{c.needName}</p>}
              </div>
            ) : song.out ? (
              <dl className="mt-5 grid grid-cols-3 gap-2 text-white lg:mt-8 lg:gap-4">
                <div className="rounded-2xl border-2 border-white/40 bg-[#1c0f36]/90 px-2 py-3 text-center"><dt className="text-xs text-zinc-200 lg:text-base">{x.score}</dt><dd className="mt-1 flex items-center justify-center gap-1.5 font-display text-2xl lg:text-4xl">{song.out.score}<RankTag rank={song.out.grade} /></dd></div>
                <div className="rounded-2xl border-2 border-white/40 bg-[#1c0f36]/90 px-2 py-3 text-center"><dt className="text-xs text-zinc-200 lg:text-base">{x.week}</dt><dd className="mt-1 font-display text-2xl text-[#ffe27a] lg:text-4xl">#{song.out.chart}</dd></div>
                <div className="rounded-2xl border-2 border-white/40 bg-[#1c0f36]/90 px-2 py-3 text-center"><dt className="text-xs text-zinc-200 lg:text-base">{x.every}</dt><dd className="mt-1 font-display text-2xl text-[#a6ffcb] lg:text-4xl">{formatWon(song.out.royalty, locale)}</dd></div>
              </dl>
            ) : null}
          </div>
          {at === "ready" ? <Confetti light originY={40} /> : null}
        </div>
      )}
    </>
  );
}

/** The tape: how much of the song is already on it. */
const Tape = ({ value, hot }: { value: number; hot: string }) => (
  <span aria-hidden="true" className="relative block h-12 w-full rounded-xl border-[3px] border-[#0c0618] bg-[#0c0618] lg:h-20 lg:w-[34%]">
    <span className="absolute inset-1 overflow-hidden rounded-lg bg-[#2a1f45]"><span className="absolute inset-0 flex items-center gap-[1.2%] px-[1%]">{range(38).map((i) => <i key={i} className={i / 38 < value ? "ms-eq block flex-1 rounded-full" : "block flex-1 rounded-full bg-white/20"} style={{ height: i / 38 < value ? `${34 + ((i * 37) % 60)}%` : "12%", background: i / 38 < value ? hot : undefined, transformOrigin: "50% 50%", animationDuration: `${3 + (i % 5) * 0.5}s` }} />)}</span></span>
    <i className="absolute -inset-y-1.5 w-1 rounded bg-white shadow-[0_0_0.8rem_#fff]" style={{ left: `${2 + value * 95}%` }} />
  </span>
);
