/**
 * Plays a song of "O Palco" live. The audio clock rules: notes are written a fraction of a second
 * ahead on the AudioContext timeline, and `time()` tells where the ear is, not where the code is.
 * When the browser gives no sound at all, a silent clock takes over and the game goes on.
 */

import type { SongData, StagePlayer } from "../contract.ts";
import { createKit } from "./kit.ts";
import { createMixer, DESK_DELAY, type Mixer } from "./mixer.ts";
import { buildSong, type StageSong } from "./song.ts";

export const COUNT_IN_BEATS = 4;

/** How far ahead notes are written (seconds), and how often we look. In a hidden tab timers get slow, so we write more. */
const AHEAD = 0.22, AHEAD_HIDDEN = 1.6, LOOK_EVERY = 40;
/** Longest wait for the browser to unlock the sound before the silent clock takes over. */
const UNLOCK_MS = 1200;
/** Longest wait for whatever has to be ready together with the music. */
const WAIT_MS = 6000;

const now = () => performance.now() / 1000;
const wait = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });

/** True when the context is really running (its clock moves), within the time limit. */
async function unlocked(ctx: AudioContext): Promise<boolean> {
  const from = ctx.currentTime, limit = now() + UNLOCK_MS / 1000;
  await Promise.race([ctx.resume().catch(() => {}), wait(UNLOCK_MS)]);
  while (now() < limit) {
    if (ctx.state === "running" && ctx.currentTime > from) return true;
    await wait(15);
  }
  return ctx.state === "running" && ctx.currentTime > from;
}

export function createStagePlayer(song: SongData, options: { muted: boolean; volume: number; /** Beats counted before t = 0. */ countIn?: number; /** The song waits for this (pictures that are loading), up to WAIT_MS. */ after?: Promise<unknown> }): StagePlayer {
  const full: StageSong = "score" in song ? (song as StageSong) : buildSong(song.style, song.seed);
  const { notes } = full.score;
  const countIn = options.countIn ?? COUNT_IN_BEATS, first = -countIn * full.beat;

  let muted = options.muted, volume = options.volume, crowd = 0;
  let ctx: AudioContext | null = null, mixer: Mixer | null = null;
  /** AudioContext time of t = 0. */
  let origin = 0;
  let next = 0;
  /** Pause asked while the browser was still unlocking the sound. */
  let pauseSoon = false;
  let state: "ready" | "starting" | "running" | "paused" | "stopped" = "ready";
  /** Last position given, and when: `time()` moves smoothly between the jumps of the audio clock. */
  let shown = first, shownAt = 0;
  /** Silent clock, when there is no sound: the position and the moment it was right. */
  let silent: { at: number; from: number } | null = null;
  let looking: ReturnType<typeof setInterval> | undefined, preparing: ReturnType<typeof setTimeout> | undefined;

  // Instruments are calculated in small pieces between frames, from the moment the screen opens.
  const kit = createKit(full.style, notes, full.concept);
  const prepare = () => { preparing = state !== "stopped" && kit.prepare() ? setTimeout(prepare, 4) : undefined; };
  if (typeof window !== "undefined") preparing = setTimeout(prepare, 0);

  /** Seconds between the audio clock and the ear. Browsers that do not know say nothing or zero. */
  const latency = (c: AudioContext) => {
    const seconds = c.outputLatency || c.baseLatency || 0;
    return DESK_DELAY + (seconds > 0 && seconds < 0.6 ? seconds : 0);
  };

  const time = (): number => {
    if (state !== "running") return shown;
    if (silent) { shown = silent.at + now() - silent.from; return shown; }
    if (!ctx || ctx.state !== "running") return shown;
    const at = now(), passed = at - shownAt;
    const real = ctx.currentTime - latency(ctx) - origin, guess = shown + passed, off = real - guess;
    // The audio clock advances in blocks. Follow the steady timer and lean gently on the audio one;
    // after a real jump (another speaker, a hidden tab) go straight to the truth.
    const position = Math.abs(off) > 0.07 ? real : guess + off * (1 - Math.exp(-passed / 0.3));
    shown = Math.max(first, Math.abs(off) > 0.07 ? position : Math.max(shown, position));
    shownAt = at;
    return shown;
  };

  const look = () => {
    if (!ctx || !mixer || state !== "running") return;
    const until = ctx.currentTime + (typeof document !== "undefined" && document.hidden ? AHEAD_HIDDEN : AHEAD);
    for (; next < notes.length && origin + notes[next].t < until; next += 1) {
      const n = notes[next];
      // Too late for a short sound (the phone froze for a moment): better skipped than out of time.
      if (origin + n.t > ctx.currentTime - 0.04) mixer.play(n, origin + n.t);
    }
  };
  const lookOften = () => { clearInterval(looking); looking = setInterval(look, LOOK_EVERY); look(); };

  const goSilent = () => {
    clearInterval(looking);
    if (ctx) void ctx.close().catch(() => {});
    ctx = null; mixer = null;
    silent = { at: shown, from: now() };
  };

  const pause = () => {
    if (state === "starting") pauseSoon = true;
    if (state !== "running") return;
    time();
    state = "paused";
    clearInterval(looking);
    // Suspending freezes every sound and the audio clock at the same point: nothing to reschedule.
    if (ctx) void ctx.suspend().catch(() => {});
  };

  const others = async () => { if (options.after) await Promise.race([options.after.catch(() => {}), wait(WAIT_MS)]); };
  const applyVolume = () => mixer?.setVolume(muted ? 0 : volume);

  return {
    time,
    start: async () => {
      if (state !== "ready") return;
      state = "starting";
      try {
        // Everything up to the first `await` runs inside the tap: that is what unlocks the sound.
        ctx = new AudioContext({ latencyHint: "interactive" });
        if (!(await unlocked(ctx))) throw new Error("no sound");
        if ((state as string) === "stopped") return;
        // Without a count-in there is no time to calculate instruments while the song runs: all of them first.
        if (!countIn) while (kit.prepare()) { await wait(0); if ((state as string) === "stopped") return; }
        await others();
        if ((state as string) === "stopped") return;
        mixer = createMixer(ctx, full, kit);
        mixer.setVolume(muted ? 0 : volume, 0);
        if (crowd) mixer.setCrowd(crowd);
        origin = ctx.currentTime + 0.1 - first;
        for (let i = 0; i < countIn; i += 1) mixer.tick(origin - (countIn - i) * full.beat, i === 0);
        mixer.automate(origin);
        shown = first; shownAt = now();
        state = "running";
        lookOften();
      } catch {
        await others();
        if ((state as string) === "stopped") return;
        goSilent();
        state = "running";
      }
      if (pauseSoon) { pauseSoon = false; pause(); }
    },
    pause,
    resume: async () => {
      pauseSoon = false;
      if (state !== "paused") {
        // A phone call or another app can stop the sound without asking us.
        if (state === "running" && ctx && ctx.state !== "running" && !(await unlocked(ctx)) && (state as string) === "running") goSilent();
        return;
      }
      if (ctx && !(await unlocked(ctx))) { if ((state as string) === "paused") goSilent(); }
      if ((state as string) !== "paused") return;
      if (silent) silent = { at: shown, from: now() };
      shownAt = now();
      state = "running";
      if (ctx) lookOften();
    },
    stop: () => {
      if (state === "stopped") return;
      time();
      state = "stopped";
      clearInterval(looking); clearTimeout(preparing);
      const closing = ctx;
      mixer?.setVolume(0, 0.2);
      ctx = null; mixer = null;
      if (closing) setTimeout(() => { void closing.close().catch(() => {}); }, closing.state === "running" ? 260 : 0);
    },
    setMuted: (value) => { muted = value; applyVolume(); },
    setVolume: (value) => { volume = Math.max(0, Math.min(1, value)); applyVolume(); },
    hit: (judgement, lane) => { if (state === "running") mixer?.hit(judgement, lane, shown); },
    setCrowd: (level) => { crowd = level; mixer?.setCrowd(level); },
  };
}
