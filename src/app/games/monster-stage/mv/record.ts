/**
 * Saving the video: the film is played once on a hidden canvas of the right size and recorded with its music, all of it
 * inside the browser; nothing leaves the device. The music is calculated before the film starts, so a slow phone can
 * lose pictures but never sound, and it goes into the file at full volume even when the game is muted.
 */

import { createKit } from "../stage/music/kit.ts";
import { createMixer, playAll, DESK_DELAY } from "../stage/music/mixer.ts";
import type { StageSong } from "../stage/music/sheet.ts";
import type { CreateMvPainter, Film } from "./contract.ts";
import { withDuration } from "./webm.ts";

export const VIDEO_SIZE = { wide: [1280, 720], tall: [720, 1280] } as const;
export const VIDEO_FPS = 30;
/** The last second goes out slowly. */
const FADE = 0.9;
/** What chats and phones open first; then what the other browsers can make. */
const TYPES = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];

/** The kind of file this browser can make, or null. */
export function videoType(): string | null {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined" || typeof AudioContext === "undefined" || typeof OfflineAudioContext === "undefined") return null;
  if (typeof HTMLCanvasElement.prototype.captureStream !== "function" || typeof AudioContext.prototype.createMediaStreamDestination !== "function") return null;
  return TYPES.find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}
const slug = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
/** The group and the song, never who plays. */
export const videoName = (film: Pick<Film, "group" | "title">, type: string) => `${[slug(film.group), slug(film.title), "mv"].filter(Boolean).join("-")}.${type.startsWith("video/mp4") ? "mp4" : "webm"}`;

const pause = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });

/** The whole music as sound, ready before the first frame. */
async function render(song: StageSong, rate: number, gone: () => boolean): Promise<AudioBuffer | null> {
  const kit = createKit(song.style, song.score.notes, song.concept);
  while (kit.prepare()) { await pause(0); if (gone()) return null; }
  const ctx = new OfflineAudioContext(2, Math.ceil((song.duration + DESK_DELAY) * rate), rate), mixer = createMixer(ctx, song, kit);
  playAll(ctx, mixer, song, 0);
  const sound = await ctx.startRendering();
  return gone() ? null : sound;
}

export type Recording = { done: Promise<{ file: File } | null>; cancel: () => void };
/**
 * Call it inside the tap (the sound of the browser wakes up there). `mirror`: the canvas on the screen, which shows what
 * is being recorded. `volume`: what the player hears meanwhile, 0 for silence.
 */
export function recordFilm(film: Film, createPainter: CreateMvPainter, { type, tall, mirror, volume, reduced, onProgress }: {
  type: string; tall: boolean; mirror: HTMLCanvasElement | null; volume: number; reduced: boolean; onProgress: (k: number) => void;
}): Recording {
  const [width, height] = VIDEO_SIZE[tall ? "tall" : "wide"], ctx = new AudioContext({ latencyHint: "playback" }), canvas = document.createElement("canvas");
  let over = false, frame = 0, recorder: MediaRecorder | null = null, stream: MediaStream | null = null, end: (file: { file: File } | null) => void = () => {};
  canvas.width = width; canvas.height = height;
  // Some browsers only record a canvas that is in the page.
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
  document.body.append(canvas);
  void ctx.resume().catch(() => {});
  const painter = createPainter(canvas, film, { reduced });
  painter.resize(width, height);

  const hide = () => {
    if (!recorder || over) return;
    // Another tab: the file waits, with the music and the picture at the same point.
    if (document.hidden) { if (recorder.state === "recording") recorder.pause(); void ctx.suspend().catch(() => {}); } else void ctx.resume().catch(() => {}).then(() => { if (!over && recorder?.state === "paused") recorder.resume(); });
  };
  const finish = (file: { file: File } | null) => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", hide);
    if (recorder && recorder.state !== "inactive") recorder.stop();
    stream?.getTracks().forEach((t) => t.stop());
    void ctx.close().catch(() => {});
    painter.destroy();
    canvas.remove();
    end(file);
  };
  const show = () => {
    const to = mirror?.getContext("2d");
    if (!mirror || !to) return;
    const k = Math.min(mirror.width / width, mirror.height / height), w = width * k, h = height * k;
    to.save();
    to.setTransform(1, 0, 0, 1, 0, 0); to.globalAlpha = 1; to.globalCompositeOperation = "source-over"; to.filter = "none";
    to.fillStyle = "#000"; to.fillRect(0, 0, mirror.width, mirror.height);
    to.drawImage(canvas, (mirror.width - w) / 2, (mirror.height - h) / 2, w, h);
    to.restore();
  };

  const run = async () => {
    const [sound] = await Promise.all([render(film.song as StageSong, ctx.sampleRate, () => over), Promise.race([painter.ready.catch(() => {}), pause(8000)])]);
    if (over || !sound) return null;
    for (let i = 0; i < 80 && ctx.state !== "running"; i += 1) await pause(15);
    if (over || ctx.state !== "running") return null;
    painter.draw(0); show();
    const out = ctx.createMediaStreamDestination(), source = ctx.createBufferSource(), level = ctx.createGain(), room = ctx.createGain();
    source.buffer = sound;
    room.gain.value = volume;
    source.connect(level); level.connect(out); level.connect(room); room.connect(ctx.destination);
    stream = new MediaStream([...canvas.captureStream(VIDEO_FPS).getVideoTracks(), ...out.stream.getAudioTracks()]);
    // About 15 MB at most: some message apps take no more than 16.
    recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3_500_000, audioBitsPerSecond: 160_000 });
    const parts: Blob[] = [], stopped = new Promise<void>((done) => { recorder!.onstop = () => done(); recorder!.onerror = () => { parts.length = 0; done(); }; });
    recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    document.addEventListener("visibilitychange", hide);
    const started = new Promise<void>((done) => { recorder!.onstart = () => done(); });
    recorder.start(1000);
    await Promise.race([started, pause(500)]);
    if (over) return null;
    const from = ctx.currentTime, zero = from + 0.06, stop = zero + film.duration;
    level.gain.setValueAtTime(1, stop - FADE); level.gain.linearRampToValueAtTime(0, stop - 0.02);
    source.start(zero, DESK_DELAY);
    if (document.hidden) hide();

    let last = -1;
    await new Promise<void>((done) => {
      const tick = () => {
        if (over) { done(); return; }
        const t = Math.max(0, ctx.currentTime - zero);
        if (t >= film.duration) { painter.draw(film.duration); show(); onProgress(1); done(); return; }
        if (t - last > 1 / VIDEO_FPS - 0.006) { last = t; painter.draw(t); show(); onProgress(t / film.duration); }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    if (over) return null;
    // The last frame gets into the file.
    await pause(80);
    if (over) return null;
    const seconds = ctx.currentTime - from;
    recorder.stop();
    await stopped;
    if (over || !parts.length) return null;
    const kind = type.split(";")[0];
    let whole = new Blob(parts, { type: kind });
    if (kind === "video/webm") {
      const head = withDuration(new Uint8Array(await whole.slice(0, 8192).arrayBuffer()), seconds);
      if (head) whole = new Blob([head as BlobPart, whole.slice(8192)], { type: kind });
    }
    return { file: new File([whole], videoName(film, type), { type: kind }) };
  };
  const done = new Promise<{ file: File } | null>((resolve) => { end = resolve; });
  run().catch(() => null).then(finish);
  return { done, cancel: () => finish(null) };
}
