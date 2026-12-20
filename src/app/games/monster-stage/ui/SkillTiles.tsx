import { ATTRS, type Attr } from "../engine";
import { ATTR_ICONS } from "../icons";
import type { Copy } from "./shared";

/** Six skill tiles: icon, big number and a thin bar (grows with scaleX). Best and weakest are outlined. */
export default function SkillTiles({ attrs, copy, best, worst }: { attrs: Record<Attr, number>; copy: Copy; best: Attr; worst: Attr }) {
  return (
    <ul className="grid grid-cols-3 gap-1.5" data-testid="skill-tiles">
      {ATTRS.map((a) => {
        const Icon = ATTR_ICONS[a];
        const ring = a === best ? "ring-1 ring-emerald-400/60" : a === worst ? "ring-1 ring-orange-400/60" : "";
        return (
          <li key={a} className={`rounded-xl bg-white/[0.05] px-2 py-1.5 ${ring}`}>
            <span className={`flex items-center gap-1 text-xs ${a === best ? "text-emerald-300" : a === worst ? "text-orange-300" : "text-zinc-400"}`}>
              <Icon size={14} duo={false} />
              <span className="truncate">{copy.attrs[a]}</span>
            </span>
            <span className="block text-base font-bold leading-tight tabular-nums text-zinc-50">{Math.floor(attrs[a])}</span>
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full origin-left rounded-full bg-gradient-to-r from-violet-500 to-[#ff7ab8] transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${attrs[a] / 100})` }} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
