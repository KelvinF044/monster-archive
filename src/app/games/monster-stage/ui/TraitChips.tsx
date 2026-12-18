import type { Trait } from "../engine";
import type { Copy } from "./shared";

const TRAIT_STYLE: Record<Trait, string> = {
  hardworking: "bg-emerald-500/20 text-emerald-200", lazy: "bg-zinc-500/25 text-zinc-300", shy: "bg-sky-500/20 text-sky-200",
  competitive: "bg-red-500/20 text-red-200", cheerful: "bg-amber-400/20 text-amber-200", perfectionist: "bg-violet-500/25 text-violet-200",
  natural: "bg-pink-500/25 text-pink-200", sensitive: "bg-indigo-500/25 text-indigo-200",
};

export default function TraitChips({ traits, copy, className = "", hiddenIn = 0 }: { traits: Trait[]; copy: Copy; className?: string; hiddenIn?: number }) {
  if (hiddenIn > 0) {
    return (
      <span className={`flex flex-wrap items-center gap-1 ${className}`} title={copy.traitRevealIn(hiddenIn)}>
        {traits.map((t) => (
          <span key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-[0.62rem] font-semibold text-zinc-400">???</span>
        ))}
        <span className="text-[0.62rem] text-zinc-500">{copy.traitRevealIn(hiddenIn)}</span>
      </span>
    );
  }
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {traits.map((t) => (
        <span key={t} title={copy.traitHints[t]} className={`cursor-help rounded-full px-2 py-0.5 text-[0.62rem] font-semibold ${TRAIT_STYLE[t]}`}>{copy.traitNames[t]}</span>
      ))}
    </span>
  );
}
