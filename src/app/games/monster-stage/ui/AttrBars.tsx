import { ATTRS, type Attr } from "../engine";
import { ACT_ICON, type Copy } from "./shared";

export default function AttrBars({ attrs, copy, highlight }: { attrs: Record<string, number>; copy: Copy; highlight?: { low: Attr; high: Attr } }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[0.7rem]">
      {ATTRS.map((attr) => (
        <li key={attr}>
          <div className={`flex justify-between ${highlight?.high === attr ? "text-emerald-300" : highlight?.low === attr ? "text-orange-300" : "text-zinc-400"}`}><span>{ACT_ICON[attr]} {copy.attrs[attr]}</span><span className="tabular-nums text-zinc-200">{Math.floor(attrs[attr])}</span></div>
          <div className="mt-0.5 h-1 rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-[#ff7ab8]" style={{ width: `${attrs[attr]}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
