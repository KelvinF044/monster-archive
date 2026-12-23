import type { CSSProperties, ReactNode } from "react";

import Backdrop from "../backdrops";
import type { SongStyle, Venue } from "../stage/contract";
import { loadStagePrefs } from "../stage/prefs";
import { PALETTES } from "../stage/scene/palette";

/** Colours of the song as CSS variables (--ms-c1..3 lights, --ms-ink and --ms-deep dark tones): game.css fades between them. */
export function stageVars(style: SongStyle) {
  const { beams, led } = PALETTES[style];
  return { "--ms-c1": beams[0], "--ms-c2": beams[1], "--ms-c3": beams[2], "--ms-ink": led[0], "--ms-deep": led[1] } as CSSProperties;
}

/** Left edge, colour, and the two angles each light swings between. */
const BEAMS: [string, string, string, string][] = [["6%", "--ms-c1", "-34deg", "-6deg"], ["30%", "--ms-c3", "16deg", "-14deg"], ["58%", "--ms-c2", "-12deg", "18deg"], ["84%", "--ms-c1", "32deg", "4deg"]];

/** The place of the show, out of focus, under moving lights in the colours of the chosen song. */
export default function StageRoom({ venue, style, lights = true, testId, children }: { venue: Venue; style: SongStyle; lights?: boolean; testId?: string; children: ReactNode }) {
  return (
    <section data-testid={testId} data-still={loadStagePrefs().light ? "" : undefined} style={stageVars(style)} className="ms-room relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0b0716]">
      <div className="absolute inset-0 scale-105 blur-[3px]"><Backdrop id={venue === "street" ? "street" : "showcase"} /></div>
      <div aria-hidden="true" className="ms-room-wash absolute inset-0" />
      {lights ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {BEAMS.map(([left, colour, from, to], i) => (
            <i key={left} className="ms-room-beam" style={{ left, "--c": `var(${colour})`, "--from": from, "--to": to, animationDuration: `${7 + i * 1.6}s` } as CSSProperties} />
          ))}
        </div>
      ) : null}
      {children}
    </section>
  );
}
