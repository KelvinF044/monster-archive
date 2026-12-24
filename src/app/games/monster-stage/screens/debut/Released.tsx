import * as m from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getLaunchCopy, launchComments, type LaunchComment } from "../../content/launch-copy";
import { songSheet } from "../../content/road-copy";
import { debutWork, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconFans, IconHeart, IconSkip } from "../../icons";
import { launchOf, RELEASE_MAX, RELEASE_PIECES } from "../../launch";
import { SPRING } from "../../motion-tokens";
import { mvOf } from "../../mv";
import { buildFilm } from "../../mv/film";
import { FILM_LOOK } from "../../mv/scene/look";
import Portrait from "../../portrait";
import { fanTones, roadOf } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { coverFaces, groupOf, single } from "../../sheets/debut/data";
import MvThumb from "../../sheets/debut/MvThumb";
import { useWide } from "../../sheets/debut/place";
import Street from "../../sheets/debut/Street";
import { Arrow } from "../../sheets/debut/ui";
import { lookOf } from "../../sheets/phone/data";
import { DebutCover } from "../../stage/SingleCover";
import { GO, GradeCard, Head, INK, Mentor, NightFrame, range, SKIP, useTurn } from "./night-parts";

/** Seconds of the climb, and when each thing arrives (ms). */
const CLIMB = 6, AT = { film: 3400, chart: 6300, grade: 7200, end: 9000 };
/** Slowly, then all at once, and it lands softly. */
const climb = (t: number) => { const v = t * t * (1.7 - 0.7 * t); return t >= 1 ? 1 : v; };
const CURVE = range(41).map((i) => [i * 5, 58 - climb(i / 40) * 52]);
/** Dark towers of the picture: x, y, columns, rows, width and height of each window, and the slope of the street. */
const TOWERS: [number, number, number, number, number, number, number][] = [[10, 96, 4, 11, 11, 12, 0.04], [250, 318, 5, 6, 9, 10, -0.05], [336, 262, 4, 6, 10, 10, -0.1], [506, 40, 4, 8, 13, 9, 0], [674, 4, 11, 4, 15, 11, -0.12], [1034, 262, 4, 8, 9, 9, 0.1], [1274, 40, 4, 12, 11, 11, -0.1]];

/** The first minutes: the song is on the biggest screen of the city, and the numbers climb. `fresh`: it has just come out. */
export default function Released({ game, locale, fresh, late, onNext }: { game: GameState; locale: Locale; fresh: boolean; /** Nobody pressed the button, and it went out all the same. */ late: boolean; onNext: () => void }) {
  const copy = getLaunchCopy(locale), c = copy.out, { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion), run = fresh && !calm;
  const { release } = launchOf(game)!, concept = debutWork(game).concept ?? "elegant", look = FILM_LOOK[concept], made = single(game, locale), old = roadOf(game).song, bSide = old?.out ? songSheet(locale, old.genre, old.theme, old.killing).title : null;
  const [step, setStep] = useState(run ? 0 : 4), [now, setNow] = useState(run ? -1 : 3), comments = useMemo(() => launchComments(locale, game), [locale, game]), line = useTurn(c.mentor.length, 5200);
  const video = mvOf(game), film = useMemo(() => buildFilm(game, locale), [locale, video?.score]); // eslint-disable-line react-hooks/exhaustive-deps -- only what was filmed matters
  const sound = useRef(play);
  useEffect(() => { sound.current = play; });

  // What arrives, one thing after the other. "Skip" jumps to the end.
  const done = step >= 4;
  useEffect(() => {
    if (done) return;
    const ids = [[1, AT.film], [2, AT.chart], [3, AT.grade], [4, AT.end]].map(([n, ms]) => window.setTimeout(() => { setStep((s) => Math.max(s, n)); if (n === 2) sound.current("stamp"); if (n === 3) sound.current("evalGood"); }, ms));
    return () => ids.forEach(window.clearTimeout);
  }, [done]);
  // The comments: quickly while the numbers climb, then like people really write.
  useEffect(() => { const id = window.setInterval(() => { if (!document.hidden) setNow((n) => n + 1); }, done ? 4200 : 950); return () => window.clearInterval(id); }, [done]);

  const next = done
    ? <button type="button" data-testid="launch-next" onClick={() => { play("click"); onNext(); }} className={`${GO} w-full`}><IconHeart size={24} duo={false} />{c.answer}<Arrow /></button>
    : <button type="button" data-testid="launch-skip" onClick={() => { play("click"); setStep(4); }} className={`${SKIP} min-h-14 w-full lg:text-lg`}><IconSkip size={20} duo={false} />{c.skip}</button>;
  const screen = (<>
    {made ? <span className="absolute inset-0 grid place-items-center" style={{ background: `radial-gradient(circle at 50% 40%, ${look.leaks[0]}, ${look.shade})` }}><i className="absolute inset-0 bg-cover opacity-30 blur-xl" /><span className="block h-[92%] [&>*]:h-full"><DebutCover concept={concept} title={made.sheet.title} group={groupOf(game)} faces={coverFaces(game)} className="h-full" /></span></span> : null}
    {step >= 1 && film ? <MvThumb film={film} /> : null}
  </>);
  const over = (
    <svg viewBox="0 0 1344 768" className="absolute inset-0 h-full w-full">
      {TOWERS.flatMap(([x, y, cols, rows, w, h, slope], k) => range(cols * rows).filter((i) => (i * 7 + k * 3) % 5 !== 1).map((i) => {
        const col = i % cols, row = Math.floor(i / cols), wx = x + col * (w + 6), wy = y + row * (h + 11) + col * (w + 6) * slope * 2;
        return <path key={`${k}-${i}`} d={`M${wx} ${wy}l${w} ${w * slope * 2}v${h}l${-w} ${-w * slope * 2}Z`} fill={["#ffe9a0", "#ffd37a", "#ffc4e6", "#fff6d0"][(i + k) % 4]} className={run ? "ms-lightup" : ""} style={run ? { animationDelay: `${0.6 + (((i * 37 + k * 53) % 97) / 97) ** 0.6 * 6}s` } : undefined} />;
      }))}
    </svg>
  );
  return (
    <NightFrame part="out" label={c.title} data-done={done ? 1 : 0} className="flex flex-col [--cut:41%] max-lg:[@media(max-height:45rem)]:[--cut:35%]">
      <Street at={wide ? [0.31, 0.43] : [0.5, 0.5]} width={wide ? 0.52 : 0.9} height={wide ? 0.6 : 0.66} glow={look.leaks[0]} screen={screen} over={over} className="absolute inset-x-0 top-0 h-[var(--cut)] lg:h-full" />
      <i aria-hidden="true" className="absolute inset-x-0 top-0 block h-24 bg-[linear-gradient(rgba(12,5,34,0.88),transparent)]" />
      <i aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-[44%] bg-[linear-gradient(90deg,transparent,rgba(12,5,34,0.82)_26%)] lg:block" />
      <Head title={made && wide ? `${c.title.replace(/[.!]$/, "")}: ${made.sheet.title}` : c.title} hint={step >= 3 && bSide ? c.bSide(bSide) : late ? copy.eve.late : undefined} />
      <Comments list={comments} now={now} still={!run && now <= 3} game={game} slots={wide ? 3 : 1} label={c.comments} className="left-3 right-3 bottom-[calc(100%-var(--cut)+0.6rem)] lg:bottom-[3%] lg:left-[2%] lg:right-auto lg:w-[56%]" />

      <div className="absolute inset-x-0 bottom-0 top-[var(--cut)] flex flex-col gap-2 border-t-[3px] border-[#160c28] bg-[linear-gradient(#2a1650,#160a32)] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:inset-y-0 lg:left-auto lg:right-[1.5%] lg:top-0 lg:w-[35%] lg:justify-end lg:gap-3 lg:border-0 lg:bg-none lg:px-0 lg:pb-4">
        <div className="flex min-h-0 flex-1 flex-col justify-start gap-2 overflow-y-auto overflow-x-hidden lg:justify-center lg:gap-3">
          <Views target={release.views} label={c.views("\u0000").replace("\u0000", "").trim()} run={run && !done} locale={locale} tint={look.leaks} />
          <div className="grid min-h-[3.9rem] shrink-0 grid-cols-2 gap-2 lg:min-h-[4.4rem] lg:gap-3">
            {step >= 2 ? <>
              <m.span data-testid="launch-chart" data-place={release.chart} initial={run ? { scale: 2.2, opacity: 0, rotate: -16 } : false} animate={{ scale: 1, opacity: 1, rotate: -2, transition: SPRING.pop }} className="flex items-center justify-center rounded-2xl border-[3px] border-[#160c28] bg-[#ffe27a] px-2 py-1 text-center font-display text-lg font-normal leading-tight text-[#2a1636] shadow-[0_0.35rem_0_#160c28] lg:text-2xl">{c.chart(release.chart)}</m.span>
              <m.span data-testid="launch-fans" initial={run ? { scale: 0.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1, transition: { ...SPRING.pop, delay: run ? 0.3 : 0 } }} className="flex items-center justify-center gap-2 rounded-2xl border-[3px] border-[#160c28] bg-[#ffd9ec] px-2 py-1 text-center text-sm font-extrabold leading-tight text-[#2a1636] shadow-[0_0.35rem_0_#160c28] lg:text-xl"><IconFans size={26} className="shrink-0" />{c.fans(release.fans.toLocaleString(locale))}</m.span>
            </> : null}
          </div>
          {step >= 3 ? <GradeCard testId="launch-grade" title={c.grade} grade={release.grade} score={release.score} calm={!run} tint={[look.ink, look.leaks[0]]} locale={locale} pieces={RELEASE_PIECES.map((id) => ({ id, name: copy.result.pieces[id], n: release.pieces[id], of: RELEASE_MAX[id] }))} /> : <Mentor key={line} className="shrink-0 pt-1">{c.mentor[line]}</Mentor>}
        </div>
        {next}
      </div>
    </NightFrame>
  );
}

/** The counter: one animation frame writes the number and draws its curve, without waking React. */
function Views({ target, label, run, locale, tint }: { target: number; label: string; run: boolean; locale: Locale; tint: [string, string] }) {
  const num = useRef<HTMLElement>(null), clip = useRef<SVGRectElement>(null), dot = useRef<SVGGElement>(null), start = useRef(0);
  useEffect(() => {
    let id = 0;
    const put = (t: number) => {
      const i = Math.min(1, Math.max(0, t)), y = 58 - climb(i) * 52;
      if (num.current) num.current.textContent = Math.round(target * climb(i)).toLocaleString(locale);
      clip.current?.setAttribute("width", String(i * 200)); dot.current?.setAttribute("transform", `translate(${i * 200} ${y})`);
    };
    if (!run) { put(1); return; }
    start.current ||= performance.now();
    const step = () => { const t = (performance.now() - start.current) / 1000 / CLIMB; put(t); if (t < 1) id = requestAnimationFrame(step); };
    step();
    return () => cancelAnimationFrame(id);
  }, [run, target, locale]);
  const line = CURVE.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y.toFixed(1)}`).join("");
  return (
    <section data-testid="launch-views" data-value={target} aria-label={`${target.toLocaleString(locale)} ${label}`} className="relative shrink-0 overflow-hidden rounded-2xl border-[3px] border-[#160c28] bg-[#241046] px-3.5 py-1.5 shadow-[0_0.6rem_1.6rem_rgba(6,0,20,0.6)] lg:rounded-3xl lg:border-4 lg:px-5 lg:py-2.5">
      <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <path d="M0 15H200M0 30H200M0 45H200" stroke="#fff" strokeOpacity="0.12" vectorEffect="non-scaling-stroke" />
        <clipPath id="ms-views"><rect ref={clip} x="0" y="-10" width={run ? 0 : 200} height="80" /></clipPath>
        <g clipPath="url(#ms-views)"><path d={`${line}V60H0Z`} fill={tint[0]} opacity="0.35" /><path d={line} fill="none" stroke={tint[1]} strokeWidth="4" vectorEffect="non-scaling-stroke" /></g>
        <g ref={dot}><ellipse rx="1.700" ry="3.200" fill="#fff" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" /></g>
      </svg>
      <span aria-hidden="true" className="relative block"><b ref={num} className="block font-display text-4xl font-normal leading-none tabular-nums text-white [-webkit-text-stroke:0.35rem_#160c28] [paint-order:stroke_fill] lg:text-6xl short:text-5xl">{run ? 0 : target.toLocaleString(locale)}</b><span className="mt-0.5 block text-sm font-extrabold text-[#ffe27a] [text-shadow:0_1px_3px_#000,0_0_6px_#000] lg:text-lg">{label}</span></span>
    </section>
  );
}

const TONES = ["#ff9fd0", "#9fd8ff", "#ffe27a", "#c4f0d3", "#cdb8ff"];
/** Comments: the newest one flies in at the bottom and pushes the others up. Only the last ones stay on the screen. */
function Comments({ list, now, still, game, slots, label, className }: { list: LaunchComment[]; now: number; /** Already there when the screen opens. */ still: boolean; game: GameState; slots: number; label: string; className: string }) {
  const seven = theSeven(game), [tone] = fanTones(game) ?? TONES;
  if (now < 0 || !list.length) return null;
  return (
    <ul aria-label={label} data-testid="launch-comments" className={`pointer-events-none absolute z-10 h-16 lg:h-[4.6rem] ${className}`}>
      {range(slots + 1).map((k) => now - k).filter((n) => n >= 0).map((n) => {
        const k = now - n, { by, text, who } = list[n % list.length], her = who ? seven.find((t) => t.id === who) : undefined;
        return (
          <li key={n} aria-hidden={k >= slots} className="absolute inset-0 flex items-end transition-[transform,opacity] duration-300 motion-reduce:transition-none" style={{ transform: `translate(${slots > 1 ? [28, 2, 40, 10][n % 4] : 0}%, calc(${-k} * (100% + 0.6rem)))`, opacity: k >= slots ? 0 : 1 }}>
            <span className={`flex w-full items-center gap-2.5 rounded-2xl border-[3px] border-[#160c28] bg-white/95 px-2.5 py-1.5 text-[#2a1636] shadow-[0_0.5rem_1.1rem_rgba(6,0,20,0.5)] lg:w-[72%] lg:rounded-3xl ${still ? "" : "ms-flyin"}`}>
              {her ? <Portrait look={lookOf(faceOf(her.look))} className="h-9 w-9 shrink-0 rounded-full border-2 border-[#160c28] lg:h-11 lg:w-11" /> : <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#160c28] lg:h-11 lg:w-11" style={{ background: n % 6 === 0 ? tone : TONES[n % TONES.length] }}><IconFans size={20} duo={false} /></span>}
              <span className="min-w-0 flex-1 text-[0.82rem] font-semibold leading-tight lg:text-base lg:leading-tight"><b className="block text-xs font-extrabold text-[#8a2560] lg:text-sm lg:leading-tight">{by}</b>{text}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
