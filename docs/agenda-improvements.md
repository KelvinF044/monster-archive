# Agenda improvements

This follow-up adds discovery from other official sources, bulk editorial actions
and recurring member birthdays. It uses the existing schedule, member profiles,
editorial source registry and role checks.

## Discovery and editorial review

- SBS discovery queries the broadcaster's public BABYMONSTER search. The
  December 2026 lineup is an example of a source that can identify the
  performance date independently of the YG calendar.
- Register other broadcaster, organizer or group sources in Editorial.
  In Events, choose Registered official source and supply an official
  announcement URL or use the registered RSS/Atom feed. Structured event
  entries that name BABYMONSTER can prefill a draft. Announcements that need
  interpretation can be opened for individual review.
- Search past six months to review available historical results. YG reads the
  corresponding calendar months. Other providers can only return items still
  available in their calendars or feeds.
- The import action creates drafts and attaches their reference sources in the
  same transaction per item. Editors who have verified the sources for the
  whole selection can mark those links as official confirmation in the import.
  Already imported slugs are preserved. An editor can also mark a reference
  as official confirmation in the event editor.
- Select draft or in-review events in the admin list and approve the eligible
  selection once. A failed item retains its original state. Publishing
  approved events requires a separate confirmation. The result lists items that
  need further attention. Database workflow triggers verify eligibility.

## Birthdays

The agenda and calendar derive recurring dates from the seven profiles. In
public routes the celebration theme switches on the member's birthday in
Seoul and expires at the next midnight there. The Home links to the member
profile during the celebration. Account theme settings are independent.

## Deploy and verify

1. Apply `20261130161500_agenda_batch.sql` to the Supabase project for the
   target environment before using the batch actions.
2. In the protected Preview, search SBS and confirm 25 December 2026 at KINTEX
   appears with its time unannounced. Test a second registered official source.
3. Test historical import, duplicate import, approval with and without
   official evidence, and separate publication. Test the PT-BR and English
   selectors with selections still active.
4. Verify April contains AHYEON DAY and ASA DAY, then test the Seoul midnight
   boundaries and the theme on the public routes.

## Production release

The migration was applied to the production Supabase project on 2026-11-30.
[PR #17](https://github.com/KelvinF044/monster-archive/pull/17) went live on
2026-11-30. The official site rendered the April calendar and upcoming
birthdays in PT-BR and English. The production schedule API required an
administrative session, and both batch functions were installed. Batch
workflow writes and the SBS search parser were tested before production.

## Public agenda and editorial links

The owner approved the release on 2026-11-30 after reviewing the Preview.
[PR #18](https://github.com/KelvinF044/monster-archive/pull/18) tracks the
release and its Vercel deployment.

- Home highlights the next event, with a category icon and color, days until
  the event, local venue information and the visitor's time when available.
- The agenda groups dates by month and consecutive concerts by tour. Calendar
  cells wrap event titles and use more compact cards when a date has multiple
  entries. Event time and location are available on the event page. Birthday
  cards use the site's current member photos.
- April 1 marks the recurring anniversary of BABYMONS7ER, the debut with all
  seven members. It appears alongside the member birthdays.
- On this day in the archive appears on Home when published events occurred
  on the same month and day in a prior year.
- In Events, the Related news section can link a news article to an existing
  event. Both public pages show the link when both records are published.

Before deploying to an environment, apply
`20261130181405_agenda_event_articles.sql` to its Supabase project. Preview
examples include already-public tour and Coachella dates copied to the test
database. Check Home, the December 2026 and April 2027 calendars, and the
event and news detail links in both languages. Verify that links involving
draft content stay private.

## YG Entertainment Japan media calendar

The Events admin source picker includes **YG Japan · Official media schedule**.
It reads MEDIA entries by month in Japan time for the upcoming search and the
existing six-month history search. The first night of the 2026 FNS Music
Festival and the December MTV special are examples. Entries include the
official announcement and a local date. The review editor can add a time
after checking the relevant program or performer schedule.

Register the YG Entertainment Japan official-group source in each Supabase
environment before testing import. Validate both languages, the current
search and the historical search in Preview before releasing to production.

## Fuji TV and all sources

**All sources** combines the integrated schedules with active official sources.
It reads each registered feed or attempts to extract event data from the
registered page. Sources that are unavailable are shown beside the results
from the other sources. A specific announcement URL remains available in
**Registered official source**.

**Fuji TV · TV listings (Japan)** queries up to seven days in each direction
using the broadcaster’s daily schedule. Episodes must name BABYMONSTER in
the listing. The program's airing window is recorded in the summary and
the segment time is left open for editorial review. The scope of the
six-month history search depends on each publisher's own archive.
