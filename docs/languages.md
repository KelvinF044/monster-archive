# Languages

Portuguese and English are written by hand and always come together: `t("Português", "English")`.
Korean and Japanese are in **beta** and are found by the **English** text. Without a translation the English text shows.

`Lang` is the visitor's language (`en`, `pt-BR`, `ko`, `ja`). `Locale` stays `en` or `pt-BR`, and is `en` for Korean and Japanese.

## Addresses

English has no prefix (`/members`) and the others do: `/pt/members`, `/ko/members`, `/ja/members`. The pages live in `src/app` without the prefix.

- `src/lib/i18n/paths.ts` has the rules. `SECTIONS` lists the sections with one address per language; account, admin, API, files and games have a single address and follow the saved choice (the Daily Archive keeps its progress in cookies of `/games/daily-archive`). A new section goes in that list (`tests/language-addresses.test.mjs` fails otherwise).
- `src/proxy.ts` reads the prefix and opens the page in that language. An address without prefix opens in the language **saved** before, never in a guessed one. Old `?lang=ko` links go to `/ko`.
- Write links without prefix, with `SiteLink`, `useSitePath()` and `useSiteRouter()` (instead of `next/link`, `usePathname()` and `useRouter()`). On the server: `redirect(await redirectPath("/members"))`.
- `pageMetadata()` and `sitemap.ts` tell search engines the address of each language. A page that is not translated passes `languages`, like the show guide (English and Portuguese).
- A visitor whose browser asks for another language of the site sees a small card, once per browser (`LanguageHint`, rules in `src/lib/i18n/hint.ts`). The site never changes by itself.
- Changing the language on a page only swaps the address and the texts; the page stays open.

## Texts of the site (menus, buttons, fixed pages)

- `useLanguage()` in client components, `await getTranslate()` in server components.
- Values go in braces: `t("{count} vídeos", "{count} videos", { count })`.
- Translations: `src/lib/i18n/tables/ko.ts` and `ja.ts`. `node scripts/i18n-texts.mjs` lists what is missing and `--unused` what is left over; `tests/i18n.test.mjs` fails while something is missing.
- Story cards (`src/components/story`) have their texts of the four languages in `texts.ts`, outside the tables. Korean and Japanese letters come from extra fonts loaded in `faces.ts`. The Daily Archive card is only in Portuguese and English.
- Never translated: names of members, group and company, songs, albums, eras, video titles, and the admin. The São Paulo show guide shows in English.

## Texts of the database (news, events, trophies, votes, video collections)

- `content_translations` keeps one translation per English text (`src/lib/translations`). `missing_translations()` lists the published texts without one.
- They are translated right after the admin publishes, and by the hourly discovery job, with Gemini Flash-Lite through the AI Gateway (a fraction of a cent per article). `CONTENT_TRANSLATION_ENABLED=false` turns it off.
- `translationProblems()` refuses a translation with a missing name or song, a different number or date, the wrong language or a missing part. English keeps showing and the job tries again, 3 times in all.
- News and event pages show the "Automatic translation" seal until every text is marked as reviewed in **Admin > Translations**, where visitors' reports also arrive (`report_translation()`, limited to 40 per hour).
