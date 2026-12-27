import { longDate } from "@/components/discography/shared";
import type { HandCount } from "@/lib/charts/by-hand";
import type { Translate } from "@/lib/i18n/translate";

/** Where a number that kworb does not have comes from. Goes right after the kworb source line. */
export default function HandCountNote({ counts, t }: { counts: HandCount[]; t: Translate }) {
  return counts.map((count) => (
    <span key={count.id}>{" "}{t("O kworb não lista o {title} original: o número dele é do {source}, lido em {date}, e não sobe todo dia.", "kworb does not list the original {title}: its number comes from {source}, read on {date}, and does not go up every day.", { title: count.title, source: count.source, date: longDate(count.readOn, t) })}</span>
  ));
}
