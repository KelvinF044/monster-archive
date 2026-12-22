"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TourStop } from "@/lib/editorial/data";
import type { Locale } from "@/lib/i18n/config";
import { dateOnlyEnded, localText } from "@/lib/editorial/model";
import { isBeta } from "@/lib/i18n/config";
import { findCity, LAND_COLS, LAND_ROWS, LAND_STEP, LAND_TOP } from "@/lib/editorial/world-map";
import { useLanguage } from "@/components/LanguageProvider";

type Vec = [number, number, number];
type Mat = [Vec, Vec, Vec];

const RAD = Math.PI / 180;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;
/** From this zoom on, the cities facing you get a small info balloon. */
const BALLOON_ZOOM = 1.8;

/** World point: x east, y north, z toward the viewer at longitude 0. */
function toVec(lat: number, lon: number): Vec {
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

/** Land dots on the sphere, thinned near the poles so the globe looks even. */
function landPoints() {
  const points: Vec[] = [];
  LAND_ROWS.forEach((hex, row) => {
    const bits = hex.split("").map((char) => parseInt(char, 16).toString(2).padStart(4, "0")).join("").slice(-LAND_COLS);
    const lat = LAND_TOP - row * LAND_STEP;
    const skip = Math.max(1, Math.round(1 / Math.max(0.2, Math.cos(lat * RAD))));
    for (let col = 0; col < LAND_COLS; col += skip) {
      if (bits[col] === "1") points.push(toVec(lat * RAD, ((col + 0.5) * LAND_STEP - 180) * RAD));
    }
  });
  return points;
}

const LAND = landPoints();

const apply = (m: Mat, v: Vec): Vec => [
  m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
  m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
  m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
];
const multiply = (a: Mat, b: Mat): Mat => [0, 1, 2].map((r) => [0, 1, 2].map((c) => a[r][0] * b[0][c] + a[r][1] * b[1][c] + a[r][2] * b[2][c])) as Mat;

/** Rotation of `angle` around a unit `axis` (Rodrigues). */
function rotation(axis: Vec, angle: number): Mat {
  const [x, y, z] = axis;
  const c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
  return [
    [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
    [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
    [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
  ];
}

/** View that puts (lat, lon) in front of the viewer with north up. */
function facing(lat: number, lon: number): Mat {
  return multiply(rotation([1, 0, 0], lat), rotation([0, 1, 0], -lon));
}

/** Great-circle points between two cities, for the dashed tour line. */
function arc(a: Vec, b: Vec, steps = 28) {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const points: Vec[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [s0, s1] = omega < 1e-6 ? [1 - t, t] : [Math.sin((1 - t) * omega) / Math.sin(omega), Math.sin(t * omega) / Math.sin(omega)];
    points.push([s0 * a[0] + s1 * b[0], s0 * a[1] + s1 * b[1], s0 * a[2] + s1 * b[2]]);
  }
  return points;
}

type City = { key: string; name: string; lat: number; lon: number; vec: Vec; stops: TourStop[]; upcoming: boolean; main: TourStop };

/**
 * Interactive 3D globe of the latest tour: drag in any direction, pinch / wheel / buttons to zoom.
 * Pink = upcoming, violet = past. Zooming in shows small balloons for the cities facing you;
 * on a computer, hovering a pin shows its balloon. The selected city's card sits below the globe.
 */
export default function TourMap({ tour, locale, now }: { tour: { name: string; stops: TourStop[] }; locale: Locale; now: string }) {
  const { t } = useLanguage();
  const nowDate = new Date(now);
  // A show is "upcoming" until its day ends in the city where it happens.
  const isUpcoming = (stop: TourStop) => Boolean(stop.starts_on) && stop.event_status !== "completed" && !dateOnlyEnded(stop, nowDate);
  const cityName = (stop: TourStop) => (stop.location || stop.venue_name || localText(stop.title_pt, stop.title_en, t) || "").split(",")[0].trim();

  // One pin per city (Seoul with three shows = one pin), in tour order.
  const cities: City[] = [];
  for (const stop of tour.stops) {
    const coords = findCity(stop.location, stop.venue_name, stop.title_en);
    if (!coords) continue;
    const key = `${coords[0]},${coords[1]}`;
    const existing = cities.find((city) => city.key === key);
    if (existing) { existing.stops.push(stop); continue; }
    cities.push({ key, name: cityName(stop), lat: coords[0] * RAD, lon: coords[1] * RAD, vec: toVec(coords[0] * RAD, coords[1] * RAD), stops: [stop], upcoming: false, main: stop });
  }
  for (const city of cities) {
    city.upcoming = city.stops.some(isUpcoming);
    city.main = city.stops.find(isUpcoming) ?? city.stops[city.stops.length - 1];
  }

  const first = cities.find((city) => city.upcoming) ?? cities[cities.length - 1];
  const [active, setActive] = useState<string | null>(first?.key ?? null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const balloonRefs = useRef(new Map<string, HTMLAnchorElement>());
  const view = useRef({
    m: first ? facing(first.lat * 0.75, first.lon) : facing(0.35, 0),
    zoom: 1,
    target: null as Vec | null,
    idleUntil: 0,
    spin: [0, 0] as [number, number],
    hover: null as string | null,
  });
  const data = useRef({ cities, active });
  useEffect(() => { data.current = { cities, active }; });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let frame = 0;
    let size = { w: 0, h: 0, r: 0 };
    let pins: { key: string; x: number; y: number }[] = [];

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

    const turn = (dx: number, dy: number) => {
      const state = view.current;
      const radius = size.r * state.zoom;
      if (dx) state.m = multiply(rotation([0, 1, 0], dx / radius), state.m);
      if (dy) state.m = multiply(rotation([1, 0, 0], dy / radius), state.m);
    };

    const draw = (time: number) => {
      const state = view.current;
      const { w, h } = size;
      const radius = size.r * state.zoom;
      const cx = w / 2, cy = h / 2;

      if (state.target) {
        // Fly: turn a little each frame until the target city faces the viewer.
        const p = apply(state.m, state.target);
        const angle = Math.acos(Math.min(1, Math.max(-1, p[2])));
        if (angle < 0.004) { state.target = null; state.idleUntil = time + 6000; }
        else {
          const axis: Vec = [p[1], -p[0], 0];
          const length = Math.hypot(axis[0], axis[1]) || 1;
          state.m = multiply(rotation([axis[0] / length, axis[1] / length, 0], angle * 0.14), state.m);
        }
      } else if (Math.abs(state.spin[0]) + Math.abs(state.spin[1]) > 0.05) {
        turn(state.spin[0], state.spin[1]);
        state.spin = [state.spin[0] * 0.92, state.spin[1] * 0.92];
      } else if (!reduced && time > state.idleUntil) {
        // Gentle spin around the Earth's own axis.
        state.m = multiply(state.m, rotation([0, 1, 0], 0.0018));
      }

      context.clearRect(0, 0, w, h);
      const glow = context.createRadialGradient(cx - radius * 0.3, cy - radius * 0.35, radius * 0.1, cx, cy, radius * 1.15);
      glow.addColorStop(0, "rgba(139,92,246,0.28)");
      glow.addColorStop(0.7, "rgba(30,20,60,0.35)");
      glow.addColorStop(1, "rgba(7,6,11,0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(167,139,250,0.25)";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.stroke();

      // Dots grow with the globe, so continents stay solid shapes when zoomed in instead of a sparse grid.
      const dot = Math.max(1.1, Math.min(4.5, radius * LAND_STEP * RAD * 0.36));
      for (const point of LAND) {
        const p = apply(state.m, point);
        if (p[2] <= 0) continue;
        const x = cx + radius * p[0], y = cy - radius * p[1];
        if (x < -dot || y < -dot || x > w + dot || y > h + dot) continue;
        context.fillStyle = `rgba(255,255,255,${0.1 + 0.3 * p[2]})`;
        context.beginPath();
        context.arc(x, y, dot * Math.max(0.45, p[2]), 0, Math.PI * 2);
        context.fill();
      }

      const { cities: list, active: chosen } = data.current;
      context.setLineDash([5, 5]);
      context.lineWidth = 1.6;
      for (let i = 1; i < list.length; i++) {
        context.strokeStyle = list[i].upcoming ? "rgba(255,46,136,0.65)" : "rgba(167,139,250,0.55)";
        context.beginPath();
        let drawing = false;
        for (const point of arc(list[i - 1].vec, list[i].vec)) {
          const p = apply(state.m, point);
          if (p[2] <= 0) { drawing = false; continue; }
          const x = cx + radius * p[0], y = cy - radius * p[1];
          if (drawing) context.lineTo(x, y); else context.moveTo(x, y);
          drawing = true;
        }
        context.stroke();
      }
      context.setLineDash([]);

      pins = [];
      const pulse = reduced ? 0 : (time % 1600) / 1600;
      const balloons: { key: string; x: number; y: number; score: number }[] = [];
      for (const city of list) {
        const p = apply(state.m, city.vec);
        const element = balloonRefs.current.get(city.key);
        const x = cx + radius * p[0], y = cy - radius * p[1];
        const onScreen = p[2] > 0.05 && x > 0 && y > 0 && x < w && y < h;
        if (!onScreen) { if (element) element.dataset.show = "0"; continue; }
        pins.push({ key: city.key, x, y });
        const color = city.upcoming ? "255,46,136" : "167,139,250";
        const isActive = city.key === chosen || city.key === state.hover;
        if (city.upcoming && pulse) {
          context.fillStyle = `rgba(${color},${0.35 * (1 - pulse)})`;
          context.beginPath();
          context.arc(x, y, 6 + 12 * pulse, 0, Math.PI * 2);
          context.fill();
        }
        context.fillStyle = `rgb(${color})`;
        context.strokeStyle = isActive ? "#ffffff" : "#07060b";
        context.lineWidth = isActive ? 2.5 : 2;
        context.beginPath();
        context.arc(x, y, isActive ? 7.5 : 5.5, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        if (element) {
          element.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 12px))`;
          // Close to you (facing the front, zoomed in) or under the mouse.
          // Never over the title line at the top or cut off at the sides.
          const fits = y > 84 && x > 70 && x < w - 70;
          const near = fits && state.zoom >= BALLOON_ZOOM && p[2] > 0.8;
          if (city.key === state.hover && fits) balloons.push({ key: city.key, x, y, score: 99 });
          else if (near) balloons.push({ key: city.key, x, y, score: p[2] });
          else element.dataset.show = "0";
        }
      }
      // At most three balloons, the ones closest to the middle; skip any that would overlap a shown one.
      balloons.sort((a, b) => b.score - a.score);
      const shown: { x: number; y: number }[] = [];
      for (const balloon of balloons) {
        const element = balloonRefs.current.get(balloon.key);
        if (!element) continue;
        const clash = shown.some((other) => Math.abs(other.x - balloon.x) < 150 && Math.abs(other.y - balloon.y) < 56);
        const show = shown.length < 3 && !clash;
        element.dataset.show = show ? "1" : "0";
        if (show) shown.push(balloon);
      }
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);

    const pick = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left, y = clientY - rect.top;
      let best: { key: string; d: number } | null = null;
      for (const pin of pins) {
        const d = Math.hypot(pin.x - x, pin.y - y);
        if (d < 20 && (!best || d < best.d)) best = { key: pin.key, d };
      }
      return best?.key ?? null;
    };

    const setZoom = (next: number) => {
      view.current.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next));
      view.current.idleUntil = performance.now() + 6000;
    };

    const pointers = new Map<number, { x: number; y: number }>();
    let drag: { x: number; y: number; moved: boolean; last: number } | null = null;
    let pinch: { distance: number; zoom: number } | null = null;
    const pinchDistance = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const onDown = (event: PointerEvent) => {
      // A new first finger starts a new gesture: forget fingers whose "up" the phone never sent
      // (otherwise the next drag is read as a pinch and the globe jumps to full zoom).
      if (event.isPrimary) { pointers.clear(); pinch = null; }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.setPointerCapture(event.pointerId);
      view.current.target = null;
      view.current.spin = [0, 0];
      view.current.idleUntil = performance.now() + 6000;
      if (pointers.size === 2) { pinch = { distance: pinchDistance(), zoom: view.current.zoom }; drag = null; }
      else drag = { x: event.clientX, y: event.clientY, moved: false, last: performance.now() };
    };
    const onMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) {
        if (fine) {
          const key = pick(event.clientX, event.clientY);
          view.current.hover = key;
          canvas.style.cursor = key ? "pointer" : "grab";
        }
        return;
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pinch && pointers.size === 2) {
        if (pinch.distance > 20) setZoom(pinch.zoom * (pinchDistance() / pinch.distance));
        return;
      }
      if (!drag) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      drag.moved = true;
      turn(dx, dy);
      const now = performance.now();
      const dt = Math.max(8, now - drag.last);
      view.current.spin = [(dx * 16) / dt, (dy * 16) / dt];
      drag = { x: event.clientX, y: event.clientY, moved: true, last: now };
      view.current.hover = null;
      view.current.idleUntil = now + 6000;
    };
    const onUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = null;
      if (drag && !drag.moved) {
        view.current.spin = [0, 0];
        const key = pick(event.clientX, event.clientY);
        if (key) setActive(key);
      } else if (drag && performance.now() - drag.last > 80) {
        view.current.spin = [0, 0];
      }
      drag = null;
    };
    const onLeave = () => { if (!pointers.size) view.current.hover = null; };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom(view.current.zoom * Math.exp(-event.deltaY * 0.0015));
    };
    const onZoomRequest = (event: Event) => setZoom(view.current.zoom * (event as CustomEvent<number>).detail);

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("ma-globe-zoom", onZoomRequest);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("ma-globe-zoom", onZoomRequest);
    };
  }, []);

  if (cities.length < 2) return null;
  const upcomingCount = tour.stops.filter((stop) => cities.some((city) => city.stops.includes(stop)) && isUpcoming(stop)).length;
  const placedCount = cities.reduce((total, city) => total + city.stops.length, 0);
  const current = cities.find((city) => city.key === active);
  const day = (stop: TourStop) => stop.starts_on ? new Intl.DateTimeFormat(t.tag, { day: isBeta(t.lang) ? "numeric" : "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(stop.starts_on + "T00:00:00Z")) : "";
  const shortDay = (stop: TourStop) => stop.starts_on ? new Intl.DateTimeFormat(t.tag, { day: isBeta(t.lang) ? "numeric" : "2-digit", month: "short", timeZone: "UTC" }).format(new Date(stop.starts_on + "T00:00:00Z")) : "";
  const showsLabel = (city: City) => city.stops.length > 1 ? t("{count} shows · ", "{count} shows · ", { count: city.stops.length }) : "";

  const flyTo = (city: City) => {
    setActive(city.key);
    view.current.target = city.vec;
    view.current.spin = [0, 0];
  };
  const zoomBy = (factor: number) => canvasRef.current?.dispatchEvent(new CustomEvent("ma-globe-zoom", { detail: factor }));
  const zoomButton = "grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-night-800/80 text-lg font-bold text-white backdrop-blur transition hover:border-white/40";

  return (
    <section aria-labelledby="tour-map" className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
      <div className="flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.25em] text-sky-300">{t("MAPA DA TURNÊ", "TOUR MAP")}</p>
          <h2 id="tour-map" className="mt-1 text-2xl md:text-3xl">{tour.name}</h2>
        </div>
        <p className="flex gap-3 text-[11px] text-zinc-300">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-hot" />{t("Próximas ({count})", "Upcoming ({count})", { count: upcomingCount })}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-violet-400/70" />{t("Já passaram ({count})", "Done ({count})", { count: placedCount - upcomingCount })}</span>
        </p>
      </div>
      <div className="relative overflow-hidden" data-no-gestures>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t("Globo com {count} cidades da turnê. Arraste para girar e use o zoom para aproximar.", "Globe with {count} tour cities. Drag to spin and zoom in to get closer.", { count: cities.length })}
          className="block h-[340px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[440px]"
        />
        {cities.map((city) => (
          <Link
            key={city.key}
            ref={(element) => {
              if (element) balloonRefs.current.set(city.key, element);
              else balloonRefs.current.delete(city.key);
            }}
            href={`/schedule/${city.main.slug}`}
            data-show="0"
            className="globe-balloon absolute left-0 top-0 z-10 w-max max-w-[11rem] rounded-xl border border-white/15 bg-night-800/95 px-2.5 py-1.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.8)] backdrop-blur"
          >
            <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-zinc-400">
              <span className={`h-1.5 w-1.5 rounded-full ${city.upcoming ? "bg-hot" : "bg-violet-400/70"}`} />
              {showsLabel(city)}{city.stops.length > 1 ? `${shortDay(city.stops[0])} – ${shortDay(city.stops[city.stops.length - 1])}` : day(city.main)}
            </span>
            <span className="mt-0.5 block truncate text-xs font-bold text-white">{city.name}</span>
            <span className="block text-[10px] font-bold text-violet-200">{t("Ver evento →", "View event →")}</span>
          </Link>
        ))}
        <p className="pointer-events-none absolute left-3 top-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">{t("Arraste para girar · aproxime para ver detalhes", "Drag to spin · zoom in for details")}</p>
        <div className="absolute bottom-3 right-3 z-20 flex flex-col gap-2">
          <button type="button" onClick={() => zoomBy(1.5)} className={zoomButton} aria-label={t("Aproximar", "Zoom in")}>+</button>
          <button type="button" onClick={() => zoomBy(1 / 1.5)} className={zoomButton} aria-label={t("Afastar", "Zoom out")}>−</button>
        </div>
      </div>
      {current && (
        <Link href={`/schedule/${current.main.slug}`} className="mx-3 mb-3 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-night-800/90 p-3 transition hover:border-white/30">
          <span className="flex min-w-0 items-center gap-3">
            <span className={`h-3 w-3 shrink-0 rounded-full ${current.upcoming ? "bg-hot" : "bg-violet-400/70"}`} />
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400">{showsLabel(current)}{day(current.main)}</span>
              <span className="block truncate text-sm font-bold">{current.name}</span>
            </span>
          </span>
          <span className="shrink-0 text-xs font-bold text-violet-200">{t("Ver evento →", "View event →")}</span>
        </Link>
      )}
      <ol className="flex gap-2 overflow-x-auto border-t border-white/10 p-3 [scrollbar-width:none]">
        {cities.map((city) => (
          <li key={city.key}>
            <button type="button" onClick={() => flyTo(city)} aria-pressed={active === city.key}
              className={`tap-target inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition ${active === city.key ? "border-white/40 bg-white/10 text-white" : "border-white/10 text-zinc-300 hover:text-white"}`}>
              <span className={`h-2 w-2 rounded-full ${city.upcoming ? "bg-hot" : "bg-violet-400/70"}`} />
              {city.name}{city.stops.length > 1 ? ` ×${city.stops.length}` : ""}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
