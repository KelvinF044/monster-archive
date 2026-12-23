import type { Locale } from "@/lib/i18n/config";

import { STAFF_CANDIDATES, type StaffId } from "../content/facilities-copy";
import { getMemoryText } from "../content/memories-copy";
import { formatDate, getCopy } from "../copy";
import { dateOf, type GameState } from "../engine";
import type { Memory } from "../memories";
import { shortName } from "../phone";

/** Title, caption and date of a photo, with the names of this save. */
export function captionOf(memory: Memory, game: Pick<GameState, "agencyName" | "managerName">, locale: Locale): { title: string; caption: string; date: string } {
  const names = memory.cast.map((p) => shortName(p.name)), v = memory.vars ?? {};
  const text = getMemoryText(locale, memory.id, {
    ...v, n: names[0], o: names[1], p: names[2], names: new Intl.ListFormat(locale, { type: "conjunction" }).format(names), agency: game.agencyName, m: game.managerName,
    ...(v.client === undefined ? {} : { client: getCopy(locale).clients[Number(v.client)] }),
    ...(v.staff === undefined ? {} : { staff: STAFF_CANDIDATES[v.staff as StaffId]?.name }),
  });
  return { title: text.title, caption: v.choice === "left" && text.left ? text.left : text.caption, date: formatDate(dateOf(memory.day), locale) };
}
