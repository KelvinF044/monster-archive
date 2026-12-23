/**
 * Renders the songs of "O Palco" (Monster Stage) to files and measures them. The songs are code, so
 * this is how we check them without playing the game: the same mixer runs in an OfflineAudioContext
 * inside Chromium and the result is analysed here.
 *
 *   node scripts/monster-stage-music-render.mjs [--seeds 1,2,3,4] [--styles ballad,dance,hiphop]
 *        [--out <folder>]      WAV files (default: a temporary folder)
 *        [--export <folder>]   the first seed of each style as MP3 (needs ffmpeg; without it, WAV)
 *        [--stems]             each instrument alone: a WAV file and its loudness, to balance the mix
 *        [--rate 48000]
 *        [--single]            the debut singles of Fase 2 (form "single"), one for each concept
 *        [--concepts elegant,rebel,colorful,retro,dreamy]
 *        [--mv]                the singles cut for the music video, with the loudness around each cut
 *
 * It checks: peak below 0 dBFS, loudness (ITU-R BS.1770, integrated and per section), balance by
 * octave, silent gaps, and that the cues the player taps sit on real attacks. Exit code 1 if a
 * check fails. Playwright comes from the machine (NODE_PATH). Needs Node 22.18 or newer.
 */

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cutSingle } from "../src/app/games/monster-stage/stage/music/cut.ts";
import { buildSong } from "../src/app/games/monster-stage/stage/music/song.ts";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const arg = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] ? args[i + 1] : fallback; };
const SEEDS = arg("seeds", "1,2,3,4").split(",").map(Number);
const STYLES = arg("styles", "ballad,dance,hiphop").split(",");
const RATE = Number(arg("rate", "48000"));
const OUT = arg("out", null) ?? mkdtempSync(join(tmpdir(), "palco-"));
const EXPORT = arg("export", null);
const STEMS = args.includes("--stems");
const MV = args.includes("--mv");
const SINGLE = MV || args.includes("--single");
const CONCEPTS = SINGLE ? arg("concepts", "elegant,rebel,colorful,retro,dreamy").split(",") : [undefined];
const FORM = SINGLE ? "single" : undefined;
const songOf = (style, seed, concept) => { const song = buildSong(style, seed, FORM, concept); return MV ? cutSingle(song).song : song; };
const nameOf = (style, concept, seed) => [MV ? "mv" : null, style, concept, seed].filter(Boolean).join("-");
const LEAD_IN = 0.1, TAIL = 1.6;
const MUSIC = fileURLToPath(new URL("../src/app/games/monster-stage/stage/music/", import.meta.url));
mkdirSync(OUT, { recursive: true });

/* ---------------------------------------------------------------- rendering */

async function openPage(browser) {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.route("http://palco.local/**", (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (!name.endsWith(".ts")) return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>render</title>" });
    return route.fulfill({ contentType: "text/javascript", body: stripTypeScriptTypes(readFileSync(join(MUSIC, name), "utf8")) });
  });
  await page.goto("http://palco.local/");
  return page;
}

/** Runs in the page. Returns each channel as 32-bit floats in base64. */
async function renderInPage({ style, seed, form, concept, rate, leadIn, tail, split, mv }) {
  const [{ buildSong }, { createKit }, { createMixer, playAll }, { cutSingle }] = await Promise.all(["song", "kit", "mixer", "cut"].map((n) => import(`/${n}.ts`)));
  const whole = buildSong(style, seed, form, concept), song = mv ? cutSingle(whole).song : whole;
  const kit = createKit(style, song.score.notes, song.concept);
  const t0 = performance.now();
  while (kit.prepare());
  const kitMs = performance.now() - t0;
  const ctx = new OfflineAudioContext(split ? split.length : 2, Math.ceil((song.duration + leadIn + tail) * rate), rate);
  const mixer = createMixer(ctx, song, kit, { split });
  playAll(ctx, mixer, song, leadIn);
  const t1 = performance.now();
  const buffer = await ctx.startRendering();
  const renderMs = performance.now() - t1;
  const data = Array.from({ length: buffer.numberOfChannels }, (_, c) => {
    const bytes = new Uint8Array(buffer.getChannelData(c).buffer);
    let text = "";
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(text);
  });
  return { data, kitMs, renderMs };
}

async function render(page, options) {
  const { data, ...times } = await page.evaluate(renderInPage, { mv: MV, rate: RATE, leadIn: LEAD_IN, tail: TAIL, split: null, ...options });
  const channels = data.map((text) => { const buf = Buffer.from(text, "base64"); return new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)); });
  return { channels, left: channels[0], right: channels[1], ...times };
}

function writeWav(path, left, right) {
  const n = left.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i += 1) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), 46 + i * 4);
  }
  writeFileSync(path, buf);
}

/* ---------------------------------------------------------------- measuring */

function biquad(x, [b0, b1, b2, a1, a2]) {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i += 1) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; }
  return y;
}
/** The two filters of BS.1770 (head and low cut), for any sample rate. */
function kWeight(x) {
  const shelf = () => {
    const f = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196, K = Math.tan((Math.PI * f) / RATE), Vh = 10 ** (G / 20), Vb = Vh ** 0.4996667741545416, a0 = 1 + K / Q + K * K;
    return [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0];
  };
  const cut = () => { const f = 38.13547087602444, Q = 0.5003270373238773, K = Math.tan((Math.PI * f) / RATE), a0 = 1 + K / Q + K * K; return [1, -2, 1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0]; };
  return biquad(biquad(x, shelf()), cut());
}
const toLufs = (power) => -0.691 + 10 * Math.log10(power + 1e-12);
/** Integrated loudness with the usual gates, from K-weighted channels. */
function loudness(kl, kr, from = 0, to = Infinity) {
  const size = Math.round(RATE * 0.4), hop = Math.round(RATE * 0.1), blocks = [];
  for (let i = Math.round(from * RATE); i + size <= Math.min(kl.length, to * RATE); i += hop) { let p = 0; for (let k = i; k < i + size; k += 1) p += kl[k] * kl[k] + kr[k] * kr[k]; blocks.push(p / size); }
  const mean = (list) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
  const loud = blocks.filter((p) => toLufs(p) > -70), gate = toLufs(mean(loud)) - 10;
  return toLufs(mean(loud.filter((p) => toLufs(p) > gate)));
}
const highpass = (x, hz) => { const w = (2 * Math.PI * hz) / RATE, c = Math.cos(w), a = Math.sin(w) / 1.414, a0 = 1 + a, k = [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, (-2 * c) / a0, (1 - a) / a0]; return biquad(biquad(x, k), k); };

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) for (let k = 0, cr = 1, ci = 0; k < len / 2; k += 1) {
      const a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
    }
  }
}
const BANDS = [[30, 60], [60, 120], [120, 200], [200, 400], [400, 800], [800, 1600], [1600, 3000], [3000, 6000], [6000, 12000], [12000, 20000]];
/** Average level per band (dB, relative to the total). */
function balance(mono, from, to) {
  const size = 8192, sums = BANDS.map(() => 0);
  for (let i = Math.round(from * RATE); i + size <= Math.min(mono.length, to * RATE); i += size / 2) {
    const re = new Float64Array(size), im = new Float64Array(size);
    for (let k = 0; k < size; k += 1) re[k] = mono[i + k] * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / size));
    fft(re, im);
    for (let k = 1; k < size / 2; k += 1) { const hz = (k * RATE) / size, b = BANDS.findIndex(([a, z]) => hz >= a && hz < z); if (b >= 0) sums[b] += re[k] * re[k] + im[k] * im[k]; }
  }
  const total = sums.reduce((a, b) => a + b, 0);
  return sums.map((s) => 10 * Math.log10(s / total + 1e-12));
}

/** Attack strength over time (rise of energy in seven bands), one value every 5 ms. */
function onsets(mono) {
  const hop = Math.round(RATE * 0.005), size = 1024, count = Math.floor((mono.length - size) / hop), edges = [40, 150, 400, 1000, 2500, 5000, 9000, 16000];
  const flux = new Float32Array(count);
  let before = null;
  for (let f = 0; f < count; f += 1) {
    const re = new Float64Array(size), im = new Float64Array(size), bands = new Float64Array(edges.length - 1);
    for (let k = 0; k < size; k += 1) re[k] = mono[f * hop + k] * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / size));
    fft(re, im);
    for (let k = 1; k < size / 2; k += 1) { const hz = (k * RATE) / size; for (let b = 0; b < bands.length; b += 1) if (hz >= edges[b] && hz < edges[b + 1]) bands[b] += re[k] * re[k] + im[k] * im[k]; }
    const logs = bands.map((p) => Math.log10(p + 1e-4));
    if (before) for (let b = 0; b < logs.length; b += 1) flux[f] += Math.max(0, logs[b] - before[b]);
    before = logs;
  }
  return { flux, time: (f) => (f * hop + size / 2) / RATE };
}

/** For each cue: how far is the strongest attack nearby? The desk delay (12 ms) is part of the sound. */
function cueErrors(song, mono) {
  const { flux, time } = onsets(mono);
  const all = [...flux].sort((a, b) => a - b), floor = all[Math.floor(all.length * 0.6)];
  const errors = [];
  let missing = 0;
  for (const t of new Set(song.cues.map((c) => c.t))) {
    const at = t + LEAD_IN + 0.012;
    let best = -1, peak = 0;
    for (let f = 1; f < flux.length - 1; f += 1) {
      const d = time(f) - at;
      if (d < -0.05) continue;
      if (d > 0.05) break;
      if (flux[f] >= flux[f - 1] && flux[f] >= flux[f + 1] && flux[f] > peak) { peak = flux[f]; best = d; }
    }
    if (peak > floor * 1.15) errors.push(best); else missing += 1;
  }
  const mean = errors.reduce((a, b) => a + b, 0) / errors.length;
  const spread = errors.map((e) => Math.abs(e - mean)).sort((a, b) => a - b);
  return { total: errors.length + missing, missing, mean: mean * 1000, p90: spread[Math.floor(spread.length * 0.9)] * 1000 };
}

function measure(song, { left, right }) {
  const mono = left.map((v, i) => (v + right[i]) / 2), kl = kWeight(left), kr = kWeight(right);
  let peak = 0, longest = 0, quiet = 0, corr = 0, pl = 0, pr = 0;
  for (let i = 0; i < left.length; i += 1) { peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i])); corr += left[i] * right[i]; pl += left[i] ** 2; pr += right[i] ** 2; }
  const win = Math.round(RATE * 0.02);
  for (let i = Math.round(LEAD_IN * RATE) + win; i + win < (LEAD_IN + song.duration - song.beat * 2) * RATE; i += win) {
    let p = 0; for (let k = i; k < i + win; k += 1) p += mono[k] ** 2;
    if (10 * Math.log10(p / win + 1e-12) < -50) { quiet += 0.02; longest = Math.max(longest, quiet); } else quiet = 0;
  }
  const phoneL = highpass(left, 350), phoneR = highpass(right, 350);
  return {
    peak: 20 * Math.log10(peak), lufs: loudness(kl, kr, LEAD_IN, LEAD_IN + song.duration), phone: loudness(kWeight(phoneL), kWeight(phoneR), LEAD_IN, LEAD_IN + song.duration),
    sections: song.sections.map((s) => [s.id, loudness(kl, kr, s.start + LEAD_IN, s.end + LEAD_IN)]),
    bands: balance(mono, LEAD_IN, LEAD_IN + song.duration), chorus: balance(mono, song.sections.find((s) => s.id === "chorus").start + LEAD_IN, song.sections.find((s) => s.id === "chorus").end + LEAD_IN),
    gap: longest, width: corr / Math.sqrt(pl * pr), cues: cueErrors(song, mono),
  };
}

/* ---------------------------------------------------------------- run */

const f1 = (n) => n.toFixed(1).padStart(6);
const browser = await chromium.launch();
let failed = false;
const fail = (text) => { failed = true; console.log(`  FAIL ${text}`); };
const results = [];

await Promise.all(STYLES.flatMap((style) => (SINGLE && !STEMS ? CONCEPTS.map((c) => [style, [c]]) : [[style, CONCEPTS]])).map(async ([style, concepts]) => {
  const page = await openPage(browser);
  const lines = [];
  for (const concept of concepts) if (STEMS) {
    const song = songOf(style, SEEDS[0], concept);
    const list = [...new Set(song.score.notes.map((n) => n.inst))];
    const chorus = song.sections.find((s) => s.id === "chorus"), verse = song.sections.find((s) => s.id === "verse") ?? song.sections[0], killing = song.sections.find((s) => s.id === "killing") ?? verse;
    lines.push(`\n${nameOf(style, concept)}: each instrument alone, before ducking and mastering (LUFS in verse / chorus / killing; "phone" = chorus above 350 Hz)`);
    const { channels } = await render(page, { style, seed: SEEDS[0], form: FORM, concept, split: list });
    list.forEach((inst, i) => {
      const x = channels[i], k = kWeight(x), p = kWeight(highpass(x, 350));
      const at = (s, y = k) => loudness(y, y, s.start + LEAD_IN, s.end + LEAD_IN);
      let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
      writeWav(join(OUT, `${nameOf(style, concept, SEEDS[0])}-${inst}.wav`), x, x);
      lines.push(`  ${inst.padEnd(9)} ${f1(at(verse))} ${f1(at(chorus))} ${f1(at(killing))}  phone ${f1(at(chorus, p))}  peak ${f1(20 * Math.log10(peak))}`);
    });
  } else {
    for (const seed of SEEDS) {
      const song = songOf(style, seed, concept), audio = await render(page, { style, seed, form: FORM, concept });
      const m = measure(song, audio);
      results.push({ style, seed, concept, m });
      writeWav(join(OUT, `${nameOf(style, concept, seed)}.wav`), audio.left, audio.right);
      lines.push(`\n${nameOf(style, concept)} seed ${seed}: ${song.duration.toFixed(1)} s, ${song.bpm} bpm, ${song.score.notes.length} notes, ${song.cues.length} cues (kit ${audio.kitMs.toFixed(0)} ms, render ${(audio.renderMs / 1000).toFixed(1)} s)`);
      lines.push(`  peak ${m.peak.toFixed(2)} dBFS | loudness ${m.lufs.toFixed(1)} LUFS | on a phone ${m.phone.toFixed(1)} | stereo correlation ${m.width.toFixed(2)} | longest silence ${(m.gap * 1000).toFixed(0)} ms`);
      lines.push(`  sections ${m.sections.map(([id, l]) => `${id} ${l.toFixed(1)}`).join(" | ")}`);
      lines.push(`  bands Hz ${BANDS.map(([a]) => String(a).padStart(6)).join("")}`, `     song ${m.bands.map(f1).join("")}`, `   chorus ${m.chorus.map(f1).join("")}`);
      lines.push(`  cues on an attack ${m.cues.total - m.cues.missing}/${m.cues.total}, average offset ${m.cues.mean.toFixed(1)} ms, 90% within ${m.cues.p90.toFixed(1)} ms of it`);
    }
  }
  console.log(lines.join("\n"));
}));
await browser.close();

if (!STEMS) {
  console.log("\nChecks");
  for (const { style, seed, concept, m } of results) {
    const name = nameOf(style, concept, seed), by = (id) => m.sections.filter(([s]) => s === id).map(([, l]) => l);
    if (m.peak > -0.2) fail(`${name}: peak ${m.peak.toFixed(2)} dBFS`);
    if (!MV && Math.min(...by("chorus")) < by("verse")[0] + 1.5) fail(`${name}: chorus is not clearly above the verse`);
    if (by("chorus")[1] < by("chorus")[0] - 0.5) fail(`${name}: last chorus is weaker than the first`);
    // The killing part of the single is stop-time: a moment without the band is what it is.
    if (m.gap > (SINGLE ? 0.6 : 0.35)) fail(`${name}: ${(m.gap * 1000).toFixed(0)} ms of silence`);
    if (SINGLE && by("bridge")[0] > by("chorus")[0] - (MV ? 1.5 : 2.5)) fail(`${name}: the bridge does not drop`);
    if (m.bands[3] > -4.5) fail(`${name}: muddy (200-400 Hz at ${m.bands[3].toFixed(1)} dB)`);
    if (m.bands[7] > -9) fail(`${name}: piercing (3-6 kHz at ${m.bands[7].toFixed(1)} dB)`);
    if (m.cues.missing / m.cues.total > 0.06) fail(`${name}: ${m.cues.missing} cues without an attack`);
    if (Math.abs(m.cues.mean) > 12 || m.cues.p90 > 20) fail(`${name}: cues off by ${m.cues.mean.toFixed(1)} ms, spread ${m.cues.p90.toFixed(1)} ms`);
  }
  const all = results.map((r) => r.m.lufs), spread = Math.max(...all) - Math.min(...all);
  if (spread > 1.5) fail(`loudness differs by ${spread.toFixed(1)} dB between songs`);
  if (!failed) console.log(`  all good (loudness spread ${spread.toFixed(1)} dB)`);
  console.log(`  WAV files in ${OUT}`);
  if (EXPORT) {
    mkdirSync(EXPORT, { recursive: true });
    for (const [style, concept] of STYLES.flatMap((x) => CONCEPTS.map((c) => [x, c]))) {
      const wav = join(OUT, `${nameOf(style, concept, SEEDS[0])}.wav`), mp3 = join(EXPORT, `musica-${nameOf(style, concept)}.mp3`);
      const done = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-b:a", "256k", mp3]);
      if (done.status === 0) console.log(`  ${mp3}`);
      else { writeFileSync(join(EXPORT, `musica-${nameOf(style, concept)}.wav`), readFileSync(wav)); console.log(`  ffmpeg not available: musica-${nameOf(style, concept)}.wav`); }
    }
  }
}
process.exit(failed ? 1 : 0);
