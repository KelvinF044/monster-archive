# Special dates and big marks

## Seasonal themes

- `src/lib/season.ts` holds the calendar: one window (month and day, Brasília time) per theme, repeated every year. A theme's id carries its year (`new-year-2027`), so a choice made this year does not hide the next edition.
- `SeasonProvider` sets `data-season` on the page and loads the theme's effects as a separate download, after the page is ready. `/admin` and `/games` never get a theme.
- A fan can switch the effects off or close the Home card. Both are cookies, so the server already draws the page right.
- Member birthdays have their own automatic theme in `BirthdayTheme.tsx`.

To add a theme:

1. Add its window to `WINDOWS` in `season.ts` and a test to `tests/season.test.mjs`.
2. Write `<Name>Effects.tsx` and `<Name>Card.tsx` in `src/components/season/` (use `CardFrame`) and add them to the maps in `SeasonProvider.tsx`, `SeasonCard.tsx` and `SeasonToggle.tsx`.
3. Style it in `globals.css` under `[data-season="<name>"]`: only `transform` and `opacity` move, nothing catches clicks, and reduced motion hides it.
4. Draw `public/icons/icon-<name>.svg` and `icon-<name>-64.png` for the browser tab.

Outside production, `?season=<name>` pins a theme, `?season=new-year-midnight` plays the turn of the year 20 seconds after the page opens, `?season=off` hides themes and `?season=auto` follows the date again.

The big New Year show plays at the turn of the year on any page and, until the theme ends, on the first visit of each day to the Home in each browser (`src/lib/design/new-year.ts`).

## Big marks on the Home

`src/lib/home/highlight.ts` holds the mark being celebrated: a full-screen opening shown once per device (`HighlightIntro`) and a card with the songs (`HomeHighlight`), both until `to`. For the next mark, change the id, the dates, the numbers and the texts of the two components.

## Plays that kworb does not list

kworb.net leaves out the original BATTER UP. Its plays are read by a person on ChartMasters and kept in `src/lib/charts/by-hand.ts`; Charts, the discography and the song page add them and say so. Update `total` and `readOn` together. ChartMasters refuses automated reading.
