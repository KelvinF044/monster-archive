// Generates the installed-app images: iPhone opening screens (splash) and the icons of the
// shortcuts shown when the app icon is long-pressed.
// Run: node scripts/app-assets.mjs   (uses sharp, already a dependency)
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

import { iconSvg } from "./brand-assets.mjs";

const NIGHT = "#07060b";

// iPhone screens in portrait: CSS width x height and pixel ratio.
// Keep in sync with src/lib/app/splash.ts (used by the page <head>).
export const SPLASH_SCREENS = [
  { w: 440, h: 956, r: 3 }, // 16 Pro Max
  { w: 402, h: 874, r: 3 }, // 16 Pro
  { w: 430, h: 932, r: 3 }, // 14 Pro Max, 15 Plus / Pro Max, 16 Plus
  { w: 393, h: 852, r: 3 }, // 14 Pro, 15, 15 Pro, 16
  { w: 428, h: 926, r: 3 }, // 12/13 Pro Max, 14 Plus
  { w: 390, h: 844, r: 3 }, // 12, 13, 14, 12/13 Pro, 16e
  { w: 375, h: 812, r: 3 }, // X, XS, 11 Pro, 12/13 mini
  { w: 414, h: 896, r: 3 }, // XS Max, 11 Pro Max
  { w: 414, h: 896, r: 2 }, // XR, 11
  { w: 414, h: 736, r: 3 }, // 6/7/8 Plus
  { w: 375, h: 667, r: 2 }, // SE 2nd/3rd gen, 6/7/8
];

function splashSvg(width, height) {
  const size = Math.round(width * 0.34);
  const glow = Math.round(width * 0.55);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs><radialGradient id="g"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".32"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient></defs>
  <rect width="100%" height="100%" fill="${NIGHT}"/>
  <circle cx="${width / 2}" cy="${height / 2}" r="${glow}" fill="url(#g)"/>
  <svg x="${(width - size) / 2}" y="${(height - size) / 2}" width="${size}" height="${size}" viewBox="0 0 100 100">${iconSvg({ background: "none", scale: 4.9 }).replace(/^<svg[^>]*>|<\/svg>\s*$/g, "")}</svg>
</svg>`;
}

const glyph = {
  schedule: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.4" fill="#fff" stroke="none"/>',
  news: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>',
  daily: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4"/><circle cx="12" cy="17" r=".9" fill="#fff" stroke="none"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
};

function shortcutSvg(paths) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#d946ef"/></linearGradient></defs>
  <rect width="96" height="96" rx="24" fill="url(#t)"/>
  <g transform="translate(24 24) scale(2)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</g>
</svg>`;
}

await mkdir("public/splash", { recursive: true });
for (const { w, h, r } of SPLASH_SCREENS) {
  const width = w * r;
  const height = h * r;
  const image = await sharp(Buffer.from(splashSvg(width, height))).png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer();
  await writeFile(`public/splash/iphone-${width}x${height}.png`, image);
}
for (const [name, paths] of Object.entries(glyph)) {
  await writeFile(`public/icons/shortcut-${name}.png`, await sharp(Buffer.from(shortcutSvg(paths))).png({ compressionLevel: 9 }).toBuffer());
}
// Small white silhouette shown in the Android status bar next to a notification (must be one color on transparent).
const badge = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 20 20">
  <g fill="#fff"><path d="M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6Z"/><path d="M15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z"/><circle cx="10" cy="12.5" r="6"/></g>
</svg>`;
await writeFile("public/icons/badge-96.png", await sharp(Buffer.from(badge)).png({ compressionLevel: 9 }).toBuffer());
console.log("App splash screens, shortcut icons and notification badge written.");
