import type { Translate } from "../../../lib/i18n/translate.ts";

/**
 * The clues are written once a day in Portuguese and English (see schedule.ts). The automatic ones follow
 * six sentences, so Korean and Japanese rebuild them here; a clue rewritten by an admin stays in English.
 */
export function hintText(hint: { "pt-BR": string; en: string }, t: Translate): string {
  if (t.pt) return hint["pt-BR"];
  const { en } = hint;
  const month = /^It came out in ([A-Z][a-z]+ \d{4})\.$/.exec(en)?.[1];
  const date = month ? new Date(`1 ${month} UTC`) : null;
  if (date && !Number.isNaN(date.getTime())) {
    return t("Foi publicado em {month}.", "It came out in {month}.", { month: new Intl.DateTimeFormat(t.tag, { month: "long", year: "numeric", timeZone: "UTC" }).format(date) });
  }
  const year = /^It's from (\d{4})\.$/.exec(en)?.[1];
  if (year) return t("É de {year}.", "It's from {year}.", { year });
  const release = /^It belongs to the (.+) release\.$/.exec(en)?.[1];
  if (release) return t("Faz parte do lançamento {release}.", "It belongs to the {release} release.", { release });
  const letter = /^The Era's name starts with "(.)"\.$/.exec(en)?.[1];
  if (letter) return t('O nome da Era começa com "{letter}".', 'The Era\'s name starts with "{letter}".', { letter });
  const era = /^It's from the (.+) era\.$/.exec(en)?.[1];
  if (era) return t("É da Era {era}.", "It's from the {era} era.", { era });
  return en;
}
