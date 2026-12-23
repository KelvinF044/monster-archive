import type { ReactNode } from "react";

import type { GameState } from "../../engine";
import { sparklePath } from "../../icons";
import { colourOf } from "../look";
import { clockOf } from "./data";

/**
 * The phone itself. On a phone screen only the inside is used and it fills the window; on a computer it is an
 * object of the office: pearl body, buttons, a charging stand and a strap with one bead for each trainee.
 */
export default function Device({ game, children, home, homeLabel, dark = false }: {
  game: GameState; children: ReactNode; home: () => void; homeLabel: string;
  /** White or dark letters in the status bar, by what is under it. */
  dark?: boolean;
}) {
  return (
    <div className="ms-phone relative z-10 flex min-h-0 flex-1 lg:flex-none">
      <Strap game={game} />
      <i aria-hidden="true" className="ms-phone-stand" />
      <div className="ms-phone-body relative flex min-h-0 flex-1">
        <i aria-hidden="true" className="ms-phone-key top-[19%] h-[5%]" /><i aria-hidden="true" className="ms-phone-key top-[26%] h-[9%]" /><i aria-hidden="true" className="ms-phone-key !left-auto !right-[-0.3rem] top-[23%] h-[11%]" />
        <div className="ms-phone-screen relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#f6ecff]">
          <div className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex h-[3.4rem] items-center justify-between px-5 text-[0.82rem] font-bold tabular-nums lg:h-10 ${dark ? "text-[#2a1636]" : "text-white drop-shadow-[0_1px_2px_rgba(20,6,40,0.8)]"}`}>
            <span>{clockOf(game.day)}</span>
            <span aria-hidden="true" className="hidden h-[1.35rem] w-[5.4rem] items-center justify-end rounded-full bg-black pr-2 lg:flex"><i className="h-2 w-2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#7f8cff,#141433_60%)]" /></span>
            <span className="hidden items-center gap-1 lg:flex" aria-hidden="true">
              <svg viewBox="0 0 18 12" className="h-3 w-[1.1rem]" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="2" width="3" height="10" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" opacity="0.35" /></svg>
              <svg viewBox="0 0 26 12" className="h-3 w-6"><rect x="0.75" y="0.75" width="21" height="10.5" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" /><rect x="2.6" y="2.6" width="12" height="6.8" rx="1.6" fill="currentColor" /><path d="M24 4v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </span>
          </div>
          {children}
          {/* The line at the bottom of every phone: back to the home screen. */}
          <button type="button" data-testid="phone-home" onClick={home} aria-label={homeLabel} title={homeLabel} className="group absolute bottom-0 left-1/2 z-40 flex h-11 w-40 -translate-x-1/2 items-end justify-center pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:h-9">
            <i className={`h-[0.3rem] w-28 rounded-full transition-transform group-hover:scale-110 ${dark ? "bg-[#2a1636]/70" : "bg-white/90 shadow-[0_0_4px_rgba(20,6,40,0.6)]"}`} />
          </button>
        </div>
        <i aria-hidden="true" className="ms-phone-glare" />
      </div>
    </div>
  );
}

/** A strap with beads: one colour for each trainee, a star and a heart. */
function Strap({ game }: { game: GameState }) {
  const beads = game.trainees.slice(0, 10).map((t, i) => ({ id: t.id, colour: colourOf(i), letter: t.name.split(" ").at(-1)![0] }));
  const top = 46, step = 15.5, end = top + Math.max(3, beads.length) * step;
  return (
    <span aria-hidden="true" className="ms-swing pointer-events-none absolute left-[-3.3rem] top-[24%] z-20 hidden w-[4.6rem] lg:block">
      <svg viewBox={`0 0 48 ${end + 62}`} className="block h-auto w-full overflow-visible">
        <path d={`M40 2C24 6 24 22 24 34V${end + 10}`} fill="none" stroke="#2a1636" strokeWidth="4.4" strokeLinecap="round" /><path d={`M40 2C24 6 24 22 24 34V${end + 10}`} fill="none" stroke="#ffd9ec" strokeWidth="2" strokeLinecap="round" />
        {beads.map((b, i) => (
          <g key={b.id}>
            <circle cx="24" cy={top + i * step} r="7.4" fill={b.colour} stroke="#2a1636" strokeWidth="1.6" /><path d={`M19.6 ${top + i * step - 2.6}q1.6-2.6 4-2.8`} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
            <text x="24" y={top + i * step + 3.7} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a1636">{b.letter}</text>
          </g>
        ))}
        <path d={sparklePath(24, end + 22, 21, 0.3)} fill="#ffe27a" stroke="#2a1636" strokeWidth="1.8" strokeLinejoin="round" />
        <path d={`M24 ${end + 28}c-5-3.2-6.6-6-6-8.4.8-2.8 4.4-2.8 6 .2 1.6-3 5.2-3 6-.2.6 2.4-1 5.2-6 8.4Z`} fill="#ff5fa2" stroke="#2a1636" strokeWidth="1.2" />
      </svg>
    </span>
  );
}
