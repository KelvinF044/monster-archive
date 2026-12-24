import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../content/debut-copy";
import { getWallCopy } from "../content/fan-wall";
import { hypeName } from "../content/launch-copy";
import { getPromoCopy } from "../content/promo-copy";
import { getP4Copy } from "../content/p4-copy";
import { debutTodo, isPhase2 } from "../debut";
import type { GameState } from "../engine";
import { wallNew } from "../fanwall";
import { isDebuted } from "../launch";
import { promoOf, promoOpen, promoStarted } from "../promo";
import { fandomReady, hypeOf, roadOf, roadOpen, songStep, VIDEO_GOAL, videoBlocked, videosOut } from "../road";
import { getP4ExtraCopy } from "../sheets/p4-extra-copy";
import type { Sheet } from "../sheets/Sheets";

const INK = "#2a1636", FULL = 2 * Math.PI * 30;

/** Is there something to do on the road right now? */
const somethingReady = (g: GameState) => !roadOf(g).groupName || fandomReady(g) || songStep(g) === "ready" || songStep(g) === "free" || (videosOut(g) < VIDEO_GOAL && g.trainees.some((t) => videoBlocked(g, t) === null));

/**
 * The door to the road (from the choice of the seven on, to the room of the debut; after the debut, to the wall of the fans; from the first Monday of the promotion on, to the agenda of the week. All of them have a door to the ones before), on the corner of the building opposite to the phone: a sticker of the arena with the hype around it.
 * It steps aside while a message of the phone is open on a small screen (`.ms-road-dock` in game.css).
 */
export default function RoadDock({ game, locale, onOpen }: { game: GameState; locale: Locale; quiet: boolean; onOpen: (s: Sheet) => void }) {
  if (!roadOpen(game)) return null;
  const hype = Math.floor(hypeOf(game)), debut = isPhase2(game), fans = isDebuted(game), promo = promoStarted(game), week = promoOpen(game) && promoOf(game)?.seen === false, fresh = fans && !week ? wallNew(game) : 0, ready = fans ? week || fresh > 0 : debut ? debutTodo(game) !== null : somethingReady(game);
  const opens = promo ? "promo" : fans ? "fans" : debut ? "debut" : "road", label = promo ? getPromoCopy(locale).week.open : fans ? getWallCopy(locale).open : debut ? getDebutCopy(locale).room.open : getP4Copy(locale).road.open;
  return (
    // The same box as the building (and PhoneDock), so the button sits on its corner at any window size.
    <div className="ms-road-dock pointer-events-none absolute inset-2 z-[21] flex items-center justify-center [container-type:size] lg:inset-3">
      <div className="relative" style={{ width: "min(100cqw, 160cqh)", aspectRatio: "16 / 10" }}>
        <button type="button" data-testid="road-button" data-ready={ready || undefined} data-opens={opens} onClick={() => onOpen({ id: opens })} title={label}
          aria-label={`${label}. ${hypeName(locale, game)}: ${hype}${week ? `. ${getPromoCopy(locale).week.fresh}` : fresh ? `. ${getWallCopy(locale).fresh(fresh)}` : ready ? `. ${getP4ExtraCopy(locale).road.ready}` : ""}`}
          className="ms-dock pointer-events-auto absolute left-[0.6%] top-[5.6%] block h-[3.1rem] w-[3.1rem] -translate-y-[68%] rounded-full lg:-translate-y-1/2 lg:h-[4.6rem] lg:w-[4.6rem]">
          <i aria-hidden="true" className={`absolute inset-[-18%] rounded-full bg-[radial-gradient(closest-side,rgba(255,200,90,0.8),transparent)] ${ready ? "ms-twinkle" : "opacity-30"}`} />
          <svg viewBox="0 0 72 72" aria-hidden="true" className="relative h-full w-full overflow-visible drop-shadow-[0_0.3rem_0.35rem_rgba(10,2,30,0.6)]" strokeLinejoin="round" strokeLinecap="round">
            <circle cx="36" cy="36" r="35" fill="#fff" /><circle cx="36" cy="36" r="33.500" fill="#3a1a5e" stroke={INK} strokeWidth="2" />
            <circle cx="36" cy="36" r="30" fill="none" stroke="#7a5aa8" strokeWidth="5" /><circle cx="36" cy="36" r="30" fill="none" stroke="#ff5fa2" strokeWidth="5" strokeDasharray={`${(hype / 100) * FULL} ${FULL}`} transform="rotate(-90 36 36)" />
            <circle cx="36" cy="36" r="26" fill="#5a2f94" />
            {/* The road that goes up to a stage with a star. */}
            <path d="M12 46a26 26 0 0 0 48 0L43 33H29Z" fill="#8f6fe0" stroke={INK} strokeWidth="2" /><path d="M36 58v-4M36 49v-3M36 42v-2" stroke="#ffe9a8" strokeWidth="3" />
            <path d="M22 34V25h28v9Z" fill="#ff5fa2" stroke={INK} strokeWidth="2" /><path d="M36 9l3.700 7.500 8.300 1.200-6 5.800 1.400 8.200L36 27.800l-7.400 3.900 1.400-8.200-6-5.800 8.300-1.200Z" fill="#ffe27a" stroke={INK} strokeWidth="2.200" />
          </svg>
          <b className="absolute -bottom-1 left-1/2 min-w-[2.1em] -translate-x-1/2 rounded-full border-2 border-white bg-[#d81b78] px-1 text-center text-[0.7rem] font-extrabold leading-[1.45] tabular-nums text-white lg:text-sm">{hype}</b>
          {ready ? <span data-testid="road-badge" aria-hidden="true" className="ms-badge absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-[#ffe27a] text-xs font-black leading-none text-[#4a3000] lg:h-7 lg:w-7 lg:text-base">{fresh > 9 ? "9+" : fresh || "!"}</span> : null}
        </button>
      </div>
    </div>
  );
}
