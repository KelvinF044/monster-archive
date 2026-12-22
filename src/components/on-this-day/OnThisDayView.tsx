"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useLanguage } from "@/components/LanguageProvider";
import MomentCard from "@/components/on-this-day/MomentCard";
import ShareButton from "@/components/ShareButton";
import { monthDayLabel, shiftMonthDay, type ComingDay, type Moment } from "@/lib/on-this-day/model";

const dayLink = (monthDay: string) => `/on-this-day?dia=${monthDay}`;
const button = "inline-flex min-h-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] px-4 text-sm font-bold text-zinc-200 transition hover:border-fuchsia-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400";

export default function OnThisDayView({ monthDay, moments, coming, today }: { monthDay: string; moments: Moment[]; coming: ComingDay[]; today: string }) {
  const { locale } = useLanguage();
  const router = useRouter();
  const pt = locale === "pt-BR";
  const isToday = monthDay === today.slice(5);
  const before = shiftMonthDay(monthDay, -1), after = shiftMonthDay(monthDay, 1);
  const title = pt ? "Neste dia" : "On this day";
  const label = monthDayLabel(monthDay, pt);

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-5xl px-6 pb-16 pt-10 md:pt-16">
        <header>
          <p className="text-xs font-bold tracking-[0.3em] text-fuchsia-300">{(isToday ? (pt ? "Neste dia, hoje" : "On this day, today") : title).toLocaleUpperCase(pt ? "pt-BR" : "en-US")}</p>
          <h1 className="mt-3 text-5xl leading-[1.05] md:text-7xl">{label}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-7 text-zinc-300">
            {pt ? "O que aconteceu com o BABYMONSTER nesta data: lançamentos, MVs, vitórias, eventos, notícias e vídeos." : "What happened to BABYMONSTER on this date: releases, M/Vs, wins, events, news and videos."}
          </p>
        </header>

        <nav aria-label={pt ? "Escolher o dia" : "Choose the day"} className="mt-6 flex flex-wrap items-center gap-2">
          <Link href={dayLink(before)} scroll={false} className={button}>← {monthDayLabel(before, pt, "short")}</Link>
          <Link href={dayLink(after)} scroll={false} className={button}>{monthDayLabel(after, pt, "short")} →</Link>
          {isToday ? null : <Link href="/on-this-day" scroll={false} className={button}>{pt ? "Hoje" : "Today"}</Link>}
          <label className={`${button} gap-2 has-focus-visible:outline-2 has-focus-visible:outline-purple-400`}>
            {pt ? "Ir para" : "Go to"}
            <input type="date" key={monthDay} defaultValue={`${today.slice(0, 4)}-${monthDay}`} className="min-h-8 bg-transparent text-white [color-scheme:dark] focus:outline-none"
              onChange={(event) => { const value = event.target.value.slice(5); if (value) router.push(dayLink(value), { scroll: false }); }} />
          </label>
          <ShareButton path={dayLink(monthDay)} title={`${title}: ${label} · BABYMONSTER`} />
        </nav>

        <section aria-label={label} className="mt-8">
          {moments.length ? (
            <ul className="grid gap-3 md:grid-cols-2">{moments.map((moment) => <li key={moment.id}><MomentCard moment={moment} today={today} pt={pt} /></li>)}</ul>
          ) : (
            <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 leading-7 text-zinc-300">
              {pt ? "O arquivo ainda não tem nada nesta data. Veja abaixo os próximos dias especiais." : "The archive has nothing on this date yet. See the next special days below."}
            </p>
          )}
        </section>

        {coming.length ? (
          <section aria-labelledby="coming-days" className="mt-12">
            <h2 id="coming-days" className="text-3xl text-white">{pt ? "Próximas datas especiais" : "Next special days"}</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {coming.map((day) => (
                <li key={day.monthDay}>
                  <Link href={dayLink(day.monthDay)} className="group flex h-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-purple-400/60 focus-visible:outline-2 focus-visible:outline-purple-400">
                    <span className="w-16 shrink-0 text-center font-display text-lg leading-tight text-fuchsia-300">{monthDayLabel(day.monthDay, pt, "short")}</span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-bold leading-5 text-white group-hover:underline">{pt ? day.first.titlePt : day.first.titleEn}</span>
                      <span className="mt-0.5 block text-xs text-zinc-400">{day.year}{day.count > 1 ? (pt ? ` · mais ${day.count - 1}` : ` · ${day.count - 1} more`) : ""}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="mt-10 max-w-3xl text-sm leading-6 text-zinc-400">
          {pt ? "Lançamentos usam a data oficial na Coreia ou no Japão. Vídeos usam a data do YouTube, que pode ser um dia antes por causa do fuso." : "Releases use the official date in Korea or Japan. Videos use the YouTube date, which can be one day earlier because of the time zone."}
        </p>
      </div>
    </main>
  );
}
