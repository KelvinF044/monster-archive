import { ImageResponse } from "next/og";

let anton: Promise<ArrayBuffer | null> | null = null;

export { loadAnton };

/** Anton (display face of the site) from Google Fonts, cached per server instance; null if unreachable. */
function loadAnton() {
  anton ??= fetch("https://fonts.googleapis.com/css2?family=Anton", { headers: { "User-Agent": "Mozilla/5.0" } })
    .then((response) => response.text())
    .then((css) => css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1] ?? null)
    .then((url) => (url ? fetch(url).then((font) => font.arrayBuffer()) : null))
    .catch(() => null);
  return anton;
}

/** 1080x1920 story image (Instagram / WhatsApp status) in the site's look. Fan-made, no official logos. */
export async function storyImage({ eyebrow, big, title, lines, accent = "#a78bfa" }: {
  eyebrow: string; big: string; title: string; lines: string[]; accent?: string;
}) {
  const display = await loadAnton();
  const heading = display ? { fontFamily: "Anton", fontWeight: 400 as const } : { fontWeight: 900 as const };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "120px 90px", background: "#07060b", color: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", top: -300, right: -300, width: 1100, height: 1100, borderRadius: 9999, background: `radial-gradient(circle, ${accent}88, transparent 65%)`, display: "flex" }} />
        <div style={{ position: "absolute", bottom: -380, left: -320, width: 1100, height: 1100, borderRadius: 9999, background: "radial-gradient(circle, #ff2e8855, transparent 65%)", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "flex-end", fontSize: 58, letterSpacing: 8, ...heading }}>
          MONSTER
          <div style={{ display: "flex", width: 34, height: 34, borderRadius: 9999, marginLeft: 8, marginBottom: 10, background: `linear-gradient(135deg, ${accent}, #ff2e88)` }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: 10, color: accent }}>{eyebrow}</div>
          <div style={{ display: "flex", fontSize: big.length > 6 ? 250 : 330, lineHeight: 1, marginTop: 30, ...heading, backgroundImage: `linear-gradient(90deg, #ffffff, ${accent}, #ff2e88)`, backgroundClip: "text", color: "transparent" }}>{big}</div>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1.08, marginTop: 50, textTransform: "uppercase", ...heading }}>{title}</div>
          {lines.map((line) => <div key={line} style={{ display: "flex", fontSize: 40, color: "#d4d4d8", marginTop: 24 }}>{line}</div>)}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, color: "#a1a1aa" }}>
          <span>themonsterarchive.com</span>
          <span>fan-made</span>
        </div>
      </div>
    ),
    { width: 1080, height: 1920, fonts: display ? [{ name: "Anton", data: display, weight: 400, style: "normal" }] : undefined, headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } },
  );
}
