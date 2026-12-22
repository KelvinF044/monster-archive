import { fromSection } from "./data.ts";
import { isHttps, pairLines, readSection, sectionToForm, toLines, type SectionForm, type ShowGuide } from "./model.ts";

/** The admin form of a guide: every list is a text area with one item per line. */
export type GuideForm = {
  id: string; titlePt: string; titleEn: string; introPt: string; introEn: string; venueName: string; address: string;
  doorsTime: string; showTime: string; checkedOn: string; sections: SectionForm[]; checklistPt: string; checklistEn: string;
  tourSongs: string; tourSongsNotePt: string; tourSongsNoteEn: string; tourSongsSourceUrl: string;
};

export function guideToForm(guide: ShowGuide): GuideForm {
  return {
    id: guide.id, titlePt: guide.titlePt, titleEn: guide.titleEn, introPt: guide.introPt ?? "", introEn: guide.introEn ?? "",
    venueName: guide.venueName, address: guide.address, doorsTime: guide.doorsTime ?? "", showTime: guide.showTime ?? "", checkedOn: guide.checkedOn,
    sections: guide.sections.map(sectionToForm),
    checklistPt: guide.checklist.map((item) => item.pt).join("\n"), checklistEn: guide.checklist.map((item) => item.en).join("\n"),
    tourSongs: guide.tourSongs.join("\n"), tourSongsNotePt: guide.tourSongsNotePt ?? "", tourSongsNoteEn: guide.tourSongsNoteEn ?? "",
    tourSongsSourceUrl: guide.tourSongsSourceUrl ?? "",
  };
}

export const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
/** Empty becomes null; too long becomes undefined (invalid). */
export const optionalText = (value: unknown, max: number) => { const clean = text(value); return clean.length > max ? undefined : clean || null; };
export const optionalUrl = (value: unknown) => { const clean = text(value); return clean ? (isHttps(clean) ? clean : undefined) : null; };
const isClock = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

const isSectionForm = (value: unknown): value is SectionForm =>
  typeof value === "object" && value !== null
  && ["icon", "tone", "titlePt", "titleEn", "itemsPt", "itemsEn", "sources"].every((key) => typeof (value as Record<string, unknown>)[key] === "string");

export function setlistLines(value: unknown): string[] | null {
  const lines = toLines(text(value));
  return lines.length <= 60 && lines.every((line) => line.length <= 160) ? lines : null;
}

/** The form as a database row, or the part that needs fixing. */
export function readGuide(input: Record<string, unknown>): { row: Record<string, unknown> } | { invalid: string } {
  const titlePt = text(input.titlePt), titleEn = text(input.titleEn), venue = text(input.venueName), address = text(input.address);
  const doors = text(input.doorsTime), show = text(input.showTime), checkedOn = text(input.checkedOn);
  const introPt = optionalText(input.introPt, 600), introEn = optionalText(input.introEn, 600);
  if (!titlePt || !titleEn || titlePt.length > 120 || titleEn.length > 120 || !venue || venue.length > 160 || !address || address.length > 300) return { invalid: "basics" };
  if (introPt === undefined || introEn === undefined || (doors && !isClock(doors)) || (show && !isClock(show)) || !isDay(checkedOn)) return { invalid: "basics" };

  const forms = Array.isArray(input.sections) ? input.sections : [];
  if (forms.length > 20) return { invalid: "sections" };
  const sections = [];
  for (const [index, form] of forms.entries()) {
    const section = isSectionForm(form) ? readSection(form) : null;
    if (!section) return { invalid: `section:${index + 1}` };
    sections.push(fromSection(section));
  }
  const checklist = pairLines(text(input.checklistPt), text(input.checklistEn));
  if (!checklist || checklist.length > 30 || checklist.some((item) => item.pt.length > 200 || item.en.length > 200)) return { invalid: "checklist" };
  const songs = setlistLines(input.tourSongs);
  const notePt = optionalText(input.tourSongsNotePt, 400), noteEn = optionalText(input.tourSongsNoteEn, 400), songsUrl = optionalUrl(input.tourSongsSourceUrl);
  if (!songs || notePt === undefined || noteEn === undefined || songsUrl === undefined) return { invalid: "songs" };

  return {
    row: {
      title_pt: titlePt, title_en: titleEn, intro_pt: introPt, intro_en: introEn, venue_name: venue, address,
      doors_time: doors || null, show_time: show || null, sections, checklist,
      tour_songs: songs, tour_songs_note_pt: notePt, tour_songs_note_en: noteEn, tour_songs_source_url: songsUrl, checked_on: checkedOn,
    },
  };
}
