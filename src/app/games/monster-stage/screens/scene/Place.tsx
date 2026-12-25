import { useRef, type CSSProperties, type ReactNode } from "react";

import { useSleep } from "../../agency/sky";
import type { BackdropId } from "../../backdrops";
import { sparklePath } from "../../icons";

/**
 * The place where a scene of the story happens (Fase 1, package P5; Fase 2, package 5): the painting under a slow camera, the lights that are
 * already in it woken up by code (in the painting's own coordinates, 1344x768) and the weather in front of the lens.
 * Transform and opacity only; the loops stop with reduced motion and in a hidden tab (game.css, "Package P5").
 */
export type Air = "snow" | "rain" | "petals" | "heat" | "fireworks" | "night" | "cold" | "warm" | "breath" | "shimmer";

/** Camera: where it looks at the beginning and at the end (0..1 of the width of the painting), and how close it gets. */
const LOOK: Record<BackdropId, [from: number, to: number, zoom: number, y?: number]> = {
  sunrise: [0.24, 0.42, 1.08], river: [0.42, 0.6, 1.1], fair: [0.4, 0.54, 1.08], radio: [0.52, 0.36, 1.1], stairs: [0.6, 0.72, 1.12], garage: [0.62, 0.5, 1.1],
  hall: [0.26, 0.44, 1.08], agency: [0.32, 0.52, 1.1], office: [0.34, 0.58, 1.08], studio: [0.62, 0.4, 1.1], street: [0.74, 0.6, 1.08], phone: [0.3, 0.5, 1.12],
  city: [0.44, 0.66, 1.06], showcase: [0.7, 0.55, 1.1], bank: [0.4, 0.6, 1.06],
  christmas: [0.26, 0.44, 1.1, 0.42], snowset: [0.66, 0.5, 1.08, 0.5], sewing: [0.6, 0.44, 1.12, 0.45], seollal: [0.42, 0.56, 1.06, 0.4], corridor: [0.44, 0.52, 1.14, 0.38], offstage: [0.36, 0.56, 1.08, 0.5], meeting: [0.44, 0.56, 1.06, 0.4],
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Always the same drawing: no dice of the game here. */
const roll = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 217.3) * 43758.5453; return v - Math.floor(v); };

/** A glow on the painting. `x`, `y`, `r` in pixels of the 1344x768 picture. */
const Glow = ({ x, y, r, c, a = 0.8, cls = "ms-softlight", d = 0 }: { x: number; y: number; r: number; c: string; a?: number; cls?: string; d?: number }) => (
  <i className="absolute" style={{ left: `${(x / 13.44).toFixed(2)}%`, top: `${(y / 7.68).toFixed(2)}%`, width: `${((r * 2) / 13.44).toFixed(2)}%`, aspectRatio: "1", translate: "-50% -50%", opacity: a }}>
    <i className={`absolute inset-0 rounded-full ${cls}`} style={{ background: `radial-gradient(closest-side, ${c}, transparent)`, animationDelay: `${-d}s` }} />
  </i>
);
/** A shaft of light: polygon in percent of the painting. */
const Shaft = ({ poly, c, a = 0.6, d = 0 }: { poly: string; c: string; a?: number; d?: number }) => (
  <i className="absolute inset-0" style={{ opacity: a }}><i className="ms-softlight absolute inset-0" style={{ clipPath: `polygon(${poly})`, background: c, animationDelay: `${-d}s` }} /></i>
);
const Motes = ({ n, box, c = "#fff0c4" }: { n: number; box: [x: number, y: number, w: number, h: number]; c?: string }) => range(n).map((i) => (
  <i key={i} className="ms-mote absolute rounded-full" style={{ left: `${box[0] + roll(i, 1) * box[2]}%`, top: `${box[1] + roll(i, 2) * box[3]}%`, width: `${0.22 + roll(i, 3) * 0.3}%`, aspectRatio: "1", background: c, animationDelay: `${-roll(i, 4) * 8.4}s` }} />
));
const Bulbs = ({ at, c = "#ffd27a", r = 26 }: { at: [number, number][]; c?: string; r?: number }) => at.map(([x, y], i) => <Glow key={i} x={x} y={y} r={r} c={c} cls="ms-bulbs" a={0.95} d={i * 0.61} />);

/** Steam over a cup or a bowl. `at` in pixels of the painting: where it leaves; `w` and `h` in percent. */
const Steam = ({ at, w, h }: { at: [number, number][]; w: number; h: number }) => at.flatMap(([x, y], k) => [0, 1].map((i) => (
  <i key={`${k}-${i}`} className="ms-steam absolute rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.62),transparent)]" style={{ left: `${(x / 13.44 - w / 2 + (i - 0.5) * w * 0.5).toFixed(2)}%`, top: `${(y / 7.68 - h).toFixed(2)}%`, width: `${w}%`, height: `${h}%`, animationDelay: `${-(k * 1.1 + i * 1.95)}s` }} />
)));
/** Snow far away, on the other side of a window. The parent is a size container. */
const Flakes = ({ n }: { n: number }) => range(n).map((i) => { const size = 0.35 + roll(i, 5) * 0.5, time = 9 + roll(i, 6) * 7; return <i key={i} className="ms-descend absolute top-[-6%] block rounded-full bg-white" style={{ left: `${roll(i, 1) * 106 - 6}%`, width: `${size}cqw`, height: `${size}cqw`, opacity: 0.6 + roll(i, 7) * 0.4, animationDuration: `${time}s`, animationDelay: `${-roll(i, 2) * time}s`, "--drift": `${2 + roll(i, 3) * 8}cqw` } as CSSProperties} />; });
/** The string of lights of the Christmas tree. */
const TREE: [number, number][] = ([[30, 62], [55, 68], [80, 66], [110, 55], [25, 140], [50, 138], [75, 132], [100, 125], [8, 180], [30, 195], [60, 205], [90, 205], [118, 200], [165, 170], [0, 235], [15, 262], [40, 285], [75, 300], [110, 300], [140, 292], [8, 390], [40, 385], [70, 378], [100, 370], [140, 355], [185, 340]] as [number, number][]).map(([x, y]) => [x * 1.5, y * 1.5]);

/** What is alive in each painting. */
const LIFE: Partial<Record<BackdropId, ReactNode>> = {
  sunrise: (
    <>
      <Glow x={323} y={242} r={330} c="rgba(255,214,150,0.9)" /><Glow x={323} y={242} r={90} c="#fffbe8" a={1} />
      <i className="ms-mist absolute inset-x-[-20%] top-[52%] h-[30%] bg-[radial-gradient(50%_60%_at_30%_50%,rgba(255,226,236,0.75),transparent),radial-gradient(40%_50%_at_75%_60%,rgba(236,214,255,0.65),transparent)]" />
    </>
  ),
  river: (
    <>
      <Shaft poly="30% 0, 62% 0, 44% 100%, 6% 100%" c="linear-gradient(rgba(255,250,214,0.65), transparent 85%)" />
      {range(12).map((i) => <i key={i} className="ms-twinkle absolute h-[0.35%] rounded-full bg-white" style={{ left: `${22 + roll(i, 1) * 34}%`, top: `${58 + roll(i, 2) * 22}%`, width: `${1.2 + roll(i, 3) * 2.4}%`, animationDelay: `${-roll(i, 4) * 3.4}s` }} />)}
      <Glow x={820} y={420} r={260} c="rgba(255,226,236,0.8)" />
    </>
  ),
  fair: (
    <>
      <Bulbs c="#ffcf7a" r={30} at={[[107, 20], [160, 58], [222, 86], [290, 112], [355, 128], [520, 90], [600, 128], [668, 150], [760, 148], [840, 140], [930, 128], [1010, 92], [1080, 66], [1160, 40], [470, 150], [560, 186], [650, 200], [740, 200]]} />
      <Glow x={440} y={650} r={150} c="rgba(255,150,80,0.65)" /><Glow x={770} y={650} r={190} c="rgba(255,190,110,0.5)" d={2} />
    </>
  ),
  radio: (
    <>
      <Glow x={362} y={270} r={210} c="rgba(255,60,60,0.6)" /><Glow x={362} y={270} r={60} c="#ffb0a0" a={0.95} />
      <Shaft poly="0 22%, 16% 6%, 46% 100%, 6% 100%" c="linear-gradient(120deg, rgba(255,238,190,0.5), transparent 80%)" /><Motes n={12} box={[4, 20, 40, 60]} />
      {range(9).map((i) => <i key={i} className="ms-eq absolute w-[0.7%] rounded-sm bg-[#ffb32e]" style={{ left: `${60 + i * 1.6}%`, top: "56.4%", height: "3%", animationDelay: `${-roll(i, 1) * 5}s` }} />)}
    </>
  ),
  stairs: (
    <>
      <Shaft poly="17% 10%, 24% 12%, 78% 100%, 30% 100%" c="linear-gradient(140deg, rgba(190,216,255,0.75), rgba(120,170,255,0.12) 70%, transparent)" a={0.9} />
      <Glow x={252} y={150} r={150} c="rgba(206,226,255,0.75)" /><Glow x={966} y={40} r={330} c="rgba(255,196,92,0.6)" d={2.4} /><Motes n={20} box={[18, 18, 46, 70]} c="#dbe8ff" />
      <Shaft poly="66% 0, 80% 0, 92% 100%, 40% 100%" c="linear-gradient(rgba(255,200,110,0.42), transparent 80%)" d={3} />
    </>
  ),
  garage: (
    <>
      <Bulbs c="#ffd98a" r={36} at={[[405, 24], [490, 46], [565, 70], [640, 84], [705, 78], [815, 100], [885, 88], [960, 58], [1044, 44], [1120, 26], [1206, 12]]} />
      <Glow x={700} y={190} r={240} c="rgba(255,190,120,0.42)" /><Motes n={12} box={[20, 20, 70, 60]} c="#ffe2b0" />
      {range(3).map((i) => <i key={i} className="ms-echo absolute rounded-full border-[0.2cqw] border-[#ff9fd0]" style={{ left: "47.5%", top: "4%", width: "13%", aspectRatio: "1", animationDelay: `${i * 0.9}s` }} />)}
    </>
  ),
  hall: (
    <>
      <Shaft poly="17% 1%, 20.5% 0, 49% 66%, 27% 66%" c="linear-gradient(rgba(214,244,255,0.75), rgba(190,230,255,0.12))" a={0.85} /><Glow x={245} y={20} r={120} c="#e8fbff" /><Glow x={862} y={510} r={330} c="rgba(150,220,255,0.45)" d={3} />
      <Motes n={16} box={[18, 8, 34, 60]} c="#e6faff" />
    </>
  ),
  agency: (
    <>
      <Shaft poly="0 0, 44% 0, 86% 100%, 20% 100%" c="linear-gradient(130deg, rgba(255,214,170,0.6), transparent 72%)" /><Glow x={330} y={150} r={380} c="rgba(255,206,170,0.55)" /><Motes n={18} box={[10, 10, 70, 70]} c="#ffe9cf" />
      <Bulbs c="#ffe2a0" r={14} at={[[62, 60], [98, 92], [128, 110], [168, 126], [220, 134], [272, 130], [322, 128], [380, 116]]} />
    </>
  ),
  office: <><Glow x={410} y={210} r={360} c="rgba(190,170,255,0.4)" /><Glow x={1190} y={510} r={260} c="rgba(150,170,255,0.42)" cls="ms-tv" d={2} />{range(9).map((i) => <Glow key={i} x={440 + i * 62} y={330 + roll(i, 2) * 40} r={13} c="#fff0c4" cls="ms-twinkle" d={i * 0.7} />)}</>,
  studio: (
    <>
      <Shaft poly="70% 18%, 78% 18%, 84% 100%, 38% 100%" c="linear-gradient(200deg, rgba(255,240,206,0.7), transparent 78%)" /><Shaft poly="92% 14%, 97% 14%, 90% 100%, 66% 100%" c="linear-gradient(190deg, rgba(255,240,206,0.55), transparent 78%)" d={2} /><Motes n={18} box={[36, 22, 46, 66]} />
    </>
  ),
  street: <><Glow x={778} y={560} r={120} c="rgba(236,246,255,0.95)" /><Glow x={928} y={560} r={120} c="rgba(236,246,255,0.95)" d={1} /><Shaft poly="58% 74%, 70% 74%, 78% 100%, 44% 100%" c="linear-gradient(rgba(214,234,255,0.5), transparent)" /><Glow x={1180} y={320} r={110} c="rgba(255,250,220,0.55)" cls="ms-lamp" /></>,
  phone: (
    <>
      <Glow x={370} y={690} r={260} c="rgba(190,226,255,0.75)" /><Glow x={250} y={40} r={90} c="rgba(255,226,160,0.8)" />
      {range(12).map((i) => <Glow key={i} x={60 + i * 78} y={250 + roll(i, 1) * 170} r={9} c="#fff2c0" cls="ms-twinkle" d={roll(i, 2) * 3} />)}
      {range(3).map((i) => <i key={i} className="ms-steam absolute w-[3%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.5),transparent)]" style={{ left: `${5.6 + i * 0.9}%`, top: "44%", height: "18%", animationDelay: `${-i * 1.3}s` }} />)}
    </>
  ),
  city: (
    <>
      {range(26).map((i) => <Glow key={i} x={410 + roll(i, 1) * 860} y={470 + roll(i, 2) * 220} r={10} c="#ffdf9a" cls="ms-twinkle" d={roll(i, 3) * 3.4} />)}
      <Glow x={1134} y={92} r={36} c="#ff5a6e" cls="ms-beacon" /><i className="ms-mist absolute inset-x-[-20%] top-[58%] h-[20%] bg-[radial-gradient(50%_60%_at_40%_50%,rgba(255,190,220,0.45),transparent)]" />
    </>
  ),
  showcase: (
    <>
      <Shaft poly="61% 60%, 63% 60%, 52% 24%, 34% 6%" c="linear-gradient(20deg, rgba(255,190,90,0.75), transparent)" /><Shaft poly="73% 62%, 75% 62%, 86% 18%, 62% 10%" c="linear-gradient(0deg, rgba(120,130,255,0.75), transparent)" d={2} /><Shaft poly="86% 63%, 88% 63%, 100% 26%, 90% 6%" c="linear-gradient(0deg, rgba(255,220,110,0.7), transparent)" d={4} />
      <Glow x={990} y={200} r={330} c="rgba(255,170,240,0.55)" /><Glow x={250} y={320} r={220} c="rgba(170,230,255,0.45)" d={3} />
    </>
  ),
  christmas: (
    <>
      {/* The snow is outside: it falls behind the glass. */}
      <i className="absolute left-[18.6%] top-0 block h-[61%] w-[63%] overflow-hidden [container-type:size]"><Flakes n={26} /></i>
      {range(16).map((i) => <Glow key={i} x={330 + roll(i, 1) * 740} y={345 + roll(i, 2) * 90} r={9} c="#ffdf9a" cls="ms-twinkle" d={roll(i, 3) * 3.4} />)}
      <Glow x={90} y={330} r={330} c="rgba(255,196,110,0.42)" d={1.4} />
      <Bulbs c="#ffd27a" r={22} at={TREE.filter((_, i) => i % 3 === 0)} /><Bulbs c="#ff9f7a" r={19} at={TREE.filter((_, i) => i % 3 === 1)} /><Bulbs c="#fff0c0" r={19} at={TREE.filter((_, i) => i % 3 === 2)} />
      <Steam at={[[505, 440], [606, 432], [676, 446]]} w={4.4} h={13} /><Glow x={1190} y={150} r={420} c="rgba(255,170,130,0.3)" d={2.6} />
    </>
  ),
  snowset: (
    <>
      <Glow x={867} y={423} r={250} c="rgba(255,236,190,0.75)" /><Glow x={867} y={423} r={58} c="#fffbe6" a={0.95} /><Glow x={790} y={541} r={120} c="rgba(255,236,190,0.7)" d={1.7} />
      <Shaft poly="63% 57%, 66% 57%, 84% 98%, 42% 98%" c="linear-gradient(rgba(255,240,200,0.4), transparent)" />
      {[[58, 428, 110], [249, 488, 90], [403, 517, 70], [537, 532, 60], [153, 68, 80], [447, 258, 66], [523, 338, 50], [1311, 120, 90], [1204, 222, 60], [1104, 517, 70]].map(([x, y, r], i) => <Glow key={x} x={x} y={y} r={r} c="rgba(255,206,110,0.6)" d={i * 0.7} />)}
      {/* The red light of the camera, and the film light of the tent. */}
      <Glow x={752} y={505} r={16} c="#ff4a5a" cls="ms-beacon" a={0.95} /><Glow x={1240} y={420} r={150} c="rgba(170,206,255,0.4)" d={2} />
      <i className="ms-mist absolute inset-x-[-20%] top-[80%] h-[24%] bg-[radial-gradient(50%_60%_at_30%_50%,rgba(214,234,255,0.55),transparent),radial-gradient(40%_50%_at_75%_60%,rgba(236,244,255,0.5),transparent)]" />
    </>
  ),
  sewing: (
    <>
      {/* One lamp in a dark room: a warm pool over the table, and dust and lint in it. */}
      <i className="absolute inset-0 bg-[linear-gradient(rgba(20,8,60,0.45),rgba(20,8,60,0.2)_55%,rgba(16,6,48,0.5))]" />
      <Glow x={676} y={262} r={560} c="rgba(255,176,96,0.42)" /><Glow x={676} y={262} r={230} c="rgba(255,214,140,0.85)" d={1.2} /><Glow x={676} y={262} r={46} c="#fff6d8" a={1} />
      <Shaft poly="47.5% 35%, 53% 35%, 74% 100%, 26% 100%" c="linear-gradient(rgba(255,206,130,0.55), transparent 90%)" />
      {range(11).map((i) => <Glow key={i} x={348 + roll(i, 1) * 640} y={280 + roll(i, 2) * 150} r={7} c="#cfe0ff" cls="ms-twinkle" d={roll(i, 3) * 3.4} />)}
      <Motes n={22} box={[34, 30, 32, 60]} c="#ffe6b8" />
    </>
  ),
  seollal: (
    <>
      {/* The painting is a morning; the scene is at night, under a paper lamp. */}
      <i className="absolute inset-0 mix-blend-multiply bg-[radial-gradient(60%_90%_at_50%_62%,#ffe2ae,#e2a878_46%,#7d5590_100%)]" />
      <i className="absolute left-[50.3%] top-0 block h-[35.8%] w-[29.6%] overflow-hidden mix-blend-multiply bg-[linear-gradient(#26358a,#5d6cc0)]" />
      <i className="absolute left-[50.3%] top-0 block h-[35.8%] w-[29.6%] overflow-hidden [container-type:size]"><Flakes n={14} /></i>
      <Glow x={672} y={430} r={560} c="rgba(255,206,130,0.5)" />
      <Steam at={[[672, 336], [672, 404], [672, 508], [672, 660]]} w={7} h={20} />
      <span className="ms-lampswing absolute left-1/2 top-[-2%] block w-[13%] -translate-x-1/2">
        <i className="ms-softlight absolute inset-[-80%] rounded-full bg-[radial-gradient(closest-side,rgba(255,222,150,0.75),transparent)]" />
        <svg viewBox="0 0 200 170" className="relative w-full overflow-visible"><path d="M100 0V34" stroke="#160c28" strokeWidth="7" /><path d="M62 34H138C176 58 176 128 138 152H62C24 128 24 58 62 34Z" fill="#ffe9b4" stroke="#160c28" strokeWidth="7" strokeLinejoin="round" /><path d="M36 74Q100 86 164 74M34 106Q100 120 166 106M100 34V152M66 36C52 66 52 120 66 150M134 36C148 66 148 120 134 150" fill="none" stroke="#c98a4a" strokeWidth="4" opacity="0.7" /><path d="M54 58c-8 18-8 42-2 58" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.9" /></svg>
      </span>
    </>
  ),
  corridor: (
    <>
      {[[674, 12, 170], [674, 75, 150], [674, 135, 120], [671, 171, 90], [671, 197, 70], [671, 221, 50]].map(([x, y, r], i) => <Glow key={y} x={x} y={y} r={r} c="rgba(255,244,190,0.7)" cls={i === 2 ? "ms-bulbs" : "ms-softlight"} d={i * 0.9} />)}
      <Glow x={675} y={376} r={360} c="rgba(255,240,170,0.65)" /><Glow x={675} y={376} r={130} c="#fffbe0" a={0.9} d={1.4} />
      <Shaft poly="43% 64%, 57% 64%, 76% 100%, 24% 100%" c="linear-gradient(rgba(255,246,200,0.55), transparent)" d={1} />
      <Glow x={918} y={400} r={150} c="rgba(200,240,255,0.5)" cls="ms-tv" /><Motes n={14} box={[34, 14, 32, 66]} c="#fffbe0" />
    </>
  ),
  offstage: (
    <>
      {[[720, 30, 480, 560, 0], [838, 60, 720, 620, 1.3], [940, 50, 1000, 560, 2.6], [1050, 78, 900, 600, 3.9]].map(([x, y, to, down, d]) => <Shaft key={x} poly={`${x / 13.44 - 0.5}% ${y / 7.68}%, ${x / 13.44 + 0.5}% ${y / 7.68}%, ${to / 13.44 + 7}% ${down / 7.68}%, ${to / 13.44 - 7}% ${down / 7.68}%`} c="linear-gradient(rgba(226,176,255,0.75), transparent)" d={d} />)}
      {range(26).map((i) => <Glow key={i} x={610 + roll(i, 1) * 380} y={300 + roll(i, 2) * 150 + roll(i, 1) * 60} r={10} c={["#ffd0f4", "#bfe6ff", "#ffe9a8"][i % 3]} cls="ms-twinkle" d={roll(i, 3) * 3.4} />)}
      <Glow x={800} y={520} r={420} c="rgba(255,90,220,0.45)" /><Glow x={150} y={680} r={330} c="rgba(255,206,110,0.5)" d={2} /><Motes n={16} box={[24, 20, 50, 66]} c="#f4d6ff" />
    </>
  ),
  meeting: (
    <>
      {[[150, 60, 200], [1210, 80, 200], [672, 230, 420]].map(([x, y, r], i) => <Glow key={x} x={x} y={y} r={r} c="rgba(255,190,236,0.5)" d={i * 1.2} />)}
      <Shaft poly="30% 0, 36% 0, 62% 66%, 38% 66%" c="linear-gradient(rgba(255,240,214,0.55), transparent)" /><Shaft poly="64% 0, 70% 0, 62% 66%, 38% 66%" c="linear-gradient(rgba(255,214,244,0.55), transparent)" d={2} /><Motes n={14} box={[26, 10, 48, 50]} c="#fff0fa" />
    </>
  ),
};

const PETAL = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2c6 1 9 7 7 13-1 4-4 6-7 3-3 3-6 1-7-3C3 9 6 3 12 2Z" fill="#ffc9dc"/><path d="M12 2c6 1 9 7 7 13-1 4-4 6-7 3Z" fill="#ff9fc2"/></svg>')}")`;
const FLAKE = "radial-gradient(closest-side, #fff 30%, rgba(236,244,255,0))";

/** Things that come down one by one, in front of the lens. Sizes in rem: near ones are bigger and faster. */
function Falling({ kind, n }: { kind: "petals" | "snow"; n: number }) {
  return range(n).map((i) => {
    const near = roll(i, 5), size = kind === "petals" ? 0.7 + near * 1.1 : 0.3 + near * 0.6, time = (kind === "petals" ? 9 : 10) - near * 4 + roll(i, 6) * 3;
    return (
      <i key={i} className={`ms-descend absolute top-[-6%] block ${i % 3 === 2 ? "max-sm:hidden" : ""}`} style={{ left: `${roll(i, 1) * 118 - 12}%`, animationDuration: `${time}s`, animationDelay: `${-roll(i, 2) * time}s`, "--drift": `${(kind === "petals" ? 14 : 5) + roll(i, 3) * 12}cqw` } as CSSProperties}>
        <i className={`block bg-contain bg-center bg-no-repeat ${kind === "petals" ? "ms-flutter" : ""}`} style={{ width: `${size}rem`, height: `${size}rem`, backgroundImage: kind === "petals" ? PETAL : FLAKE, opacity: 0.65 + near * 0.35, animationDelay: `${-roll(i, 4) * 4}s` }} />
      </i>
    );
  });
}
/** One sheet of rain: a tile that travels exactly its own height. */
const drops = (seed: number, n: number, w: number) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><g stroke="#dcebff" stroke-width="${w}" stroke-linecap="round">${range(n).map((i) => { const x = roll(i, seed) * 290 + 8, y = roll(i, seed + 1) * 350, l = 22 + roll(i, seed + 2) * 34; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(-l * 0.14).toFixed(1)} ${l.toFixed(1)}" opacity="${(0.3 + roll(i, seed + 3) * 0.5).toFixed(2)}"/>`; }).join("")}</g></svg>`)}")`;
const RAIN = [drops(3, 26, 1.4), drops(9, 12, 2.4)];
function Rain() {
  return (
    <>
      <i className="absolute inset-0 bg-[#0d1b3e]/25" />
      {RAIN.map((pic, i) => <i key={i} className="ms-rainsheet absolute inset-x-[-10%] top-[-400px] bottom-0" style={{ backgroundImage: pic, backgroundSize: "300px 400px", animationDuration: `${0.62 - i * 0.16}s`, opacity: 0.8 }} />)}
      {range(9).map((i) => <i key={i} className="ms-ripple absolute h-[1.4cqh] w-[9cqh] rounded-[50%] border-2 border-[#dcebff]" style={{ left: `${roll(i, 1) * 96}%`, bottom: `${2 + roll(i, 2) * 17}%`, animationDelay: `${-roll(i, 3) * 1.7}s` }} />)}
    </>
  );
}

/** Paper lanterns of the summer party, hung in front of the lens: they swing in the wind of the rain. */
const Lanterns = () => (
  <span className="absolute inset-x-0 top-0 h-[26%]">
    {["#ff6b57", "#ffc83d", "#ff8fb5", "#ffc83d", "#ff6b57"].map((c, i) => (
      <i key={i} className={`ms-lampswing absolute top-0 block w-[clamp(2.6rem,7cqw,5.4rem)] ${i % 2 ? "max-sm:hidden" : ""}`} style={{ left: `${4 + i * 21.5}%`, animationDelay: `${-i * 0.8}s` }}>
        <svg viewBox="0 0 80 190" className="w-full overflow-visible"><path d={`M40 -10V${46 + (i % 3) * 16}`} stroke="#160c28" strokeWidth="4" /><g transform={`translate(0 ${(i % 3) * 16})`}><circle cx="40" cy="92" r="66" fill={c} opacity="0.3" /><path d="M20 46h40v10H20ZM20 128h40v10H20Z" fill="#160c28" /><path d="M20 56h40c24 18 24 54 0 72H20c-24-18-24-54 0-72Z" fill={c} stroke="#160c28" strokeWidth="5" /><path d="M8 78h64M8 106h64" stroke="#160c28" strokeOpacity="0.3" strokeWidth="3" /><path d="M30 62c-8 18-8 42 0 60" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round" /><path d="M40 138v26M34 164h12l-2 22h-8Z" fill={c} stroke="#160c28" strokeWidth="4" /></g></svg>
      </i>
    ))}
  </span>
);

/** Two bursts at a time, slow: never a flash of the whole screen. */
const Fireworks = () => [["24%", "20%", "#ff5fa2"], ["70%", "14%", "#ffe27a"], ["48%", "30%", "#5fd4ff"], ["84%", "34%", "#b394ff"]].map(([left, top, c], i) => (
  <i key={i} className="ms-burstout absolute block w-[clamp(9rem,22cqw,19rem)]" style={{ left, top, animationDelay: `${i * 1.3}s` }}>
    <svg viewBox="-100 -100 200 200" className="w-full overflow-visible">{range(18).map((k) => { const a = (k * Math.PI) / 9, u = k % 2 ? 0.66 : 1; return <g key={k}><path d={`M${Math.cos(a) * 24} ${Math.sin(a) * 24}L${Math.cos(a) * 78 * u} ${Math.sin(a) * 78 * u}`} stroke={c} strokeWidth="3.500" strokeLinecap="round" /><path d={sparklePath(Math.cos(a) * 90 * u, Math.sin(a) * 90 * u, 7)} fill="#fff" /></g>; })}</svg>
  </i>
));

/** The hottest day: the air bends over the floor. */
const Heat = () => (
  <>
    <i className="absolute inset-0 bg-[linear-gradient(rgba(255,170,60,0.32),rgba(255,120,40,0.16)_50%,rgba(255,90,30,0.34))]" />
    <Glow x={1100} y={60} r={520} c="rgba(255,236,170,0.6)" />
    {range(7).map((i) => <i key={i} className="ms-heat absolute bottom-0 block h-[72%] w-[16%]" style={{ left: `${-4 + i * 15}%`, animationDelay: `${-i * 0.9}s` }}><svg viewBox="0 0 60 300" preserveAspectRatio="none" className="h-full w-full"><path d="M20 300C-6 250 54 214 26 160S50 70 24 0" fill="none" stroke="#fff2cf" strokeWidth="9" strokeLinecap="round" opacity="0.3" /><path d="M42 300C16 246 66 206 42 150S62 60 40 0" fill="none" stroke="#ffe0a0" strokeWidth="5" strokeLinecap="round" opacity="0.35" /></svg></i>)}
  </>
);

/** The sign over the door of the radio. Drawn, no letters: the red light says it. */
const OnAir = () => (
  <span className="absolute left-1/2 top-[12%] block w-[clamp(7rem,17cqw,15rem)] -translate-x-1/2 sm:left-[22%]">
    <i className="ms-softlight absolute inset-[-70%] rounded-full bg-[radial-gradient(closest-side,rgba(255,50,70,0.55),transparent)]" />
    <svg viewBox="0 0 220 90" className="relative w-full"><path d="M60 0v16M160 0v16" stroke="#160c28" strokeWidth="8" /><rect x="6" y="14" width="208" height="70" rx="16" fill="#2a0a1c" stroke="#160c28" strokeWidth="7" /><rect x="17" y="25" width="186" height="48" rx="9" fill="#ff2f4f" className="ms-reclight" /><g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"><circle cx="110" cy="49" r="7" fill="#fff" /><path d="M92 36c-7 8-7 18 0 26M128 36c7 8 7 18 0 26M76 30c-11 12-11 26 0 38M144 30c11 12 11 26 0 38" /></g></svg>
  </span>
);

const WASH: Partial<Record<Air, string>> = {
  night: "bg-[linear-gradient(rgba(14,10,60,0.55),rgba(20,8,60,0.35)_50%,rgba(8,4,30,0.6))]", cold: "bg-[linear-gradient(rgba(20,60,150,0.38),rgba(20,30,90,0.2))]", warm: "bg-[linear-gradient(rgba(255,160,90,0.2),rgba(255,110,120,0.14))]",
};

/** `still`: a page of the diary, painted once, nothing moves and nothing falls. */
export default function Place({ id, air = [], still = false, children }: { id: BackdropId; air?: Air[]; still?: boolean; children?: ReactNode }) {
  const [from, to, zoom, y = 0.5] = LOOK[id], box = useRef<HTMLDivElement>(null);
  useSleep(box);
  return (
    <div ref={box} aria-hidden="true" data-still={still || undefined} className="ms-p5place absolute inset-0 overflow-hidden bg-[#120c24] [container-type:size]">
      <div className="ms-camera absolute top-0 [container-type:size]" style={{ "--from": from, "--to": to, "--zoom": zoom, "--fy": y, backgroundImage: `url(/games/monster-stage/bg/${id}.webp)` } as CSSProperties}>{LIFE[id]}</div>
      {air.map((a) => (WASH[a] ? <i key={a} className={`absolute inset-0 ${WASH[a]}`} /> : null))}
      {air.includes("fireworks") ? <Fireworks /> : null}
      {id === "radio" ? <OnAir /> : null}
      {id === "fair" ? <Lanterns /> : null}
      {children}
    </div>
  );
}

/** What passes in front of the people. */
export function Weather({ id, air = [] }: { id: BackdropId; air?: Air[] }) {
  const box = useRef<HTMLDivElement>(null);
  useSleep(box);
  return (
    <div ref={box} aria-hidden="true" className="ms-p5place pointer-events-none absolute inset-0 overflow-hidden [container-type:size]">
      {id === "fair" || air.includes("rain") ? <Rain /> : null}
      {id === "river" || air.includes("petals") ? <Falling kind="petals" n={id === "river" ? 24 : 14} /> : null}
      {air.includes("snow") || id === "phone" || id === "snowset" ? <Falling kind="snow" n={id === "phone" ? 12 : 30} /> : null}
      {id === "sunrise" ? <Falling kind="snow" n={9} /> : null}
      {air.includes("heat") ? <Heat /> : null}
    </div>
  );
}
