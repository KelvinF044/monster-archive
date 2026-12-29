import { ImageResponse } from "next/og";
import sharp, { type Sharp } from "sharp";

import { loadAnton } from "@/lib/editorial/story-card";

/** Our horned dot (same drawing as the site wordmark), as an image Satori can draw. */
const hornDot = (accent: string) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="#ff2e88"/></linearGradient></defs><g fill="url(#g)"><path d="M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6Z"/><path d="M15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z"/><circle cx="10" cy="12.5" r="6"/></g></svg>`,
  ).toString("base64")}`;

type ShareCard = {
  /** Small line above the title (date, collection, "BABYMONSTER member"...). */
  eyebrow: string;
  title: string;
  lines?: string[];
  /** Big poster text on the right when there is no picture (e.g. "D-12"). */
  big?: string;
  /** Picture on the right: a member photo (portrait) or a video thumbnail (wide). */
  image?: { url: string; fallbackUrl?: string; shape: "portrait" | "wide" } | null;
  accent?: string;
};

const fitInside = (picture: Sharp) => picture.resize({ width: 1024, height: 1024, fit: "inside", withoutEnlargement: true });

/** Downloads a picture as a data URL so a missing or slow picture drops out instead of breaking the card. `crop` replaces the default resize. */
export async function inlinePicture(url: string, crop: (picture: Sharp) => Sharp = fitInside) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!response.ok || !(response.headers.get("content-type") ?? "").startsWith("image/")) return null;
    // Re-encode as a plain, small JPEG: the card renderer can't read every JPEG (e.g. some phone photos) or WebP.
    const jpeg = await crop(sharp(Buffer.from(await response.arrayBuffer())).rotate()).jpeg({ quality: 85 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/** 1200x630 link preview card (WhatsApp, X, Instagram DMs...) in the site's look. Fan-made, no official logos. */
export async function shareCard({ eyebrow, title, lines = [], big, image: picture, accent = "#a78bfa" }: ShareCard) {
  const [display, pictureSrc] = await Promise.all([loadAnton(), picture ? inlinePicture(picture.url).then((src) => src ?? (picture.fallbackUrl ? inlinePicture(picture.fallbackUrl) : null)) : null]);
  const image = picture && pictureSrc ? { ...picture, url: pictureSrc } : null;
  const heading = display ? { fontFamily: "Anton", fontWeight: 400 as const } : { fontWeight: 900 as const };
  const wide = image?.shape === "wide";
  const textWidth = image ? (wide ? 560 : 680) : big ? (big.length > 3 ? 600 : 820) : 1000;
  const titleSize = title.length > 60 ? 50 : title.length > 34 ? 62 : 78;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", color: "#fff", position: "relative", padding: "56px 64px",
          backgroundColor: "#07060b",
          backgroundImage: `radial-gradient(circle at 85% 20%, ${accent}55 0%, transparent 45%), radial-gradient(circle at 0% 110%, #ff2e8838 0%, transparent 40%)`,
        }}
      >

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: textWidth, height: "100%" }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontSize: 40, letterSpacing: 5, ...heading }}>
            MONSTER
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hornDot(accent)} width={30} height={30} style={{ marginLeft: 6, marginBottom: 6 }} alt="" />
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 5, color: accent, textTransform: "uppercase" }}>{eyebrow}</div>
            <div style={{ display: "flex", fontSize: titleSize, lineHeight: 1.05, marginTop: 18, textTransform: "uppercase", ...heading }}>{title}</div>
            {lines.filter(Boolean).slice(0, 2).map((line) => (
              <div key={line} style={{ display: "flex", fontSize: 28, color: "#d4d4d8", marginTop: 16 }}>{line}</div>
            ))}
          </div>

          <div style={{ display: "flex", fontSize: 24, color: "#ff2e88", fontWeight: 700 }}>themonsterarchive.com</div>
        </div>

        {image ? (
          <div style={{ position: "absolute", right: 64, top: wide ? 150 : 56, display: "flex", borderRadius: 28, overflow: "hidden", border: `4px solid ${accent}`, boxShadow: `0 0 80px ${accent}55` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} width={wide ? 512 : 380} height={wide ? 288 : 514} style={{ objectFit: "cover" }} alt="" />
          </div>
        ) : big ? (
          <div style={{ position: "absolute", right: 64, top: 0, bottom: 0, display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: big.length > 4 ? 130 : big.length > 2 ? 170 : 220, lineHeight: 1, ...heading, backgroundImage: `linear-gradient(135deg, #ffffff, ${accent}, #ff2e88)`, backgroundClip: "text", color: "transparent" }}>{big}</div>
          </div>
        ) : null}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: display ? [{ name: "Anton", data: display, weight: 400, style: "normal" }] : undefined,
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    },
  );
}

/** "pt" when the image was asked for in Portuguese (?lang=pt). */
export const wantsPortuguese = (url: URL) => url.searchParams.get("lang") === "pt";
