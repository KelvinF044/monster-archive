// Generates the site icons (favicon, Apple touch icon, PWA icons) from the SVG drawing below.
// Run: node scripts/brand-assets.mjs   (uses sharp, already a dependency)
// The horned "little monster" is our own drawing, not an official BABYMONSTER/YG logo.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const HORNS =
  '<path d="M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6Z"/><path d="M15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z"/><circle cx="10" cy="12.5" r="6"/>';

/** Icon drawing in a 100x100 box. `scale` shrinks the monster so it fits the maskable safe zone. */
export function iconSvg({ rounded = false, scale = 3.6 } = {}) {
  const size = 20 * scale;
  const offset = (100 - size) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs>
  <linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset=".45" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ff2e88"/></linearGradient>
  <radialGradient id="bg" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#2a1650"/><stop offset="1" stop-color="#07060b"/></radialGradient>
</defs>
<rect width="100" height="100" ${rounded ? 'rx="22"' : ""} fill="url(#bg)"/>
<g fill="url(#m)" transform="translate(${offset} ${offset - 1}) scale(${scale})">${HORNS}</g>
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

const tab = iconSvg({ rounded: true });
const square = iconSvg();
const maskable = iconSvg({ scale: 2.7 });

await mkdir("public/icons", { recursive: true });
await writeFile("src/app/icon.svg", tab);
await writeFile("src/app/favicon.ico", ico([{ size: 16, data: await png(tab, 16) }, { size: 32, data: await png(tab, 32) }, { size: 48, data: await png(tab, 48) }]));
await writeFile("src/app/apple-icon.png", await png(square, 180));
await writeFile("public/icons/icon-192.png", await png(tab, 192));
await writeFile("public/icons/icon-512.png", await png(tab, 512));
await writeFile("public/icons/maskable-512.png", await png(maskable, 512));
console.log("Brand icons written.");
