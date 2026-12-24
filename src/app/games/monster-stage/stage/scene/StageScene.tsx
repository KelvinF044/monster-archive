"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

import { prefersReducedMotion } from "../../fx/reduced";
import type { Performer, StageSceneHandle, StageSceneProps } from "../contract";
import { createStage, tryFull, type ShowPoint } from "./render";

/**
 * What the stage looks like: place, lights, performers and audience, all on one canvas (see render.ts).
 * It is decoration for assistive technology; the rhythm play announces what matters.
 */
export default function StageScene({ venue, style, beat, performers, laneOf, killing, time, paused, light = false, sticks, fronts, concept, empty = false, backup, ref }: StageSceneProps & { /** Fase 2: up to four reserves who dance behind the seven. */ backup?: Performer[]; ref?: Ref<StageSceneHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<ReturnType<typeof createStage> | null>(null);
  // The clock can be a new function on every render; the loop always reads the latest one.
  const clock = useRef(time);
  useEffect(() => { clock.current = time; }, [time]);
  const held = useRef(paused);
  /** Where the show was when the picture changed between full and light. */
  const left = useRef<{ show: string; light: boolean; point: ShowPoint } | null>(null);

  const cast = performers.map((p) => `${p.id}:${p.look.face ?? ""}`).join("|");
  const behind = (backup ?? []).map((p) => `${p.id}:${p.look.face ?? ""}`).join("|"), lanes = laneOf.join(","), tones = sticks?.join("") ?? "", places = fronts ? JSON.stringify(fronts) : "";
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const open = (from?: ShowPoint) => {
      const s = createStage(el, { venue, style, beat, performers, laneOf, killing, light, sticks, fronts, concept, empty, backup, time: () => clock.current() }, prefersReducedMotion(), from);
      stage.current = s;
      s.setPaused(held.current);
      s.start();
    };
    // When the graphics card restarts, every picture painted before is gone and the stage would stay
    // black. Stop at once, and paint it all again, lighter, from the same point of the show.
    let kept: ShowPoint | undefined;
    const lost = () => { kept = stage.current?.point(); stage.current?.destroy(); stage.current = null; };
    const repaint = () => {
      if (stage.current) lost();
      open(kept && { ...kept, quality: Math.max(2, kept.quality) });
    };
    const show = [venue, style, beat, cast, lanes, killing, tones, places, concept ?? "", empty, behind].join("/"), before = left.current;
    if (before?.show === show && before.light !== light) {
      if (!light) tryFull();
      open({ ...before.point, quality: light ? 2 : 0 });
    } else open();
    const watch = new ResizeObserver(() => stage.current?.resize());
    watch.observe(el);
    el.addEventListener("contextlost", lost);
    el.addEventListener("contextrestored", repaint);
    return () => { el.removeEventListener("contextlost", lost); el.removeEventListener("contextrestored", repaint); watch.disconnect(); if (stage.current) left.current = { show, light, point: stage.current.point() }; stage.current?.destroy(); stage.current = null; el.width = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- performers, laneOf, sticks and fronts are compared by content
  }, [venue, style, beat, cast, lanes, killing, light, tones, places, concept, empty, behind]);

  useEffect(() => { held.current = paused; stage.current?.setPaused(paused); }, [paused]);

  useImperativeHandle(ref, () => ({
    hit: (lane, judgement, combo) => stage.current?.hit(lane, judgement, combo),
    setHype: (level) => stage.current?.setHype(level),
    setSection: (section) => stage.current?.setSection(section),
    finale: (good) => stage.current?.finale(good),
  }), []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#07040f]" aria-hidden="true" data-testid="stage-scene">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
