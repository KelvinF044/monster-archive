"use client";

import Link from "@/components/SiteLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import NextMilestones, { type MilestoneItem } from "@/components/milestones/NextMilestones";
import type { ChartTrack, Gains, Period, SpotifyCharts } from "@/lib/charts/data";
import type { ChartMv, YouTubeCharts } from "@/lib/charts/youtube";
import { milestoneOf, pacePerDay, passedThisWeek } from "@/lib/milestones/model";
import type { Translate } from "@/lib/i18n/translate";
import HandCountNote from "./HandCountNote";
import Icon from "@/components/Icon";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";

const copy = {
  "pt-BR": {
    label: "MONSTER ARCHIVE / STATUS",
    title: "Charts",
    intro: "Os números do BABYMONSTER no Spotify e no YouTube, atualizados todo dia.",
    dataFrom: (date: string) => `Dados de ${date}`,
    liveHourly: "Atualizado a cada hora",
    listeners: "Ouvintes mensais",
    totalStreams: "Streams totais",
    dailyStreams: "Streams no dia",
    tracks: "Faixas",
    subscribers: "Inscritos",
    channelViews: "Views do canal",
    mvViews: "Views dos MVs",
    videos: "Vídeos no canal",
    rank: (rank: number) => `#${rank} no mundo em ouvintes`,
    platform: "Plataforma",
    periods: { day: "Dia", week: "Semana", month: "Mês", year: "Ano" } as Record<Period, string>,
    periodLabel: "Período",
    gainOf: { day: "no dia", week: "na semana", month: "no mês", year: "no ano" } as Record<Period, string>,
    collecting: (since: string | null) => since ? `Ainda juntando histórico para este período (coletando desde ${since}). Enquanto isso, aparece "—".` : 'Ainda juntando histórico para este período. Enquanto isso, aparece "—".',
    songs: "Músicas",
    mvs: "MVs",
    albums: "Álbuns",
    sortBy: "Ordenar por",
    sortTotal: "Total",
    sortGain: (period: string) => `Ganho ${period}`,
    all: "Todos",
    others: "Singles e outras",
    total: "Total",
    change: "Variação",
    showTracks: (count: number, kind: string) => `Ver ${count} ${kind}`,
    hide: "Esconder",
    noTracks: "As faixas deste álbum ainda estão sendo conferidas.",
    vsYesterday: "vs. dia anterior",
    emptySpotify: "Os números do Spotify ainda não foram carregados. Volte mais tarde.",
    emptyYouTube: "Os números do YouTube não puderam ser carregados agora. Volte mais tarde.",
    trophies: "Sala de Troféus",
    last30: "Streams por dia, últimos 30 dias",
    showAll: (count: number) => `Mostrar todos (${count})`,
    sources: "Fontes",
    spotifySource: (date: string) => `Spotify: dados de ${date}, do kworb.net (site de fãs, não oficial). O Spotify não divulga streams pela sua API.`,
    youtubeSource: "YouTube: API oficial do YouTube, atualizada a cada hora. Os ganhos são calculados por nós a partir de uma foto diária das views. O YouTube arredonda o número de inscritos.",
    tracksWord: "faixas",
    mvsWord: "MVs",
    watch: "Assistir",
  },
  en: {
    label: "MONSTER ARCHIVE / STATUS",
    title: "Charts",
    intro: "BABYMONSTER's numbers on Spotify and YouTube, updated every day.",
    dataFrom: (date: string) => `Data from ${date}`,
    liveHourly: "Updated every hour",
    listeners: "Monthly listeners",
    totalStreams: "Total streams",
    dailyStreams: "Daily streams",
    tracks: "Tracks",
    subscribers: "Subscribers",
    channelViews: "Channel views",
    mvViews: "M/V views",
    videos: "Channel videos",
    rank: (rank: number) => `#${rank} worldwide by listeners`,
    platform: "Platform",
    periods: { day: "Day", week: "Week", month: "Month", year: "Year" } as Record<Period, string>,
    periodLabel: "Period",
    gainOf: { day: "today", week: "this week", month: "this month", year: "this year" } as Record<Period, string>,
    collecting: (since: string | null) => since ? `Still building history for this period (collecting since ${since}). Meanwhile it shows "—".` : 'Still building history for this period. Meanwhile it shows "—".',
    songs: "Songs",
    mvs: "M/Vs",
    albums: "Albums",
    sortBy: "Sort by",
    sortTotal: "Total",
    sortGain: (period: string) => `Gain ${period}`,
    all: "All",
    others: "Singles and others",
    total: "Total",
    change: "Change",
    showTracks: (count: number, kind: string) => `Show ${count} ${kind}`,
    hide: "Hide",
    noTracks: "The tracks of this album are still being checked.",
    vsYesterday: "vs. previous day",
    emptySpotify: "Spotify numbers have not been loaded yet. Please come back later.",
    emptyYouTube: "YouTube numbers could not be loaded right now. Please come back later.",
    trophies: "Trophy Room",
    last30: "Daily streams, last 30 days",
    showAll: (count: number) => `Show all (${count})`,
    sources: "Sources",
    spotifySource: (date: string) => `Spotify: data from ${date}, from kworb.net (unofficial fan site). Spotify does not share stream counts through its API.`,
    youtubeSource: "YouTube: official YouTube API, refreshed every hour. Gains are calculated by us from a daily snapshot of the views. YouTube rounds subscriber counts.",
    tracksWord: "tracks",
    mvsWord: "M/Vs",
    watch: "Watch",
  },
};

type Text = (typeof copy)["en"];
type Platform = "spotify" | "youtube";
type Row = { id: string; group: string; title: string; subtitle: string; color: string; total: number | null; gains: Gains; dailyChange?: number | null; thumb?: string; href?: string };
type Group = { id: string; title: string; color: string; total: number | null; gains: Gains; dailyChange: number | null; rows: Row[] };

const LIST_LIMIT = 20;
const PERIODS: Period[] = ["day", "week", "month", "year"];

function formatDate(date: string, t: Translate) {
  return new Intl.DateTimeFormat(t.tag, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
}

function useNumbers() {
  const { t } = useLanguage();
  return useMemo(() => {
    const tag = t.tag;
    const full = new Intl.NumberFormat(tag);
    const compact = new Intl.NumberFormat(tag, { notation: "compact", maximumFractionDigits: 2 });
    const signed = (value: number | null | undefined) => value == null ? "—" : `${value > 0 ? "+" : value < 0 ? "−" : ""}${full.format(Math.abs(value))}`;
    return { full: (value: number | null) => value === null ? "—" : full.format(value), compact: (value: number | null) => value === null ? "—" : compact.format(value), signed };
  }, [t]);
}

const changeClass = (value: number | null | undefined) => value == null || value === 0 ? "text-zinc-400" : value > 0 ? "text-emerald-300" : "text-rose-300";
const sumGains = (rows: { gains: Gains }[]): Gains => {
  const sum = (key: Period) => rows.length && rows.every((row) => row.gains[key] !== null) ? rows.reduce((total, row) => total + (row.gains[key] ?? 0), 0) : null;
  return { day: sum("day"), week: sum("week"), month: sum("month"), year: sum("year") };
};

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
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-400">{label}</p>
      <p className="mt-1 font-display text-2xl leading-none tracking-wide text-white sm:text-3xl">{value}</p>
      {sub ? <p className={`mt-1 text-xs font-bold tabular-nums ${subClass ?? "text-zinc-400"}`}>{sub}</p> : null}
    </div>
  );
}

function Card({ title, dot, note, children }: { title: string; dot: string; note?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="w-[85%] shrink-0 snap-start rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:w-auto">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className={`h-3 w-3 ${dot}`} />
        <h2 className="text-lg font-black">{title}</h2>
        {note ? <span className="ml-auto text-[11px] text-zinc-400">{note}</span> : null}
      </div>
      {children}
    </section>
  );
}

export default function ChartsView({ spotify, youtube }: { spotify: SpotifyCharts | null; youtube: YouTubeCharts | null }) {
  const { locale, t } = useLanguage();
  const text: Text = t.all(copy[locale]);
  const n = useNumbers();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const platform: Platform = params.get("plataforma") === "youtube" ? "youtube" : "spotify";
  const period = (PERIODS.includes(params.get("periodo") as Period) ? params.get("periodo") : "day") as Period;
  const tab = params.get("aba") === "albuns" ? "albums" : "list";
  const sort = params.get("ordem") === "ganho" ? "gain" : "total";
  const groupFilter = params.get("album") ?? "all";
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  const setParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) { if (value === null) next.delete(key); else next.set(key, value); }
    const query = next.toString();
    setShowAll(false);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  // Rows and groups (albums / eras) of the selected platform.
  const { rows, groups } = useMemo(() => {
    if (platform === "spotify") {
      const albums = spotify?.albums ?? [];
      const albumTitle = new Map(albums.map((album) => [album.id, album.title]));
      const all: Row[] = (spotify?.tracks ?? []).map((track: ChartTrack) => ({
        id: track.id, group: track.albumId ?? "others", title: track.title, subtitle: track.albumId ? albumTitle.get(track.albumId) ?? "" : text.others,
        color: track.color, total: track.total, gains: track.gains, dailyChange: track.dailyChange,
      }));
      const groupList: Group[] = albums.map((album) => ({
        id: album.id, title: album.title, color: album.color, total: album.total, gains: album.gains, dailyChange: album.dailyChange,
        rows: all.filter((row) => row.group === album.id),
      }));
      return { rows: all, groups: groupList };
    }
    // MVs follow the same albums as Spotify: each MV is matched to the song
    // with the same name, and takes that song's (confirmed) album.
    const albums = spotify?.albums ?? [];
    const albumById = new Map(albums.map((album) => [album.id, album]));
    const songFor = songMatcher(spotify?.tracks ?? []);
    const all: Row[] = (youtube?.mvs ?? []).map((mv: ChartMv) => {
      const song = songFor(mv.title);
      const album = song?.albumId ? albumById.get(song.albumId) : undefined;
      return {
        id: mv.id, group: album?.id ?? "others", title: mv.title, subtitle: album?.title ?? text.others, color: album?.color ?? mv.color, total: mv.views, gains: mv.gains,
        thumb: `https://i.ytimg.com/vi/${mv.youtubeId}/mqdefault.jpg`, href: `https://www.youtube.com/watch?v=${mv.youtubeId}`,
      };
    });
    const groupList: Group[] = albums.map((album) => {
      const list = all.filter((row) => row.group === album.id);
      return {
        id: album.id, title: album.title, color: album.color, dailyChange: null, rows: list,
        total: list.length && list.every((row) => row.total !== null) ? list.reduce((sum, row) => sum + (row.total ?? 0), 0) : null,
        gains: sumGains(list),
      };
    }).filter((group) => group.rows.length > 0).sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
    return { rows: all, groups: groupList };
  }, [platform, spotify, youtube, text]);

  const forecast = platform === "spotify" || Boolean(youtube?.forecast);
  const milestones = useMemo<MilestoneItem[]>(() => {
    const readOn = platform === "spotify" ? spotify?.dataDate : youtube?.readOn;
    if (!readOn) return [];
    const videoPath = new Map((youtube?.mvs ?? []).map((mv) => [mv.id, `/watch/music-videos/${encodeURIComponent(mv.slug)}`]));
    return rows.flatMap((row) => {
      const milestone = milestoneOf(row.total, forecast ? pacePerDay(row.gains, platform === "spotify" ? spotify?.weekDays : undefined) : null, readOn);
      return milestone ? [{
        id: row.id, title: row.title, color: row.color, milestone,
        href: platform === "youtube" ? videoPath.get(row.id) : undefined,
        passed: forecast ? passedThisWeek(row.total, row.gains.week) : null,
      }] : [];
    });
  }, [platform, spotify, youtube, rows, forecast]);

  const filtered = useMemo(() => {
    const list = groupFilter === "all" ? rows : rows.filter((row) => row.group === groupFilter);
    return [...list].sort((a, b) => sort === "gain" ? (b.gains[period] ?? -1) - (a.gains[period] ?? -1) : (b.total ?? -1) - (a.total ?? -1));
  }, [rows, groupFilter, sort, period]);

  const periodHasData = rows.some((row) => row.gains[period] !== null);
  const historySince = platform === "spotify" ? spotify?.firstDate ?? null : youtube?.historySince ?? null;
  const chip = (active: boolean) => `chip tap-target cursor-pointer transition ${active ? "chip-violet" : "text-zinc-300 hover:bg-white/10"}`;
  const filterChips = [
    ...groups.map((group) => ({ id: group.id, title: group.title, color: group.color })),
    ...(rows.some((row) => row.group === "others") ? [{ id: "others", title: text.others, color: "" }] : []),
  ];

  const rowView = (row: Row, index: number, compact = false) => {
    const content = (
      <>
        <span className="w-6 shrink-0 text-right font-display text-lg text-zinc-400 tabular-nums">{index + 1}</span>
        {row.thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={row.thumb} alt="" loading="lazy" className="h-10 w-[71px] shrink-0 rounded-md object-cover" style={{ boxShadow: `0 0 0 1px ${row.color}` }} />
        ) : <span aria-hidden="true" className="h-9 w-1 shrink-0 rounded-full" style={{ background: row.color }} />}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-white">{row.title}</span>
          {!compact && <span className="block truncate text-[11px] text-zinc-400">{row.subtitle}</span>}
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-sm font-bold tabular-nums text-zinc-100">{n.full(row.total)}</span>
          <span className="block text-[11px] tabular-nums">
            <span className="text-emerald-300">{n.signed(row.gains[period])}</span>
            {period === "day" && row.dailyChange != null ? <span className={`ml-2 ${changeClass(row.dailyChange)}`}>({n.signed(row.dailyChange)})</span> : null}
          </span>
        </span>
      </>
    );
    return (
      <li key={row.id}>
        {row.href
          ? <a href={row.href} target="_blank" rel="noreferrer" aria-label={`${text.watch}: ${row.title}`} className="flex items-center gap-3 px-3 py-3 hover:bg-white/[0.04] sm:px-4">{content}</a>
          : <div className="flex items-center gap-3 px-3 py-3 sm:px-4">{content}</div>}
      </li>
    );
  };

  const groupCard = (group: Group) => {
    const expanded = open.has(group.id);
    const groupRows = [...group.rows].sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
    return (
      <li key={group.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]" style={{ "--accent": group.color } as CSSProperties}>
        <div className="h-1 w-full" style={{ background: group.color }} />
        <div className="p-4 sm:p-5">
          <p className="line-clamp-2 font-display text-2xl leading-tight tracking-wide text-white">{group.title}</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label={text.total} value={n.compact(group.total)} sub={n.full(group.total)} />
            <Stat label={text.gainOf[period]} value={n.compact(group.gains[period])} />
            {platform === "spotify"
              ? <Stat label={text.change} value={n.signed(group.dailyChange)} subClass={changeClass(group.dailyChange)} sub={text.vsYesterday} />
              : <Stat label={text.mvs} value={String(group.rows.length)} />}
          </div>
          {groupRows.length === 0 ? <p className="mt-4 text-xs text-zinc-400">{text.noTracks}</p> : (
            <button type="button" aria-expanded={expanded}
              onClick={() => setOpen((current) => { const next = new Set(current); if (next.has(group.id)) next.delete(group.id); else next.add(group.id); return next; })}
              className="tap-target mt-4 text-sm font-bold text-purple-300 hover:text-purple-200">
              {expanded ? text.hide : text.showTracks(groupRows.length, platform === "spotify" ? text.tracksWord : text.mvsWord)} <span aria-hidden="true">{expanded ? "↑" : "↓"}</span>
            </button>
          )}
        </div>
        {expanded && groupRows.length > 0 && <ol className="divide-y divide-white/5 border-t border-white/10">{groupRows.map((row, index) => rowView(row, index, true))}</ol>}
      </li>
    );
  };

  const channel = youtube?.channel ?? null;
  const gainSub = (gains: Gains | undefined) => gains && gains[period] !== null ? `${n.signed(gains[period])} ${text.gainOf[period]}` : undefined;
  const empty = platform === "spotify" ? !spotify : !youtube?.mvs.length;

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className={`mx-auto max-w-5xl px-4 pb-14 sm:px-6 ${PAGE_TOP}`}>
        <PageHeader eyebrow={text.label} title={text.title} intro={text.intro}
          action={<Link href="/status/trophies" className="chip text-zinc-300 hover:bg-white/10"><Icon name="trophy" />{text.trophies}</Link>} />

        {/* Overview of both platforms. */}
        <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0">
          <Card title="Spotify" dot="rounded-full bg-[#1ed760]" note={spotify ? text.dataFrom(formatDate(spotify.dataDate, t)) : undefined}>
            {spotify ? (
              <>
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">
                  <Stat label={text.listeners} value={n.compact(spotify.listeners?.value ?? null)} sub={spotify.listeners ? n.signed(spotify.listeners.dailyChange) : undefined} subClass={changeClass(spotify.listeners?.dailyChange)} />
                  <Stat label={text.totalStreams} value={n.compact(spotify.artist.total)} sub={period !== "day" ? gainSub(spotify.artist.gains) : n.full(spotify.artist.total)} subClass={period !== "day" ? "text-emerald-300" : undefined} />
                  <Stat label={text.dailyStreams} value={n.compact(spotify.artist.daily)} sub={spotify.artist.dailyChange !== null ? `${n.signed(spotify.artist.dailyChange)} ${text.vsYesterday}` : undefined} subClass={changeClass(spotify.artist.dailyChange)} />
                  <Stat label={text.tracks} value={String(spotify.artist.tracks)} />
                </div>
                {spotify.listeners?.rank ? <p className="mt-4 text-[11px] text-zinc-400">{text.rank(spotify.listeners.rank)}</p> : null}
                <div className="mt-3"><Sparkline values={spotify.artist.history} color="#1ed760" label={text.last30} /></div>
              </>
            ) : <p className="mt-4 text-sm text-zinc-400">{text.emptySpotify}</p>}
          </Card>
          <Card title="YouTube" dot="rounded-sm bg-[#ff0033]" note={channel ? text.liveHourly : undefined}>
            {channel || youtube?.mvViews ? (
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">
                <Stat label={text.subscribers} value={n.compact(channel?.subscribers ?? null)} />
                <Stat label={text.channelViews} value={n.compact(channel?.views ?? null)} sub={gainSub(channel?.gains.views)} subClass="text-emerald-300" />
                <Stat label={text.mvViews} value={n.compact(youtube?.mvViews ?? null)} sub={gainSub(youtube?.mvGains)} subClass="text-emerald-300" />
                <Stat label={text.videos} value={channel?.videos != null ? String(channel.videos) : "—"} />
              </div>
            ) : <p className="mt-4 text-sm text-zinc-400">{text.emptyYouTube}</p>}
          </Card>
        </div>

        {/* Platform, then period, then the list or the albums. */}
        <div role="group" aria-label={text.platform} className="mt-10 inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
          {(["spotify", "youtube"] as const).map((value) => (
            <button key={value} type="button" aria-pressed={platform === value}
              onClick={() => setParams({ plataforma: value === "youtube" ? "youtube" : null, album: null })}
              className={`tap-target flex items-center gap-2 rounded-full px-5 py-1.5 text-sm font-bold transition ${platform === value ? "bg-white/15 text-white" : "text-zinc-400 hover:text-white"}`}>
              <span aria-hidden="true" className={`h-2.5 w-2.5 ${value === "spotify" ? "rounded-full bg-[#1ed760]" : "rounded-sm bg-[#ff0033]"}`} />
              {value === "spotify" ? "Spotify" : "YouTube"}
            </button>
          ))}
        </div>

        <NextMilestones items={milestones} unit={platform === "spotify" ? "streams" : "views"} forecast={forecast} t={t} />

        <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label={text.periodLabel}>
          {PERIODS.map((value) => (
            <button key={value} type="button" aria-pressed={period === value} className={chip(period === value)} onClick={() => setParams({ periodo: value === "day" ? null : value })}>{text.periods[value]}</button>
          ))}
        </div>
        {!empty && !periodHasData && <p className="mt-3 text-xs text-zinc-400">{text.collecting(historySince ? formatDate(historySince, t) : null)}</p>}

        <div role="tablist" aria-label={text.title} className="mt-6 inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
          {(["list", "albums"] as const).map((value) => (
            <button key={value} role="tab" type="button" aria-selected={tab === value}
              onClick={() => setParams({ aba: value === "albums" ? "albuns" : null })}
              className={`tap-target rounded-full px-5 py-1.5 text-sm font-bold transition ${tab === value ? "bg-purple-500/30 text-white" : "text-zinc-400 hover:text-white"}`}>
              {value === "albums" ? text.albums : platform === "spotify" ? text.songs : text.mvs}
            </button>
          ))}
        </div>

        {empty ? (
          <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-zinc-400">{platform === "spotify" ? text.emptySpotify : text.emptyYouTube}</p>
        ) : tab === "list" ? (
          <section className="mt-5">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 scroll-px-4 md:mx-0 md:flex-wrap md:px-0">
              <button type="button" className={chip(groupFilter === "all")} onClick={() => setParams({ album: null })}>{text.all}</button>
              {filterChips.map((item) => (
                <button key={item.id} type="button" className={`${chip(groupFilter === item.id)} max-w-[14rem]`} onClick={() => setParams({ album: item.id })}>
                  {item.color ? <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.color }} /> : null}
                  <span className="truncate">{item.title}</span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-end gap-2 text-xs text-zinc-400">
              <span>{text.sortBy}</span>
              <div className="inline-flex rounded-full border border-white/10 p-0.5">
                {(["total", "gain"] as const).map((value) => (
                  <button key={value} type="button" aria-pressed={sort === value} onClick={() => setParams({ ordem: value === "gain" ? "ganho" : null })}
                    className={`rounded-full px-3 py-1 font-bold ${sort === value ? "bg-white/15 text-white" : "hover:text-white"}`}>
                    {value === "total" ? text.sortTotal : text.sortGain(text.gainOf[period])}
                  </button>
                ))}
              </div>
            </div>
            <ol className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
              {(showAll ? filtered : filtered.slice(0, LIST_LIMIT)).map((row, index) => rowView(row, index))}
            </ol>
            {!showAll && filtered.length > LIST_LIMIT && (
              <button type="button" onClick={() => setShowAll(true)} className="tap-target mt-3 w-full rounded-full border border-white/10 py-2 text-sm font-bold text-purple-300 hover:bg-white/5">
                {text.showAll(filtered.length)}
              </button>
            )}
          </section>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">{groups.map(groupCard)}</ul>
        )}

        <div className="mt-14 border-t border-white/10 pt-5 text-xs leading-5 text-zinc-400">
          <p className="font-bold uppercase tracking-[0.18em] text-zinc-400">{text.sources}</p>
          {spotify ? <p className="mt-2">{text.spotifySource(formatDate(spotify.dataDate, t))}<HandCountNote counts={spotify.byHand} t={t} /></p> : null}
          <p className="mt-1">{text.youtubeSource}</p>
        </div>
      </div>
    </main>
  );
}

const songKey = (value: string) => value.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();

/**
 * Finds the Spotify song of an MV by name ("DREAM (PRE-DEBUT SONG)" -> DREAM,
 * "춤 (CHOOM)" -> CHOOM, "BATTER UP" -> "BATTER UP (7 ver.)"). A version that
 * is on an album wins over a single: exact names first, then versions compared
 * without "(...)" and " - ..." (most streamed first).
 */
function songMatcher(tracks: ChartTrack[]) {
  const base = (value: string) => songKey(value.replace(/\s*\([^)]*\)/g, "").replace(/\s+-\s?.*$/, ""));
  const exact = new Map<string, ChartTrack>();
  const loose = new Map<string, ChartTrack[]>();
  for (const track of tracks) {
    if (!exact.has(songKey(track.title))) exact.set(songKey(track.title), track);
    const key = base(track.title);
    if (key) loose.set(key, [...(loose.get(key) ?? []), track]);
  }
  const best = (list: ChartTrack[] | undefined) => list?.slice().sort((a, b) => Number(Boolean(b.albumId)) - Number(Boolean(a.albumId)) || b.total - a.total)[0];
  return (title: string) => {
    const inner = title.match(/\(([^)]*)\)/)?.[1] ?? "";
    let single: ChartTrack | undefined;
    for (const key of [songKey(title), base(title), songKey(inner)].filter(Boolean)) {
      const found = exact.get(key);
      if (found?.albumId) return found;
      single ??= found;
    }
    // A song released as a single that is also on an album (Stuck In The
    // Middle -> "(7 ver.)" on BABYMONS7ER) goes with the album version.
    for (const key of [base(title), songKey(inner)].filter(Boolean)) {
      const found = best(loose.get(key));
      if (found?.albumId) return found;
      single ??= found;
    }
    return single;
  };
}
