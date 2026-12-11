"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TourStop } from "@/lib/editorial/data";
import type { Locale } from "@/lib/i18n/config";
import { localText } from "@/lib/editorial/model";
import { findCity, LAND_COLS, LAND_ROWS, LAND_STEP, LAND_TOP } from "@/lib/editorial/world-map";

const RAD = Math.PI / 180;

/** Land dots as [lat, lon] in radians, thinned near the poles so the globe looks even. */
function landPoints() {
  const points: [number, number][] = [];
  LAND_ROWS.forEach((hex, row) => {
    const bits = hex.split("").map((char) => parseInt(char, 16).toString(2).padStart(4, "0")).join("").slice(-LAND_COLS);
    const lat = LAND_TOP - row * LAND_STEP;
    const skip = Math.max(1, Math.round(1 / Math.max(0.2, Math.cos(lat * RAD))));
    for (let col = 0; col < LAND_COLS; col += skip) {
      if (bits[col] === "1") points.push([lat * RAD, ((col + 0.5) * LAND_STEP - 180) * RAD]);
    }
  });
  return points;
}

const LAND = landPoints();

type Placed = { stop: TourStop; lat: number; lon: number; upcoming: boolean };

/** Great-circle points between two stops (radians), for the dashed tour line. */
function arc(a: Placed, b: Placed, steps = 24) {
  const toVec = (lat: number, lon: number) => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
  const va = toVec(a.lat, a.lon);
  const vb = toVec(b.lat, b.lon);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const omega = Math.acos(dot);
  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = omega < 1e-6 ? [1 - t, t] : [Math.sin((1 - t) * omega) / Math.sin(omega), Math.sin(t * omega) / Math.sin(omega)];
    const v = [0, 1, 2].map((k) => s[0] * va[k] + s[1] * vb[k]);
    points.push([Math.atan2(v[2], Math.hypot(v[0], v[1])), Math.atan2(v[1], v[0])]);
  }
  return points;
}

/**
 * Spinning 3D globe of the latest tour: drag to turn it, tap a pin or a city chip to fly there.
 * Pink pins = upcoming stops, violet = past ones, dashed line in tour order. The event card sits below the globe.
 */
export default function TourMap({ tour, locale, today }: { tour: { name: string; stops: TourStop[] }; locale: Locale; today: string }) {
  const pt = locale === "pt-BR";
  const placed: Placed[] = tour.stops.flatMap((stop) => {
    const coords = findCity(stop.location, stop.venue_name, stop.title_en);
    return coords ? [{ stop, lat: coords[0] * RAD, lon: coords[1] * RAD, upcoming: (stop.starts_on ?? "") >= today && stop.event_status !== "completed" }] : [];
  });
  const firstUpcoming = placed.find((item) => item.upcoming) ?? placed[placed.length - 1];
  const [active, setActive] = useState<string | null>(firstUpcoming?.stop.id ?? null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = useRef({ lon: -(firstUpcoming?.lon ?? 0), tilt: Math.max(-1.1, Math.min(1.1, (firstUpcoming?.lat ?? 0.35) * 0.8)), target: null as null | { lon: number; tilt: number }, idleUntil: 0 });
  const data = useRef({ placed, active });
  useEffect(() => { data.current = { placed, active }; });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let size = { w: 0, h: 0, r: 0 };
    let pins: { id: string; x: number; y: number }[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { w: rect.width, h: rect.height, r: Math.min(rect.width, rect.height) / 2 - 14 };
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const project = (lat: number, lon: number) => {
      const { lon: lon0, tilt } = view.current;
      const l = lon + lon0;
      const cosLat = Math.cos(lat);
      const depth = Math.cos(tilt) * cosLat * Math.cos(l) + Math.sin(tilt) * Math.sin(lat);
      // Rotate around the vertical axis by lon0, then tip the globe by `tilt`.
      const x = cosLat * Math.sin(l);
      const y = Math.cos(tilt) * Math.sin(lat) - Math.sin(tilt) * cosLat * Math.cos(l);
      return { x: size.w / 2 + size.r * x, y: size.h / 2 - size.r * y, depth };
    };

    const draw = (time: number) => {
      const state = view.current;
      if (state.target) {
        let dLon = ((state.target.lon - state.lon + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        const dTilt = state.target.tilt - state.tilt;
        if (Math.abs(dLon) < 0.002 && Math.abs(dTilt) < 0.002) { state.target = null; state.idleUntil = time + 5000; }
        else { dLon *= 0.12; state.lon += dLon; state.tilt += dTilt * 0.12; }
      } else if (!reduced && time > state.idleUntil) {
        state.lon += 0.0016;
      }
      const { w, h, r } = size;
      context.clearRect(0, 0, w, h);
      const glow = context.createRadialGradient(w / 2 - r * 0.3, h / 2 - r * 0.35, r * 0.1, w / 2, h / 2, r * 1.15);
      glow.addColorStop(0, "rgba(139,92,246,0.28)");
      glow.addColorStop(0.7, "rgba(30,20,60,0.35)");
      glow.addColorStop(1, "rgba(7,6,11,0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(w / 2, h / 2, r * 1.15, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(167,139,250,0.25)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      context.stroke();

      for (const [lat, lon] of LAND) {
        const p = project(lat, lon);
        if (p.depth <= 0) continue;
        context.fillStyle = `rgba(255,255,255,${0.08 + 0.22 * p.depth})`;
        context.fillRect(p.x - 1.1, p.y - 1.1, 2.2, 2.2);
      }

      const { placed: stops, active: chosen } = data.current;
      context.setLineDash([5, 5]);
      context.lineWidth = 1.6;
      for (let i = 1; i < stops.length; i++) {
        context.strokeStyle = stops[i].upcoming ? "rgba(255,46,136,0.65)" : "rgba(167,139,250,0.55)";
        context.beginPath();
        let drawing = false;
        for (const [lat, lon] of arc(stops[i - 1], stops[i])) {
          const p = project(lat, lon);
          if (p.depth <= 0) { drawing = false; continue; }
          if (drawing) context.lineTo(p.x, p.y); else context.moveTo(p.x, p.y);
          drawing = true;
        }
        context.stroke();
      }
      context.setLineDash([]);

      pins = [];
      const pulse = reduced ? 0 : (time % 1600) / 1600;
      for (const item of stops) {
        const p = project(item.lat, item.lon);
        if (p.depth <= 0.05) continue;
        pins.push({ id: item.stop.id, x: p.x, y: p.y });
        const color = item.upcoming ? "255,46,136" : "167,139,250";
        const isActive = item.stop.id === chosen;
        if (item.upcoming && pulse) {
          context.fillStyle = `rgba(${color},${0.35 * (1 - pulse)})`;
          context.beginPath();
          context.arc(p.x, p.y, 6 + 12 * pulse, 0, Math.PI * 2);
          context.fill();
        }
        context.fillStyle = `rgb(${color})`;
        context.strokeStyle = isActive ? "#ffffff" : "#07060b";
        context.lineWidth = isActive ? 2.5 : 2;
        context.beginPath();
        context.arc(p.x, p.y, isActive ? 7.5 : 5.5, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      }
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);

    let drag: { x: number; y: number; lon: number; tilt: number; moved: boolean; mouse: boolean } | null = null;
    const onDown = (event: PointerEvent) => {
      drag = { x: event.clientX, y: event.clientY, lon: view.current.lon, tilt: view.current.tilt, moved: false, mouse: event.pointerType === "mouse" };
      view.current.target = null;
      view.current.idleUntil = performance.now() + 5000;
    };
    const onMove = (event: PointerEvent) => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) {
        if (!drag.moved) canvas.setPointerCapture(event.pointerId);
        drag.moved = true;
      }
      view.current.lon = drag.lon + dx / size.r;
      if (drag.mouse) view.current.tilt = Math.max(-1.1, Math.min(1.1, drag.tilt + dy / size.r));
      view.current.idleUntil = performance.now() + 5000;
    };
    const onUp = (event: PointerEvent) => {
      if (drag && !drag.moved) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        let best: { id: string; d: number } | null = null;
        for (const pin of pins) {
          const d = Math.hypot(pin.x - x, pin.y - y);
          if (d < 22 && (!best || d < best.d)) best = { id: pin.id, d };
        }
        if (best) setActive(best.id);
      }
      drag = null;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, []);

  if (placed.length < 2) return null;
  const upcoming = placed.filter((item) => item.upcoming).length;
  const current = placed.find((item) => item.stop.id === active);
  const city = (stop: TourStop) => stop.location || stop.venue_name || "";

  const flyTo = (item: Placed) => {
    setActive(item.stop.id);
    view.current.target = { lon: -item.lon, tilt: Math.max(-1.1, Math.min(1.1, item.lat * 0.8)) };
  };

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
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={pt ? `Globo com ${placed.length} cidades da turnê. Arraste para girar.` : `Globe with ${placed.length} tour cities. Drag to spin.`}
          className="block h-[320px] w-full cursor-grab touch-pan-y active:cursor-grabbing sm:h-[420px]"
        />
        <p className="pointer-events-none absolute right-3 top-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">{pt ? "↔ Arraste para girar" : "↔ Drag to spin"}</p>
      </div>
      {current && (
        <Link href={`/schedule/${current.stop.slug}`} className="mx-3 mb-3 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-night-800/90 p-3 transition hover:border-white/30">
          <span className="flex min-w-0 items-center gap-3">
            <span className={`h-3 w-3 shrink-0 rounded-full ${current.upcoming ? "bg-hot" : "bg-violet-400/70"}`} />
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400">{current.stop.starts_on ? new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(current.stop.starts_on + "T00:00:00Z")) : ""}</span>
              <span className="block truncate text-sm font-bold">{city(current.stop) || localText(current.stop.title_pt, current.stop.title_en, locale)}</span>
            </span>
          </span>
          <span className="shrink-0 text-xs font-bold text-violet-200">{pt ? "Ver evento →" : "View event →"}</span>
        </Link>
      )}
      <ol className="flex gap-2 overflow-x-auto border-t border-white/10 p-3 [scrollbar-width:none]">
        {placed.map((item) => (
          <li key={item.stop.id}>
            <button type="button" onClick={() => flyTo(item)} aria-pressed={active === item.stop.id}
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
