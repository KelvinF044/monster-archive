"use client";

import Link from "@/components/SiteLink";
import type { CSSProperties, ReactNode } from "react";

import TrophyArt from "@/components/trophies/TrophyArt";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { eraAccent, MEMBER_ACCENTS } from "@/lib/design/colors";
import type { Credits, Release, Source, Text } from "@/lib/discography/content";
import { names } from "@/lib/discography/format";
import type { Trophy } from "@/lib/trophies/data";
import { trophyDesign } from "@/lib/trophies/designs";
import type { Translate } from "@/lib/i18n/translate";

export const pill = "inline-flex min-h-10 items-center rounded-full border border-white/12 bg-white/[0.05] px-4 text-sm font-bold text-zinc-200 transition hover:border-fuchsia-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400";
export const panel = "rounded-2xl border border-white/10 bg-white/[0.03]";
export const accentOf = (release: Pick<Release, "accent">) => ({ "--accent": eraAccent(release.accent) }) as CSSProperties;

export const pick = (text: Text, t: Translate) => t.pick(text);

export function longDate(date: string, t: Translate) {
  return new Intl.DateTimeFormat(t.tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export const plays = (total: number, t: Translate) =>
  new Intl.NumberFormat(t.tag, { notation: "compact", maximumFractionDigits: 1 }).format(total);

/** Picture of the release: a frame of its official M/V, or its name on its color. The album covers belong to YG and are never copied. */
export function ReleasePicture({ release, sizes, priority = false }: { release: Pick<Release, "title" | "videoId" | "accent" | "kind">; sizes: string; priority?: boolean }) {
  // A live album would show the M/V of a song, so it gets the lettering too.
  if (release.videoId && release.kind !== "live") {
    return <YouTubeThumbnail videoId={release.videoId} alt="" sizes={sizes} priority={priority} showLabels={false} fallbackGradient="from-purple-950 to-black" />;
  }
  return (
    <div aria-hidden="true" style={accentOf(release)} className="grid aspect-video place-items-center overflow-hidden bg-[radial-gradient(circle_at_80%_15%,color-mix(in_oklab,var(--accent)_65%,transparent),transparent_60%),linear-gradient(140deg,#1a1026,#07060b)] p-4">
      <span className="line-clamp-3 text-center font-display text-lg leading-tight text-white/90 sm:text-xl">{release.title}</span>
    </div>
  );
}

function CreditLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[7rem_1fr] sm:gap-3">
      <dt className="text-xs font-bold leading-6 text-zinc-400">{label}</dt>
      <dd className="text-sm leading-6 text-zinc-200">
        {names(value).map((name, index) => {
          // The members sign with their stage names, the same as the address of their profiles.
          const slug = name.toLowerCase();
          return (
            <span key={name}>
              {index ? ", " : ""}
              {slug in MEMBER_ACCENTS ? <Link href={`/members/${slug}`} className="font-bold text-fuchsia-300 underline-offset-4 hover:underline">{name}</Link> : name}
            </span>
          );
        })}
      </dd>
    </div>
  );
}

export function CreditList({ credits, t }: { credits: Credits; t: Translate }) {
  return (
    <>
      <dl className="space-y-2">
        <CreditLine label={t("Letra", "Lyrics")} value={credits.lyrics} />
        <CreditLine label={t("Composição", "Music")} value={credits.music} />
        <CreditLine label={t("Arranjo", "Arrangement")} value={credits.arrangement} />
      </dl>
      {credits.note ? <p className="mt-2 text-xs text-zinc-400">{pick(credits.note, t)}</p> : null}
    </>
  );
}

export function AwardList({ awards, t }: { awards: Trophy[]; t: Translate }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {awards.map((award) => (
        <li key={award.id} className={`flex items-center gap-4 p-3 ${panel}`}>
          <TrophyArt design={trophyDesign(award.design, award.kind)} className="h-16 w-14 shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-white">{award.ceremony}</p>
            <p className="text-sm leading-5 text-zinc-300">{t.pick({ pt: award.categoryPt, en: award.category })}</p>
            <p className="mt-0.5 text-xs text-zinc-400">
              {award.date ? longDate(award.date, t) : award.year} · <a href={award.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-violet-300 underline-offset-4 hover:underline">{t("Fonte", "Source")}</a>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Sources({ sources, t, children }: { sources: Source[]; t: Translate; children?: ReactNode }) {
  const unique = sources.filter((source, index) => sources.findIndex((item) => item.url === source.url) === index);
  return (
    <p className="mt-12 max-w-3xl text-sm leading-6 text-zinc-400">
      {t("Fontes: ", "Sources: ")}
      {unique.map((source, index) => <span key={source.url}>{index ? ", " : ""}<a href={source.url} target="_blank" rel="noopener noreferrer" className="text-violet-300 underline-offset-4 hover:underline">{source.name}</a></span>)}
      . {children}
    </p>
  );
}

export function ListenLinks({ links, t }: { links: Release["links"]; t: Translate }) {
  if (!links.length) return null;
  return (
    <>
      {links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className={pill}>{t("Ouvir no {name}", "Listen on {name}", { name: link.name })}<span aria-hidden="true">&nbsp;↗</span></a>
      ))}
    </>
  );
}
