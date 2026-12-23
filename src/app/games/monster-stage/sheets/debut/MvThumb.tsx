import { useEffect, useRef, useState } from "react";

import type { Film } from "../../mv/contract";
import { prefersReducedMotion } from "../../fx/reduced";
import { createMvPainter } from "../../mv/scene";

/** The finished video, small and silent, playing for ever on the wall. Twelve pictures a second, and no title or credits. */
export default function MvThumb({ film, className = "" }: { film: Film; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let gone = false, id = 0, painter: ReturnType<typeof createMvPainter> | null = null;
    const calm = prefersReducedMotion(), from = film.title_.end + 0.2, span = Math.max(1, film.credits.start - from);
    // First the room, then the film: opening the wall stays quick.
    const wait = window.setTimeout(() => {
      painter = createMvPainter(el, film, { quality: 0, reduced: calm });
      painter.resize(Math.max(2, el.clientWidth * 1.5), Math.max(2, el.clientHeight * 1.5));
      void painter.ready.then(() => {
        if (gone || !painter) return;
        const t0 = performance.now(), draw = () => { if (!document.hidden) painter?.draw(from + (calm ? 3 : ((performance.now() - t0) / 1000) % span)); };
        draw(); setReady(true);
        if (!calm) id = window.setInterval(draw, 84);
      });
    }, 500);
    return () => { gone = true; window.clearTimeout(wait); window.clearInterval(id); painter?.destroy(); };
  }, [film]);
  return <canvas ref={ref} aria-hidden="true" className={`absolute inset-0 block h-full w-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"} ${className}`} />;
}
