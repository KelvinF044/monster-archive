import type { CSSProperties } from "react";

import { sparklePath } from "../../icons";

/**
 * The office where everybody watches the news (package P5), at the hour of the day the news came out: the same
 * painting with the light of the morning, of the end of the afternoon or of the night. The screen lights the room.
 */
export type Hour = "morning" | "dusk" | "night";
const NIGHT = ["last-evaluation", "seven", "dream", "debut-date", "batter-up", "dream-billboard"], MORNING = ["ahyeon", "asa", "socials", "september-plan", "three-million", "pharita", "november-plan"];
export const hourOf = (id: string | undefined): Hour => (!id ? "dusk" : NIGHT.includes(id) ? "night" : MORNING.includes(id) ? "morning" : "dusk");

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const WASH: Record<Hour, string> = {
  morning: "linear-gradient(130deg, rgba(255,250,225,0.62), rgba(255,226,196,0.22) 42%, rgba(120,150,220,0.16))",
  dusk: "linear-gradient(160deg, rgba(255,170,120,0.16), rgba(60,16,70,0.34))",
  night: "linear-gradient(rgba(20,16,88,0.62), rgba(24,10,66,0.68))",
};

export default function Room({ hour, light }: { hour: Hour; /** Colour of what is on. */ light: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#1b0f33] [container-type:size]">
      <div className="ms-camera absolute top-0 [container-type:size]" style={{ "--from": 0.4, "--to": 0.56, "--zoom": 1.08, "--fy": 0.42, backgroundImage: "url(/games/monster-stage/bg/agency.webp)" } as CSSProperties}>
        {hour === "night" ? (
          <>
            <i className="absolute left-[-6%] top-[-22%] block h-[88%] w-[62%] rounded-full bg-[radial-gradient(closest-side,rgba(16,18,86,0.95),rgba(22,18,92,0.75)_55%,transparent)]" />
            {range(9).map((i) => <i key={i} className="ms-twinkle absolute block aspect-square w-[0.35%] rounded-full bg-white" style={{ left: `${16 + ((i * 37) % 25)}%`, top: `${3 + ((i * 23) % 26)}%`, animationDelay: `${-i * 0.5}s` }} />)}
          </>
        ) : null}
        {hour === "morning" ? <i className="ms-softlight absolute inset-0 bg-[linear-gradient(130deg,rgba(255,246,205,0.8),transparent_75%)] [clip-path:polygon(12%_0,44%_0,92%_100%,30%_100%)]" /> : null}
        {/* The string of lights that is already in the window. */}
        {([[4.6, 7.8], [7.3, 12], [9.5, 14.3], [12.5, 16.4], [16.4, 17.4], [20.2, 16.9], [24, 16.7], [28.3, 15.1]] as const).map(([x, y], i) => <i key={i} className="ms-bulbs absolute block aspect-square w-[2.2%] rounded-full bg-[radial-gradient(closest-side,#fff3c4,rgba(255,214,130,0.7)_35%,transparent)]" style={{ left: `${x - 1.1}%`, top: `${y - 1.9}%`, animationDelay: `${-i * 0.6}s` }} />)}
      </div>
      <i className="absolute inset-0" style={{ background: WASH[hour] }} />
      <i className="ms-tv absolute inset-0 opacity-50" style={{ background: `radial-gradient(70cqmax 60cqmax at 36% 42%, ${light}, transparent 70%)`, mixBlendMode: "screen" }} />
      {range(10).map((i) => <i key={i} className="ms-mote absolute block h-1 w-1 rounded-full bg-[#fff0c4]" style={{ left: `${(i * 61.8) % 100}%`, top: `${12 + ((i * 29) % 60)}%`, animationDelay: `${-i * 0.9}s` }} />)}
      {/* The floor lamp only matters at night. */}
      {hour === "night" ? <i className="ms-lamp absolute right-[-12%] top-[20%] block h-[70%] w-[46%] rounded-full bg-[radial-gradient(closest-side,rgba(255,196,110,0.5),transparent)]" /> : null}
      <i className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(transparent,rgba(18,6,40,0.72))]" />
    </div>
  );
}

/** A little star for the marks of the news that nobody watched yet. */
export const Star = ({ className = "" }: { className?: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className={className}><path d={sparklePath(12, 12, 11)} fill="currentColor" /></svg>;
