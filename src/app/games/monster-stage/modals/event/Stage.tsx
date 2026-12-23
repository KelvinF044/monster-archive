import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { CSSProperties } from "react";

import { DUR, EASE, SPRING } from "../../motion-tokens";
import type { EventId } from "../../phase0";
import Company, { type Standing } from "../../screens/scene/Company";
import Prop from "./Prop";
import type { Spot } from "./stage";

const LIGHT: Record<Spot["light"], string> = {
  day: "bg-[linear-gradient(115deg,rgba(255,236,190,0.5),rgba(255,200,170,0.08)_45%,rgba(70,20,90,0.32))]",
  lamp: "bg-[radial-gradient(60%_60%_at_55%_30%,rgba(255,196,110,0.42),transparent_70%),linear-gradient(rgba(40,14,80,0.2),rgba(20,6,50,0.5))]",
  night: "bg-[radial-gradient(50%_70%_at_50%_10%,rgba(190,214,255,0.36),transparent_70%),linear-gradient(rgba(16,14,70,0.42),rgba(10,6,40,0.62))]",
  cold: "bg-[linear-gradient(rgba(130,190,255,0.28),rgba(30,40,110,0.42))]",
  stage: "bg-[radial-gradient(40%_80%_at_32%_0%,rgba(255,120,200,0.4),transparent_70%),radial-gradient(40%_80%_at_74%_0%,rgba(130,150,255,0.45),transparent_70%),linear-gradient(transparent,rgba(16,6,44,0.5))]",
};
const roll = (i: number, k: number) => { const v = Math.sin(i * 57.3 + k * 131.9) * 43758.5453; return v - Math.floor(v); };

/** The scene of an event: the place under a slow camera, its light, dust in the air, the people and the thing it is about. */
export default function Stage({ id, now, spot, people, side }: { id: EventId; now: 0 | 1 | 2; spot: Spot; people: Standing[]; /** Where the thing stands. */ side: "right" | "middle" | "corner" }) {
  const [from, to, zoom, y = 0.5] = spot.look;
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute inset-x-0 -bottom-8 top-0 bg-[#120c24] lg:bottom-0 lg:right-auto lg:w-[calc(100%/0.56)]">
      <AnimatePresence initial={false}>
        <m.div key={spot.pic} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.6, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: 0.6 } }}>
          <div className="ms-p5place absolute inset-0 overflow-hidden [container-type:size]">
            <div className="ms-camera absolute top-0" style={{ "--from": from, "--to": to, "--zoom": zoom, "--fy": y, backgroundPosition: "50% 50%", backgroundImage: `url(/games/monster-stage/${spot.pic}.webp)` } as CSSProperties} />
            <i className={`absolute inset-0 ${LIGHT[spot.light]}`} />
            <i className="ms-softlight absolute -top-[20%] left-[8%] h-[130%] w-[46%] rotate-[16deg] bg-[linear-gradient(90deg,transparent,rgba(255,244,214,0.24)_45%,transparent)]" />
            {Array.from({ length: 12 }, (_, i) => <i key={i} className="ms-mote absolute rounded-full bg-[#fff3cf]" style={{ left: `${roll(i, 1) * 90}%`, top: `${20 + roll(i, 2) * 60}%`, width: `${0.25 + roll(i, 3) * 0.3}rem`, aspectRatio: "1", animationDelay: `${-roll(i, 4) * 8}s` }} />)}
          </div>
        </m.div>
      </AnimatePresence>
      <i className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#160c28]/75 to-transparent" />
      </div>
      <div className="ms-event-stage absolute inset-0"><Company people={people} marks /></div>
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span key={now} className={`absolute z-10 block h-[clamp(5rem,30%,11rem)] w-[clamp(5rem,9.5rem,11rem)] ${side === "right" ? "right-[4%]" : side === "corner" ? "right-[2%] max-h-[6.5rem] max-w-[6.5rem]" : "left-1/2 -translate-x-1/2"} bottom-2 lg:bottom-[4%]`}
          initial={{ opacity: 0, scale: 0.6, y: 26 }} animate={{ opacity: 1, scale: 1, y: 0, transition: { ...SPRING.pop, delay: 0.25 } }} exit={{ opacity: 0, scale: 0.7, transition: { duration: DUR.exit } }}>
          <Prop id={id} now={now} className="h-full w-full" />
        </m.span>
      </AnimatePresence>
    </div>
  );
}
