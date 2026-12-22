"use client";

import { useLanguage } from "@/components/LanguageProvider";
import type { WatchLink } from "@/lib/shows/data";

/** Official places to follow an event (live or replay), added by the administrator. */
export default function WhereToWatch({ links }: { links: WatchLink[] }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  if (!links.length) return null;
  return (
    <section aria-labelledby="where-to-watch" className="rounded-xl border border-violet-300/25 bg-violet-500/[0.07] p-6">
      <h2 id="where-to-watch" className="text-2xl text-white"><span aria-hidden="true">📺 </span>{pt ? "Onde assistir" : "Where to watch"}</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {links.map((link) => {
          const note = (pt ? link.notePt : link.noteEn) ?? link.notePt ?? link.noteEn;
          return (
            <li key={link.id}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 transition hover:border-violet-300/60 focus-visible:outline-2 focus-visible:outline-purple-400">
                <span className="min-w-0">
                  <span className="block font-bold text-white">{link.label}</span>
                  {note ? <span className="block text-xs leading-5 text-zinc-400">{note}</span> : null}
                </span>
                <span aria-hidden="true" className="text-violet-200">↗</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
