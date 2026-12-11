"use client";

import Link from "next/link";
import { useState } from "react";
import type { TourStop } from "@/lib/editorial/data";
import type { Locale } from "@/lib/i18n/config";
import { localText } from "@/lib/editorial/model";
import { findCity, LAND_COLS, LAND_ROWS, LAND_STEP, LAND_TOP } from "@/lib/editorial/world-map";

const W = LAND_COLS * 10;
const H = LAND_ROWS.length * 10;
const x = (lon: number) => ((lon + 180) / LAND_STEP) * 10;
const y = (lat: number) => ((LAND_TOP + LAND_STEP / 2 - lat) / LAND_STEP) * 10;

function landDots() {
  const dots: [number, number][] = [];
  LAND_ROWS.forEach((hex, row) => {
    const bits = hex.split("").map((char) => parseInt(char, 16).toString(2).padStart(4, "0")).join("").slice(-LAND_COLS);
    for (let col = 0; col < LAND_COLS; col++) if (bits[col] === "1") dots.push([col * 10 + 5, row * 10 + 5]);
  });
  return dots;
}

const DOTS = landDots();

/** Dotted world map of the latest tour: pink pins for upcoming stops, violet for past ones, a line in tour order. */
export default function TourMap({ tour, locale, today }: { tour: { name: string; stops: TourStop[] }; locale: Locale; today: string }) {
  const pt = locale === "pt-BR";
  const [active, setActive] = useState<string | null>(null);
  const placed = tour.stops.flatMap((stop) => {
    const coords = findCity(stop.location, stop.venue_name, stop.title_en);
    return coords ? [{ stop, cx: x(coords[1]), cy: y(coords[0]), upcoming: (stop.starts_on ?? "") >= today && stop.event_status !== "completed" }] : [];
  });
  if (placed.length < 2) return null;
  const upcoming = placed.filter((item) => item.upcoming).length;
  const current = placed.find((item) => item.stop.id === active);
  const city = (stop: TourStop) => stop.location || stop.venue_name || "";

  return (
    <section aria-labelledby="tour-map" className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
      <div className="flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.25em] text-sky-300">{pt ? "MAPA DA TURNÊ" : "TOUR MAP"}</p>
          <h2 id="tour-map" className="mt-1 text-2xl md:text-3xl">{tour.name}</h2>
        </div>
        <p className="flex gap-3 text-[11px] text-zinc-300">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-hot" />{pt ? `Próximas (${upcoming})` : `Upcoming (${upcoming})`}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-violet-400/70" />{pt ? `Já passaram (${placed.length - upcoming})` : `Done (${placed.length - upcoming})`}</span>
        </p>
      </div>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={pt ? `Mapa com ${placed.length} cidades da turnê` : `Map with ${placed.length} tour cities`}>
          <g fill="rgb(255 255 255 / 0.13)">{DOTS.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.6} />)}</g>
          <polyline points={placed.map((item) => `${item.cx},${item.cy}`).join(" ")} fill="none" stroke="url(#tour-line)" strokeWidth={2} strokeDasharray="6 6" opacity={0.6} />
          <defs>
            <linearGradient id="tour-line" x1="0" x2="1"><stop offset="0" stopColor="#a78bfa" /><stop offset="1" stopColor="#ff2e88" /></linearGradient>
          </defs>
          {placed.map((item) => (
            <g key={item.stop.id} onMouseEnter={() => setActive(item.stop.id)} onClick={() => setActive(item.stop.id)} className="cursor-pointer">
              {item.upcoming && <circle cx={item.cx} cy={item.cy} r={14} fill="#ff2e88" opacity={0.25} className="animate-ping [transform-box:fill-box] [transform-origin:center]" />}
              <circle cx={item.cx} cy={item.cy} r={active === item.stop.id ? 9 : 7} fill={item.upcoming ? "#ff2e88" : "#a78bfa"} stroke="#07060b" strokeWidth={2.5} />
            </g>
          ))}
        </svg>
        {current && (
          <Link href={`/schedule/${current.stop.slug}`} className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-night-800/90 p-3 backdrop-blur sm:left-auto sm:w-80">
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400">{current.stop.starts_on ? new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(current.stop.starts_on + "T00:00:00Z")) : ""}</span>
              <span className="block truncate text-sm font-bold">{city(current.stop) || localText(current.stop.title_pt, current.stop.title_en, locale)}</span>
            </span>
            <span className="shrink-0 text-xs font-bold text-violet-200">{pt ? "Ver evento →" : "View event →"}</span>
          </Link>
        )}
      </div>
      <ol className="flex gap-2 overflow-x-auto border-t border-white/10 p-3 [scrollbar-width:none]">
        {placed.map((item) => (
          <li key={item.stop.id}>
            <button type="button" onClick={() => setActive(item.stop.id)} aria-pressed={active === item.stop.id}
              className={`tap-target inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition ${active === item.stop.id ? "border-white/40 bg-white/10 text-white" : "border-white/10 text-zinc-300 hover:text-white"}`}>
              <span className={`h-2 w-2 rounded-full ${item.upcoming ? "bg-hot" : "bg-violet-400/70"}`} />
              {(item.stop.location || item.stop.venue_name || "").split(",")[0]}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
