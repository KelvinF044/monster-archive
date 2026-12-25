import type { BackdropId } from "../../backdrops";
import type { SceneSpeaker } from "../../content/phase1-scenes";
import { sceneText } from "../../content/scene-text";
import { SCENES } from "../../content/scenes";
import { dateOf, dayOf, type GameState } from "../../engine";
import type { Expression } from "../../expressions";
import type { Locale } from "@/lib/i18n/config";
import { debutOf } from "../../final";
import { shortName } from "../../phone";
import { plotOf, type SceneDone } from "../../plot";
import { rollOf, type Body } from "../../screens/scene/body";
import { faceFor } from "../../screens/scene/faces";
import { inLine } from "../../screens/scene/stage";

/** The pages of the diary: one for each scene lived and one for each month of the first year that has none. From December 2023 on, only what was lived. */
export type Page = { key: string; month: string } & ({ done: SceneDone } | { done?: undefined; ahead: boolean });

const monthOf = (day: number) => dateOf(day).toISOString().slice(0, 7);
export function pagesOf(game: GameState): Page[] {
  const done = [...plotOf(game).done].sort((a, b) => a.day - b.day), today = monthOf(game.day), first = "2023-01", last = "2023-11";
  const months = Array.from({ length: 11 }, (_, i) => `2023-${String(i + 1).padStart(2, "0")}`);
  for (const d of done) if (!months.includes(monthOf(d.day))) months.push(monthOf(d.day));
  return months.sort().flatMap((month): Page[] => {
    const here = done.filter((d) => monthOf(d.day) === month);
    return here.length ? here.map((d) => ({ key: `${d.id}-${d.day}`, month, done: d })) : month >= first && month <= last ? [{ key: month, month, ahead: month >= today }] : [];
  });
}

/** Who was in a scene, in the order they spoke, with the face of that moment. `gone`: she left the agency since then. */
export function presentIn(game: GameState, d: SceneDone, locale: Locale): { body: Body; expression: Expression; gone: boolean }[] {
  const seven = inLine(d.id) ? debutOf(game)?.cast : undefined, here = (id: string) => game.trainees.some((t) => t.id === id);
  if (seven) return seven.map((p, i) => ({ body: { key: p.id, name: shortName(p.name), face: p.face, tag: "#d81b78" }, expression: (["excited", "happy"] as const)[i % 2], gone: !here(p.id) }));
  const text = sceneText(game, d, locale), roll = rollOf(game, d, text.guest), lines = [...text.lines, ...(d.choice === undefined ? [] : text.choices?.[d.choice].after[d.version ?? 0] ?? [])];
  const order: SceneSpeaker[] = ["t", "o", ...lines.map((l) => l[0])], list: Body[] = [];
  for (const who of order) {
    const body = roll.of(who);
    // `o` and `t` only when the scene names them or gives them a line.
    if (!body || list.some((b) => b.key === body.key)) continue;
    if (who === "o" && !lines.some(([w, line]) => w === "o" || line.includes(body.name))) continue;
    list.push(body);
  }
  return list.map((body, i) => ({ body, expression: body.art ? "normal" : faceFor(d.id, d.choice, "", false, i), gone: !body.art && !here(body.key) }));
}
export const sceneMonthStart = (month: string) => dayOf(`${month}-01`);
/** The place of a scene that nobody forgets: the special one it went through, before or after the answer. */
const SPECIAL: BackdropId[] = ["sunrise", "river", "fair", "radio", "stairs", "garage", "hall", "street", "city", "office", "christmas", "snowset", "sewing", "seollal", "corridor", "offstage", "phone"];
export const sceneBg = (d: SceneDone): BackdropId => {
  const { bg, bgAfter } = SCENES[d.id], seen = [...(d.choice !== undefined && bgAfter ? [bgAfter[d.choice]] : []), ...bg];
  return SPECIAL.find((id) => seen.includes(id)) ?? seen[0];
};
