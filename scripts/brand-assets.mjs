// Generates the site icons (favicon, Apple touch icon, PWA icons) from the SVG drawing below.
// Run: node scripts/brand-assets.mjs   (uses sharp, already a dependency)
// The horned "little monster" with the M is our own drawing, not an official BABYMONSTER/YG logo.
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const HORNS =
  '<path d="M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6Z"/><path d="M15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z"/><circle cx="10" cy="12.5" r="6"/>';

// Capital "M" of Anton (the site's display face, SIL Open Font License) as an outline, 2048 units per em,
// so the icon renders the same everywhere without loading the font.
const ANTON_M = "M78 0V1760H614L762 687L909 1760H1450V0H1128V1268L926 0H610L396 1268V0Z";
const ANTON_M_WIDTH = 1528;

/** Shades of the dark "window" inside the monster's body, darkest behind the M and fading to the edges. */
const WINDOWS = {
  center: '<stop offset="0" stop-color="#0b0716"/><stop offset=".55" stop-color="#0b0716" stop-opacity=".9"/><stop offset="1" stop-color="#0b0716" stop-opacity="0"/>',
  open: '<stop offset="0" stop-color="#0b0716" stop-opacity=".95"/><stop offset=".35" stop-color="#0b0716" stop-opacity=".8"/><stop offset="1" stop-color="#0b0716" stop-opacity="0"/>',
  violet: '<stop offset="0" stop-color="#1a0d33" stop-opacity=".9"/><stop offset=".45" stop-color="#1a0d33" stop-opacity=".65"/><stop offset="1" stop-color="#1a0d33" stop-opacity="0"/>',
};
const WINDOW = "center";

// Santa hat in the monster's 20-unit drawing (same shape as the header mark during the Christmas theme);
// the thin grey edge keeps the white fur visible on light tab bars.
const SANTA_HAT =
  '<path d="M5.2 8.3C5.4 4.9 8.3 3.1 11.6 3.4c3 .3 5 2.2 5.8 5l-2 .2v-.3Z" fill="#f43f5e"/><g fill="#fff" stroke="#94a3b8" stroke-width=".35"><rect x="4.9" y="7.3" width="10.6" height="2.4" rx="1.2"/><circle cx="17.4" cy="8.6" r="1.5"/></g>';

/** Icon drawing in a 100x100 box: the horned monster with a gradient M inside a shaded window on its body.
 *  `scale` shrinks it so it fits the maskable safe zone; `hat` adds the Santa hat (Christmas theme tab icon). */
export function iconSvg({ rounded = false, scale = 3.6, background = "night", hat = false } = {}) {
  const size = 20 * scale;
  const offset = (100 - size) / 2;
  // Without a tile the drawing (horn tips to body bottom = 16.9 units) is centered in the box.
  const top = background === "none" ? (100 - 16.9 * scale) / 2 - 1.6 * scale : offset - 1;
  const bodyY = top + 12.5 * scale; // center of the monster's round body
  const fontSize = 7.5 * scale;
  const k = fontSize / 2048;
  const glow = WINDOW === "violet" ? "#3a1f6e" : "#2a1650";
  const tiles = {
    night: `<radialGradient id="bg" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="${glow}"/><stop offset="1" stop-color="#07060b"/></radialGradient>`,
    violet: '<radialGradient id="bg" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#5b2fa8"/><stop offset=".6" stop-color="#341a66"/><stop offset="1" stop-color="#1c0f3a"/></radialGradient>',
    white: '<linearGradient id="bg"><stop offset="0" stop-color="#ffffff"/></linearGradient>',
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs>
  <linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset=".45" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ff2e88"/></linearGradient>
  <!-- The M outline is drawn upside down (font units) and flipped, so its gradient runs bottom-left to top-right. -->
  <linearGradient id="mt" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c4b5fd"/><stop offset=".45" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ff2e88"/></linearGradient>
  ${tiles[background] ?? ""}
  <radialGradient id="w" cx=".5" cy=".5" r=".5">${WINDOWS[WINDOW]}</radialGradient>
</defs>
${background === "none" ? "" : `<rect width="100" height="100" ${rounded ? 'rx="22"' : ""} fill="url(#bg)"/>`}
<g fill="url(#m)" transform="translate(${offset} ${top}) scale(${scale})">${HORNS}</g>
<circle cx="50" cy="${bodyY}" r="${6 * scale}" fill="url(#w)"/>
<path d="${ANTON_M}" fill="url(#mt)" transform="translate(${50 - (ANTON_M_WIDTH / 2) * k} ${bodyY + fontSize * 0.36}) scale(${k} ${-k})"/>
${hat ? `<g transform="translate(${offset} ${top - 1.2 * scale}) scale(${scale})">${SANTA_HAT}</g>` : ""}
</svg>`;
}

const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * (size / 100) * 1.5 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** Minimal .ico holding PNG images (supported by every current browser). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, at); header.writeUInt8(size >= 256 ? 0 : size, at + 1);
    header.writeUInt16LE(1, at + 4); header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8); header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Browser tab: the monster alone, as large as possible, readable on light and dark tab bars.
  const tab = iconSvg({ background: "none", scale: 4.9 });
  // Phone home screen: monster on the night tile.
  const app = iconSvg({ rounded: true });
  const square = iconSvg();
  const maskable = iconSvg({ scale: 2.9 });

  await mkdir("public/icons", { recursive: true });
  await writeFile("src/app/icon.svg", tab);
  await writeFile("src/app/favicon.ico", ico([{ size: 16, data: await png(tab, 16) }, { size: 32, data: await png(tab, 32) }, { size: 48, data: await png(tab, 48) }]));
  await writeFile("src/app/apple-icon.png", await png(square, 180));
  await writeFile("public/icons/icon-192.png", await png(app, 192));
  await writeFile("public/icons/icon-512.png", await png(app, 512));
  await writeFile("public/icons/maskable-512.png", await png(maskable, 512));
  // Christmas theme: the browser tab swaps to this while the theme is on (src/components/season/SeasonFavicon.tsx).
  const christmasTab = iconSvg({ background: "none", scale: 4.9, hat: true });
  await writeFile("public/icons/icon-christmas.svg", christmasTab);
  await writeFile("public/icons/icon-christmas-64.png", await png(christmasTab, 64));
  console.log("Brand icons written.");
}
