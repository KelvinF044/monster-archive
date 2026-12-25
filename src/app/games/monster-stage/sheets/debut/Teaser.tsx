import { useEffect, useRef } from "react";

import type { Locale } from "@/lib/i18n/config";

import { singleSheet } from "../../content/debut-songs";
import { teaserCaption } from "../../content/teaser-copy";
import { debutWork, theSeven, type Concept } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { HAND } from "../../memories/hand";
import { mvOf } from "../../mv";
import { danceAt, drawBody, turned } from "../../mv/scene/dancer";
import { FILM_LOOK, SET_LIGHT } from "../../mv/scene/look";
import { compose, dress, faceNow, loadRaw, type Figure } from "../../mv/scene/people";
import type { SongStyle } from "../../stage/contract";
import { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { clearShelf, shelve, type Shelf } from "../../stage/scene/sprites";
import { DebutCover } from "../../stage/SingleCover";
import type { Teaser } from "../../teasers";
import Person from "../road/person";
import { coverFaces, groupOf } from "./data";
import { getMvExtraCopy } from "./extra-copy";
import { INK, range, smallSet } from "./mv-parts";
import { Disc } from "./ui";

const STYLE: Record<Concept, SongStyle> = { elegant: "ballad", rebel: "hiphop", colorful: "dance", retro: "dance", dreamy: "ballad" };
/** The wave of the chorus: always the same for the same song. */
const waveAt = (seed: number, i: number) => 22 + ((i * 37 + seed * 53 + ((i * i) % 17) * 5) % 46) + (i % 4 === 0 ? 24 : 0);

/**
 * The seven teasers, each one with its own design, in the clothes and the light of the concept. The parent is the picture
 * (position: relative): on a card it stands still and shows the essential; `big`, on the billboard, everything moves.
 * `heard`: 0 to 1 of the piece of the song that is playing.
 */
export default function TeaserArt({ game, locale, teaser, big = false, heard = null }: { game: GameState; locale: Locale; teaser: Teaser; big?: boolean; heard?: number | null }) {
  const { concept: chosen, single } = debutWork(game), concept = chosen ?? "elegant", p = CONCEPT_LOOK[concept], seven = theSeven(game), faces = seven.map((t) => faceOf(t.look));
  const box = "absolute inset-0 block overflow-hidden [container-type:size]";

  if (teaser === "silhouette") {
    // Seven shadows against the light. Only the outline of the clothes says something.
    const rows: [number, number, number][][] = big ? [[[13, 47, 0.86], [37.5, 43, 0.86], [62.5, 43, 0.86], [87, 47, 0.86]], [[25, 62, 1], [75, 62, 1], [50, 59, 1.12]]] : [[[21, 47, 0.95], [79, 47, 0.95]], [[50, 60, 1.2]]];
    return (
      <span className={box} style={{ background: `radial-gradient(82% 78% at 50% 44%, #fff, ${p.lamp} 16%, ${p.c} 38%, ${p.wall} 66%, ${p.ink})` }}>
        {big ? [0, 1, 2, 3].map((i) => <i key={i} className="ms-beam absolute -top-[10%] left-1/2 block h-[130%] w-[22%] origin-top bg-[linear-gradient(rgba(255,255,255,0.6),transparent)] [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)]" style={{ marginLeft: "-11%", rotate: `${-42 + i * 28}deg`, animationDelay: `${-i * 1.7}s` }} />) : null}
        {/* The row in front has its own edge of light, so every head is one head. */}
        {rows.map((row, r) => <span key={r} className="absolute inset-0 block" style={{ filter: `brightness(0) drop-shadow(0 0 ${big ? 0.7 : 1.6}cqmin ${r ? p.pale : p.lamp})`, opacity: r ? 1 : 0.86 }}>{row.map(([x, y, z], i) => { const face = faces[r * rows[0].length + i]; return face === undefined ? null : <Person key={i} face={face} outfit={concept} x={x} y={y} half={`calc(min(13cqh, ${big ? 8 : 12}cqw) * ${z})`} move={big ? "ms-breathe" : ""} />; })}</span>)}
        <i className="absolute inset-x-0 bottom-0 block h-[34%]" style={{ background: `linear-gradient(transparent, ${p.ink})` }} />
        {big ? range(14).map((i) => <i key={i} className="ms-ember absolute bottom-[-6%] block h-1.5 w-1.5 rounded-full" style={{ left: `${(i * 61.8 + 5) % 100}%`, background: p.pale, animationDelay: `${-i * 0.7}s` }} />) : null}
      </span>
    );
  }
  if (teaser === "letter") {
    const text = teaserCaption(locale, "letter", concept, 1), size = Math.min(11.5, 105 / Math.sqrt(text.length));
    return (
      <span className={box} style={{ background: `repeating-linear-gradient(96deg, transparent 0 7cqw, ${p.ink}26 7cqw 7.6cqw), linear-gradient(120deg, ${p.wall}, ${p.a})` }}>
        <i className="absolute -right-[12%] -top-[20%] block aspect-square w-[60%] rounded-full opacity-60" style={{ background: `radial-gradient(closest-side, ${p.lamp}, transparent)` }} />
        <span className={`absolute block -rotate-[3.5deg] border-[0.8cqmin] border-[#160c28] bg-[#fffaf0] shadow-[0_2cqmin_5cqmin_rgba(10,2,24,0.55)] ${big ? "inset-x-[11%] inset-y-[9%]" : "inset-x-[12%] inset-y-[13%]"}`} style={{ backgroundImage: `repeating-linear-gradient(transparent 0 ${big ? "11.6cqh" : "13cqh"}, ${p.wall}55 ${big ? "11.6cqh" : "13cqh"} calc(${big ? "11.6cqh" : "13cqh"} + 0.5cqmin))` }}>
          {big ? <span className={`${HAND} ms-writing absolute inset-[6%] block text-left text-[#2a1b50]`} style={{ fontSize: `${size}cqh`, lineHeight: "11.6cqh" }}>{text}<b className="absolute bottom-0 right-0 block font-bold" style={{ color: `color-mix(in srgb, ${p.hot} 45%, #7a1450)` }}>{getMvExtraCopy(locale).signed}</b></span>
            : <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-[9%] h-[82%] w-[82%]" fill="none" stroke="#3a2a70" strokeWidth="4" strokeLinecap="round">{range(4).map((i) => <path key={i} vectorEffect="non-scaling-stroke" d={`M4 ${14 + i * 21}q6 -11 12 0t12 0 12 0 12 -2 ${i === 3 ? 6 : 12} 1${i === 3 ? "" : ` 12 0 12 ${i % 2 ? -3 : 0}`}`} />)}</svg>}
        </span>
        {/* The pen and the seal. */}
        <svg viewBox="0 0 100 100" className={`absolute -bottom-[4%] -right-[2%] h-[58%] w-[42%] ${big ? "ms-lampswing" : ""}`} style={{ transformBox: "fill-box", transformOrigin: "80% 90%" }} strokeLinejoin="round"><path d="M22 22L34 14 92 78 80 92Z" fill={p.hot} stroke={INK} strokeWidth="5" /><path d="M22 22L34 14 18 6Z" fill="#fff3c9" stroke={INK} strokeWidth="5" /><path d="M70 70l12 -12" stroke={INK} strokeWidth="5" /></svg>
        <svg viewBox="0 0 60 60" className={`absolute h-[24%] w-[24%] -rotate-12 ${big ? "bottom-[3%] left-[4%]" : "left-[6%] top-[5%]"}`}><circle cx="30" cy="30" r="24" fill={p.hot} stroke={INK} strokeWidth="4" /><path d="M30 44C6 28 18 12 30 24 42 12 54 28 30 44Z" fill={p.ink} /></svg>
      </span>
    );
  }
  if (teaser === "backstage") {
    const scene = mvOf(game)?.scenes[0], cast = (scene?.cast ?? []).flatMap((id) => { const t = seven.find((q) => q.id === id); return t ? [faceOf(t.look)] : []; }), who = (cast.length ? cast : faces.slice(0, 2)).slice(0, 2);
    return (
      <span className={box} style={{ background: INK }}>
        <span className="absolute inset-x-[16%] inset-y-[8%] block overflow-hidden border-[1cqmin] border-[#160c28] [container-type:size]">
          {/* eslint-disable-next-line @next/next/no-img-element -- a picture of the game */}
          <img src={scene ? smallSet(scene.set) : "/games/monster-stage/mv/soundstage.webp"} alt="" draggable={false} className={`absolute inset-0 h-full w-full object-cover ${big ? "ms-lens-track" : ""}`} />
          {who.map((face, i) => <Person key={face} face={face} outfit={concept} expression={i ? "excited" : "happy"} x={who.length > 1 ? 35 + i * 32 : 50} y={52} half="min(17cqh, 15cqw)" move={big ? "ms-live-fun" : ""} />)}
        </span>
        <i className="absolute inset-0" style={{ background: `radial-gradient(60% 70% at 50% 46%, transparent 50%, ${p.ink}d9)` }} />
        {/* What the camera must not see: the lamp, the microphone, the other camera. */}
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="5">
          <path d="M70 34L166 200H8Z" fill="#fff3c4" opacity="0.26" stroke="none" className={big ? "ms-softlight" : ""} /><path d="M46 60V210M46 120L16 210M46 120L78 210" strokeWidth="8" /><path d="M14 20L66 6V66L14 52Z" fill="#fff3c4" /><path d="M66 6L80 -4V78L66 66Z" fill="#3b2a66" />
          <g className={big ? "ms-lampswing" : ""} style={{ transformBox: "fill-box", transformOrigin: "100% 0%" }}><path d="M330 6L196 40" strokeWidth="8" /><rect x="164" y="32" width="46" height="18" rx="9" fill="#8a7fc0" transform="rotate(-14 187 41)" /></g>
          <path d="M214 118H292V172H214Z" fill="#241345" /><path d="M214 128L188 118V172L214 162Z" fill="#3b2a66" /><circle cx="236" cy="104" r="17" fill="#5a4584" /><circle cx="272" cy="102" r="19" fill="#5a4584" /><circle cx="236" cy="104" r="4" fill={INK} /><circle cx="272" cy="102" r="4" fill={INK} /><path d="M252 172L226 214M256 172V214M260 172L288 214" strokeWidth="8" /><circle cx="280" cy="130" r="5" fill="#ff2638" className={big ? "ms-reclight" : ""} stroke="none" />
        </svg>
      </span>
    );
  }
  if (teaser === "snippet") {
    const n = big ? 44 : 15, seed = single?.seed ?? 5, line = single && chosen ? singleSheet(locale, chosen, single.style).lines.chorus[0] : null;
    return (
      <span className={box} style={{ background: `radial-gradient(70% 90% at 50% 50%, ${p.wall}, ${p.a} 70%, ${p.ink})` }}>
        {[0, 1, 2].map((i) => <i key={i} className={`absolute left-1/2 top-[46%] block aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.8cqmin] ${big ? "ms-softlight" : ""}`} style={{ height: `${56 + i * 34}cqmin`, borderColor: `${p.hot}${["99", "66", "33"][i]}`, animationDelay: `${-i * 0.8}s` }} />)}
        <span className="absolute inset-x-[5%] top-[12%] flex h-[68%] items-center justify-between">{range(n).map((i) => { const on = heard === null || i / n <= heard; return <i key={i} className={`block w-[1.6%] rounded-full ${big && heard !== null ? "ms-beatbar" : ""}`} style={{ width: `${58 / n}%`, height: `${waveAt(seed, i)}%`, background: on ? (i % 3 ? p.pale : p.hot) : `${p.pale}55`, border: big ? `0.4cqmin solid ${p.ink}` : undefined, animationDelay: `${-(i % 7) * 0.13}s` }} />; })}</span>
        {big && line ? <b className="absolute inset-x-[5%] bottom-[6%] block truncate text-center font-display font-normal leading-tight" style={{ fontSize: "min(10cqh, 6cqw)", color: p.pale, textShadow: `0 0 2cqmin ${p.ink}, 0.5cqmin 0.5cqmin 0 ${p.ink}` }}>{line}</b> : null}
      </span>
    );
  }
  if (teaser === "portrait") {
    const list = big ? faces : faces.slice(0, 3), n = list.length, tones = [p.hot, p.wall, p.c, p.b];
    return (
      <span className={box} style={{ background: p.ink }}>
        {list.map((face, i) => (
          <span key={face} className="absolute inset-y-0 block" style={{ left: `${(i * 100) / n - 3}%`, width: `${100 / n + 5.5}%`, zIndex: i }}>
            <span className={`absolute inset-0 block overflow-hidden [clip-path:polygon(18%_0,100%_0,82%_100%,0_100%)] [container-type:size] ${big ? "ms-panel" : ""}`} style={{ background: `linear-gradient(${tones[i % 4]}, color-mix(in srgb, ${tones[i % 4]} 35%, ${p.ink}))`, animationDelay: `${i * 0.9}s` }}><Person face={face} outfit={concept} expression={i % 3 === 1 ? "happy" : "normal"} x={51} y={45} half={big ? "min(17cqh, 50cqw)" : "min(15cqh, 36cqw)"} /><i className="absolute inset-0 bg-[linear-gradient(105deg,rgba(255,255,255,0.3),transparent_26%)]" /></span>
          </span>
        ))}
      </span>
    );
  }
  if (teaser === "dance") return (
    <span className={box} style={{ background: `radial-gradient(60% 50% at 50% 92%, ${p.lamp}, ${p.wall} 40%, ${p.a} 75%, ${p.ink})` }}>
      {[0, 1].map((k) => <i key={k} className={`absolute -top-[6%] block h-[106%] w-[46%] bg-[linear-gradient(rgba(255,255,255,0.65),rgba(255,255,255,0.05))] [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)] ${big ? "ms-beam" : ""} ${k ? "right-0" : "left-0"}`} style={{ animationDelay: `${-k * 2}s` }} />)}
      {/* The steps, taped on the floor. */}
      <svg viewBox="0 0 320 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[24%] w-full" fill="none" stroke={p.pale} strokeWidth="4" strokeDasharray="10 9" strokeLinecap="round"><path d="M20 40H300M160 12V56M90 20l-14 14M76 20l14 14M244 20l-14 14M230 20l14 14" opacity="0.8" vectorEffect="non-scaling-stroke" /></svg>
      <DanceLoop faces={big ? [faces[1], faces[5] ?? faces[0], faces[4] ?? faces[2]].filter((f) => f !== undefined) : [faces[5] ?? faces[0]]} concept={concept} style={single?.style ?? STYLE[concept]} live={big} />
    </span>
  );
  // The cover: everything, at last.
  const title = single && chosen ? singleSheet(locale, chosen, single.style).title : null;
  return (
    <span className={`${box} grid place-items-center`} style={{ background: `conic-gradient(from 20deg at 50% 50%, ${p.a}, ${p.b}, ${p.c}, ${p.wall}, ${p.a})` }}>
      <i className={`absolute left-1/2 top-1/2 block aspect-square h-[170cqmax] -translate-x-1/2 -translate-y-1/2 opacity-40 ${big ? "ms-spinslow" : ""}`} style={{ background: `repeating-linear-gradient(115deg, ${p.pale} 0 6cqmin, transparent 6cqmin 15cqmin)` }} />
      <span className="relative block" style={{ height: big ? "84cqmin" : "80cqmin", width: big ? "84cqmin" : "80cqmin", transform: "translateX(-9cqmin)" }}><Disc color={p.hot} on={big} className="inset-y-[5%] -right-[24%] h-[90%]" />
        {title ? <DebutCover concept={concept} title={title} group={groupOf(game)} faces={coverFaces(game)} className="h-full rounded-sm shadow-[0_2cqmin_5cqmin_rgba(0,0,0,0.6)]" /> : <span className="relative grid h-full place-items-center rounded-sm border-[1cqmin] border-dashed border-[#160c28] bg-[#f6ecff] font-display text-[44cqmin] leading-none text-[#d3125f]">?</span>}</span>
    </span>
  );
}

/** A step that repeats for ever: bodies from mv/scene/dancer.ts on the beat. Twenty-four pictures a second, and only one when it is a card. */
function DanceLoop({ faces, concept, style, live }: { faces: number[]; concept: Concept; style: SongStyle; live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), key = faces.join();
  useEffect(() => {
    const el = ref.current, x = el?.getContext("2d");
    if (!el || !x) return;
    const shelf: Shelf = new Set(), light = SET_LIGHT[concept === "rebel" ? "warehouse" : concept === "retro" ? "rink" : concept === "elegant" ? "ballroom" : "arcade"], calm = prefersReducedMotion(), list = key.split(",").map(Number);
    let gone = false, id = 0, last = 0, cast: Figure[] = [];
    const draw = (t: number) => {
      const W = el.width, H = el.height, u = H / 14.8, b = t * 2;
      x.clearRect(0, 0, W, H);
      cast.map((f, i) => ({ f, i })).sort((p, q) => Number(p.i === 1) - Number(q.i === 1)).forEach(({ f, i }) => {
        const mid = cast.length === 1 || i === 1, z = mid ? 1 : 0.88, px = cast.length === 1 ? W / 2 : W * (0.5 + (i - 1) * 0.27), py = H * (mid ? 0.965 : 0.9), dance = danceAt(style, b + 1, mid ? 0 : 0.03, 0.95, f.face % 101), e = faceNow(f.face, t, false, "happy", mid ? 0.6 : 0);
        if (calm || !live) dance.spin = 0;
        compose(f, e.eyes, e.mouth, 1, true, turned(dance.spin));
        x.globalAlpha = 0.45; x.fillStyle = light.ink; x.beginPath(); x.ellipse(px, py, u * 2.2 * z, u * 0.45, 0, 0, 7); x.fill(); x.globalAlpha = 1;
        drawBody(x, f, { concept, light, night: mid ? 0.05 : 0.25, line: Math.max(1.2, H * 0.004) }, px, py, u * z, dance, t, f.face % 101, calm ? 0.2 : 1);
      });
    };
    const fit = () => { const k = Math.min(2, window.devicePixelRatio || 1); if (!el.clientWidth) return; el.width = Math.round(el.clientWidth * k); el.height = Math.round(el.clientHeight * k); draw(1.15); };
    const watch = new ResizeObserver(fit); watch.observe(el);
    void Promise.all(list.map((face) => loadRaw(face, concept, []))).then((raws) => {
      if (gone) return;
      const done = shelve(shelf);
      try { cast = raws.flatMap((r) => (r ? [dress(r, light, FILM_LOOK[concept], 0.42)] : [])); } finally { done(); }
      fit();
      if (!live || calm) return;
      const tick = (now: number) => { id = requestAnimationFrame(tick); if (document.hidden || now - last < 40) return; last = now; draw(now / 1000); };
      id = requestAnimationFrame(tick);
    });
    return () => { gone = true; cancelAnimationFrame(id); watch.disconnect(); clearShelf(shelf); };
  }, [key, concept, style, live]);
  return <canvas ref={ref} className="absolute inset-0 block h-full w-full" />;
}
