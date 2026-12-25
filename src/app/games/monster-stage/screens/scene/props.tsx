import * as m from "motion/react-m";

import { EASE } from "../../motion-tokens";
import type { ShowId } from "../../promo";
import { Trophy } from "../promo/promo-parts";

/** Things and people that belong to one scene of Fase 2 only (package 5). */

/** The kitchen table of the first trophy: the cup beside the rice cooker, at the feet of everybody. */
export const KitchenTable = ({ show }: { show: ShowId }) => (
  <div aria-hidden="true" className="ms-p5place pointer-events-none absolute inset-x-0 bottom-[10.5rem] z-[4] h-[12%] sm:bottom-[8.5rem] lg:bottom-[9.5rem] lg:h-[24%]">
    <i className="absolute inset-x-[-4%] bottom-[-30vh] top-[78%] block rounded-t-[1.2rem] border-t-[4px] border-[#160c28] bg-[linear-gradient(#c9824a,#8a4a2c_18%,#3a1a2c_60%)] shadow-[inset_0_5px_0_rgba(255,226,170,0.55)] lg:border-t-[5px]" />
    <i className="ms-softlight absolute bottom-[-30%] left-1/2 block h-[230%] w-[26rem] max-w-full -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,226,130,0.4),rgba(255,190,90,0.14)_60%,transparent)]" />
    <m.span initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 17, delay: 0.5 } }} className="absolute bottom-[12%] left-1/2 block h-[125%] -translate-x-1/2"><Trophy show={show} shine className="h-full drop-shadow-[0_0_1.2rem_rgba(255,214,110,0.8)]" /></m.span>
    {/* The rice cooker, still warm. */}
    <svg viewBox="0 0 150 130" className="absolute bottom-[12%] left-[calc(50%+min(13vw,9rem))] h-[74%] overflow-visible" stroke="#160c28" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"><path className="ms-steam" d="M66 6c-10-14 10-20 0-36" fill="none" stroke="#fff" strokeWidth="7" opacity="0.7" /><path d="M14 62h122l-8 52c-1 6-5 9-11 9H33c-6 0-10-3-11-9Z" fill="#fff4f8" /><path d="M18 62C20 30 46 16 75 16s55 14 57 46Z" fill="#ffc2da" /><path d="M58 16c0-12 34-12 34 0" fill="none" /><path d="M4 66h14M132 66h14" strokeWidth="10" /><rect x="54" y="78" width="42" height="26" rx="8" fill="#ff5fa2" /><circle cx="66" cy="91" r="4" fill="#fff" stroke="none" /><path d="M76 91h12" stroke="#fff" /><path d="M32 52c4-14 14-22 28-25" fill="none" stroke="#fff" strokeWidth="6" /></svg>
    {/* Seven bowls would not fit: two, and the spoons beside them. */}
    <svg viewBox="0 0 190 70" className="absolute bottom-[8%] right-[calc(50%+min(12vw,8rem))] h-[42%] overflow-visible" stroke="#160c28" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"><path d="M100 26c4-20 24-24 38-20 12-2 28 4 30 20Z" fill="#fffdf6" /><path d="M94 26h80c0 24-16 38-40 38S94 50 94 26Z" fill="#7fd0c8" /><path d="M12 34c4-18 22-22 34-18 12-2 26 4 28 18Z" fill="#fffdf6" /><path d="M6 34h74c0 20-14 32-37 32S6 54 6 34Z" fill="#ffb347" /></svg>
  </div>
);

/** NOCTYRA comes from the other end of the corridor. One cutout of the only picture of the five; they stop far away, until their leader comes to talk. */
export const Across = () => (
  <m.div aria-hidden="true" initial={{ opacity: 0, scale: 0.42 }} animate={{ opacity: 1, scale: 1, transition: { opacity: { duration: 0.8 }, scale: { duration: 5.5, ease: EASE.out } } }} exit={{ opacity: 0, scale: 1.1, transition: { duration: 0.5 } }}
    className="pointer-events-none absolute left-1/2 top-[13%] z-0 w-[min(92vw,29rem)] origin-[50%_62%] -translate-x-1/2 lg:top-[17%] lg:w-[min(33vw,68vh)]">
    <i className="absolute inset-[-12%] block rounded-full bg-[radial-gradient(closest-side,rgba(255,246,190,0.7),transparent)]" />
    {/* eslint-disable-next-line @next/next/no-img-element -- small local cutout */}
    <img src="/games/monster-stage/guests/noctyra-cut.webp" alt="" draggable={false} className="ms-breathe relative block w-full [mask-image:linear-gradient(#000_70%,transparent_97%)]" />
  </m.div>
);
