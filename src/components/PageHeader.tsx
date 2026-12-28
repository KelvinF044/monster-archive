import type { ReactNode } from "react";

/** Space above the title: the same on every inner page, small on phones so the content shows up early. */
export const PAGE_TOP = "pt-7 md:pt-14";

/** Opening of the inner pages: small label, title and one short text. `action` sits beside the title. */
export default function PageHeader({ eyebrow, title, intro, action, children }: {
  eyebrow: ReactNode; title: ReactNode; intro?: ReactNode; action?: ReactNode; children?: ReactNode;
}) {
  return (
    <header>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-[0.22em] text-purple-400 md:text-xs md:tracking-[0.3em]">{eyebrow}</p>
      <div className="mt-2 flex items-end justify-between gap-3 md:mt-3">
        <h1 className="min-w-0 text-[2.4rem] font-black leading-[1.05] wrap-break-word md:text-6xl">{title}{typeof title === "string" && /[?？]$/.test(title) ? null : <span aria-hidden="true" className="text-purple-400">.</span>}</h1>
        {action ? <div className="flex shrink-0 items-center gap-2 pb-1 md:pb-2">{action}</div> : null}
      </div>
      {intro ? <p className="mt-2.5 max-w-2xl text-[15px] leading-6 text-zinc-300 md:mt-4 md:text-lg md:leading-7">{intro}</p> : null}
      {children}
    </header>
  );
}
