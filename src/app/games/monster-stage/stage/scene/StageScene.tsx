"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

import { prefersReducedMotion } from "../../fx/reduced";
import type { StageSceneHandle, StageSceneProps } from "../contract";
import { createStage } from "./render";

/**
 * What the stage looks like: place, lights, performers and audience, all on one canvas (see render.ts).
 * It is decoration for assistive technology; the rhythm play announces what matters.
 */
export default function StageScene({ venue, style, beat, performers, laneOf, killing, time, paused, ref }: StageSceneProps & { ref?: Ref<StageSceneHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<ReturnType<typeof createStage> | null>(null);
  // The clock can be a new function on every render; the loop always reads the latest one.
  const clock = useRef(time);
  useEffect(() => { clock.current = time; }, [time]);

  const cast = performers.map((p) => `${p.id}:${p.look.face ?? ""}`).join("|");
  const lanes = laneOf.join(",");
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const s = createStage(el, { venue, style, beat, performers, laneOf, killing, time: () => clock.current() }, prefersReducedMotion());
    stage.current = s;
    s.start();
    const watch = new ResizeObserver(() => s.resize());
    watch.observe(el);
    return () => { watch.disconnect(); s.destroy(); stage.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- performers and laneOf are compared by content
  }, [venue, style, beat, cast, lanes, killing]);

  useEffect(() => { stage.current?.setPaused(paused); }, [paused]);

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
