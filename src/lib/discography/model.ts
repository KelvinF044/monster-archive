import { RELEASES, SONGS, type Release, type Song, type Text, type Track } from "./content.ts";
import { titleKey } from "./format.ts";
import { handCount, type HandCount } from "../charts/by-hand.ts";
import { milestoneOf, pacePerDay, type Milestone } from "../milestones/model.ts";

export const releaseBySlug = (slug: string) => RELEASES.find((release) => release.slug === slug) ?? null;
export const songBySlug = (slug: string) => SONGS.find((song) => song.slug === slug) ?? null;

export type Appearance = { release: Release; track: Track; number: number };

/** Every recording of a song, in release order. */
export function appearances(songSlug: string): Appearance[] {
  return RELEASES.flatMap((release) => release.tracks.flatMap((track, index) => track.songs.includes(songSlug) ? [{ release, track, number: index + 1 }] : []));
}

/** Id of the plays of a recording in the streams. */
const countId = (track: Track) => track.spotifyId ?? track.handCountId;
const playsOf = (track: Track, streams: Record<string, number>) => streams[countId(track) ?? ""] || null;

export type Recording = { id: string; title: string; releaseTitle: string; live: boolean; total: number };

/** Spotify plays of each recording of a song. The same recording on a single and on an album counts once. */
export function songStreams(songSlug: string, streams: Record<string, number>): { total: number; recordings: Recording[] } {
  const found = new Map<string, Recording>();
  for (const { release, track } of appearances(songSlug)) {
    const id = countId(track), total = playsOf(track, streams);
    if (!id || !total) continue;
    // Later releases win, so a single that joined an album is shown under the album.
    found.set(id, { id, title: track.title, releaseTitle: release.title, live: release.kind === "live", total });
  }
  const recordings = [...found.values()].sort((a, b) => b.total - a.total);
  return { total: recordings.reduce((sum, item) => sum + item.total, 0), recordings };
}

/** A studio recording that is out but has no play count, so the total of the song is lower than the real one. */
export function uncounted(songSlug: string, streams: Streams): Pick<Release, "title" | "label" | "date"> | null {
  if (!streams.readOn || !songStreams(songSlug, streams.byTrack).total) return null;
  const missing = appearances(songSlug).find(({ release, track }) =>
    release.kind !== "live" && release.date <= streams.readOn! && !playsOf(track, streams.byTrack));
  return missing ? { title: missing.track.title, label: missing.release.label, date: missing.release.date } : null;
}

/** The recording of a song whose plays were read by hand, to say where that part of the total comes from. */
export function handCountOf(songSlug: string, streams: Streams): HandCount | null {
  return songStreams(songSlug, streams.byTrack).recordings.map(({ id }) => handCount(id)).find((count) => count !== undefined) ?? null;
}

export type Streams = {
  byTrack: Record<string, number>;
  /** Plays gained on the latest day, and the totals of about a week before it. */
  daily: Record<string, number>; weekAgo: Record<string, number>; weekDays: number;
  readOn: string | null;
};
export const NO_STREAMS: Streams = { byTrack: {}, daily: {}, weekAgo: {}, weekDays: 7, readOn: null };

/** Next round number for the plays of a song, all its recordings together. */
export function songMilestone(songSlug: string, streams: Streams): Milestone | null {
  if (!streams.readOn) return null;
  const { total, recordings } = songStreams(songSlug, streams.byTrack);
  // Each recording has its own pace, so one that came out this week does not count its whole total as a gain.
  // A count read by hand does not move by itself: without its pace, there is no date to forecast.
  const pace = recordings.some(({ id }) => handCount(id)) ? null : recordings.reduce((sum, { id, total: now }) => {
    const before = streams.weekAgo[id];
    return sum + (pacePerDay({ day: streams.daily[id] ?? null, week: before === undefined ? null : now - before }, streams.weekDays) ?? 0);
  }, 0);
  return milestoneOf(total, pace, streams.readOn);
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** True when a video title names the song. Names in capitals must be in capitals, so "a dream" is not DREAM. */
export function mentionsSong(videoTitle: string, song: Pick<Song, "title" | "videoName" | "videoNot">): boolean {
  if (/\bTOUR\b/i.test(videoTitle) || song.videoNot?.test(videoTitle)) return false;
  const name = song.videoName ?? song.title;
  const flags = name === name.toUpperCase() ? "u" : "iu";
  return new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![A-Za-z0-9])`, flags).test(videoTitle);
}

export type SongClip = { id: string; title: string; href: string; youtubeId: string; thumbnail: string | null; date: string | null; collection: string };

const STAGES = new Set(["music-show-stages", "live-events", "awards"]);

/** The archive's videos of a song: M/V first, then stages, then everything else about it. Newest first inside each group. */
export function songClips(song: Song, clips: SongClip[]): { mv: SongClip[]; stages: SongClip[]; extras: SongClip[] } {
  const mine = clips.filter((clip) => mentionsSong(clip.title, song)).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  return {
    mv: mine.filter((clip) => clip.collection === "music-videos"),
    stages: mine.filter((clip) => STAGES.has(clip.collection)),
    extras: mine.filter((clip) => clip.collection !== "music-videos" && !STAGES.has(clip.collection)),
  };
}

/** The song an official M/V belongs to, for the link on the video page. */
export function songOfVideo(videoTitle: string): Song | null {
  const matches = SONGS.filter((song) => mentionsSong(videoTitle, song));
  return matches.length === 1 ? matches[0] : null;
}

type AwardLike = { kind: string; work: string | null; category: string | null };

/** Trophies name only the work, and "DRIP" is both a song and an album: music shows and streaming go to the song, sales go to the album. */
export function awardTarget(award: AwardLike): { type: "song" | "release"; slug: string } | null {
  if (!award.work) return null;
  const key = titleKey(award.work);
  const song = SONGS.find((item) => titleKey(item.title) === key);
  const album = RELEASES.find((item) => titleKey(item.title) === key && (item.kind === "album" || item.kind === "mini"));
  const aboutSong = award.kind === "music_show" || /stream|song/i.test(award.category ?? "");
  if (song && (aboutSong || !album)) return { type: "song", slug: song.slug };
  return album ? { type: "release", slug: album.slug } : null;
}

export const awardsOf = <T extends AwardLike>(awards: T[], type: "song" | "release", slug: string): T[] =>
  awards.filter((award) => { const target = awardTarget(award); return target?.type === type && target.slug === slug; });

export type ReleaseCardData = Pick<Release, "slug" | "title" | "label" | "kind" | "market" | "date" | "videoId" | "accent"> & { trackCount: number };
export type SongRow = { slug: string; title: string; total: number; partial: boolean; accent: string; firstDate: string; firstTitle: string };

export const releaseCard = ({ slug, title, label, kind, market, date, videoId, accent, tracks }: Release): ReleaseCardData =>
  ({ slug, title, label, kind, market, date, videoId, accent, trackCount: tracks.length });

export const songRow = (song: Song, streams: Streams): SongRow => {
  const first = appearances(song.slug)[0].release;
  return { slug: song.slug, title: song.title, total: songStreams(song.slug, streams.byTrack).total, partial: uncounted(song.slug, streams) !== null, accent: first.accent, firstDate: first.date, firstTitle: first.title };
};

export type TrackRow = Pick<Track, "title" | "length" | "isTitle" | "block"> & {
  songs: { slug: string; title: string }[]; plays: number | null; credits: Song["credits"] | null;
};

/** The tracks of a release ready for the page, with the credits of that recording. */
export function trackRows(release: Release, streams: Record<string, number>): TrackRow[] {
  return release.tracks.map((track) => {
    const songs = track.songs.flatMap((slug) => songBySlug(slug) ?? []);
    const credits = release.kind !== "live" && songs.length === 1 && songs[0].credits
      ? { ...songs[0].credits, ...(track.arrangement ? { arrangement: track.arrangement } : {}) } : null;
    return {
      title: track.title, length: track.length, isTitle: track.isTitle, block: track.block, credits,
      songs: songs.map(({ slug, title }) => ({ slug, title })), plays: playsOf(track, streams),
    };
  });
}

export type VersionRow = { releaseSlug: string; releaseTitle: string; label: Text; date: string; title: string; length?: string; live: boolean; plays: number | null };

export const versionRows = (songSlug: string, streams: Record<string, number>): VersionRow[] =>
  appearances(songSlug).map(({ release, track }) => ({
    releaseSlug: release.slug, releaseTitle: release.title, label: release.label, date: release.date, title: track.title, length: track.length,
    live: release.kind === "live", plays: playsOf(track, streams),
  }));

/** Where to listen: the original recording on Spotify and a release that has it on Apple Music. */
export function listenLinks(songSlug: string): Release["links"] {
  const studio = appearances(songSlug).filter(({ release }) => release.kind !== "live");
  // BATTER UP's first recording has no known Spotify address, so the Korean version of the album comes first.
  const spotify = [...studio].sort((a, b) => Number(a.release.market === "jp") - Number(b.release.market === "jp")).find(({ track }) => track.spotifyId)?.track.spotifyId;
  const apple = studio.flatMap(({ release }) => release.links).find((link) => link.name === "Apple Music");
  return [...(spotify ? [{ name: "Spotify", url: `https://open.spotify.com/track/${spotify}` }] : []), ...(apple ? [apple] : [])];
}

export type MusicMatch = { kind: "song" | "release"; slug: string; title: string; date: string; videoId: string | null };

/** Songs and releases for the site search. A single with the same name as its song shows only the song. */
export function searchMusic(term: string, limit = 5): MusicMatch[] {
  const plain = term.toLowerCase().trim();
  const key = titleKey(plain);
  const matches = (title: string) => title.toLowerCase().includes(plain) || (key.length > 1 && titleKey(title).includes(key));
  const songs = SONGS.filter((song) => matches(song.title)).map((song): MusicMatch => {
    const first = appearances(song.slug)[0].release;
    // The picture of a release is the M/V of its title track: only that song may use it.
    const ownVideo = first.tracks.length === 1 || titleKey(first.title) === titleKey(song.title);
    return { kind: "song", slug: song.slug, title: song.title, date: first.date, videoId: ownVideo ? first.videoId ?? null : null };
  });
  const releases = RELEASES.filter((release) => release.kind !== "single" && matches(release.title))
    .map((release): MusicMatch => ({ kind: "release", slug: release.slug, title: release.title, date: release.date, videoId: release.kind === "live" ? null : release.videoId ?? null }));
  return [...songs.slice(0, limit), ...releases.slice(0, 3)];
}
