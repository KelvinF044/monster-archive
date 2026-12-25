import { useEffect, useRef } from "react";

import type { Concept } from "../../debut";
import { prefersReducedMotion } from "../../fx/reduced";
import { createSetView, type SetScene, type SetView } from "../../mv/scene/set-view";
import type { SongStyle } from "../../stage/contract";

/** The studio with the scene that is being chosen, or what its camera sees. Thirty pictures a second are enough for a room. */
export default function SetCanvas({ concept, style, scene, onView, className = "" }: { concept: Concept; style: SongStyle; scene: SetScene; /** For the face of the take, that changes outside React. */ onView?: (v: SetView | null) => void; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), view = useRef<SetView | null>(null), latest = useRef(scene);
  const key = `${scene.mode}|${scene.set}|${scene.camera}|${scene.people.map((p) => p.id).join()}|${scene.look?.join() ?? ""}`;
  useEffect(() => { latest.current = scene; });
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const calm = prefersReducedMotion(), made = createSetView(el, { concept, style, reduced: calm }), t0 = performance.now();
    view.current = made; onView?.(made);
    made.show(latest.current);
    const fit = () => { const k = Math.min(2, window.devicePixelRatio || 1); if (el.clientWidth && el.clientHeight) { made.resize(el.clientWidth * k, el.clientHeight * k); made.draw((performance.now() - t0) / 1000); } };
    const watch = new ResizeObserver(fit);
    watch.observe(el); fit();
    let id = 0, last = 0;
    const tick = (now: number) => { id = requestAnimationFrame(tick); if (document.hidden || now - last < (calm ? 240 : 30)) return; last = now; made.draw((now - t0) / 1000); };
    id = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(id); watch.disconnect(); made.destroy(); view.current = null; onView?.(null); };
  }, [concept, style, onView]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the key says when the scene is another one
  useEffect(() => { view.current?.show(scene); }, [key]);
  return <canvas ref={canvas} aria-hidden="true" className={className} />;
}
