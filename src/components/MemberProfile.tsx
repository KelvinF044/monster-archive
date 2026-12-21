"use client";

import Link from "next/link";
import Image from "next/image";

import { useLanguage } from "@/components/LanguageProvider";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { getMemberArchiveCategory, type MemberArchiveCategory } from "@/lib/watch/member-archive-categories";
import type { Member } from "@/data/members";
import type { CSSProperties } from "react";
import { memberAccent } from "@/lib/design/colors";
import BiasButton from "@/components/BiasButton";
import StoryButton from "@/components/StoryButton";
import ShareButton from "@/components/ShareButton";
import type { MemberHighlights } from "@/lib/watch/member-archive";

const highlightCopy = {
  "pt-BR": {
    today: (name: string, age: number) => `Hoje é o aniversário da ${name}! ${age} anos 🎉`,
    countdown: (days: number) => days === 1 ? "Falta 1 dia para o aniversário" : `Faltam ${days} dias para o aniversário`,
    turns: (age: number) => `(completa ${age} anos)`,
    eyebrow: "AGORA",
    title: "Mais recentes",
    latest: "Vídeos mais recentes",
    events: "Próximos eventos",
    news: "Notícias",
    allSchedule: "Ver agenda",
    allNews: "Ver notícias",
  },
  en: {
    today: (name: string, age: number) => `It's ${name}'s birthday today! Turning ${age} 🎉`,
    countdown: (days: number) => days === 1 ? "1 day until her birthday" : `${days} days until her birthday`,
    turns: (age: number) => `(turning ${age})`,
    eyebrow: "NOW",
    title: "Latest",
    latest: "Latest videos",
    events: "Upcoming events",
    news: "News",
    allSchedule: "View schedule",
    allNews: "View news",
  },
};

/** Days until the next birthday and the age then, from today's date in Seoul. */
function birthdayCountdown(birthday: string, today: string) {
  const year = Number(today.slice(0, 4));
  let next = `${year}-${birthday.slice(5)}`;
  if (next < today) next = `${year + 1}-${birthday.slice(5)}`;
  const days = Math.round((Date.parse(next) - Date.parse(today)) / 86_400_000);
  return { days, age: Number(next.slice(0, 4)) - Number(birthday.slice(0, 4)) };
}

function shortDate(value: string | null, locale: string) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(locale === "pt-BR" ? "pt-BR" : "en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

type Props = {
  member: Member;
  imageUrl: string | null;
  imageAlt: string;
  covers: {
    category: MemberArchiveCategory;
    cover?: { youtube_video_id: string; thumbnail_url: string | null };
  }[];
  highlights: MemberHighlights | null;
  today: string;
};

export default function MemberProfile({ member, imageUrl, imageAlt, covers, highlights, today }: Props) {
  const { locale, dictionary } = useLanguage();
  const copy = dictionary.memberProfile;
  const bio = member.bio[locale];
  const { slug } = member;
  const extra = highlightCopy[locale === "pt-BR" ? "pt-BR" : "en"];
  const countdown = birthdayCountdown(member.birthday, today);
  const localTitle = (item: { title_pt: string | null; title_en: string | null }) =>
    (locale === "pt-BR" ? item.title_pt || item.title_en : item.title_en || item.title_pt) ?? "";
  const hasHighlights = Boolean(highlights && (highlights.latest.length || highlights.events.length || highlights.news.length));

  const formattedBirthday = new Intl.DateTimeFormat(
    locale === "pt-BR" ? "pt-BR" : "en-US",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(new Date(`${member.birthday}T00:00:00.000Z`));

  const labels =
    locale === "pt-BR"
      ? {
          nationality: "Nacionalidade",
          birthday: "Nascimento",
          birthName: "Nome de nascimento",
          hometown: "Cidade natal",
          archiveEyebrow: "ARQUIVO DA INTEGRANTE",
          archiveTitle: "Explore os vídeos.",
          archiveDescription:
            "Performances, entrevistas e momentos especiais de cada integrante.",
          biographyEyebrow: "CONHEÇA A INTEGRANTE",
          biographyTitle: `A história de ${member.name}.`,
          earlyInterest: "Primeiros interesses",
          ygJourney: "Trajetória na YG",
          offStage: "Personalidade e interesses",
          highlights: "Momentos importantes",
          trivia: "Curiosidades",
          triviaTitle: "Para conhecer melhor",
          triviaSource: "Fonte: perfis públicos de fãs (Kprofiles) e informações da curadoria do Monster Archive.",
          sources: "Fontes e entrevistas",
          sourceDescription:
            "Referências públicas utilizadas para construir esta biografia.",
          backToMembers: "VOLTAR PARA TODAS AS INTEGRANTES",
        }
      : {
          nationality: "Nationality",
          birthday: "Date of birth",
          birthName: "Birth name",
          hometown: "Hometown",
          archiveEyebrow: "MEMBER ARCHIVE",
          archiveTitle: "Explore the videos.",
          archiveDescription:
            "Performances, interviews and special moments from each member.",
          biographyEyebrow: "GET TO KNOW THE MEMBER",
          biographyTitle: `${member.name}'s story.`,
          earlyInterest: "Early interests",
          ygJourney: "Journey at YG",
          offStage: "Personality and interests",
          highlights: "Career highlights",
          trivia: "Fun facts",
          triviaTitle: "Little things to know",
          triviaSource: "Source: public fan profiles (Kprofiles) and Monster Archive curation.",
          sources: "Sources and interviews",
          sourceDescription:
            "Public references used to build this biography.",
          backToMembers: "BACK TO ALL MEMBERS",
        };

  return (
    <main className="relative min-h-screen bg-transparent text-white" style={{ "--accent": memberAccent(member.slug) } as CSSProperties}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[560px] bg-[radial-gradient(60%_70%_at_80%_0%,color-mix(in_oklab,var(--accent)_28%,transparent),transparent_70%)]" />

      {/* MEMBER HERO */}

      <section className="relative mx-auto max-w-7xl px-6 py-16">

        <p className="mb-5 text-xs font-bold tracking-[0.3em] text-(--accent)">
          BABYMONSTER / {copy.archiveLabel} / {member.number}
        </p>

        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">

          {/* MEMBER INFORMATION */}

          <div>
            <h1 className="text-[clamp(3.5rem,9vw,7rem)] font-black leading-none tracking-tight">
              {member.name}
              <span className="text-(--accent)">.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-zinc-400">
              {bio.intro}
            </p>

            {/* MEMBER FACTS */}

            <div className="mt-7 grid max-w-xl grid-cols-2 gap-2 sm:mt-9 sm:gap-3">

              <div className="rounded-2xl border border-white/10 border-t-(--accent)/60 bg-white/[0.04] px-3.5 py-3 sm:p-5">
                <p className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                  {labels.nationality.toUpperCase()}
                </p>

                <p className="mt-1.5 text-[15px] font-black leading-snug sm:mt-3 sm:text-lg">
                  {member.nationality[locale]}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 border-t-(--accent)/60 bg-white/[0.04] px-3.5 py-3 sm:p-5">
                <p className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                  {labels.birthday.toUpperCase()}
                </p>

                <p className="mt-1.5 text-[15px] font-black leading-snug sm:mt-3 sm:text-lg">
                  {formattedBirthday}
                </p>
                <p className={`mt-1 text-[11px] font-semibold leading-snug sm:text-xs ${countdown.days === 0 ? "text-pink-300" : "text-(--accent)"}`}>
                  {countdown.days === 0 ? extra.today(member.name, countdown.age) : `${extra.countdown(countdown.days)} ${extra.turns(countdown.age)}`}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 border-t-(--accent)/60 bg-white/[0.04] px-3.5 py-3 sm:p-5">
                <p className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                  {labels.birthName.toUpperCase()}
                </p>

                <p className="mt-1.5 text-sm font-black leading-snug sm:mt-3 sm:text-base">
                  {member.birthName}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 border-t-(--accent)/60 bg-white/[0.04] px-3.5 py-3 sm:p-5">
                <p className="text-[9px] font-bold tracking-[0.18em] text-zinc-400 sm:text-[10px]">
                  {labels.hometown.toUpperCase()}
                </p>

                <p className="mt-1.5 text-sm font-black leading-snug sm:mt-3 sm:text-base">
                  {member.hometown[locale]}
                </p>
              </div>

            </div>

            <div className="mt-9 flex flex-wrap gap-3">

              <a
                href="#about"
                className="rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition hover:bg-purple-200"
              >
                {copy.exploreProfile}
              </a>

              <Link
                href="/members"
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                {copy.allMembers}
              </Link>

              <BiasButton slug={member.slug} name={member.name} />
              <StoryButton src={`/members/${member.slug}/story`} fileName={`${member.slug}-birthday-story`} className="py-3" />
              <ShareButton path={`/members/${member.slug}`} title={`${member.name} · MONSTER ARCHIVE`} />

            </div>
          </div>

          {/* MEMBER PHOTOGRAPH */}

          <div
            className={`relative flex aspect-[4/5] max-h-[500px] items-center justify-center overflow-hidden rounded-3xl border shadow-[0_30px_80px_-30px_var(--accent)] ${
              imageUrl
                ? "border-(--accent)/40 bg-zinc-950"
                : `border-white/10 bg-gradient-to-br ${member.gradient}`
            }`}
          >

            {imageUrl ? (
              <>
                <Image
                  src={imageUrl}
                  alt={imageAlt}
                  fill
                  sizes="(max-width: 1023px) 100vw, (max-width: 1279px) 40vw, 500px"
                  preload
                  quality={85}
                  className="object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-black/15" />
              </>
            ) : (
              <span className="text-[180px] font-black text-white/10">
                {member.number}
              </span>
            )}

          </div>

        </div>
      </section>

      {/* LATEST FOR THIS MEMBER */}

      {hasHighlights && highlights && (
        <section aria-labelledby="member-latest" className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-6 py-16">
            <p className="mb-4 text-xs font-bold tracking-[0.3em] text-(--accent)">{extra.eyebrow} · {member.name}</p>
            <h2 id="member-latest" className="text-3xl font-black md:text-4xl">{extra.title}</h2>

            {highlights.latest.length > 0 && (
              <div className="mt-8">
                <h3 className="mb-4 text-xs font-bold tracking-[0.25em] text-zinc-400">{extra.latest.toUpperCase()}</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {highlights.latest.map((video) => (
                    <Link key={video.id} href={video.href} className="group min-w-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-0.5 hover:border-(--accent)/60 focus-visible:outline-2 focus-visible:outline-(--accent)">
                      <YouTubeThumbnail videoId={video.youtube_video_id} thumbnailUrl={video.thumbnail_url} alt="" sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 300px" fallbackGradient={member.gradient} />
                      <div className="p-4">
                        <p className="text-[10px] font-bold tracking-widest text-(--accent)">{shortDate(video.published_at, locale)}</p>
                        <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug group-hover:text-purple-100">{video.title}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {(highlights.events.length > 0 || highlights.news.length > 0) && (
              <div className="mt-10 grid gap-8 lg:grid-cols-2">
                {[
                  { key: "events", label: extra.events, items: highlights.events.map((item) => ({ ...item, image: null })), more: extra.allSchedule, moreHref: "/schedule" },
                  { key: "news", label: extra.news, items: highlights.news, more: extra.allNews, moreHref: "/news" },
                ].filter((group) => group.items.length > 0).map((group) => (
                  <div key={group.key}>
                    <div className="mb-4 flex items-baseline justify-between gap-3">
                      <h3 className="text-xs font-bold tracking-[0.25em] text-zinc-400">{group.label.toUpperCase()}</h3>
                      <Link href={group.moreHref} className="text-xs font-bold text-(--accent) hover:text-purple-200">{group.more} →</Link>
                    </div>
                    <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.03]">
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} className="flex items-center gap-4 px-4 py-3 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-(--accent)">
                            {item.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.image} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded object-cover" />
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block text-[10px] font-bold tracking-widest text-zinc-400">{shortDate(item.date, locale)}</span>
                              <span className="mt-1 block line-clamp-2 text-sm font-semibold text-zinc-100">{localTitle(item)}</span>
                            </span>
                            <span aria-hidden="true" className="text-(--accent)">→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* MEMBER VIDEO ARCHIVE */}

      <section
        id="member-videos"
        className="border-t border-white/10 bg-white/[0.02]"
      >
        <div className="mx-auto max-w-7xl px-6 py-16">

          <p className="mb-4 text-xs font-bold tracking-[0.3em] text-(--accent)">
            {labels.archiveEyebrow}
          </p>

          <h2 className="text-3xl font-black md:text-4xl">
            {labels.archiveTitle}
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">
            {labels.archiveDescription}
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {covers.map(({ category, cover }) => {
              const { title, description, gradient } = getMemberArchiveCategory(category, copy);
              const cardClass = "overflow-hidden rounded-xl border border-white/10 bg-[#101116]";
              const cardText = (
                <div className="p-6">
                  <h3 className="text-lg font-black">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p>
                </div>
              );

              return (
                <Link
                  key={category}
                  href={`/members/${slug}/videos/${category}`}
                  className={`group block ${cardClass} transition hover:border-(--accent)/60 focus-visible:outline-2 focus-visible:outline-(--accent)`}
                >
                  {cover && (
                    <YouTubeThumbnail
                      videoId={cover.youtube_video_id}
                      thumbnailUrl={cover.thumbnail_url}
                      alt=""
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px"
                      fallbackGradient={gradient}
                      showLabels={false}
                    />
                  )}
                  {cardText}
                  {!cover && <p className="px-6 pb-6 text-xs font-bold text-zinc-400">{copy.archiveEmpty}</p>}
                </Link>
              );
            })}

          </div>

        </div>
      </section>

      {/* MEMBER BIOGRAPHY */}

      <section
        id="about"
        className="border-t border-white/10"
      >
        <div className="mx-auto max-w-7xl px-6 py-16">

          <p className="mb-4 text-xs font-bold tracking-[0.3em] text-(--accent)">
            {labels.biographyEyebrow}
          </p>

          <h2 className="text-3xl font-black md:text-5xl">
            {labels.biographyTitle}
          </h2>

          <div className="mt-10 grid gap-4 lg:grid-cols-2">

            {/* EARLY INTEREST */}

            <article className="rounded-xl border border-white/10 bg-white/[0.03] p-6 md:p-8">

              <p className="text-[10px] font-bold tracking-[0.2em] text-(--accent)">
                01 / {labels.earlyInterest.toUpperCase()}
              </p>

              <h3 className="mt-5 text-xl font-black">
                {bio.earlyInterestTitle}
              </h3>

              <p className="mt-4 text-sm leading-8 text-zinc-400">
                {bio.earlyInterest}
              </p>

            </article>

            {/* YG JOURNEY */}

            <article className="rounded-xl border border-white/10 bg-white/[0.03] p-6 md:p-8">

              <p className="text-[10px] font-bold tracking-[0.2em] text-(--accent)">
                02 / {labels.ygJourney.toUpperCase()}
              </p>

              <h3 className="mt-5 text-xl font-black">
                {bio.ygJourneyTitle}
              </h3>

              <p className="mt-4 text-sm leading-8 text-zinc-400">
                {bio.ygJourney}
              </p>

            </article>

            {/* PERSONALITY */}

            <article className="rounded-xl border border-white/10 bg-white/[0.03] p-6 md:p-8">

              <p className="text-[10px] font-bold tracking-[0.2em] text-(--accent)">
                03 / {labels.offStage.toUpperCase()}
              </p>

              <h3 className="mt-5 text-xl font-black">
                {bio.offStageTitle}
              </h3>

              <p className="mt-4 text-sm leading-8 text-zinc-400">
                {bio.offStage}
              </p>

            </article>

            {/* CAREER HIGHLIGHTS */}

            <article className="rounded-xl border border-white/10 bg-white/[0.03] p-6 md:p-8">

              <p className="text-[10px] font-bold tracking-[0.2em] text-(--accent)">
                04 / {labels.highlights.toUpperCase()}
              </p>

              <h3 className="mt-5 text-xl font-black">
                {bio.highlightsTitle}
              </h3>

              <ul className="mt-5 space-y-4">

                {bio.highlights.map((highlight, index) => (
                  <li
                    key={`${member.slug}-highlight-${index}`}
                    className="flex gap-3 text-sm leading-7 text-zinc-400"
                  >
                    <span className="mt-1 shrink-0 text-(--accent)">
                      ✦
                    </span>

                    <span>{highlight}</span>
                  </li>
                ))}

              </ul>

            </article>

          </div>

          {member.trivia[locale].length > 0 && (
            <article className="mt-4 rounded-xl border border-(--accent)/30 bg-(--accent)/[0.04] p-6 md:p-8">
              <p className="text-[10px] font-bold tracking-[0.2em] text-(--accent)">
                05 / {labels.trivia.toUpperCase()}
              </p>
              <h3 className="mt-5 text-xl font-black">
                {labels.triviaTitle}
              </h3>
              <ul className="mt-5 grid gap-3 md:grid-cols-2">
                {member.trivia[locale].map((fact, index) => (
                  <li
                    key={`${member.slug}-trivia-${index}`}
                    className="flex gap-3 text-sm leading-7 text-zinc-300"
                  >
                    <span className="mt-1 shrink-0 text-(--accent)">✦</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[11px] text-zinc-500">{labels.triviaSource}</p>
            </article>
          )}

          {/* SOURCES (compact, collapsed by default) */}

          <details className="group mt-10 border-t border-white/10 pt-5 text-xs text-zinc-400">
            <summary className="flex cursor-pointer list-none items-center gap-2 font-bold tracking-[0.2em] text-zinc-400 hover:text-white [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="transition group-open:rotate-90">▸</span>
              {labels.sources.toUpperCase()} ({bio.sources.length})
            </summary>
            <p className="mt-3 text-[11px] text-zinc-500">{labels.sourceDescription}</p>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] leading-5">
              {bio.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-zinc-400 underline decoration-white/15 underline-offset-4 transition hover:text-(--accent) hover:decoration-(--accent)">
                    {source.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </details>

          <div className="mt-14 border-t border-white/10 pt-8">
            <Link
              href="/members"
              className="text-xs font-bold tracking-widest text-zinc-400 transition hover:text-white"
            >
              ← {labels.backToMembers}
            </Link>
          </div>

        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 text-xs text-zinc-500">

          <span className="font-black tracking-widest">
            MONSTER ARCHIVE
          </span>

          <span>
            {copy.footerDisclaimer}
          </span>

        </div>
      </footer>

    </main>
  );
}
