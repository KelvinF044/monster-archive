"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

import EraTimeline from "@/components/EraTimeline";
import { useLanguage } from "@/components/LanguageProvider";
import ShareButton from "@/components/ShareButton";
import GuideCard from "@/components/shows/GuideCard";
import EssentialVideos from "@/components/start/EssentialVideos";
import { photoUrl } from "@/lib/app/site-photos";
import { memberAccent } from "@/lib/design/colors";
import type { GuideCardData } from "@/lib/shows/data";
import { FACTS, GLOSSARY, MEMBER_LINES, OFFICIAL_ACCOUNTS, SOURCES, SUPPORT } from "@/lib/start/content";
import type { EssentialVideo } from "@/lib/start/data";
import type { TimelineEra } from "@/lib/watch/era-timeline";

export type StartMember = { slug: string; name: string; birthday: string; country: { "pt-BR": string; en: string }; photo: string | null };

const pill = "inline-flex min-h-10 items-center rounded-full border border-white/12 bg-white/[0.05] px-4 text-sm font-bold text-zinc-200 transition hover:border-fuchsia-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400";

function SupportLink({ url, label }: { url: string; label: string }) {
  return url.startsWith("/")
    ? <Link href={url} className={pill}>{label} →</Link>
    : <a href={url} target="_blank" rel="noopener noreferrer" className={pill}>{label} ↗</a>;
}

export default function StartHereView({ members, eras, videos, guides, now }: { members: StartMember[]; eras: TimelineEra[]; videos: EssentialVideo[]; guides: GuideCardData[]; now: string }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const pick = (text: { pt: string; en: string }) => (pt ? text.pt : text.en);
  const birthday = new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const title = pt ? "Comece aqui" : "Start here";
  const jumps = [
    { id: "integrantes", label: pt ? "Integrantes" : "Members" },
    ...(videos.length ? [{ id: "videos", label: pt ? "Vídeos" : "Videos" }] : []),
    ...(eras.length > 1 ? [{ id: "eras", label: "Eras" }] : []),
    { id: "glossario", label: pt ? "Glossário" : "Glossary" },
    { id: "apoiar", label: pt ? "Como apoiar" : "How to support" },
  ];

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-7xl px-6 pt-10 md:pt-16">
        <header>
          <p className="text-xs font-bold tracking-[0.3em] text-fuchsia-300">{pt ? "NOVO POR AQUI?" : "NEW HERE?"}</p>
          <h1 className="mt-3 text-5xl leading-[1.05] md:text-7xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-7 text-zinc-300">
            {pt ? "Tudo o que você precisa para virar fã do BABYMONSTER: quem são elas, o que ver primeiro e o que os fãs querem dizer com cada palavra." : "Everything you need to become a BABYMONSTER fan: who they are, what to watch first and what fans mean by each word."}
          </p>
          <div className="mt-5"><ShareButton path="/start-here" title={`${title} · BABYMONSTER`} /></div>
        </header>

        <nav aria-label={pt ? "Partes da página" : "Parts of the page"} className="-mx-6 mt-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {jumps.map((jump) => <a key={jump.id} href={`#${jump.id}`} className={`${pill} shrink-0`}>{jump.label}</a>)}
        </nav>

        <ul className="mt-8 grid gap-3 md:grid-cols-3">
          {FACTS.map((fact) => (
            <li key={fact.title.en} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:block md:p-5">
              <span aria-hidden="true" className="text-2xl">{fact.icon}</span>
              <div className="min-w-0 md:mt-3">
                <h2 className="text-xl text-white">{pick(fact.title)}</h2>
                <p className="mt-1 text-sm leading-6 text-zinc-300">{pick(fact.text)}</p>
              </div>
            </li>
          ))}
        </ul>

        <section id="integrantes" aria-labelledby="start-members" className="mt-14 scroll-mt-24">
          <h2 id="start-members" className="text-3xl text-white md:text-4xl">{pt ? "As sete em um minuto" : "The seven in one minute"}</h2>
          <ul className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {members.map((member) => (
              <li key={member.slug} style={{ "--accent": memberAccent(member.slug) } as CSSProperties}>
                <Link href={`/members/${member.slug}`} className="group flex h-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-(--accent)/60 focus-visible:outline-2 focus-visible:outline-(--accent)">
                  {member.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photoUrl(member.photo, 256)} alt={member.name} loading="lazy" className="h-24 w-20 shrink-0 rounded-xl object-cover object-top ring-2 ring-(--accent)/50" />
                  ) : <span aria-hidden="true" className="grid h-24 w-20 shrink-0 place-items-center rounded-xl bg-(--accent)/20 font-display text-3xl text-(--accent)">{member.name.slice(0, 1)}</span>}
                  <span className="min-w-0">
                    <span className="block font-display text-2xl leading-none text-(--accent)">{member.name}</span>
                    <span className="mt-1.5 block text-xs text-zinc-400">{member.country[pt ? "pt-BR" : "en"]} · {birthday.format(new Date(`${member.birthday}T00:00:00Z`))}</span>
                    <span className="mt-1.5 block text-sm leading-5 text-zinc-200">{pick(MEMBER_LINES[member.slug])}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {videos.length ? <div className="mt-14"><EssentialVideos videos={videos} pt={pt} /></div> : null}
      </div>

      <div id="eras" className="mt-10 scroll-mt-20"><EraTimeline eras={eras} /></div>

      <div className="mx-auto max-w-7xl px-6 pb-16">
        <section id="glossario" aria-labelledby="start-glossary" className="mt-6 scroll-mt-24">
          <h2 id="start-glossary" className="text-3xl text-white md:text-4xl">{pt ? "O que os fãs querem dizer" : "What fans mean"}</h2>
          <dl className="mt-5 grid gap-x-10 md:grid-cols-2">
            {GLOSSARY.map((entry) => (
              <div key={entry.term} className="border-t border-white/10 py-3.5">
                <dt className="font-bold text-white">{entry.term}</dt>
                <dd className="mt-1 text-sm leading-6 text-zinc-300">{pick(entry.text)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="apoiar" aria-labelledby="start-support" className="mt-12 scroll-mt-24">
          <h2 id="start-support" className="text-3xl text-white md:text-4xl">{pt ? "Como apoiar de verdade" : "How to really support them"}</h2>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {SUPPORT.map((item) => (
              <li key={item.title.en} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="font-display text-xl text-white"><span aria-hidden="true">{item.icon} </span>{pick(item.title)}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-300">{pick(item.text)}</p>
                {item.links.length ? <div className="mt-4 flex flex-wrap gap-2">{item.links.map((link) => <SupportLink key={link.url} url={link.url} label={pick(link.label)} />)}</div> : null}
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-2xl border border-violet-300/25 bg-violet-500/[0.07] p-5">
            <h3 className="font-display text-xl text-white">{pt ? "Contas oficiais" : "Official accounts"}</h3>
            <div className="mt-4 flex flex-wrap gap-2">{OFFICIAL_ACCOUNTS.map((account) => <SupportLink key={account.url} url={account.url} label={account.name} />)}</div>
          </div>
        </section>

        {guides.length ? <div className="mt-10 space-y-3">{guides.map((guide) => <GuideCard key={guide.slug} guide={guide} now={now} />)}</div> : null}

        <p className="mt-10 max-w-3xl text-sm leading-6 text-zinc-400">
          {pt ? "Fontes: " : "Sources: "}
          {SOURCES.map((source, index) => <span key={source.url}>{index ? ", " : ""}<a href={source.url} target="_blank" rel="noopener noreferrer" className="text-violet-300 underline-offset-4 hover:underline">{source.name}</a></span>)}
          {pt ? ". Os dados de cada integrante têm as fontes no perfil dela. O Monster Archive é um site de fãs, sem ligação com a YG." : ". Each member's facts have their sources on her profile. Monster Archive is a fan site, not related to YG."}
        </p>
      </div>
    </main>
  );
}
