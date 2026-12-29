/* eslint-disable @next/next/no-img-element -- these elements are drawn into a PNG by next/og, never shown in the page. */
import { loadAnton } from "@/lib/editorial/story-card";
import { inlinePicture } from "@/lib/share-card";

import { accentRoom, AddressTag, fitter, HEIGHT, INK, Line, Monster, monsterShape, PAPER, renderStory, splitLines, svg, typeface, WIDTH } from "./kit";

export type ShowStory = {
  pt: boolean;
  /** Event title. Used by the poster version; a show uses `tour` and `city`. */
  title: string;
  /** True for concerts and festivals. Anything else (TV, awards, release) gets the poster with the title. */
  isShow: boolean;
  /** City as saved in the agenda ("HONG KONG", "Indio, California"). Without it, the poster is used. */
  city?: string | null;
  venue?: string | null;
  /** Line on top of the ticket, as in "BABYMONSTER WORLD TOUR [CHOOM]". */
  tour?: string | null;
  /** YYYY-MM-DD, or null while there is no date. */
  date: string | null;
  /** Days left where the event happens: 0 is today, negative is past, null shows the date without a countdown. */
  days: number | null;
  /** A postponed or cancelled event never shows a countdown, whatever `days` says. */
  status?: "postponed" | "cancelled" | null;
  /** M/V thumbnail (YouTube). Missing or broken pictures give the version without one. */
  image?: string | null;
  /** Era color. */
  accent?: string;
};

const TICKET = { left: 80, top: 262, width: 920, seam: 710, stub: 272 };
const BAND = { top: 104, height: 306 };

function dateLabels(date: string | null, pt: boolean) {
  if (!date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return null;
  const month = new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { month: "short", timeZone: "UTC" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`)).replace(".", "").toUpperCase();
  const day = Number(date.slice(8, 10));
  const year = date.slice(0, 4);
  return pt ? { short: `${day} ${month}`, full: `${day} ${month} ${year}` } : { short: `${month} ${day}`, full: `${month} ${day}, ${year}` };
}

/** Texts that change with the moment of the event. */
function moment({ pt, days, status, date, poster }: { pt: boolean; days: number | null; status: ShowStory["status"]; date: string | null; poster: boolean }) {
  const labels = dateLabels(date, pt);
  const short = labels?.short ?? (pt ? "A DEFINIR" : "TBA");
  const full = labels?.full ?? null;
  const seeSite = pt ? "Veja os detalhes no site" : "See the details on the site";
  // The saved date of a postponed event may be the old one, so it stays out.
  if (status === "postponed") return { big: pt ? "ADIADO" : "POSTPONED", question: seeSite, full: null, today: false };
  if (status === "cancelled") return { big: pt ? "CANCELADO" : "CANCELLED", question: seeSite, full, today: false };
  if (!labels) return { big: short, question: seeSite, full: null, today: false };
  if (days === 0) return { big: "D-DAY", question: poster ? (pt ? "É hoje! Vai acompanhar?" : "It's today! Are you watching?") : pt ? "É hoje! Quem vai?" : "It's today! Who's going?", full, today: true };
  if (days !== null && days < 0) return { big: short, question: pt ? "Qual momento ficou com você?" : "Which moment stayed with you?", full, today: false };
  if (days === null || poster) return { big: days === null ? short : `D-${days}`, question: pt ? "Já marcou na agenda?" : "Saved the date?", full, today: false };
  return { big: `D-${days}`, question: pt ? "Vai ou surta de casa?" : "Going, or screaming from home?", full, today: false };
}

/** Stage lights from above and a crowd of little monsters below. */
function stage(accent: string, strong: boolean) {
  const beams = [[-60, 190, 520], [250, 60, 420], [540, -70, 380], [830, 60, 420], [1140, 190, 520]].map(([x, , spread], index) => {
    const target = [420, 160, 540, 920, 660][index];
    return `<path d="M${x - 14} -40H${x + 14}L${target + spread / 2} 1750H${target - spread / 2}Z" fill="url(#b)"/>`;
  }).join("");
  const row = (y: number, size: number, step: number, offset: number, fill: string, face?: string) => Array.from({ length: Math.ceil(1200 / step) + 1 }, (_, index) => {
    const lift = [0, 34, -14, 22, -30, 12][(index * 5 + offset) % 6];
    return `<g transform="translate(${index * step - offset * 40 - 60} ${y + lift}) scale(${size / 20})">${monsterShape({ fill, face: face ?? fill })}</g>`;
  }).join("");
  return svg(WIDTH, HEIGHT, `<defs>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity="${strong ? 0.9 : 0.65}"/><stop offset=".55" stop-color="${accent}" stop-opacity="${strong ? 0.3 : 0.18}"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient>
    <radialGradient id="h" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="${accent}" stop-opacity="${strong ? 0.95 : 0.7}"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
  </defs>${beams}<rect y="1240" width="1080" height="680" fill="url(#h)"/>
  <g opacity=".55">${row(1590, 150, 128, 1, INK)}</g>${row(1690, 210, 184, 2, INK, accent)}`);
}

const MARGIN = 60;
/** Outline of the two halves of the ticket, with the round cuts where they meet. */
const half = (height: number, fill: string, stub: boolean) => {
  const width = TICKET.width, corner = 30, cut = 34;
  const main = `M${corner} 0H${width - corner}A${corner} ${corner} 0 0 1 ${width} ${corner}V${height - cut}A${cut} ${cut} 0 0 0 ${width - cut} ${height}H${cut}A${cut} ${cut} 0 0 0 0 ${height - cut}V${corner}A${corner} ${corner} 0 0 1 ${corner} 0Z`;
  // The margin keeps the corners whole when the stub is tilted.
  return svg(width + 2 * MARGIN, height + 2 * MARGIN, `<path d="${main}" fill="${fill}"${stub ? ` transform="matrix(1 0 0 -1 0 ${height})"` : ""}/>`, `${-MARGIN} ${-MARGIN} ${width + 2 * MARGIN} ${height + 2 * MARGIN}`);
};
function Half({ height, fill, stub = false }: { height: number; fill: string; stub?: boolean }) {
  return <img src={half(height, fill, stub)} width={TICKET.width + 2 * MARGIN} height={height + 2 * MARGIN} style={{ position: "absolute", left: -MARGIN, top: -MARGIN }} alt="" />;
}
const perforation = svg(TICKET.width, 12, `<path d="M52 6H870" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-dasharray="0.1 22"/>`);

/** YouTube keeps the big thumbnail only for some videos; the smaller one always exists. */
async function videoBand(url: string) {
  // 16:9 first (drops the black bars of small thumbnails), then the middle band: the channel's logo sits in the corners.
  const crop: Parameters<typeof inlinePicture>[1] = (picture) => picture.resize({ width: 1280, height: 720, fit: "cover" }).extract({ left: 0, top: 147, width: 1280, height: 426 });
  const id = url.match(/(?:ytimg\.com|img\.youtube\.com)\/vi(?:_webp)?\/([\w-]{11})\//)?.[1];
  if (!id) return inlinePicture(url, crop);
  return (await inlinePicture(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, crop)) ?? inlinePicture(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, crop);
}

/** Story of a show as a keepsake ticket, or a street poster for everything else. Fan-made: no code, seat or price. */
export async function showStory({ pt, title, isShow, city, venue, tour, date, days, status = null, image, accent = "#a78bfa" }: ShowStory) {
  const place = city?.trim().toUpperCase() ?? "";
  if (!isShow || !place) return posterStory({ pt, title, city: place, venue, date, days, status, accent });

  const [display, band] = await Promise.all([loadAnton(), image ? videoBand(image) : null]);
  const fit = fitter(display);
  // "Indio, California": the city goes big and the rest joins the small line.
  const [cityName, ...region] = place.split(/\s*,\s*/);
  const now = moment({ pt, days, status, date, poster: false });
  const heading = (tour || title).toUpperCase();
  const details = [venue?.toUpperCase() || region.join(", "), now.full].filter(Boolean).join(" · ");
  const cityLines = band ? [cityName] : splitLines(cityName, 2);
  const cityMax = band ? 196 : cityLines.length > 1 ? 254 : 410;
  const citySizes = cityLines.map((line) => fit(line, 840, cityMax / (1 + accentRoom(line))));
  const bigSize = fit(now.big, display ? (status ? 440 : 460) : 380, 236);
  const notice = pt ? ["LEMBRANÇA DE FÃ", "NÃO É INGRESSO"] : ["FAN KEEPSAKE", "NOT A TICKET"];

  return renderStory(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: INK, color: INK, ...typeface(display) }}>
      <img src={stage(accent, now.today)} width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0 }} alt="" />

      <div style={{ position: "absolute", left: TICKET.left, top: TICKET.top, width: TICKET.width, height: TICKET.seam, display: "flex" }}>
        <Half height={TICKET.seam} fill={PAPER} />
        <div style={{ position: "absolute", left: 40, top: 0, width: 840, height: BAND.top, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: fit(heading, 750, 58), lineHeight: 1, whiteSpace: "nowrap" }}>{heading}</div>
          <Monster size={76} fill={INK} face={PAPER} />
        </div>
        {band ? (
          <div style={{ position: "absolute", left: 0, top: BAND.top, width: TICKET.width, height: BAND.height, display: "flex" }}>
            <img src={band} width={TICKET.width} height={BAND.height} alt="" />
            <div style={{ position: "absolute", left: 0, top: 0, width: TICKET.width, height: BAND.height, display: "flex", backgroundImage: `linear-gradient(100deg, ${accent}8c 0%, ${accent}1f 50%, ${accent}8c 100%)` }} />
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 40, top: band ? 428 : BAND.top, width: 840, height: band ? 196 : 508, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {cityLines.map((line, index) => <div key={line} style={{ display: "flex", marginTop: citySizes[index] * accentRoom(line), fontSize: citySizes[index], lineHeight: 1, whiteSpace: "nowrap" }}>{line}</div>)}
        </div>
        {details ? <div style={{ position: "absolute", left: 42, top: 634, display: "flex", fontSize: fit(details, 836, 46), lineHeight: 1, whiteSpace: "nowrap" }}>{details}</div> : null}
      </div>

      <div style={{ position: "absolute", left: now.today ? TICKET.left + 14 : TICKET.left, top: TICKET.top + TICKET.seam + (now.today ? 34 : 0), width: TICKET.width, height: TICKET.stub, display: "flex", transform: now.today ? "rotate(-4deg)" : "rotate(0deg)" }}>
        <Half height={TICKET.stub} fill={accent} stub />
        <div style={{ position: "absolute", left: 40, top: 0, width: 840, height: TICKET.stub, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: bigSize, lineHeight: 1, whiteSpace: "nowrap" }}>{now.big}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 20px", border: `6px solid ${INK}`, borderRadius: 18, fontSize: 42, lineHeight: 1.36, transform: "rotate(-5deg)", whiteSpace: "nowrap" }}>
            {notice.map((line) => <div key={line} style={{ display: "flex" }}>{line}</div>)}
          </div>
        </div>
      </div>
      {now.today ? null : <img src={perforation} width={TICKET.width} height={12} style={{ position: "absolute", left: TICKET.left, top: TICKET.top + TICKET.seam - 6 }} alt="" />}

      <Line top={now.today ? 1348 : 1318} size={fit(now.question, 940, 68)} color="#fff">{now.question}</Line>
      <AddressTag pt={pt} background={PAPER} color={INK} accent={INK} />
    </div>,
    display,
  );
}

/** Lines for the poster: as many as still give tall letters, without leaving a tiny word alone. */
function posterLines(title: string, rowHeight: (line: string) => number) {
  let best = { lines: [title], height: 0 };
  for (let count = 1; count <= 6; count++) {
    const lines = splitLines(title, count);
    if (lines.length < count || (count > 1 && lines.some((line) => line.length < 4))) continue;
    const height = lines.reduce((sum, line) => sum + rowHeight(line), 0);
    if (height <= 640 && height > best.height) best = { lines, height };
  }
  return best;
}

/** Street poster: the title from edge to edge, repeated in outline, with the date on a pasted block. */
async function posterStory({ pt, title, city, venue, date, days, status, accent }: Pick<ShowStory, "pt" | "title" | "venue" | "date" | "days" | "status"> & { city: string; accent: string }) {
  const display = await loadAnton();
  const fit = fitter(display);
  const rowSize = (line: string) => fit(line, 950, 330);
  const rowHeight = (line: string) => rowSize(line) * (1.02 + accentRoom(line));
  const words = title.trim().toUpperCase();
  const { lines, height } = posterLines(words.length > 80 ? `${words.slice(0, 80).replace(/\s+\S*$/, "")}…` : words, rowHeight);
  const now = moment({ pt, days, status, date, poster: true });
  const details = [now.full && now.full !== now.big ? now.full : null, venue?.toUpperCase() || city].filter(Boolean).join(" · ");
  const top = 282 + Math.max(0, (630 - height) / 2);

  // Outlined copies of the title above and below the solid one, up to the edges of the card.
  const ghosts: { line: string; top: number }[] = [];
  for (let y = top, index = lines.length - 1; y > 0; index = (index + lines.length - 1) % lines.length) {
    y -= rowHeight(lines[index]);
    ghosts.push({ line: lines[index], top: y });
  }
  for (let y = top + height, index = 0; y < HEIGHT; index = (index + 1) % lines.length) {
    ghosts.push({ line: lines[index], top: y });
    y += rowHeight(lines[index]);
  }

  return renderStory(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: INK, color: PAPER, ...typeface(display) }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: WIDTH, height: HEIGHT, display: "flex", backgroundImage: `radial-gradient(circle at 85% 8%, ${accent}77 0%, ${accent}00 48%)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: WIDTH, height: HEIGHT, display: "flex", backgroundImage: `radial-gradient(circle at 10% 92%, ${accent}66 0%, ${accent}00 45%)` }} />
      {ghosts.map((ghost) => (
        <div key={ghost.top} style={{ position: "absolute", left: 65, top: ghost.top + rowSize(ghost.line) * accentRoom(ghost.line), display: "flex", fontSize: rowSize(ghost.line), lineHeight: 1, whiteSpace: "nowrap", color: "rgba(7,6,11,0.02)", WebkitTextStrokeWidth: 3, WebkitTextStrokeColor: `${accent}66` }}>{ghost.line}</div>
      ))}
      <div style={{ position: "absolute", left: 65, top, display: "flex", flexDirection: "column" }}>
        {lines.map((line, index) => <div key={`${line}${index}`} style={{ display: "flex", height: rowHeight(line), paddingTop: rowSize(line) * accentRoom(line), fontSize: rowSize(line), lineHeight: 1, whiteSpace: "nowrap" }}>{line}</div>)}
      </div>

      <div style={{ position: "absolute", left: 100, top: 950, width: 880, height: 316, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 44px", background: accent, color: INK, transform: "rotate(-3deg)", boxShadow: "0 26px 60px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: fit(now.big, 560, 210), lineHeight: 1, whiteSpace: "nowrap" }}>{now.big}</div>
          <Monster size={190} fill={INK} face={accent} />
        </div>
        {details ? <div style={{ display: "flex", marginTop: 12, fontSize: fit(details, 780, 50), lineHeight: 1, whiteSpace: "nowrap" }}>{details}</div> : null}
      </div>
      <div style={{ position: "absolute", left: 700, top: 904, display: "flex", padding: "12px 24px", background: PAPER, color: INK, fontSize: 40, lineHeight: 1, transform: "rotate(4deg)" }}>{pt ? "FEITO POR FÃ" : "FAN-MADE"}</div>

      <div style={{ position: "absolute", left: 0, top: 1330, width: WIDTH, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", padding: "8px 26px", borderRadius: 14, background: INK, fontSize: fit(now.question, 900, 60), lineHeight: 1.1, whiteSpace: "nowrap" }}>{now.question}</div>
      </div>
      <AddressTag pt={pt} background={PAPER} color={INK} accent={INK} />
    </div>,
    display,
  );
}
