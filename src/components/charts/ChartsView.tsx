"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type CSSProperties } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { ChartAlbum, ChartTrack, Gains, Period, SpotifyCharts } from "@/lib/charts/data";

const copy = {
  "pt-BR": {
    label: "MONSTER ARCHIVE / STATUS",
    title: "Charts",
    intro: "Os números do BABYMONSTER no Spotify e no YouTube, atualizados todo dia.",
    source: (date: string) => `Spotify: dados de ${date} · fonte kworb.net (site de fãs, não oficial)`,
    spotify: "Spotify",
    youtube: "YouTube",
    listeners: "Ouvintes mensais",
    totalStreams: "Streams totais",
    dailyStreams: "Streams no dia",
    tracks: "Faixas",
    rank: (rank: number) => `#${rank} no mundo em ouvintes`,
    youtubeSoon: "Em breve",
    youtubeSoonText: "Estamos guardando uma foto diária das views dos MVs e dos inscritos do canal. Os números aparecem aqui na próxima etapa.",
    periods: { day: "Dia", week: "Semana", month: "Mês", year: "Ano" } as Record<Period, string>,
    periodLabel: "Período",
    gainOf: { day: "no dia", week: "na semana", month: "no mês", year: "no ano" } as Record<Period, string>,
    collecting: (days: number, since: string) => `Ainda juntando histórico: o ganho deste período aparece quando tivermos ${days} dias de dados (coletando desde ${since}).`,
    songs: "Músicas",
    albums: "Álbuns",
    sortBy: "Ordenar por",
    sortTotal: "Total",
    sortGain: "Ganho",
    all: "Todas",
    others: "Singles e outras",
    total: "Total",
    daily: "No dia",
    change: "Variação",
    showTracks: (count: number) => `Ver ${count} faixas`,
    hideTracks: "Esconder faixas",
    noTracks: "As faixas deste álbum ainda estão sendo conferidas.",
    vsYesterday: "vs. dia anterior",
    empty: "Os números do Spotify ainda não foram carregados. Volte mais tarde.",
    trophies: "Sala de Troféus",
    trophiesSoon: "em breve",
    last30: "Streams por dia, últimos 30 dias",
    showAll: (count: number) => `Mostrar todas as ${count} músicas`,
  },
  en: {
    label: "MONSTER ARCHIVE / STATUS",
    title: "Charts",
    intro: "BABYMONSTER's numbers on Spotify and YouTube, updated every day.",
    source: (date: string) => `Spotify: data from ${date} · source kworb.net (unofficial fan site)`,
    spotify: "Spotify",
    youtube: "YouTube",
    listeners: "Monthly listeners",
    totalStreams: "Total streams",
    dailyStreams: "Daily streams",
    tracks: "Tracks",
    rank: (rank: number) => `#${rank} worldwide by listeners`,
    youtubeSoon: "Coming soon",
    youtubeSoonText: "We are saving a daily snapshot of M/V views and channel subscribers. The numbers show up here in the next stage.",
    periods: { day: "Day", week: "Week", month: "Month", year: "Year" } as Record<Period, string>,
    periodLabel: "Period",
    gainOf: { day: "today", week: "this week", month: "this month", year: "this year" } as Record<Period, string>,
    collecting: (days: number, since: string) => `Still building history: gains for this period show up once we have ${days} days of data (collecting since ${since}).`,
    songs: "Songs",
    albums: "Albums",
    sortBy: "Sort by",
    sortTotal: "Total",
    sortGain: "Gain",
    all: "All",
    others: "Singles and others",
    total: "Total",
    daily: "Daily",
    change: "Change",
    showTracks: (count: number) => `Show ${count} tracks`,
    hideTracks: "Hide tracks",
    noTracks: "The tracks of this album are still being checked.",
    vsYesterday: "vs. previous day",
    empty: "Spotify numbers have not been loaded yet. Please come back later.",
    trophies: "Trophy Room",
    trophiesSoon: "coming soon",
    last30: "Daily streams, last 30 days",
    showAll: (count: number) => `Show all ${count} songs`,
  },
};

const LIST_LIMIT = 20;
const PERIODS: Period[] = ["day", "week", "month", "year"];
const PERIOD_NEED: Record<Period, number> = { day: 1, week: 7, month: 30, year: 365 };

function formatDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "pt-BR" ? "pt-BR" : "en-US", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

function useNumbers(locale: string) {
  return useMemo(() => {
    const tag = locale === "pt-BR" ? "pt-BR" : "en-US";
    const full = new Intl.NumberFormat(tag);
    const compact = new Intl.NumberFormat(tag, { notation: "compact", maximumFractionDigits: 2 });
    const signed = (value: number | null) => value === null ? "—" : `${value > 0 ? "+" : value < 0 ? "−" : ""}${full.format(Math.abs(value))}`;
    return { full: (value: number | null) => value === null ? "—" : full.format(value), compact: (value: number | null) => value === null ? "—" : compact.format(value), signed };
  }, [locale]);
}

const changeClass = (value: number | null) => value === null || value === 0 ? "text-zinc-400" : value > 0 ? "text-emerald-300" : "text-rose-300";

function Sparkline({ values, color, label }: { values: number[]; color: string; label: string }) {
  const points = values.filter((value) => value > 0);
  if (points.length < 2) return null;
  const max = Math.max(...points), min = Math.min(...points);
  const step = 100 / (points.length - 1);
  const path = points.map((value, index) => `${(index * step).toFixed(2)},${(28 - ((value - min) / (max - min || 1)) * 24).toFixed(2)}`).join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label={label} className="h-8 w-full">
      <polyline points={path} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function Stat({ label, value, sub, subClass }: { label: string; value: string; sub?: string; subClass?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">{label}</p>
      <p className="mt-1 font-display text-2xl leading-none tracking-wide text-white sm:text-3xl">{value}</p>
      {sub ? <p className={`mt-1 text-xs font-bold tabular-nums ${subClass ?? "text-zinc-400"}`}>{sub}</p> : null}
    </div>
  );
}

export default function ChartsView({ spotify }: { spotify: SpotifyCharts | null }) {
  const { locale } = useLanguage();
  const text = copy[locale === "pt-BR" ? "pt-BR" : "en"];
  const n = useNumbers(locale);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const period = (PERIODS.includes(params.get("periodo") as Period) ? params.get("periodo") : "day") as Period;
  const tab = params.get("aba") === "albuns" ? "albums" : "songs";
  const sort = params.get("ordem") === "ganho" ? "gain" : "total";
  const albumFilter = params.get("album") ?? "all";
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null) next.delete(key); else next.set(key, value);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const daysOfHistory = spotify ? Math.round((Date.parse(spotify.dataDate) - Date.parse(spotify.firstDate)) / 86_400_000) : 0;
  const periodReady = period === "day" || daysOfHistory >= PERIOD_NEED[period];
  const gain = (gains: Gains) => gains[period];

  const albumById = useMemo(() => new Map((spotify?.albums ?? []).map((album) => [album.id, album])), [spotify]);
  const trackById = useMemo(() => new Map((spotify?.tracks ?? []).map((track) => [track.id, track])), [spotify]);

  const tracks = useMemo(() => {
    let list = spotify?.tracks ?? [];
    if (albumFilter === "others") list = list.filter((track) => !track.albumId);
    else if (albumFilter !== "all") list = list.filter((track) => track.albumId === albumFilter);
    return [...list].sort((a, b) => sort === "gain" ? (gain(b.gains) ?? -1) - (gain(a.gains) ?? -1) : b.total - a.total);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spotify, albumFilter, sort, period]);

  const chip = (active: boolean) => `chip tap-target cursor-pointer transition ${active ? "chip-violet" : "text-zinc-300 hover:bg-white/10"}`;

  const trackRow = (track: ChartTrack, index: number, compact = false) => (
    <li key={track.id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
      <span className="w-6 shrink-0 text-right font-display text-lg text-zinc-500 tabular-nums">{index + 1}</span>
      <span aria-hidden="true" className="h-9 w-1 shrink-0 rounded-full" style={{ background: track.color }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-white">{track.title}</span>
        {!compact && (
          <span className="block truncate text-[11px] text-zinc-400">{track.albumId ? albumById.get(track.albumId)?.title : text.others}</span>
        )}
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm font-bold tabular-nums text-zinc-100">{n.full(track.total)}</span>
        <span className="block text-[11px] tabular-nums">
          <span className="text-emerald-300">{n.signed(periodReady ? gain(track.gains) : track.daily)}</span>
          {(period === "day" || !periodReady) && track.dailyChange !== null ? <span className={`ml-2 ${changeClass(track.dailyChange)}`}>({n.signed(track.dailyChange)})</span> : null}
        </span>
      </span>
    </li>
  );

  const albumCard = (album: ChartAlbum) => {
    const expanded = open.has(album.id);
    const albumTracks = album.trackIds.map((id) => trackById.get(id)).filter((track): track is ChartTrack => Boolean(track)).sort((a, b) => b.total - a.total);
    return (
      <li key={album.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]" style={{ "--accent": album.color } as CSSProperties}>
        <div className="h-1 w-full" style={{ background: album.color }} />
        <div className="p-4 sm:p-5">
          <p className="line-clamp-2 font-display text-2xl leading-tight tracking-wide text-white">{album.title}</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label={text.total} value={n.compact(album.total)} sub={n.full(album.total)} />
            <Stat label={periodReady ? text.gainOf[period] : text.daily} value={n.compact(periodReady ? gain(album.gains) : album.daily)} />
            <Stat label={text.change} value={n.signed(album.dailyChange)} subClass={changeClass(album.dailyChange)} sub={text.vsYesterday} />
          </div>
          {albumTracks.length === 0 ? <p className="mt-4 text-xs text-zinc-500">{text.noTracks}</p> : <button
            type="button"
            onClick={() => setOpen((current) => { const next = new Set(current); if (next.has(album.id)) next.delete(album.id); else next.add(album.id); return next; })}
            aria-expanded={expanded}
            className="tap-target mt-4 text-sm font-bold text-purple-300 hover:text-purple-200"
          >
            {expanded ? text.hideTracks : text.showTracks(albumTracks.length)} <span aria-hidden="true">{expanded ? "↑" : "↓"}</span>
          </button>}
        </div>
        {expanded && albumTracks.length > 0 && (
          <ol className="divide-y divide-white/5 border-t border-white/10">{albumTracks.map((track, index) => trackRow(track, index, true))}</ol>
        )}
      </li>
    );
  };

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16">
        <p className="mb-4 text-xs font-bold tracking-[0.3em] text-purple-400">{text.label}</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-5xl font-black md:text-7xl">{text.title}</h1>
          <Link href="/status/trophies" className="chip text-zinc-300 hover:bg-white/10">🏆 {text.trophies} <span className="text-zinc-500">· {text.trophiesSoon}</span></Link>
        </div>
        <p className="mt-3 max-w-2xl text-zinc-400">{text.intro}</p>

        {!spotify ? (
          <p className="mt-10 rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-zinc-400">{text.empty}</p>
        ) : (
          <>
            <p className="mt-2 text-xs text-zinc-500">{text.source(formatDate(spotify.dataDate, locale))}</p>

            <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0">
              <section aria-label={text.spotify} className="w-[85%] shrink-0 snap-start rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:w-auto">
                <h2 className="flex items-center gap-2 text-lg font-black"><span aria-hidden="true" className="h-3 w-3 rounded-full bg-[#1ed760]" />{text.spotify}</h2>
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">
                  <Stat label={text.listeners} value={n.compact(spotify.listeners?.value ?? null)} sub={spotify.listeners ? n.signed(spotify.listeners.dailyChange) : undefined} subClass={changeClass(spotify.listeners?.dailyChange ?? null)} />
                  <Stat label={text.totalStreams} value={n.compact(spotify.artist.total)} sub={periodReady && period !== "day" ? `${n.signed(gain(spotify.artist.gains))} ${text.gainOf[period]}` : undefined} subClass="text-emerald-300" />
                  <Stat label={text.dailyStreams} value={n.compact(spotify.artist.daily)} sub={spotify.artist.dailyChange !== null ? `${n.signed(spotify.artist.dailyChange)} ${text.vsYesterday}` : undefined} subClass={changeClass(spotify.artist.dailyChange)} />
                  <Stat label={text.tracks} value={String(spotify.artist.tracks)} />
                </div>
                {spotify.listeners?.rank ? <p className="mt-4 text-[11px] text-zinc-500">{text.rank(spotify.listeners.rank)}</p> : null}
                <div className="mt-3"><Sparkline values={spotify.artist.history} color="#1ed760" label={text.last30} /></div>
              </section>
              <section aria-label={text.youtube} className="w-[85%] shrink-0 snap-start rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:w-auto">
                <h2 className="flex items-center gap-2 text-lg font-black"><span aria-hidden="true" className="h-3 w-3 rounded-sm bg-[#ff0033]" />{text.youtube}<span className="chip chip-violet ml-auto">{text.youtubeSoon}</span></h2>
                <p className="mt-4 text-sm text-zinc-400">{text.youtubeSoonText}</p>
              </section>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label={text.periodLabel}>
              {PERIODS.map((value) => (
                <button key={value} type="button" aria-pressed={period === value} className={chip(period === value)} onClick={() => setParam("periodo", value === "day" ? null : value)}>{text.periods[value]}</button>
              ))}
            </div>
            {!periodReady && <p className="mt-3 text-xs text-zinc-400">{text.collecting(PERIOD_NEED[period], formatDate(spotify.firstDate, locale))}</p>}

            <div role="tablist" aria-label={text.title} className="mt-6 inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
              {(["songs", "albums"] as const).map((value) => (
                <button key={value} role="tab" type="button" aria-selected={tab === value}
                  onClick={() => setParam("aba", value === "albums" ? "albuns" : null)}
                  className={`tap-target rounded-full px-5 py-1.5 text-sm font-bold transition ${tab === value ? "bg-purple-500/30 text-white" : "text-zinc-400 hover:text-white"}`}>
                  {value === "songs" ? text.songs : text.albums}
                </button>
              ))}
            </div>

            {tab === "songs" ? (
              <section className="mt-5">
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 scroll-px-4 md:mx-0 md:flex-wrap md:px-0">
                  <button type="button" className={chip(albumFilter === "all")} onClick={() => setParam("album", null)}>{text.all}</button>
                  {spotify.albums.map((album) => (
                    <button key={album.id} type="button" className={`${chip(albumFilter === album.id)} max-w-[14rem]`} onClick={() => setParam("album", album.id)}>
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: album.color }} />
                      <span className="truncate">{album.title}</span>
                    </button>
                  ))}
                  {spotify.tracks.some((track) => !track.albumId) && <button type="button" className={chip(albumFilter === "others")} onClick={() => setParam("album", "others")}>{text.others}</button>}
                </div>
                <div className="mt-3 flex items-center justify-end gap-2 text-xs text-zinc-400">
                  <span>{text.sortBy}</span>
                  <div className="inline-flex rounded-full border border-white/10 p-0.5">
                    {(["total", "gain"] as const).map((value) => (
                      <button key={value} type="button" aria-pressed={sort === value} onClick={() => setParam("ordem", value === "gain" ? "ganho" : null)}
                        className={`rounded-full px-3 py-1 font-bold ${sort === value ? "bg-white/15 text-white" : "hover:text-white"}`}>
                        {value === "total" ? text.sortTotal : `${text.sortGain} ${text.gainOf[period]}`}
                      </button>
                    ))}
                  </div>
                </div>
                <ol className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                  {(showAll ? tracks : tracks.slice(0, LIST_LIMIT)).map((track, index) => trackRow(track, index))}
                </ol>
                {!showAll && tracks.length > LIST_LIMIT && (
                  <button type="button" onClick={() => setShowAll(true)} className="tap-target mt-3 w-full rounded-full border border-white/10 py-2 text-sm font-bold text-purple-300 hover:bg-white/5">
                    {text.showAll(tracks.length)}
                  </button>
                )}
              </section>
            ) : (
              <ul className="mt-5 grid gap-4 md:grid-cols-2">{spotify.albums.map(albumCard)}</ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}
