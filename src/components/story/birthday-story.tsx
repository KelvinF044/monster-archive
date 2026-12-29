/* eslint-disable @next/next/no-img-element -- these elements are drawn into a PNG by next/og, never shown in the page. */
import type { Lang } from "@/lib/i18n/config";
import { inlinePicture } from "@/lib/share-card";

import { loadFaces } from "./faces";
import { AddressTag, fitter, HEIGHT, HORNS, INK, Line, Monster, monsterShape, PAPER, PINK, renderStory, svg, typeface, WIDTH } from "./kit";
import { STORY_TEXTS } from "./texts";

type BirthdayStory = {
  /** Language of the card. */
  lang: Lang;
  /** Stage name, as in "AHYEON". */
  name: string;
  /** Member's color: fills the whole background. */
  accent: string;
  /** Days left on the Korean calendar; 0 is the birthday itself. */
  days: number;
  /** Day and month already written in the visitor's language. */
  date: string;
  /** Member's photo. Missing or broken pictures give the drawn version of the card. */
  image?: string | null;
};

const CASE = { left: 228, top: 250, width: 624, height: 854 };
const PHOTO = { width: 552, height: 736 };
const HOLO = "linear-gradient(125deg, #ffd6ec 0%, #c9f3ff 22%, #fff7c2 42%, #d9c8ff 62%, #bff7dd 80%, #ffd0e4 100%)";

/** Name in giant letters from edge to edge, one shade darker than the background. */
function NameWall({ name }: { name: string }) {
  const row = Array(8).fill(name).join(" ");
  return (
    <div style={{ position: "absolute", left: -260, top: -150, width: 1700, height: 2300, display: "flex", flexDirection: "column", transform: "rotate(-4deg)" }}>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} style={{ display: "flex", height: 286, marginLeft: index % 2 ? -210 : 0, fontSize: 300, lineHeight: 1, whiteSpace: "nowrap", color: "rgba(7,6,11,0.12)" }}>{row}</div>
      ))}
    </div>
  );
}

/** Bead strap that holds the case, as on a phone or bag charm. */
const strap = () => {
  const beads = [PAPER, INK, PINK, PAPER, INK, PAPER, INK];
  return svg(120, 300, `<path d="M60 0V266" stroke="${INK}" stroke-width="5"/>${beads.map((color, index) => {
    const y = 10 + index * 38;
    return `<circle cx="60" cy="${y}" r="19" fill="${color}"/><circle cx="53" cy="${y - 7}" r="5" fill="#fff" fill-opacity=".55"/>`;
  }).join("")}`);
};

const star = (size: number) => {
  const path = "M20 3l4.9 10.6 11.6 1.4-8.6 7.9 2.3 11.5L20 28.7l-10.2 5.7 2.3-11.5-8.6-7.9 11.6-1.4Z";
  return svg(size, size, `<path d="${path}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="${path}" fill="#ffd84a" stroke="#ffd84a" stroke-width="1.5" stroke-linejoin="round"/>`, "-3 -3 46 46");
};
const heart = (size: number) => {
  const path = "M20 34C8 25.5 4 20 4 13.5 4 8.5 7.800 5 12.2 5c3.3 0 6.2 1.900 7.800 4.900C21.6 6.900 24.5 5 27.8 5 32.2 5 36 8.5 36 13.5 36 20 32 25.5 20 34Z";
  return svg(size, size, `<path d="${path}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="${path}" fill="${INK}"/><path d="M10 14c0-2 1.2-3.5 3-3.7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`, "-1 -1 42 42");
};

/** Round sticker with a wavy edge. */
const seal = (size: number, edge: string) => {
  const wavy = (radius: number, wave: number) => `M${Array.from({ length: 144 }, (_, index) => {
    const angle = (index / 144) * Math.PI * 2;
    const length = radius + wave * Math.cos(angle * 18);
    return `${(100 + length * Math.cos(angle)).toFixed(1)} ${(100 + length * Math.sin(angle)).toFixed(1)}`;
  }).join("L")}Z`;
  return svg(size, size, `<path d="${wavy(95, 3.6)}" fill="#fff"/><path d="${wavy(87, 3.4)}" fill="${INK}"/><circle cx="100" cy="100" r="75" fill="none" stroke="${edge}" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>`, "0 0 200 200");
};

/** Horn-shaped confetti around the case, away from the photo and from the texts. */
const confetti = () => {
  const colors = [INK, "#ffffff", PINK, "#ffd84a", PAPER];
  const horn = HORNS.split("Z")[0];
  let pieces = "";
  for (let index = 0; index < 74; index++) {
    // Fixed scatter: the same card always comes out the same.
    const x = (index * 397 + 83) % 1080;
    const y = (index * 211 + 40) % 1130;
    if (y > 215 && x > 170 && x < 900) continue;
    const scale = 7 + (index % 4) * 1.8;
    pieces += `<g transform="translate(${x} ${y}) rotate(${(index * 67) % 360}) scale(${scale})"><path transform="translate(-6 -5.500)" d="${horn}Z" fill="${colors[index % colors.length]}"/></g>`;
  }
  return svg(WIDTH, HEIGHT, pieces);
};

/** Little monsters peeking from the bottom, where the app's own buttons may cover the card. */
const audience = (party: boolean) => svg(WIDTH, 330, [
  [-10, 84, 270, -8], [225, 118, 230, 5], [430, 72, 260, -3], [665, 114, 230, 7], [845, 70, 270, 4],
].map(([x, y, size, turn], index) => `<g transform="translate(${x} ${y}) rotate(${turn} ${size / 2} ${size / 2}) scale(${size / 20})">${monsterShape({ fill: INK, face: "#fff", hat: party ? [PINK, "#ffd84a", PAPER][index % 3] : undefined })}</g>`).join(""));

/** What goes in the case when there is no photo: a drawn card with the monster and the name. */
function DrawnCard({ name, accent, size }: { name: string; accent: string; size: number }) {
  return (
    <div style={{ width: PHOTO.width, height: PHOTO.height, display: "flex", flexDirection: "column", alignItems: "center", background: INK, backgroundImage: `radial-gradient(circle at 50% 58%, ${accent}66 0%, ${INK} 62%)`, color: accent }}>
      <div style={{ display: "flex", height: 200, alignItems: "center", fontSize: size, lineHeight: 1, marginTop: 72, whiteSpace: "nowrap" }}>{name}</div>
      <Monster size={400} fill={accent} />
    </div>
  );
}

/** Birthday story: the member's photocard in a decorated case, over her color. Same layout for the seven members. */
export async function birthdayStory({ lang, name, accent, days, date, image }: BirthdayStory) {
  const texts = STORY_TEXTS[lang];
  const [faces, photo] = await Promise.all([
    loadFaces([...Object.values(texts).flat(), name, date]),
    image ? inlinePicture(image, (picture) => picture.resize({ width: 828, height: 1104,fit: "cover", position: "attention" })) : null,
  ]);
  const fit = fitter(faces);
  const party = days === 0;
  const title = party ? `HAPPY ${name} DAY` : `${name} DAY`;
  const titleSize = fit(title, 930, 146);
  const count = party ? "D-DAY" : `D-${days}`;
  const sealSize = party ? 330 : 306;

  return renderStory(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: accent, color: INK, ...typeface(faces) }}>
      <NameWall name={name} />
      <div style={{ position: "absolute", left: 0, top: 0, width: WIDTH, height: HEIGHT, display: "flex", backgroundImage: "radial-gradient(circle at 50% 36%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 46%)" }} />
      {party ? <img src={confetti()} width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0 }} alt="" /> : null}
      <img src={audience(party)} width={WIDTH} height={330} style={{ position: "absolute", left: 0, top: HEIGHT - 330 }} alt="" />
      <img src={strap()} width={120} height={300} style={{ position: "absolute", left: 450, top: 0 }} alt="" />

      <div
        style={{
          position: "absolute", ...CASE, display: "flex", transform: "rotate(-4deg)", borderRadius: 44, border: "6px solid rgba(255,255,255,0.92)",
          ...(party ? { backgroundImage: HOLO } : { background: "rgba(255,255,255,0.46)" }), boxShadow: "0 34px 70px rgba(7,6,11,0.38)",
        }}
      >
        <div style={{ position: "absolute", left: 30, top: 34, width: PHOTO.width, height: PHOTO.height, display: "flex", borderRadius: 26, overflow: "hidden", boxShadow: "0 8px 22px rgba(7,6,11,0.35)" }}>
          {photo ? <img src={photo} width={PHOTO.width} height={PHOTO.height} style={{ objectFit: "cover" }} alt="" /> : <DrawnCard name={name} accent={accent} size={fit(name, 440, 200)} />}
        </div>
        <div style={{ position: "absolute", left: 34, bottom: 15, display: "flex", fontSize: 42, lineHeight: 1, letterSpacing: 2 }}>{texts.fanMade}</div>
        {/* Plastic shine: two thin bands on the corners, off the face. */}
        <img
          src={svg(628, 872, `<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs><path d="M0 190V110L110 0h80Z" fill="url(#s)"/><path d="M0 228v-20L208 0h20Z" fill="url(#s)"/>`)}
          width={628} height={872} style={{ position: "absolute", left: 0, top: 0 }} alt=""
        />
      </div>

      <div style={{ position: "absolute", left: 138, top: 262, display: "flex", transform: "rotate(-14deg)" }}><Monster size={190} fill={PINK} edge="#fff" hat={party ? "#ffd84a" : undefined} /></div>
      <img src={star(128)} width={128} height={128} style={{ position: "absolute", left: 778, top: 208, transform: "rotate(14deg)" }} alt="" />
      <img src={heart(112)} width={112} height={112} style={{ position: "absolute", left: 178, top: 936, transform: "rotate(-12deg)" }} alt="" />

      <div style={{ position: "absolute", left: 1010 - sealSize, top: 1132 - sealSize, width: sealSize, height: sealSize, display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(8deg)" }}>
        <img src={seal(sealSize, accent)} width={sealSize} height={sealSize} style={{ position: "absolute", left: 0, top: 0 }} alt="" />
        <div style={{ display: "flex", fontSize: fit(count, sealSize * 0.66, 130), lineHeight: 1, color: accent, whiteSpace: "nowrap" }}>{count}</div>
      </div>

      <Line top={1140 + (146 - titleSize) / 2} size={titleSize} color={INK}>{title}</Line>
      <Line top={1300} size={56} color={INK}>{date}</Line>
      <Line top={1378} size={46} color={INK}>{party ? texts.birthdayToday : texts.birthday}</Line>
      <AddressTag invitation={texts.makeYours} background={INK} color="#fff" accent={accent} />
    </div>,
    faces,
  );
}
