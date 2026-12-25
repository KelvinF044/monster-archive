"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useLanguage } from "@/components/LanguageProvider";

import { prefersReducedMotion } from "../fx/reduced";
import { getFxUiCopy } from "../fx/ui-copy";
import { IconSkip } from "../icons";
import { useSfx } from "../sfx/useSfx";
import ModalFrame from "../ui/ModalFrame";
import { lanesFor, starLaneOf, type StagePerformer } from "./cast";
import { buildChart, firstPart } from "./chart";
import { LANES, type Judgement, type Lane, type SectionId, type StageLevel, type StageMode, type StagePerformance, type StagePlayer, type StageSceneHandle, type OwnSong, type SongStyle, type Venue } from "./contract";
import { accuracySoFar, hitWindow, type HitWindow } from "./judge";
import { lineAt, lyricLines } from "./lyrics";
import { getP4StageCopy } from "./p4-stage-copy";
import { laneAt, notePosition, stageLayout, type StageLayout } from "./stage-layout";
import { createStagePlayer } from "./music/player";
import { buildSong } from "./music/song";
import LightSwitch from "./LightSwitch";
import OffsetControl from "./OffsetControl";
import { loadStagePrefs, saveStagePrefs } from "./prefs";
import { createRun, type Run, type RunHit } from "./run";
import { LANE_COLORS, drawBurst, drawNote, drawRing, repaintNotes } from "./scene/notes";
import StageScene from "./scene/StageScene";
import { getSevenCopy } from "./seven-copy";
import { PART_OF, sevenWindows, singleLyrics, trioOf, type SevenShow } from "./seven";
import SoundSwitch from "./SoundSwitch";
import { COMBO_STEPS, getStageCopy, songCard } from "./stage-copy";
import { getStageExtraCopy } from "./stage-ui-copy";

/** Seconds a note takes from the crowd to the ring. */
const APPROACH: Record<StageLevel, number> = { easy: 1.9, normal: 1.5 };
const BURST_MS = 420;
/** After the last note: the final pose, then the music fades, then the result. */
const POSE_MS = 1500;
const END_MS = 2200;
const COUNT_MS = 550;
/** The song clock standing still for this long pauses the stage (longer than any browser takes to unlock the sound). */
const STUCK_MS = 3000;
/** How far a late note goes past its ring (1 is on the ring): close enough to see what was lost. */
const PAST_RING = 1.045;
/** The names under the rings change this many seconds before the part does: the last note is over and the next one is not close yet. */
const SWAP_EARLY = 0.3;
const KEY_LANE: Record<string, Lane> = { a: 0, s: 1, d: 2, arrowleft: 0, arrowdown: 1, arrowright: 2 };

type Phase = "ready" | "playing" | "paused" | "resuming" | "ending";

/** Everything that changes while the song runs. It lives outside React: nothing here causes a render. */
type Live = {
  phase: Phase;
  player: StagePlayer | null;
  run: Run | null;
  /** Fingers and keys that are down, and the lane each one holds. */
  down: Map<number | string, Lane>;
  /** 0..1 glow of each ring. */
  press: [number, number, number];
  bursts: { lane: Lane; judgement: Judgement; at: number }[];
  hype: number;
  hypeSent: number;
  section: SectionId | null;
  /** Fase 2: the section (by number) whose names are under the rings. -1: not yet; -2: the first ones, during the count. */
  trio: number;
  /** Line of the lyrics on screen (-1: none) and how many of its words were sung. */
  line: number;
  sung: number;
  count: number;
  /** Last song position seen and when it moved: a clock that stops means the sound was taken away. */
  clock: number;
  movedAt: number;
  endedAt: number;
  stopped: boolean;
  finished: boolean;
};

const newLive = (): Live => ({
  phase: "ready", player: null, run: null, down: new Map(), press: [0, 0, 0], bursts: [], hype: 0.3, hypeSent: -1, section: null, trio: -1, line: -1, sung: 0, count: 0,
  clock: 0, movedAt: 0, endedAt: 0, stopped: false, finished: false,
});

/** Who has which part of the group's own song. */
export type SongRole = "verse" | "chorus" | "killing";
export type SongPart = { id: string; role: SongRole; label: string };
const ROLE_OF: Partial<Record<SectionId, SongRole>> = { verse: "verse", pre: "verse", chorus: "chorus", killing: "killing" };

/**
 * The playable stage: scene behind, notes on a canvas on top, and the touch areas of the three lanes.
 * It opens on a start window (the browser only unlocks sound with a tap there); `setup` puts more
 * choices in it. One animation loop reads the song clock and everything follows it.
 */
export default function RhythmStage({ performers, style, seed, venue, killing, level, mode, own, sticks, parts, seven, onDone, onBack, setup }: {
  performers: StagePerformer[]; style: SongStyle; seed: number; venue: Venue;
  /** Index of the performer with the killing part. */
  killing: number; level: StageLevel; mode: StageMode;
  /** P4: the group's own song: its title, and the words of the chorus on screen as they are sung. */
  own?: OwnSong;
  /** P4: colours of the fan club's lightsticks. */
  sticks?: [string, string, string];
  /** P4: the part of each one; her name lights up while she sings it. */
  parts?: SongPart[];
  /** Fase 2: the debut single with the seven (`performers` are the ones of the show). Keep the same object while it is open. */
  seven?: SevenShow;
  onDone: (performance: StagePerformance) => void;
  onBack?: () => void;
  setup?: ReactNode;
}) {
  const { locale } = useLanguage();
  const t = getStageCopy(locale);
  const x = getStageExtraCopy(locale);
  const { muted, volume } = useSfx();
  const [phase, setPhase] = useState<Phase>("ready");
  const [auto, setAuto] = useState(mode === "auto");
  const [count, setCount] = useState(0);
  const [offset, setOffset] = useState(() => loadStagePrefs().offset);
  const [light, setLight] = useState(() => loadStagePrefs().light);

  const song = useMemo(() => {
    const whole = seven ? buildSong(style, seed, "single", seven.concept) : buildSong(style, seed);
    return venue === "street" ? firstPart(whole) : whole;
  }, [style, seed, venue, seven]);
  const laneOf = useMemo(() => (seven ? trioOf(seven, "intro") : lanesFor(performers.length, killing)), [seven, performers.length, killing]);
  const chart = useMemo(() => buildChart(song, level, seven ? 1 : starLaneOf(laneOf, killing)), [song, level, laneOf, killing, seven]);
  const title = seven?.title ?? own?.title ?? songCard(locale, style, seed).title;
  // From the whole song: on the street the music stops in the middle of a line, and so do the words.
  const chorus = own?.chorus.join("\n") ?? "";
  const lyrics = useMemo(() => (seven ? singleLyrics(song, seven.lines, seven.crowd) : chorus ? lyricLines(buildSong(style, seed), chorus.split("\n") as OwnSong["chorus"]).filter((l) => l.start < song.duration - 0.5) : []), [chorus, style, seed, song, seven]);

  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const scene = useRef<StageSceneHandle>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const comboBox = useRef<HTMLDivElement>(null);
  const comboText = useRef<HTMLSpanElement>(null);
  const accuracyText = useRef<HTMLSpanElement>(null);
  const callout = useRef<HTMLDivElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const verses = useRef<(HTMLParagraphElement | null)[]>([]);
  const live = useRef<Live>(newLive());
  /** Latest values for the loop, so a change of language or sound never restarts it. */
  const now = useRef({ t, offset, volume, onDone, killingName: "", lyrics, parts, seven, performers, laneOf, sings: getP4StageCopy(locale).sings });
  useEffect(() => { now.current = { t, offset, volume, onDone, killingName: performers[killing]?.given ?? "", lyrics, parts, seven, performers, laneOf, sings: getP4StageCopy(locale).sings }; });

  const songTime = useCallback(() => {
    const { player } = live.current;
    return player ? player.time() - now.current.offset / 1000 : -4 * song.beat;
  }, [song.beat]);

  const go = useCallback((next: Phase) => { live.current.phase = next; setPhase(next); }, []);

  /* ---------------------------------------------------------------- */
  /* Start, pause, end                                                  */
  /* ---------------------------------------------------------------- */

  // The instruments take a moment to calculate: that happens while the start window is open, not in the song.
  const band = useRef<StagePlayer | null>(null);
  useEffect(() => {
    const player = createStagePlayer(song, { muted: true, volume: 0 });
    band.current = player;
    return () => { player.stop(); if (band.current === player) band.current = null; };
  }, [song]);

  /** Runs inside the tap on the start button: that is what lets the browser play sound. */
  const start = () => {
    live.current.player?.stop();
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const windows = LANES.map((l) => hitWindow(performers[laneOf[l]] ?? { strength: 40, energy: 100 }, touch)) as [HitWindow, HitWindow, HitWindow];
    const player = band.current ?? createStagePlayer(song, { muted, volume });
    band.current = null;
    player.setMuted(muted);
    player.setVolume(volume);
    live.current = { ...newLive(), player, run: createRun(chart, seven ? sevenWindows(song, seven, touch) : windows, mode, level), movedAt: performance.now() };
    setAuto(mode === "auto");
    go("playing");
    // The browser may take a moment to unlock the sound; a pause asked meanwhile is honoured when it does.
    void player.start().then(() => { if (live.current.player === player && live.current.phase !== "playing") player.pause(); });
    if (process.env.NODE_ENV !== "production") exposeForTests(live.current, songTime, surface.current, labels.current);
  };

  const pause = useCallback(() => {
    const l = live.current;
    if (l.phase !== "playing" && l.phase !== "resuming") return;
    if (l.phase === "playing") l.player?.pause();
    // Lifting the finger to reach the pause button never costs a held note.
    l.down.clear();
    go("paused");
  }, [go]);

  const resume = useCallback(() => {
    if (live.current.phase !== "paused") return;
    setCount(3);
    go("resuming");
  }, [go]);

  // 3, 2, 1 and the song goes on from where it stopped.
  useEffect(() => {
    if (phase !== "resuming") return;
    const timer = window.setTimeout(() => {
      if (count > 1) { setCount(count - 1); return; }
      go("playing");
      void live.current.player?.resume();
    }, COUNT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, count, go]);

  const finishAuto = () => {
    live.current.run?.goAuto();
    setAuto(true);
    resume();
  };

  const finish = useCallback(() => {
    const l = live.current;
    if (l.finished || !l.run) return;
    l.finished = true;
    l.player?.stop();
    if (!l.run.auto) saveStagePrefs({ played: true });
    now.current.onDone(l.run.result());
  }, []);

  useEffect(() => {
    const onHide = () => { if (document.hidden) pause(); };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [pause]);

  useEffect(() => { live.current.player?.setMuted(muted); }, [muted]);
  useEffect(() => { live.current.player?.setVolume(volume); }, [volume]);
  useEffect(() => () => { live.current.player?.stop(); }, []);

  /* ---------------------------------------------------------------- */
  /* The loop and the input                                             */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const box = root.current, paint = canvas.current, touch = surface.current;
    const ctx = paint?.getContext("2d");
    if (!box || !paint || !touch || !ctx) return;
    const calm = prefersReducedMotion();
    let layout: StageLayout = stageLayout(1, 1);
    let ratio = 1;
    let beams: CanvasGradient[] = [];
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      layout = stageLayout(box.clientWidth, box.clientHeight);
      ratio = Math.min(2, window.devicePixelRatio || 1);
      paint.width = Math.round(layout.width * ratio);
      paint.height = Math.round(layout.height * ratio);
      const top = notePosition(layout, 1, 0).y * ratio;
      beams = LANES.map((lane) => {
        const g = ctx.createLinearGradient(0, top, 0, layout.y * ratio);
        g.addColorStop(0, `${LANE_COLORS[lane]}00`);
        // Faint over the performers, clear where the timing is read.
        g.addColorStop(0.5, `${LANE_COLORS[lane]}1c`);
        g.addColorStop(0.86, `${LANE_COLORS[lane]}80`);
        g.addColorStop(1, `${LANE_COLORS[lane]}10`);
        return g;
      });
      for (const lane of LANES) {
        const label = labels.current[lane], word = words.current[lane];
        if (label) label.style.transform = `translate(${layout.x[lane]}px, ${layout.y + layout.r + 8}px) translateX(-50%)`;
        if (word) { word.style.left = `${layout.x[lane]}px`; word.style.top = `${layout.y - layout.r - 34}px`; }
      }
    };

    const show = (el: HTMLElement | null, text: string, ms: number) => {
      if (!el) return;
      el.textContent = text;
      el.animate(calm
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }]
        : [{ opacity: 0, transform: "translateX(-50%) scale(1.35)" }, { opacity: 1, transform: "translateX(-50%) scale(1)", offset: 0.16 },
          { opacity: 1, transform: "translateX(-50%) scale(1)", offset: 0.7 }, { opacity: 0, transform: "translateX(-50%) translateY(-10px) scale(1)" }],
      { duration: ms, easing: "ease-out", fill: "forwards" });
    };

    /** Shows what a hit (or a lost note) did: burst, sound, word, combo, crowd. */
    const react = (hit: RunHit, before: number) => {
      const l = live.current;
      const copy = now.current.t.play;
      if (hit.judgement !== "miss") {
        l.bursts.push({ lane: hit.lane, judgement: hit.judgement, at: performance.now() });
        l.player?.hit(hit.judgement, hit.lane);
      }
      if (hit.auto) l.press[hit.lane] = 1;
      scene.current?.hit(hit.lane, hit.judgement, hit.combo);
      if (hit.auto) return;
      l.hype = Math.max(0, Math.min(1, l.hype + (hit.judgement === "perfect" ? 0.035 : hit.judgement === "good" ? 0.018 : -0.07)));
      const word = words.current[hit.lane];
      if (word) word.dataset.judgement = hit.judgement;
      show(word, hit.judgement === "miss" ? copy.judgement.miss : hit.tail ? copy.held : hit.kind === "star" ? copy.star : copy.judgement[hit.judgement], 520);
      if (comboText.current) comboText.current.textContent = String(hit.combo);
      if (comboBox.current) {
        comboBox.current.style.opacity = hit.combo >= 3 ? "1" : "0";
        if (hit.combo >= 3 && !calm) comboBox.current.animate([{ transform: "scale(1.16)" }, { transform: "scale(1)" }], { duration: 140, easing: "ease-out" });
      }
      if (accuracyText.current && l.run) accuracyText.current.textContent = `${Math.round(accuracySoFar(l.run.tally) * 100)}%`;
      const step = COMBO_STEPS.findIndex((n) => n === hit.combo);
      if (step >= 0) show(callout.current, copy.combo[step], 1300);
      else if (hit.judgement === "miss" && before >= 15) show(callout.current, copy.comboLost, 1100);
    };

    /** The words of the chorus: the line on screen, and each word brighter once it is sung. */
    const follow = (time: number) => {
      const l = live.current, { lyrics: lines } = now.current, line = l.phase === "ending" ? -1 : lineAt(lines, time);
      if (line !== l.line) {
        l.line = line;
        l.sung = 0;
        verses.current.forEach((el, i) => { if (el) { el.dataset.on = String(i === line); for (const w of el.children) (w as HTMLElement).dataset.sung = "false"; } });
      }
      const words = lines[line]?.words ?? [];
      while (l.sung < words.length && time >= words[l.sung].t) {
        const word = verses.current[line]?.children[l.sung] as HTMLElement | undefined;
        if (word) word.dataset.sung = "true";
        l.sung += 1;
      }
    };
    /** Whose part starts now: her name lights up under her ring, and the callout says it (the killing part has its own words). */
    const giveMic = (section: SectionId): string | null => {
      const { parts: all, sings, performers: cast, laneOf: lanes } = now.current, role = ROLE_OF[section];
      const part = role ? all?.find((p) => p.role === role) ?? all?.[0] : undefined, singer = cast.findIndex((p) => p.id === part?.id);
      for (const lane of LANES) if (labels.current[lane]) labels.current[lane]!.dataset.sings = String(singer >= 0 && lanes[lane] === singer);
      return part && singer >= 0 && section !== "killing" ? sings(part.label, cast[singer].given) : null;
    };

    /** Fase 2: the three in front change. Their names go under the rings, and the callout says whose part it is. */
    const swap = (section: SectionId): string | null => {
      const { seven: show, sings } = now.current, part = PART_OF[section];
      if (!show) return null;
      const trio = trioOf(show, section);
      for (const lane of LANES) {
        const label = labels.current[lane], name = label?.querySelector("span");
        if (!label || !name) continue;
        label.dataset.sings = String(Boolean(part) && lane === 1);
        const given = show.performers[trio[lane]]?.given ?? "";
        if (name.textContent === given) continue;
        name.textContent = given;
        if (!calm) name.animate([{ opacity: 0, transform: "translateY(0.5rem) scale(1.25)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
      }
      return part && section !== "killing" ? sings(show.parts[part], show.performers[trio[1]]?.given ?? "") : null;
    };

    /** The song time of an input: when the finger landed, even if the page was busy for a moment. */
    const at = (e: Event) => songTime() - Math.min(0.25, Math.max(0, (performance.now() - e.timeStamp) / 1000));

    const press = (id: number | string, lane: Lane, e: Event) => {
      const l = live.current;
      if (l.phase !== "playing" || !l.run || l.down.has(id)) return;
      l.down.set(id, lane);
      l.press[lane] = 1;
      const before = l.run.tally.combo;
      const hit = l.run.press(lane, at(e));
      if (hit) react(hit, before);
    };
    const release = (id: number | string, e: Event) => {
      const l = live.current;
      const lane = l.down.get(id);
      if (lane === undefined) return;
      l.down.delete(id);
      // Another finger may still be on the same lane.
      if (l.phase !== "playing" || !l.run || [...l.down.values()].includes(lane)) return;
      const before = l.run.tally.combo;
      const hit = l.run.release(lane, at(e));
      if (hit) react(hit, before);
    };

    // The graphics card restarted: nobody can play what is not on screen, so the song waits. From now on
    // this device gets the light picture (the player can go back to the full one).
    const onLost = () => { pause(); setLight(true); saveStagePrefs({ light: true }); };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      press(e.pointerId, laneAt(layout, e.clientX - box.getBoundingClientRect().left), e);
    };
    const onUp = (e: PointerEvent) => release(e.pointerId, e);
    const onKeyDown = (e: KeyboardEvent) => {
      const current = live.current.phase;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape" || e.key === " ") {
        // In a window, Space presses the button that has the focus.
        if (e.key === " " && current !== "playing") return;
        if (current === "ready" || current === "ending") return;
        e.preventDefault();
        if (e.repeat) return;
        if (current === "paused") resume(); else pause();
        return;
      }
      const lane = KEY_LANE[e.key.toLowerCase()];
      if (lane === undefined || current !== "playing") return;
      e.preventDefault();
      if (!e.repeat) press(e.key.toLowerCase(), lane, e);
    };
    const onKeyUp = (e: KeyboardEvent) => release(e.key.toLowerCase(), e);
    /** The window lost the keyboard: it will never hear about the keys going up. */
    const onBlur = (e: Event) => { for (const id of [...live.current.down.keys()]) release(id, e); };
    const noMenu = (e: Event) => e.preventDefault();

    const draw = (time: number, wall: number, dt: number) => {
      const l = live.current;
      ctx.clearRect(0, 0, paint.width, paint.height);
      const beatPos = ((time / song.beat) % 1 + 1) % 1;
      const pulse = calm || l.phase !== "playing" ? 0 : (1 - beatPos) ** 2;
      const far = LANES.map((lane) => notePosition(layout, lane, 0));

      for (const lane of LANES) {
        const held = [...l.down.values()].includes(lane) || Boolean(l.run?.auto && l.run.notes.some((n) => n.lane === lane && n.state === "held"));
        l.press[lane] = held ? 1 : Math.max(0, l.press[lane] - dt / 0.16);
        const half = layout.r * 0.92, small = far[lane].r * 0.92;
        ctx.globalAlpha = 0.5 + l.press[lane] * 0.5;
        ctx.fillStyle = beams[lane];
        ctx.beginPath();
        ctx.moveTo((far[lane].x - small) * ratio, far[lane].y * ratio);
        ctx.lineTo((far[lane].x + small) * ratio, far[lane].y * ratio);
        ctx.lineTo((layout.x[lane] + half) * ratio, layout.y * ratio);
        ctx.lineTo((layout.x[lane] - half) * ratio, layout.y * ratio);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const lane of LANES) {
        ctx.save();
        drawRing(ctx, lane, layout.x[lane] * ratio, layout.y * ratio, layout.r * ratio, l.press[lane], pulse);
        ctx.restore();
      }

      const approach = APPROACH[level];
      const notes = l.run?.notes ?? [];
      const progressOf = (when: number) => 1 - (when - time) / approach;
      // From far to near, so the next note to hit is always on top.
      for (let i = notes.length - 1; i >= 0; i -= 1) {
        const n = notes[i];
        if (n.state === "hit" || n.t - time > approach) continue;
        const end = n.t + (n.dur ?? 0);
        const p = progressOf(n.t);
        // A lost note stops just past the ring and fades there, where the player is looking.
        const lost = n.state === "missed" ? Math.max(0, 1 - (time - (n.dur ? end : n.t) - 0.1) / 0.3) : 1;
        if (lost <= 0) continue;
        const head = notePosition(layout, n.lane, n.state === "held" ? 1 : Math.min(p, PAST_RING));
        const tail = n.dur ? notePosition(layout, n.lane, Math.max(0, Math.min(1, progressOf(end)))) : null;
        const twin = notes[i + 1];
        const alpha = Math.min(1, Math.max(0, p) / 0.12) * (n.state === "missed" ? 0.35 * Math.min(1, lost) : 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (twin && twin.t === n.t && twin.state === "coming" && n.state === "coming") {
          const other = notePosition(layout, twin.lane, Math.min(p, PAST_RING));
          ctx.strokeStyle = "rgba(255,255,255,0.55)";
          ctx.lineWidth = Math.max(1, head.r * 0.16) * ratio;
          ctx.beginPath(); ctx.moveTo(head.x * ratio, head.y * ratio); ctx.lineTo(other.x * ratio, other.y * ratio); ctx.stroke();
        }
        drawNote(ctx, {
          kind: n.kind, lane: n.lane, x: head.x * ratio, y: head.y * ratio, r: head.r * ratio, progress: p, time, held: n.state === "held",
          ...(tail ? { tail: { x: tail.x * ratio, y: tail.y * ratio } } : {}),
        });
        ctx.restore();
      }

      l.bursts = l.bursts.filter((b) => wall - b.at < BURST_MS);
      for (const b of l.bursts) {
        ctx.save();
        drawBurst(ctx, b.lane, layout.x[b.lane] * ratio, layout.y * ratio, layout.r * ratio, (wall - b.at) / BURST_MS, b.judgement);
        ctx.restore();
      }
    };

    const frame = (wall: number) => {
      raf = requestAnimationFrame(frame);
      const l = live.current;
      const dt = Math.min(0.1, (wall - last) / 1000);
      last = wall;
      const time = songTime();

      if (time !== l.clock || l.phase !== "playing") { l.clock = time; l.movedAt = wall; }
      // A phone call or another app stopped the sound: better a pause window than a frozen stage.
      else if (wall - l.movedAt > STUCK_MS) pause();

      if (l.phase === "playing" && l.run) {
        const before = l.run.tally.combo;
        for (const hit of l.run.tick(time)) react(hit, before);

        if (time < 0) {
          const beats = Math.ceil(-time / song.beat);
          if (beats !== l.count && beats <= 4) { l.count = beats; show(callout.current, beats === 4 ? now.current.t.start.ready : String(beats), song.beat * 1000); }
        }
        const words = (id: SectionId) => now.current.t.play.section[id].replace("{n}", now.current.killingName);
        if (now.current.seven && time < 0 && l.trio === -1) { l.trio = -2; swap("intro"); }
        if (now.current.seven && time >= 0) {
          const next = song.sections.findIndex((s) => time + SWAP_EARLY >= s.start && time + SWAP_EARLY < s.end);
          if (next >= 0 && next !== l.trio) { l.trio = next; const { id } = song.sections[next]; show(callout.current, swap(id) ?? words(id), 1700); }
        }
        const section = song.sections.find((s) => time >= s.start && time < s.end)?.id;
        if (section && section !== l.section) {
          l.section = section;
          scene.current?.setSection(section);
          if (!now.current.seven) show(callout.current, giveMic(section) ?? words(section), 1500);
        }
        // In automatic mode the crowd follows the song; when playing it follows the player too.
        const loud = l.section === "chorus" || l.section === "killing" ? 0.2 : 0;
        const hype = Math.min(1, (l.run.auto ? 0.5 : l.hype) + loud);
        if (Math.abs(hype - l.hypeSent) > 0.03) { l.hypeSent = hype; scene.current?.setHype(hype); if (!now.current.seven?.empty) l.player?.setCrowd(hype); }
        if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0, Math.min(1, time / song.duration))})`;

        if (time >= song.duration) {
          l.endedAt = wall;
          l.down.clear();
          scene.current?.finale(l.run.auto || accuracySoFar(l.run.tally) >= 0.6);
          if (!now.current.seven?.empty) l.player?.setCrowd(1);
          go("ending");
        }
      } else if (l.phase === "ending") {
        // The street song stops in the middle of the chorus: it fades out under the applause.
        if (venue === "street" && !l.stopped) l.player?.setVolume(now.current.volume * Math.max(0, 1 - (wall - l.endedAt) / POSE_MS));
        if (!l.stopped && wall - l.endedAt > POSE_MS) { l.stopped = true; l.player?.stop(); }
        if (wall - l.endedAt > END_MS) finish();
      }
      if (l.phase !== "ready") follow(time);
      draw(time, wall, dt);
    };

    resize();
    const watch = new ResizeObserver(resize);
    watch.observe(box);
    paint.addEventListener("contextlost", onLost);
    paint.addEventListener("contextrestored", repaintNotes);
    touch.addEventListener("pointerdown", onDown);
    touch.addEventListener("contextmenu", noMenu);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    // Before the page: a window under the Stage (SheetFrame) keeps Esc for itself.
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      paint.width = 0;
      paint.removeEventListener("contextlost", onLost);
      paint.removeEventListener("contextrestored", repaintNotes);
      touch.removeEventListener("pointerdown", onDown);
      touch.removeEventListener("contextmenu", noMenu);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [song, level, venue, songTime, go, finish, pause, resume]);

  const changeOffset = (ms: number) => { setOffset(ms); saveStagePrefs({ offset: ms }); };
  const changeLight = (on: boolean) => { setLight(on); saveStagePrefs({ light: on }); };
  const inSong = phase !== "ready";

  // Straight into the body: the site's page animation keeps <main> under the game's top bar.
  return createPortal(
    <div ref={root} data-testid="rhythm-stage" data-phase={phase} data-mode={auto ? "auto" : "play"} aria-label={t.screens.play}
      className="fixed inset-0 z-[105] select-none overflow-hidden bg-[#0b0814] text-zinc-100 [-webkit-touch-callout:none]">
      <StageScene ref={scene} venue={venue} style={style} beat={song.beat} performers={performers} laneOf={laneOf} killing={killing} time={songTime}
        paused={phase === "paused" || phase === "resuming"} sticks={sticks} light={light} {...(seven ? { fronts: seven.fronts, concept: seven.concept, empty: seven.empty, backup: seven.backup } : {})} />
      <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${inSong ? "" : "opacity-0"}`} />

      {/* Name and key of each lane, under its ring. */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${inSong ? "" : "hidden"}`}>
        {LANES.map((lane) => (
          <div key={lane} ref={(el) => { labels.current[lane] = el; }} className="absolute left-0 top-0 flex flex-col items-center gap-0.5 whitespace-nowrap text-xs font-semibold text-white/90 [text-shadow:0_1px_4px_#000] data-[sings=true]:text-amber-200 data-[sings=true]:[text-shadow:0_0_10px_rgba(253,230,138,0.9),0_1px_4px_#000]">
            {performers.length > 1 || lane === 1 ? <span>{performers[laneOf[lane]]?.given}</span> : null}
            <kbd className="hidden rounded border border-white/30 bg-black/50 px-1.5 font-sans text-[0.7rem] text-zinc-200 [@media(pointer:fine)]:block">{x.laneKeys[lane]}</kbd>
          </div>
        ))}
        {LANES.map((lane) => (
          <span key={lane} ref={(el) => { words.current[lane] = el; }} data-testid="stage-word"
            className="absolute whitespace-nowrap font-display text-xl [transform:translateX(-50%)] sm:text-2xl tracking-wide opacity-0 [text-shadow:0_2px_8px_#000] data-[judgement=good]:text-sky-200 data-[judgement=miss]:text-zinc-400 data-[judgement=perfect]:text-amber-200" />
        ))}
      </div>

      {/* Between the thumbs, close to where the eyes are, and never over a face or a note. */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-[max(0.6rem,env(safe-area-inset-bottom))] ${auto || !inSong ? "hidden" : ""}`}>
        <div ref={comboBox} data-testid="stage-combo" className="mx-auto w-fit text-center leading-none opacity-0 [text-shadow:0_2px_10px_#000]">
          <span ref={comboText} className="block font-display text-4xl tabular-nums text-white sm:text-5xl" />
          <span className="text-xs font-semibold text-pink-200">{t.play.comboLabel}</span>
        </div>
      </div>

      {/* The whole screen answers to touch: each finger plays the closest lane. */}
      <div ref={surface} data-testid="stage-surface" className={`absolute inset-0 touch-none ${phase === "playing" && !auto ? "" : "pointer-events-none"}`} />

      {inSong ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-3 bg-gradient-to-b from-black/70 to-transparent px-3 pb-6 pt-[max(0.6rem,env(safe-area-inset-top))]">
          <button type="button" data-testid="stage-pause" onClick={pause} aria-label={t.pause.title} title={t.pause.title}
            className="pointer-events-auto grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 bg-black/55 hover:bg-white/15">
            <span aria-hidden="true" className="flex gap-1"><i className="h-4 w-1.5 rounded-sm bg-white" /><i className="h-4 w-1.5 rounded-sm bg-white" /></span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white/90">{title}{auto ? <span className="text-zinc-300"> · {t.play.autoBadge}</span> : null}</p>
            <span className="relative mt-1 block h-1.5 overflow-hidden rounded-full bg-white/20">
              <span ref={bar} data-testid="stage-progress" className="absolute inset-0 origin-left rounded-full bg-gradient-to-r [transform:scaleX(0)] from-violet-400 to-[#ff2e88]" />
              {song.sections.filter((s) => s.id === "killing").map((s) => (
                <span key={s.start} className="absolute inset-y-0 bg-amber-300/70" style={{ left: `${(100 * s.start) / song.duration}%`, width: `${(100 * (s.end - s.start)) / song.duration}%` }} />
              ))}
            </span>
          </div>
          {auto ? (
            <button type="button" data-testid="stage-skip" onClick={finish}
              className="pointer-events-auto flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-4 text-sm font-semibold hover:bg-white/15">
              <IconSkip size={16} duo={false} />{getFxUiCopy(locale).skipShowcase}
            </button>
          ) : (
            <p className="shrink-0 text-right leading-tight"><span className="block text-[0.7rem] text-zinc-300">{t.result.accuracy}</span><span ref={accuracyText} className="font-semibold tabular-nums text-amber-200">–</span></p>
          )}
        </div>
      ) : null}

      {/* The words, over the audience and under the bar of the song. A line comes in dim and lights up word by word. */}
      {lyrics.length ? (
        <div aria-hidden="true" data-testid="stage-lyrics" className={`pointer-events-none absolute inset-x-0 top-[max(4.25rem,8.5%)] h-16 ${inSong ? "" : "hidden"}`}>
          {lyrics.map((line, i) => (
            <p key={line.start} ref={(el) => { verses.current[i] = el; }} data-testid="stage-lyric" data-on="false" data-killing={line.killing} data-fans={line.fans}
              // On a phone a long line gets smaller letters: two rows would cover the notes that are coming.
              style={{ "--fit": `max(1rem, calc((100vw - 3.75rem) / ${((line.words.map((w) => w.text).join(" ").length + (line.fans ? 9 : 0)) * 0.42).toFixed(2)}))` } as CSSProperties}
              className="absolute inset-x-3 top-0 mx-auto w-fit max-w-[46rem] text-balance rounded-2xl bg-black/45 px-4 py-1.5 text-center font-display text-[length:min(1.25rem,var(--fit))] leading-snug text-white/55 opacity-0 transition-opacity duration-200 data-[on=true]:opacity-100 data-[killing=true]:text-[length:min(1.5rem,var(--fit))] sm:text-2xl sm:data-[killing=true]:text-3xl">
              {line.fans ? <span className="mr-2 inline-block rounded-full bg-[#ff2e88] px-2 align-middle font-sans text-xs font-bold leading-5 text-white">{getSevenCopy(locale).fansSing}</span> : null}
              {line.words.map((w, k) => <span key={k} data-sung="false" className={`transition-colors duration-100 data-[sung=true]:[text-shadow:0_0_14px_rgba(255,120,190,0.8)] ${line.killing ? "data-[sung=true]:text-amber-200" : "data-[sung=true]:text-white"}`}>{w.text}{k < line.words.length - 1 ? " " : ""}</span>)}
            </p>
          ))}
        </div>
      ) : null}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${lyrics.length ? "top-[calc(max(4.25rem,8.5%)+4.75rem)]" : "top-[max(4.25rem,8.5%)]"}`}>
        <div ref={callout} data-testid="stage-callout" className="absolute left-1/2 top-0 w-max [transform:translateX(-50%)] max-w-[92vw] text-center font-display text-3xl tracking-wide text-white opacity-0 [text-shadow:0_2px_14px_rgba(0,0,0,0.9),0_0_24px_rgba(255,46,136,0.7)] sm:text-4xl" />
      </div>

      {phase === "resuming" ? (
        <p data-testid="stage-count" className="pointer-events-none absolute inset-0 grid place-items-center font-display text-8xl text-white [text-shadow:0_4px_30px_#000]" aria-label={t.pause.backIn(count)}>
          <span key={count} className="ms-pop">{count}</span>
        </p>
      ) : null}

      {phase === "ready" ? (
        <div data-testid="stage-ready" className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/85 via-black/35 to-transparent sm:items-center sm:bg-black/55 sm:p-4">
          <div className="flex max-h-full w-full max-w-[30rem] flex-col overflow-hidden rounded-t-2xl border border-white/15 bg-[#15101f]/95 shadow-2xl sm:rounded-2xl">
            <div className="shrink-0 border-b border-white/10 bg-gradient-to-r from-violet-600/30 to-[#ff2e88]/20 px-4 py-2.5">
              <p className="text-xs font-semibold text-[#ff7ab8]">{seven && venue === "hall" ? getSevenCopy(locale)[seven.empty ? "venue" : "full"] : t.venues[venue]}</p>
              <h2 className="font-display text-xl tracking-wide text-violet-100">{title}</h2>
              {seven || own ? <p className="text-xs text-zinc-300">{seven?.mood ?? own?.mood}</p> : null}
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              {setup}
              <SoundSwitch />
              <LightSwitch value={light} onChange={changeLight} />
              <OffsetControl value={offset} onChange={changeOffset} />
            </div>
            <div className="flex shrink-0 gap-2 border-t border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {onBack ? <button type="button" data-testid="stage-back" onClick={onBack} className="h-12 rounded-full border border-white/20 px-5 font-semibold text-zinc-200 hover:bg-white/10">{t.start.back}</button> : null}
              <button type="button" data-testid="stage-start" autoFocus onClick={start} className="h-12 flex-1 rounded-full bg-[#ff2e88] text-lg font-semibold text-white hover:bg-[#ff4d9b]">{t.start.go}</button>
            </div>
          </div>
        </div>
      ) : null}

      <AnimatePresence>
        {phase === "paused" ? (
          <ModalFrame key="pause" label={t.pause.title} testId="stage-pause-window" cardClass="w-full max-w-[22rem]">
            <div className="max-h-[calc(100dvh-1.5rem)] space-y-3 overflow-y-auto rounded-2xl border border-white/15 bg-[#15101f] p-4 text-sm shadow-2xl">
              <h2 className="font-display text-2xl tracking-wide text-violet-100">{t.pause.title}</h2>
              <p className="text-zinc-300">{t.pause.text}</p>
              <button type="button" data-testid="stage-resume" autoFocus onClick={resume} className="h-12 w-full rounded-full bg-[#ff2e88] text-base font-semibold text-white hover:bg-[#ff4d9b]">{t.pause.resume}</button>
              <button type="button" data-testid="stage-restart" onClick={start} className="h-11 w-full rounded-full border border-white/20 font-semibold hover:bg-white/10">{t.pause.restart}</button>
              {auto ? null : (
                <div>
                  <button type="button" data-testid="stage-finish-auto" onClick={finishAuto} className="h-11 w-full rounded-full border border-white/20 font-semibold hover:bg-white/10">{t.pause.auto}</button>
                  <p className="mt-1 text-center text-xs text-zinc-400">{t.pause.autoHint}</p>
                </div>
              )}
              <SoundSwitch />
              <LightSwitch value={light} onChange={changeLight} />
              <OffsetControl value={offset} onChange={changeOffset} />
            </div>
          </ModalFrame>
        ) : null}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

/** Only outside the official build: lets the playtest robot know when and where to hit. */
function exposeForTests(l: Live, time: () => number, surface: HTMLElement | null, labels: (HTMLElement | null)[]) {
  (window as unknown as Record<string, unknown>).__msStage = {
    time, phase: () => l.phase, tally: () => l.run?.tally, accuracy: () => l.run?.result().accuracy,
    notes: () => l.run?.notes.map(({ t, lane, dur, kind, state }) => ({ t, lane, dur, kind, state })) ?? [],
    names: () => LANES.map((lane) => labels[lane]?.querySelector("span")?.textContent ?? ""),
    lanes: () => {
      const r = surface?.getBoundingClientRect();
      const s = stageLayout(r?.width ?? 0, r?.height ?? 0);
      return LANES.map((lane) => ({ x: s.x[lane], y: s.y }));
    },
  };
}
