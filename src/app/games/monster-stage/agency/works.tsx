import type { CSSProperties } from "react";

/**
 * What a room looks like before and during the works, over its painting: cobwebs and boxes in a closed room;
 * scaffold, a lamp that swings, a worker, tape and dust while it is being built. Sizes follow the room, so the same
 * drawing serves the small rooms of the building and the big picture of the window. Only boxes move (transform, opacity).
 */
const ART = "absolute inset-0 h-full w-full overflow-visible";
const box = (left: number, bottom: number, width: number, ratio: string): CSSProperties => ({ left: `${left}%`, bottom: `${bottom}%`, width: `${width}%`, aspectRatio: ratio });

/** A room nobody uses: webs in the corners, boxes on the floor, slow dust in the only light. */
export function Abandoned({ dust = true }: { dust?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <i className="absolute inset-0 bg-[radial-gradient(60%_80%_at_62%_0%,rgba(255,226,170,0.28),transparent_70%)]" />
      <svg viewBox="0 0 60 60" className="absolute left-0 top-0 h-[42%] w-auto text-white/55" fill="none" stroke="currentColor" strokeWidth="0.7">
        <path d="M0 0 52 14M0 0 38 36M0 0 14 52M0 0 47 25M0 0 26 46M13 3.5C13 9 9 13 3.5 13M24 6.5C23 16 16 23 6.5 24M36 9.7C34 24 24 34 9.7 36M46 12.4C43 31 31 43 12.4 46" />
      </svg>
      <svg viewBox="0 0 60 60" className="absolute right-0 top-0 h-[30%] w-auto -scale-x-100 text-white/45" fill="none" stroke="currentColor" strokeWidth="0.8">
        <path d="M0 0 52 14M0 0 38 36M0 0 14 52M13 3.5C13 9 9 13 3.5 13M24 6.5C23 16 16 23 6.5 24M36 9.7C34 24 24 34 9.7 36" />
      </svg>
      <span className="absolute" style={box(4, 2, 34, "100 / 70")}>
        <svg viewBox="0 0 100 70" className={ART} stroke="#3d2712" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M4 34h46v34H4Z" fill="#a8763f" /><path d="M22 34h10v34H22Z" fill="#c99a5c" stroke="none" /><path d="M54 42h36v26H54Z" fill="#8f6233" /><path d="M67 42h9v26h-9Z" fill="#b98a4e" stroke="none" />
          <path d="M14 8h34v26H14Z" fill="#b9874b" /><path d="M27 8h8v26h-8Z" fill="#d8ab6a" stroke="none" /><path d="M54 42 48 36M90 42l7-5" /><path d="M8 60h10M58 62h8" stroke="#3d2712" strokeWidth="1" />
        </svg>
      </span>
      {dust ? [[58, 40], [70, 62], [48, 70], [80, 30]].map(([x, y], i) => <i key={x} className="ms-mote absolute aspect-square w-[1%] rounded-full bg-white/80" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 2.1}s` }} />) : null}
    </div>
  );
}

/** Works going on. `progress` 0..1 raises the new wall behind the scaffold. */
export function UnderWorks({ progress }: { progress: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" data-testid="works-running">
      <i className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(24,14,40,0.35),rgba(60,30,10,0.28))]" />
      {/* New plaster going up. */}
      <i className="absolute inset-x-[46%] bottom-[14%] right-[3%] h-[62%] origin-bottom bg-[repeating-linear-gradient(0deg,rgba(255,236,205,0.92)_0_12%,rgba(214,170,120,0.92)_12%_13.5%)]" style={{ transform: `scaleY(${0.12 + progress * 0.88})` }} />
      <span className="absolute" style={box(42, 0, 58, "116 / 100")}>
        <svg viewBox="0 0 116 100" className={ART} fill="none" strokeLinejoin="round" strokeLinecap="round">
          <g stroke="#2b1a10" strokeWidth="5.4"><path d="M10 98V8M60 98V8M108 98V8M10 14H108M10 56H108" /><path d="M10 56 60 98M60 56 108 98M60 56 10 98M108 56 60 98" strokeWidth="3.6" /></g>
          <g stroke="#ffc53d" strokeWidth="3"><path d="M10 98V8M60 98V8M108 98V8M10 14H108" /><path d="M10 56 60 98M60 56 108 98M60 56 10 98M108 56 60 98" strokeWidth="1.7" /></g>
          <path d="M4 53h110v6H4Z" fill="#b97b3d" stroke="#2b1a10" strokeWidth="1.5" /><path d="M20 53v6M44 53v6M70 53v6M94 53v6" stroke="#2b1a10" strokeWidth="1" />
          <path d="M88 43h13l-1.5 10h-10Z" fill="#8fd1ff" stroke="#2b1a10" strokeWidth="1.5" /><path d="M88 43c2-6 11-6 13 0" stroke="#2b1a10" strokeWidth="1.3" />
        </svg>
      </span>
      {/* The worker, and an arm that never stops. */}
      <span className="absolute" style={box(58, 41, 17, "60 / 78")}>
        <svg viewBox="0 0 60 78" className={ART} stroke="#2b1a10" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M20 54h9v22h-9ZM31 54h9v22h-9Z" fill="#3c5a9a" /><path d="M16 30Q30 24 44 30V57H16Z" fill="#ff8a2b" /><path d="M16 41h28M24 28v29M36 28v29" stroke="#fff3c4" strokeWidth="2.6" />
          <circle cx="30" cy="18" r="9.5" fill="#f2c39a" /><path d="M18 16C18 5 42 5 42 16Z" fill="#ffd21f" /><path d="M15 16h30" strokeWidth="2.6" /><path d="M17 33 10 47l6 5" fill="none" stroke="#2b1a10" strokeWidth="7" strokeLinecap="round" /><path d="M17 33 10 47l6 5" fill="none" stroke="#ff8a2b" strokeWidth="4.2" strokeLinecap="round" />
        </svg>
        <i className="ms-hammering absolute inset-0"><svg viewBox="0 0 60 78" className={ART} strokeLinecap="round" strokeLinejoin="round"><path d="M42 33 54 24" stroke="#2b1a10" strokeWidth="7" /><path d="M42 33 54 24" stroke="#ff8a2b" strokeWidth="4.2" /><path d="M54 26V6" stroke="#2b1a10" strokeWidth="4.6" /><path d="M54 26V6" stroke="#c98b4a" strokeWidth="2.4" /><path d="M46 3h16v7H46Z" fill="#c9d3df" stroke="#2b1a10" strokeWidth="1.8" /></svg></i>
      </span>
      {/* Welding, soft: two short glows every few seconds, never a strobe. */}
      <i className="ms-weld absolute aspect-square w-[34%] -translate-x-1/2 translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff_4%,rgba(170,228,255,0.85)_12%,rgba(90,170,255,0.35)_34%,transparent_68%)]" style={{ left: "86%", bottom: "24%" }} />
      <span className="ms-swing absolute left-[22%] top-0 h-[34%] w-[22%]">
        <svg viewBox="0 0 60 60" className={ART}><path d="M30 0V34" stroke="#1b1224" strokeWidth="1.8" /><path d="M21 42Q21 33 30 33T39 42Z" fill="#ffc53d" stroke="#1b1224" strokeWidth="1.6" /><circle cx="30" cy="44" r="4.6" fill="#fffbe0" /></svg>
        <i className="absolute left-1/2 top-[70%] aspect-square w-[210%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,232,160,0.6),transparent)]" />
      </span>
      {[0, 1, 2].map((i) => <i key={i} className="ms-steam absolute aspect-[3/2] w-[24%] rounded-full bg-[radial-gradient(closest-side,rgba(232,206,170,0.75),transparent)]" style={{ left: `${40 + i * 17}%`, bottom: "2%", animationDelay: `${-i * 1.3}s` }} />)}
      <span className="absolute" style={box(5, 3, 17, "40 / 44")}>
        <svg viewBox="0 0 40 44" className={ART} stroke="#2b1a10" strokeWidth="1.8" strokeLinejoin="round"><path d="M16 5h8l8 32H8Z" fill="#ff7a2b" /><path d="M13.3 16h13.4l1.7 7H11.6Z" fill="#fff" /><path d="M3 37h34v5H3Z" fill="#ff7a2b" /></svg>
      </span>
      <i className="ms-tape absolute -left-[4%] bottom-[21%] h-[7.5%] w-[108%] -rotate-3 shadow-[0_2px_4px_rgba(0,0,0,0.45)]" />
    </div>
  );
}
