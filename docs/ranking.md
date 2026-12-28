# Fan rankings (kept for later)

Finished and tested, but **off** since 2026-12-28 at Kelvin's request: putting the members in order can start fights between fans, and RAMI is on hiatus. The pages are in `src/app/_ranking`, a private folder, so they have no address.

To turn it on: rename the folder to `src/app/ranking`, add `ranking` to `SECTIONS` (`src/lib/i18n/paths.ts`), `/ranking` to `ROOTS` (`src/lib/app/native.ts`) and to `HIDDEN_ON` (`InstallPrompt.tsx`), `/ranking`, `/ranking/members` and `/ranking/songs` to `sitemap.ts`, and a link in the games menu (`SiteHeader.tsx`).

- `/ranking/members` puts the seven members in order; `/ranking/songs` makes a top 5 from 5 to 12 chosen songs.
- `src/lib/ranking/sorter.ts` decides the duels and rebuilds everything from the answers, so "go back" drops the last one.
- `src/lib/ranking/items.ts` lists the members and songs. A new song of the discography enters by itself. It gets the M/V of a release with the same name; for the others add the YouTube id to `SONG_VIDEOS` (without it the song shows its color).
- `src/components/ranking/ranking-image.ts` (on `src/components/fan-image/poster.ts`) draws the image (post 1080x1350, story 1080x1920) in the browser: no server work, and nothing about the ranking is stored or sent.
- `PHOTO_FOCUS` says where the face is when it is far from the middle of the photo. Check it after changing a member's photo.
