"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getMemoryText } from "../content/memories-copy";
import type { Memory } from "../memories";
import { drawScene } from "./draw";
import { HAND } from "./hand";
import { sceneOf } from "./scenes";

/** One at a time, the ones on screen first: a page full of photos never stops the game. */
let queue: Promise<unknown> = Promise.resolve();
const inLine = (job: () => Promise<unknown>) => { queue = queue.then(job, job); };

/**
 * One photo of the album, composed from the place, the people and the light of the moment (memories/scenes.ts).
 * It is painted when it comes near the screen and appears from the white of the paper, like an instant photo.
 * `small`: a polaroid with its title by hand. `large`: only the picture. `fresh`: it develops slowly.
 */
export default function MemoryPhoto({ memory, locale, className = "", size = "small", fresh = false }: { memory: Memory; locale: Locale; className?: string; size?: "small" | "large"; fresh?: boolean }) {
  const box = useRef<HTMLSpanElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState<string | null>(null);
  const key = `${memory.id}|${memory.vars?.choice ?? ""}|${memory.vars?.color ?? ""}|${memory.vars?.concept ?? ""}|${memory.vars?.set ?? ""}|${memory.cast.map((c) => c.face).join(",")}|${size}`;
  const text = getMemoryText(locale, memory.id);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the key says when the photo changes
  const h = useMemo(() => sceneOf(memory).h, [key]);
  const latest = useRef(memory);
  useEffect(() => { latest.current = memory; });
  useEffect(() => {
    const el = box.current, paper = canvas.current;
    if (!el || !paper) return;
    let gone = false;
    const paint = async () => {
      if (gone) return;
      const s = sceneOf(latest.current), w = Math.round(Math.min(1100, el.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (!w) return;
      // Painted aside and put on the paper in one go: no half photos.
      const aside = document.createElement("canvas");
      aside.width = w; aside.height = Math.round((w * s.h) / 1000);
      if (!(await drawScene(aside.getContext("2d")!, s, w, () => gone)) || gone) return;
      paper.width = aside.width; paper.height = aside.height;
      paper.getContext("2d")!.drawImage(aside, 0, 0);
      setReady(key);
    };
    const eye = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) { eye.disconnect(); if (size === "large") void paint(); else inLine(paint); } }, { rootMargin: "160px" });
    eye.observe(el);
    return () => { gone = true; eye.disconnect(); };
  }, [key, size]);

  const picture = (
    <span ref={box} role="img" aria-label={text.title} className="relative block w-full overflow-hidden bg-[#e9dfd2]" style={{ aspectRatio: `1000 / ${h}` }}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <i aria-hidden="true" className={`absolute inset-0 bg-[linear-gradient(140deg,#f3ebdf,#d8cbd8)] ${ready !== key ? "" : fresh ? "ms-develop" : "ms-develop-fast"}`} />
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.24)_0_9%,transparent_9.3%_13%,rgba(255,255,255,0.1)_13.2%_16%,transparent_16.3%)]" />
    </span>
  );
  if (size === "large") return <span className={`block ${className}`}>{picture}</span>;
  return (
    <span className={`block rounded-[0.2rem] bg-[#fffdf8] p-[5%] pb-0 shadow-[0_0.35rem_0.9rem_rgba(30,8,50,0.45),inset_0_0_0_1px_rgba(90,50,110,0.12)] ${className}`}>
      {picture}
      <span className={`${HAND} grid min-h-[2.5rem] place-items-center px-0.5 py-1 text-center text-[1.05rem] leading-[1.02] text-[#3a2148] lg:min-h-[2.8rem] lg:text-[1.3rem]`}>{text.title}</span>
    </span>
  );
}
