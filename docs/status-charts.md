# Status > Charts

Public page with BABYMONSTER's numbers (`/status/charts`) and the future Trophy Room (`/status/trophies`).

## Spotify (kworb.net)

- Spotify's own API has no stream counts, so the numbers come from kworb.net, an unofficial fan site (credited on the page; its robots.txt allows all paths).
- Pages read: the artist songs page, the artist albums page and the monthly listeners list (`src/lib/charts/kworb.ts`).
- Schedule: Vercel cron at 12:00 UTC (9h Brasília) plus `.github/workflows/spotify-charts.yml` every 30 minutes until 23h30 Brasília. Once a new kworb day ("Last updated" date) is saved, later calls of the same day return `skipped` without fetching. `waiting` means kworb still shows a day we already have.
- If kworb is down or changes its layout, the page keeps the last numbers and `/admin/sources` shows the failure (alert after 3 days without a new day).
- Album of each song: kworb does not say it. New songs get a suggested album when the album total grows by exactly the streams of the new song; the administrator confirms in `/admin/charts`. Only confirmed albums are shown; the rest are listed as "Singles and others".

## YouTube (history being collected)

- The daily refresh cron (08:00 UTC) saves the views of every published video (`watch_video_daily_views`) and the official channel's subscribers/views (`youtube_channel_daily`). Not public yet.
- YouTube API policy: public statistics may be kept for 30 days. After accepting the "Analytics & Reporting" amendment (Section 5 of the YouTube API Services form), set `YOUTUBE_STATS_RETENTION_DAYS` (up to 1095) to keep more.
- Subscriber counts from the API are rounded to 3 significant figures.
