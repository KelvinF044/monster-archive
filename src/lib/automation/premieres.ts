import { blankEvent, type EventFields } from "../admin/schedule/model.ts";
import { slugify } from "../admin/news/model.ts";

/** A new video of the group's own channel, as the discovery run saw it. */
export type OfficialVideo = {
  videoId: string;
  title: string;
  thumbnailUrl: string | null;
  premiereAt: string | null;
  live: boolean;
  /** Set when a premiere already known changed its time. */
  previousPremiereAt?: string;
};

export const watchUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;

const MUSIC_VIDEO = /\bM\/?V\b|music video|뮤직비디오/i;
const NOT_THE_VIDEO = /teaser|making|behind|reaction|sketch|trailer|highlight|티저/i;

/** The premiere of a music video is the release itself (comeback reminders use this category). */
export const isMusicVideoPremiere = (video: Pick<OfficialVideo, "title" | "live">) =>
  !video.live && MUSIC_VIDEO.test(video.title) && !NOT_THE_VIDEO.test(video.title);

const SEOUL = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});

/** Agenda draft for a scheduled premiere, with the time YouTube shows. An editor reviews it before publishing. */
export function premiereEvent(video: OfficialVideo & { premiereAt: string }): EventFields {
  const [day, clock] = SEOUL.format(new Date(video.premiereAt)).split(" ");
  const title = video.title.slice(0, 160);
  return {
    ...blankEvent(),
    slug: [slugify(title).slice(0, 80), "youtube", slugify(video.videoId)].filter(Boolean).join("-").replace(/-+/g, "-"),
    category: isMusicVideoPremiere(video) ? "release" : video.live ? "broadcast" : "promotion",
    title_pt: `${video.live ? "Ao vivo no YouTube" : "Estreia no YouTube"}: ${title}`,
    title_en: `${video.live ? "YouTube live" : "YouTube premiere"}: ${title}`,
    official_event_url: watchUrl(video.videoId),
    starts_on: day, start_time: clock, time_kind: "timed", timezone: "Asia/Seoul",
  };
}
