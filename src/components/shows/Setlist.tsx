import Link from "@/components/SiteLink";

import { parseSetlist } from "@/lib/shows/model";
import type { Translate } from "@/lib/i18n/translate";

/** Numbered songs; the ones with an official video on the site open it. */
export default function Setlist({ lines, videos, t }: { lines: string[]; videos: Record<string, string>; t: Translate }) {
  return (
    <ol className="mt-4 grid gap-x-6 sm:grid-cols-2">
      {parseSetlist(lines).map((line, index) => line.kind === "heading" ? (
        <li key={index} className="mt-4 mb-1 text-xs font-bold uppercase tracking-[0.2em] text-violet-300 sm:col-span-2">{t.pick(line)}</li>
      ) : (
        <li key={index} className="flex min-h-11 items-center gap-3 border-b border-white/5 py-2 text-sm">
          <span className="w-6 shrink-0 text-right font-display text-base text-zinc-400">{line.number}</span>
          <span className="min-w-0 flex-1 text-zinc-100">
            <span className="font-bold">{line.title}</span>
            {line.member ? <span className="text-zinc-400"> · solo {line.member}</span> : null}
          </span>
          {videos[line.title] ? (
            <Link href={videos[line.title]} aria-label={t("Assistir {title}", "Watch {title}", { title: line.title })} className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-white/15 px-3 text-xs font-bold text-zinc-200 hover:border-violet-300 hover:text-white">
              ▶ {t("Assistir", "Watch")}
            </Link>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
