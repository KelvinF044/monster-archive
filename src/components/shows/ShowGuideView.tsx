"use client";

import Link from "@/components/SiteLink";
import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import ShareButton from "@/components/ShareButton";
import { clock, daysUntil, nextDate, type GuideSection, type ShowGuide } from "@/lib/shows/model";
import GuideChecklist from "./GuideChecklist";
import KeepOffline from "./KeepOffline";
import PlaceActions from "./PlaceActions";
import Setlist from "./Setlist";
import type { Translate } from "@/lib/i18n/translate";
import Icon, { EmojiIcon } from "@/components/Icon";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";

const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
const dayFormat = (t: Translate, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(t.tag, { timeZone: "UTC", ...options });
const longDate = (date: string, t: Translate) => dayFormat(t, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${date}T00:00:00Z`));

const TONE = {
  info: { card: "border-white/10 bg-white/[0.03]", mark: "•", markColor: "text-violet-300" },
  yes: { card: "border-emerald-300/25 bg-emerald-400/[0.05]", mark: "✓", markColor: "text-emerald-300" },
  no: { card: "border-rose-300/25 bg-rose-400/[0.05]", mark: "✕", markColor: "text-rose-300" },
};

function Section({ section, id, t }: { section: GuideSection; id: string; t: Translate }) {
  const tone = TONE[section.tone];
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 rounded-3xl border p-5 sm:p-6 ${tone.card}`}>
      <h2 id={`${id}-title`} className="text-2xl text-white"><EmojiIcon emoji={section.icon} className={`mr-2 ${tone.markColor}`} />{t.pick({ pt: section.titlePt, en: section.titleEn })}</h2>
      <ul className="mt-4 space-y-2.5 text-[15px] leading-6 text-zinc-200">
        {section.items.map((item) => (
          <li key={item.en} className="flex gap-3">
            <span aria-hidden="true" className={`shrink-0 font-black ${tone.markColor}`}>{tone.mark}</span>
            <span className="min-w-0 break-words">{t.pick(item)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-zinc-400">
        {t("Fonte: ", "Source: ")}
        {section.sources.map((source, index) => (
          <span key={source.url}>{index ? ", " : ""}<a href={source.url} target="_blank" rel="noopener noreferrer" className="text-violet-300 underline-offset-4 hover:underline">{source.name}</a></span>
        ))}
      </p>
    </section>
  );
}

export default function ShowGuideView({ guide, videos, now }: { guide: ShowGuide; videos: Record<string, string>; now: string }) {
  const { t } = useLanguage();
  const at = new Date(now);
  const [spoiler, setSpoiler] = useState(false);
  const next = nextDate(guide, at);
  const title = t.pick({ pt: guide.titlePt, en: guide.titleEn });
  const intro = t.pick({ pt: guide.introPt, en: guide.introEn });
  const note = t.pick({ pt: guide.tourSongsNotePt, en: guide.tourSongsNoteEn });
  const played = guide.dates.filter((date) => date.setlist.length > 0);
  const jumps = [
    ...(played.length ? [{ id: "setlist", icon: "🎶", label: "Setlist" }] : []),
    ...(guide.checklist.length ? [{ id: "levar", icon: "🎒", label: t("O que levar", "What to bring") }] : []),
    ...guide.sections.map((section, index) => ({ id: `s${index + 1}`, icon: section.icon, label: t.pick({ pt: section.titlePt, en: section.titleEn }) })),
    ...(guide.tourSongs.length ? [{ id: "musicas", icon: "🎧", label: t("Para se preparar", "Get ready") }] : []),
  ];

  const setlists = played.length ? (
    <section id="setlist" aria-labelledby="guide-setlist" className="scroll-mt-24 rounded-3xl border border-violet-300/25 bg-violet-500/[0.07] p-5 sm:p-6">
      <h2 id="guide-setlist" className="text-3xl text-white"><Icon name="note" className="mr-2 text-violet-300" />{t("Setlist de cada noite", "Setlist of each night")}</h2>
      {played.map((date) => (
        <div key={date.eventId} className="mt-6 first-of-type:mt-4">
          <h3 className="text-xl text-fuchsia-200 first-letter:uppercase">{longDate(date.startsOn, t)}</h3>
          <Setlist lines={date.setlist} videos={videos} t={t} />
          {date.setlistSourceUrl ? <p className="mt-3 text-xs text-zinc-400">{t("Fonte: ", "Source: ")}<a href={date.setlistSourceUrl} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{host(date.setlistSourceUrl)}</a></p> : null}
        </div>
      ))}
    </section>
  ) : null;

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className={`mx-auto max-w-5xl px-4 pb-14 sm:px-6 ${PAGE_TOP}`}>
        <Link href="/schedule" className="mb-4 inline-flex text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-purple-300 md:mb-6">← {t("Agenda", "Schedule")}</Link>
        <PageHeader title={title} intro={intro}
          action={<ShareButton compact path={`/shows/${guide.slug}`} title={title} />}
          eyebrow={<>
            {t("GUIA DO SHOW", "SHOW GUIDE")}
            {next ? (
              <span className="chip chip-hot font-display text-base tracking-wide">
                <span aria-hidden="true">{next.days === 0 ? "D-DAY" : `D-${next.days}`}</span>
                <span className="sr-only">{next.days === 0 ? t("É hoje", "It is today") : t("Faltam {days} dias", "{days} days to go", { days: next.days })}</span>
              </span>
            ) : null}
          </>}>
          <div className="mt-3"><KeepOffline path={`/shows/${guide.slug}`} /></div>
        </PageHeader>

        {/* Once the shows are over, the setlist is what people come for. */}
        {next ? null : <div className="mt-7">{setlists}</div>}

        <ul className="mt-7 grid grid-cols-2 gap-3">
          {guide.dates.map((date) => {
            const past = daysUntil(date.startsOn, guide.timezone, at) < 0;
            return (
              <li key={date.eventId} className={`rounded-3xl border p-4 sm:p-5 ${past ? "border-white/10 bg-white/[0.02] text-zinc-400" : "border-fuchsia-300/25 bg-gradient-to-br from-fuchsia-950/50 to-[#0a0810]"}`}>
                <p className="text-sm font-bold text-fuchsia-200 first-letter:uppercase">{dayFormat(t, { weekday: "long" }).format(new Date(`${date.startsOn}T00:00:00Z`))}</p>
                <p className="mt-1 font-display text-2xl uppercase leading-none text-white sm:text-3xl">{dayFormat(t, { day: "numeric", month: "long" }).format(new Date(`${date.startsOn}T00:00:00Z`))}</p>
                {guide.doorsTime || guide.showTime ? (
                  <dl className="mt-4 flex gap-4 sm:gap-6">
                    {guide.doorsTime ? <div><dt className="text-xs text-zinc-400">{t("Portões", "Doors")}</dt><dd className="font-display text-xl text-white sm:text-2xl">{clock(guide.doorsTime, t)}</dd></div> : null}
                    {guide.showTime ? <div><dt className="text-xs text-zinc-400">Show</dt><dd className="font-display text-xl text-white sm:text-2xl">{clock(guide.showTime, t)}</dd></div> : null}
                  </dl>
                ) : null}
                <Link href={`/schedule/${date.eventSlug}`} className="mt-3 inline-flex min-h-10 items-center text-sm font-bold text-violet-200 underline-offset-4 hover:underline">{t("Pôr no calendário", "Add to calendar")} →</Link>
              </li>
            );
          })}
        </ul>

        <section aria-labelledby="guide-place" className="mt-3 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <h2 id="guide-place" className="text-2xl text-white"><Icon name="pin" className="mr-2 text-violet-300" />{guide.venueName}</h2>
          <p className="mt-2 text-zinc-300">{guide.address}</p>
          <PlaceActions venue={guide.venueName} address={guide.address} />
        </section>

        <nav aria-label={t("Partes do guia", "Parts of the guide")} className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {jumps.map((jump) => <a key={jump.id} href={`#${jump.id}`} className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-white/12 bg-white/[0.05] px-4 text-sm font-bold text-zinc-200 hover:border-fuchsia-300/50 hover:text-white"><EmojiIcon emoji={jump.icon} className="mr-2" />{jump.label}</a>)}
        </nav>

        <div className="mt-6 space-y-4">
          {next ? setlists : null}
          {guide.checklist.length ? <GuideChecklist slug={guide.slug} items={guide.checklist} /> : null}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {guide.sections.map((section, index) => <Section key={section.titleEn} section={section} id={`s${index + 1}`} t={t} />)}
          </div>

          {guide.tourSongs.length ? (
            <section id="musicas" aria-labelledby="guide-songs" className="scroll-mt-24 rounded-3xl border border-violet-300/25 bg-violet-500/[0.07] p-5 sm:p-6">
              <h2 id="guide-songs" className="text-3xl text-white"><Icon name="headphones" className="mr-2 text-violet-300" />{t("Para se preparar", "Get ready")}</h2>
              <p className="mt-2 max-w-2xl text-zinc-300">{t("As músicas de um show anterior da mesma turnê, com os vídeos oficiais para ouvir antes.", "The songs of an earlier show of this tour, with the official videos to listen to beforehand.")}</p>
              {spoiler ? (
                <>
                  <Setlist lines={guide.tourSongs} videos={videos} t={t} />
                  <p className="mt-4 text-xs leading-5 text-zinc-400">
                    {note} {guide.tourSongsSourceUrl ? <>{t("Fonte: ", "Source: ")}<a href={guide.tourSongsSourceUrl} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{host(guide.tourSongsSourceUrl)}</a></> : null}
                  </p>
                </>
              ) : (
                <button type="button" onClick={() => setSpoiler(true)} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-black text-black transition hover:bg-violet-100">
                  {t("Mostrar as músicas (tem spoiler)", "Show the songs (spoilers)")}
                </button>
              )}
            </section>
          ) : null}
        </div>

        <p className="mt-10 max-w-3xl text-sm leading-6 text-zinc-400">
          {t("Conferido em ", "Checked on ")}{dayFormat(t, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${guide.checkedOn}T00:00:00Z`))}
          {t(". Horários e regras podem mudar: confira os canais oficiais antes de sair de casa. O Monster Archive é um site de fãs, sem ligação com a YG, a produtora ou a casa de shows.", ". Times and rules may change: check the official channels before leaving home. Monster Archive is a fan site, not related to YG, the promoter or the venue.")}
        </p>
      </div>
    </main>
  );
}
