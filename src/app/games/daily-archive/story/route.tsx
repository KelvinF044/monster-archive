import { cookies } from "next/headers";
import { ImageResponse } from "next/og";
import { connection } from "next/server";

import { getSessionClaims } from "@/lib/auth/session";
import { loadAnton } from "@/lib/editorial/story-card";

import { getArchiveClock } from "../clock";
import { getRankedSlugs, rankingConfigured } from "../ranking";
import { getRoundProgress, getScheduledRounds, progressCookie, readSavedSlugs } from "../round";

const tone = { match: "#5ee3a1", different: "#ff6b8b", unknown: "#4b4558", earlier: "#ffcf5c", later: "#ffcf5c" } as const;
const arrow = { match: "", different: "", unknown: "", earlier: "↓", later: "↑" } as const;
const maxRows = 7;

/**
 * 1080x1920 story card for today's result: the clue grid only, never the video,
 * so it can be shared without spoiling the answer.
 */
export async function GET(request: Request) {
  await connection();

  const pt = new URL(request.url).searchParams.get("lang") !== "en";
  const { day } = getArchiveClock();
  const [round] = await getScheduledRounds([day]);
  if (!round) return new Response(null, { status: 404 });

  const claims = rankingConfigured() ? await getSessionClaims() : null;
  const ranked = claims ? await getRankedSlugs(day).catch(() => null) : null;
  const slugs = ranked ?? readSavedSlugs((await cookies()).get(progressCookie)?.value, day);
  const { guesses } = getRoundProgress(round, slugs);
  if (!guesses[0]?.watchUrl) return new Response(null, { status: 403 });

  const rows = [...guesses].reverse();
  const shown = rows.length > maxRows ? [...rows.slice(0, maxRows - 1), rows[rows.length - 1]] : rows;
  const hidden = rows.length - shown.length;
  const date = new Intl.DateTimeFormat(pt ? "pt-BR" : "en", { day: "2-digit", month: "long", timeZone: "UTC" })
    .format(new Date(`${day}T00:00:00Z`));
  const display = await loadAnton();
  const heading = display ? { fontFamily: "Anton", fontWeight: 400 as const } : { fontWeight: 900 as const };
  const count = rows.length;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "120px 90px", background: "#07060b", color: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", top: -300, right: -300, width: 1100, height: 1100, borderRadius: 9999, background: "radial-gradient(circle, #8b5cf688, transparent 65%)", display: "flex" }} />
        <div style={{ position: "absolute", bottom: -380, left: -320, width: 1100, height: 1100, borderRadius: 9999, background: "radial-gradient(circle, #ff2e8855, transparent 65%)", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "flex-end", fontSize: 58, letterSpacing: 8, ...heading }}>
          MONSTER
          <div style={{ display: "flex", width: 34, height: 34, borderRadius: 9999, marginLeft: 8, marginBottom: 10, background: "linear-gradient(135deg, #c4b5fd, #ff2e88)" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: 10, color: "#c4b5fd" }}>
            {pt ? "ARQUIVO DIÁRIO" : "DAILY ARCHIVE"} · {date.toUpperCase()}
          </div>
          <div style={{ display: "flex", fontSize: 150, lineHeight: 1, marginTop: 30, textTransform: "uppercase", ...heading }}>
            {pt ? "Acertei!" : "Got it!"}
          </div>
          <div style={{ display: "flex", fontSize: 48, color: "#d4d4d8", marginTop: 24 }}>
            {pt ? (count === 1 ? "de primeira" : `em ${count} tentativas`) : (count === 1 ? "first try" : `in ${count} guesses`)}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 70 }}>
            {shown.map((guess, index) => (
              <div key={index} style={{ display: "flex", gap: 18 }}>
                {(["format", "era", "release", "year"] as const).map((field) => (
                  <div key={field} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 190, height: 120, borderRadius: 28, background: tone[guess[field]], color: "#0b0912", fontSize: 64, fontWeight: 900 }}>
                    {arrow[guess[field]]}
                  </div>
                ))}
              </div>
            ))}
            {hidden > 0 && (
              <div style={{ display: "flex", fontSize: 36, color: "#a1a1aa" }}>
                {pt ? `+${hidden} palpites` : `+${hidden} guesses`}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, color: "#a1a1aa" }}>
          <span>themonsterarchive.com/games/daily-archive</span>
          <span>fan-made</span>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: display ? [{ name: "Anton", data: display, weight: 400, style: "normal" }] : undefined,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
