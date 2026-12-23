import type { CSSProperties } from "react";

/**
 * The season outside the agency, by month of the game: snow in December and January, petals in April,
 * rain in July, leaves in October, and lighter touches in between. Everything is drawn by code as small
 * SVG pictures, used as backgrounds, and moves with transform only (keyframes in game.css).
 */

type Weather = "snow" | "rain" | "petals" | "leaves" | "fresh" | "fireflies" | null;
type Season = {
  weather: Weather;
  /** 0..1, how much of it. */
  amount: number;
  /** Colours of the tree at the corners; none in deep winter. */
  tree?: { leaf: string[]; size: number; fill: number; blossom?: boolean };
  snow?: boolean;
  lights?: boolean;
  pile?: string[];
};

const AUTUMN = ["#f2a33a", "#e8652e", "#f7c94b", "#c93f35"];
const GREEN = ["#4f9d69", "#6cc07e", "#3d8263"];
const BLOSSOM = ["#ffc4dc", "#ffdcea", "#ff9fc6"];

export const SEASONS: Season[] = [
  { weather: "snow", amount: 1, snow: true },
  { weather: "snow", amount: 0.45, snow: true },
  { weather: "petals", amount: 0.3, tree: { leaf: BLOSSOM, size: 0.8, fill: 0.4, blossom: true } },
  { weather: "petals", amount: 1, tree: { leaf: BLOSSOM, size: 1.1, fill: 1, blossom: true }, pile: BLOSSOM },
  { weather: "fresh", amount: 0.4, tree: { leaf: ["#8ed081", "#a9dd8b", "#6cc07e"], size: 1, fill: 0.9 } },
  { weather: "fireflies", amount: 0.7, tree: { leaf: GREEN, size: 1.1, fill: 1 } },
  { weather: "rain", amount: 1, tree: { leaf: ["#3f8a68", "#2f7560", "#57a57a"], size: 1.1, fill: 1 } },
  { weather: "fireflies", amount: 1, tree: { leaf: GREEN, size: 1.15, fill: 1 } },
  { weather: "leaves", amount: 0.35, tree: { leaf: ["#8fb35a", "#c9b445", "#e3a13c"], size: 1.05, fill: 0.9 } },
  { weather: "leaves", amount: 1, tree: { leaf: AUTUMN, size: 1.1, fill: 1 }, pile: AUTUMN },
  { weather: "leaves", amount: 0.45, tree: { leaf: ["#b5542f", "#d98a35", "#8f3f35"], size: 0.9, fill: 0.35 }, pile: ["#b5542f", "#d98a35", "#8f3f35"] },
  { weather: "snow", amount: 1, snow: true, lights: true },
];

/** Small seeded generator, so the drawings are always the same. */
function dice(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const svg = (w: number, h: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`)}")`;

/** Shapes around 0,0, about 10 units tall, with a lighter and a darker half like the rest of the art. */
const PETAL = (a: string, b: string) => `<path d="M0-5C3.4-4.6 4.6-1 3.6 1.8 3 4 1 4.8 0 3.4-1 4.8-3 4-3.6 1.8-4.6-1-3.4-4.6 0-5Z" fill="${a}"/><path d="M0-5C3.4-4.6 4.6-1 3.6 1.8 3 4 1 4.8 0 3.4Z" fill="${b}"/>`;
const FLOWER = (a: string, b: string) => `<g>${[0, 72, 144, 216, 288].map((d) => `<path transform="rotate(${d}) translate(0-3.4)" d="M0 3.2C-3.4 1.6-3.4-2.6-1-3.2L0-2.4 1-3.2C3.4-2.6 3.4 1.6 0 3.2Z" fill="${d % 144 ? a : b}"/>`).join("")}<circle r="1.3" fill="#e0407f"/></g>`;
const MAPLE = (a: string, b: string) => `<path d="M0 6V2L-4.6 3.2-3.8 1.2-6.2-1.6-3.6-1.8-4-4.6-1.6-3 0-6.4 1.6-3 4-4.6 3.6-1.8 6.2-1.6 3.8 1.2 4.6 3.2 0 2Z" fill="${a}"/><path d="M0 2V-6.4L1.6-3 4-4.6 3.6-1.8 6.2-1.6 3.8 1.2 4.6 3.2Z" fill="${b}"/>`;
const GINKGO = (a: string, b: string) => `<path d="M0 6 .5 2C4.8 1.4 6.2-1.4 5.6-3.8 3.6-5 1.4-5 .5-3.4L0-1-.5-3.4C-1.4-5-3.6-5-5.6-3.8-6.2-1.4-4.8 1.4-.5 2Z" fill="${a}"/><path d="M0 6 .5 2C4.8 1.4 6.2-1.4 5.6-3.8 3.6-5 1.4-5 .5-3.4L0-1Z" fill="${b}"/>`;
const LEAF = (a: string, b: string) => `<path d="M0-6C4.4-3 4.2 2 0 6-4.2 2-4.4-3 0-6Z" fill="${a}"/><path d="M0-6C4.4-3 4.2 2 0 6Z" fill="${b}"/>`;

/** A tile that repeats: falling things of one kind, far or near. */
function tile(kind: "snow" | "rain", seed: number, count: number, big: number) {
  const roll = dice(seed);
  let body = "";
  if (kind === "snow") body += `<defs><radialGradient id="g"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#dfe9ff" stop-opacity="0"/></radialGradient></defs>`;
  for (let i = 0; i < count; i += 1) {
    const x = 4 + roll() * 92, y = 5 + roll() * 90;
    if (kind === "snow") {
      const r = big * (0.45 + roll() * 0.8);
      body += roll() < 0.6 ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#fff" opacity="${r1(0.55 + roll() * 0.45)}"/>` : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 1.9)}" fill="url(#g)"/>`;
    } else {
      const l = 7 + roll() * 9 * big;
      const y0 = Math.min(y, 96 - l);
      body += `<path d="M${r1(x)} ${r1(y0)}l${r1(-l * 0.16)} ${r1(l)}" stroke="#cfe2ff" stroke-width="${r1(0.35 * big)}" stroke-linecap="round" opacity="${r1(0.3 + roll() * 0.5)}"/>`;
    }
  }
  return svg(100, 100, body);
}

const TILES = {
  snowFar: tile("snow", 11, 46, 0.55), snowNear: tile("snow", 29, 13, 1.05), snowPane: tile("snow", 47, 26, 1.7),
  rainFar: tile("rain", 13, 60, 0.9), rainNear: tile("rain", 31, 16, 1.6), rainPane: tile("rain", 53, 30, 2.4),
};

/** One endless falling layer. `size` is the side of the tile in cqw; the layer travels exactly one tile. */
function Fall({ pic, size, time, drift, opacity = 1 }: { pic: string; size: number; time: number; drift: number; opacity?: number }) {
  const style = {
    "--fall-y": `${size}cqw`, "--fall-x": `${drift * size}cqw`,
    top: `${-size}cqw`, bottom: 0, left: `${-Math.max(0, drift) * size}cqw`, right: `${-Math.max(0, -drift) * size}cqw`,
    backgroundImage: pic, backgroundSize: `${size}cqw ${size}cqw`, animationDuration: `${time}s`, opacity,
  } as CSSProperties;
  return <i className="ms-fall absolute" style={style} />;
}

/** Things that tumble one by one: petals, leaves, fireflies. */
type Tumble = { x: number; y: number; size: number; time: number; delay: number; sway: number; spin: number; pic: string };
function tumbles(kind: "petals" | "leaves" | "fresh", colors: string[], count: number, seed: number): Tumble[] {
  const roll = dice(seed);
  return Array.from({ length: count }, (_, i) => {
    const a = colors[i % colors.length], b = colors[(i + 1) % colors.length];
    const shape = kind === "petals" ? PETAL(a, b) : kind === "fresh" ? LEAF(a, b) : i % 2 ? MAPLE(a, b) : GINKGO(colors[2] ?? a, a);
    const size = (kind === "petals" ? 1.0 : 1.5) * (0.75 + roll() * 0.7);
    const time = (kind === "petals" ? 11 : 9) * (0.8 + roll() * 0.6);
    return { x: roll() * 108 - 6, y: 0, size, time, delay: roll() * time, sway: (roll() < 0.5 ? -1 : 1) * (2 + roll() * 3.5), spin: 2.4 + roll() * 3, pic: svg(14, 14, `<g transform="translate(7 7)">${shape}</g>`) };
  });
}

function Tumbles({ list }: { list: Tumble[] }) {
  return list.map((t, i) => (
    <i key={i} className="ms-drop absolute top-[-4cqw]" style={{ left: `${t.x}%`, animationDuration: `${t.time}s`, animationDelay: `${-t.delay}s` }}>
      <i className="ms-tumble block bg-contain bg-no-repeat"
        style={{ width: `${t.size}cqw`, height: `${t.size}cqw`, backgroundImage: t.pic, animationDuration: `${t.sway > 0 ? 3.1 : 3.9}s, ${t.spin}s`, "--sway": `${t.sway}cqw` } as CSSProperties} />
    </i>
  ));
}

const FLIES = Array.from({ length: 11 }, (_, i) => {
  const roll = dice(700 + i);
  const edge = roll() < 0.62;
  return { x: edge ? (roll() < 0.5 ? roll() * 7 : 93 + roll() * 6) : 8 + roll() * 84, y: edge ? 12 + roll() * 82 : roll() * 9, time: 3.4 + roll() * 3, delay: roll() * 6, dx: (roll() - 0.5) * 6, dy: -(1 + roll() * 4) };
});

const cache = new Map<string, Tumble[]>();
const kept = (key: string, make: () => Tumble[]) => cache.get(key) ?? cache.set(key, make()).get(key)!;

/** Behind the building: the thick part of the weather. */
export function WeatherBack({ month }: { month: number }) {
  const s = SEASONS[month];
  if (s.weather === "snow") return <Fall pic={TILES.snowFar} size={34} time={13} drift={0.25} opacity={0.35 + 0.6 * s.amount} />;
  if (s.weather === "rain") return <><i className="absolute inset-0 bg-[#141d3d]/50" /><Fall pic={TILES.rainFar} size={30} time={0.85} drift={-0.16} opacity={0.9} /></>;
  return null;
}

/** In front of the building: a few flakes, petals or leaves, sparse enough to leave faces and names clear. */
export function WeatherFront({ month }: { month: number }) {
  const s = SEASONS[month];
  if (s.weather === "snow") return s.amount > 0.6 ? <Fall pic={TILES.snowNear} size={42} time={11} drift={0.33} opacity={0.9} /> : <Fall pic={TILES.snowNear} size={60} time={17} drift={0.33} opacity={0.75} />;
  if (s.weather === "rain") return <Fall pic={TILES.rainNear} size={46} time={0.95} drift={-0.16} opacity={0.6} />;
  if (s.weather === "fireflies") {
    return (
      <span data-sky="night" className="absolute inset-0">
        {FLIES.slice(0, Math.round(FLIES.length * s.amount)).map((f, i) => (
          <i key={i} className="ms-fly absolute h-[1.5cqw] w-[1.5cqw] rounded-full bg-[radial-gradient(circle,#fbffd0_12%,rgba(214,255,120,0.55)_30%,transparent_70%)]"
            style={{ left: `${f.x}%`, top: `${f.y}%`, animationDuration: `${f.time}s`, animationDelay: `${-f.delay}s`, "--fly-x": `${f.dx}cqw`, "--fly-y": `${f.dy}cqw` } as CSSProperties} />
        ))}
      </span>
    );
  }
  if (!s.weather || !s.tree) return null;
  const kind = s.weather;
  const list = kept(`${month}`, () => tumbles(kind, s.tree!.leaf, Math.round(12 * s.amount), 90 + month));
  return <Tumbles list={list} />;
}

/** Snow or rain seen through a window. Sits inside a clipped pane of a room. */
export function WeatherPane({ month }: { month: number }) {
  const s = SEASONS[month];
  if (s.weather === "snow") return <Fall pic={TILES.snowPane} size={13} time={6.5} drift={0.2} opacity={0.4 + 0.5 * s.amount} />;
  if (s.weather === "rain") return <><i className="absolute inset-0 bg-[#2a3c66]/35" /><Fall pic={TILES.rainPane} size={12} time={0.7} drift={-0.12} opacity={0.75} /></>;
  return null;
}

export const paneWeather = (month: number) => SEASONS[month].weather === "snow" || SEASONS[month].weather === "rain";

/** A branch that comes in from the corner of the picture, drawn from a seed. */
function branch(tree: NonNullable<Season["tree"]>, seed: number) {
  const roll = dice(seed);
  let wood = "", low = "", high = "";
  const tips: [number, number][] = [];
  const grow = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
    const mx = x + Math.cos(a) * len * 0.5 + (roll() - 0.5) * 4, my = y + Math.sin(a) * len * 0.5 + (roll() - 0.5) * 4;
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    wood += `<path d="M${r1(x)} ${r1(y)}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}" stroke-width="${r1(w)}"/>`;
    const n = depth === 0 ? 1 : 3;
    for (let i = 0; i < n; i += 1) { const t = 0.35 + (0.65 * (i + 1)) / n; tips.push([x + (ex - x) * t + (roll() - 0.5) * 6, y + (ey - y) * t + (roll() - 0.5) * 6]); }
    if (depth >= 3) return;
    grow(ex, ey, a + 0.12 + roll() * 0.35, len * 0.74, w * 0.62, depth + 1);
    grow(ex, ey, a - 0.3 - roll() * 0.45, len * 0.62, w * 0.55, depth + 1);
    if (roll() < 0.6) grow(mx, my, a + 0.75 + roll() * 0.3, len * 0.5, w * 0.45, depth + 1);
  };
  grow(-4, 3, 0.2, 40, 3, 0);
  grow(-4, 14, 0.95, 26, 2.4, 1);
  const [c1, c2, c3] = tree.leaf;
  for (const [x, y] of tips) {
    if (roll() > tree.fill) continue;
    for (let i = 0; i < 3; i += 1) {
      const s = Math.round(tree.size * (0.36 + roll() * 0.3) * 100) / 100, px = r1(x + (roll() - 0.5) * 11), py = r1(y + (roll() - 0.5) * 10), d = Math.round(roll() * 360);
      const at = `transform="translate(${px} ${py}) rotate(${d}) scale(${s})"`;
      if (i === 0) low += `<g ${at}>${tree.blossom ? FLOWER(c1, c3) : LEAF(c3, c1)}</g>`;
      else high += `<g ${at}>${tree.blossom ? FLOWER(c2, c1) : seed % 2 && c1 === AUTUMN[0] ? MAPLE(c2, c1) : LEAF(c1, c2)}</g>`;
    }
  }
  return svg(120, 90, `<g fill="none" stroke="#3a2338" stroke-linecap="round">${wood}</g>${low}${high}`);
}

/** Fallen leaves or petals along the ground. */
function pile(colors: string[], blossom: boolean) {
  const roll = dice(5);
  let body = "";
  for (let i = 0; i < 90; i += 1) {
    const side = roll() < 0.5 ? roll() ** 1.7 * 60 : 200 - roll() ** 1.7 * 60;
    const x = roll() < 0.35 ? roll() * 200 : side;
    const h = 6.5 * Math.max(0.2, 1 - Math.min(x, 200 - x) / 70);
    const a = colors[Math.floor(roll() * colors.length)], b = colors[Math.floor(roll() * colors.length)];
    body += `<g transform="translate(${r1(x)} ${r1(11.4 - roll() * h)}) rotate(${Math.round(roll() * 360)}) scale(${r1(blossom ? 0.24 + roll() * 0.1 : 0.3 + roll() * 0.14)})">${blossom ? PETAL(a, b) : i % 2 ? MAPLE(a, b) : GINKGO(a, b)}</g>`;
  }
  return svg(200, 12, body);
}

/** Snow resting on an edge: a soft wavy cap with drips and a blue shade below. */
function cap(w: number, h: number, seed: number, drips: number) {
  const roll = dice(seed);
  let top = `M0 ${h * 0.5}`, low = "";
  const n = Math.round(w / 9);
  for (let i = 0; i < n; i += 1) top += `Q${r1(((i + 0.5) * w) / n)} ${r1(h * (0.02 + roll() * 0.22))} ${r1(((i + 1) * w) / n)} ${r1(h * (0.3 + roll() * 0.16))}`;
  for (let i = drips; i > 0; i -= 1) low += `Q${r1(((i - 0.5) * w) / drips)} ${r1(h * (0.62 + roll() * 0.72))} ${r1(((i - 1) * w) / drips)} ${r1(h * (0.55 + roll() * 0.1))}`;
  const d = `${top}V${r1(h * 0.6)}${low}Z`;
  return svg(w, h, `<path d="${d}" fill="#b9c8f2"/><path d="${d}" fill="#fff" transform="translate(0 ${r1(-h * 0.09)}) "/>`);
}

const SNOW = { ledge: cap(200, 7, 3, 26), sign: cap(110, 7, 8, 15) };
const drift = (flip: boolean) => svg(60, 14, `<g${flip ? ' transform="translate(60) scale(-1 1)"' : ""}><path d="M0 14V3Q10-1 20 4T40 9T60 14Z" fill="#b9c8f2"/><path d="M0 14V4.4Q10 .4 19 5.6T38 10.6T58 14Z" fill="#fff"/></g>`);
const DRIFT = [drift(false), drift(true)];

const trees = new Map<number, [string, string]>();
const piles = new Map<number, string>();

/** What the season leaves on the building: branches at the corners, snow on the edges, leaves on the ground. */
export function SeasonDressing({ month }: { month: number }) {
  const s = SEASONS[month];
  const tree = s.tree;
  const pics = tree ? trees.get(month) ?? trees.set(month, [branch(tree, 21), branch(tree, 64)]).get(month)! : null;
  const ground = s.pile ? piles.get(month) ?? piles.set(month, pile(s.pile, !!tree?.blossom)).get(month)! : null;
  return (
    <>
      {s.snow ? (
        <>
          <i className="absolute inset-x-[4%] top-[9.9%] h-[2.3cqw] bg-[length:100%_100%]" style={{ backgroundImage: SNOW.ledge }} />
          <i className="absolute inset-x-[24.6%] top-[2%] h-[1.7cqw] bg-[length:100%_100%]" style={{ backgroundImage: SNOW.sign }} />
          <i className="absolute bottom-0 left-0 h-[5cqw] w-[17cqw] bg-[length:100%_100%]" style={{ backgroundImage: DRIFT[0] }} />
          <i className="absolute bottom-0 right-0 h-[4cqw] w-[14cqw] bg-[length:100%_100%]" style={{ backgroundImage: DRIFT[1] }} />
        </>
      ) : null}
      {s.lights ? <StringLights /> : null}
      {ground ? <i className="absolute inset-x-0 bottom-0 h-[5cqw] bg-[length:100%_100%]" style={{ backgroundImage: ground }} /> : null}
      {pics ? (
        <>
          <i className="ms-branch absolute left-0 top-0 h-[14.3cqw] w-[19cqw] origin-top-left bg-[length:100%_100%]" style={{ backgroundImage: pics[0] }} />
          <i className="absolute right-0 top-0 h-[12cqw] w-[16cqw] -scale-x-100">
            <i className="ms-branch block h-full w-full origin-top-left bg-[length:100%_100%] [animation-delay:-3s]" style={{ backgroundImage: pics[1] }} />
          </i>
        </>
      ) : null}
    </>
  );
}

const BULBS = ["#ff5a7a", "#ffd166", "#5ad1ff", "#8ef58a", "#d69bff"];
const swag = (t: number) => { const k = (t * 5) % 1; return 1.5 + 4 * 4 * k * (1 - k) * 0.32; };
const WIRE = svg(200, 14, `<path fill="none" stroke="#1c1430" stroke-width=".7" d="M${Array.from({ length: 101 }, (_, i) => `${i * 2} ${r1(swag(i / 100.01) * 1.6)}`).join("L")}"/>`);

/** December: coloured bulbs along the roof, two groups that take turns, slowly. */
function StringLights() {
  return (
    <span className="absolute inset-x-[4.5%] top-[11%] h-[3.5cqw]">
      <i className="absolute inset-0 bg-[length:100%_100%]" style={{ backgroundImage: WIRE }} />
      {[0, 1].map((group) => (
        <span key={group} className={`ms-bulbs absolute inset-0 ${group ? "[animation-delay:-1.6s]" : ""}`}>
          {Array.from({ length: 13 }, (_, i) => {
            const t = (i * 2 + group + 0.5) / 26;
            const c = BULBS[(i * 2 + group) % BULBS.length];
            return <i key={i} className="absolute h-[1.7cqw] w-[1.7cqw] -translate-x-1/2 -translate-y-1/3 rounded-full" style={{ left: `${t * 100}%`, top: `${(swag(t) * 1.6 / 14) * 100}%`, background: `radial-gradient(circle, #fff 8%, ${c} 24%, ${c}55 40%, transparent 70%)` }} />;
          })}
        </span>
      ))}
    </span>
  );
}
