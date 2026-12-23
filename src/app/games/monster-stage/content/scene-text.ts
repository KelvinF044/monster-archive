import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { debutOf } from "../final";
import { shortName } from "../phone";
import type { BackdropId } from "../backdrops";
import type { SceneNow } from "../plot";
import { PHASE1_SCENES, getNoctyra, getPhase1Scenes, getPostponedReason, type SceneText } from "./phase1-scenes";

/** finalPassed: the second line is about the reserves, so it is not said when there are none. */
const skips = (now: SceneNow, line: number) => now.noReserve === true && line === 1;
/** One background per line of sceneText (the last one stays for the rest): use it instead of PHASE1_SCENES[id].bg. */
export const sceneBackdrops = (now: SceneNow): BackdropId[] => PHASE1_SCENES[now.id].bg.filter((_, i) => !skips(now, i));

/** A dated scene with every {placeholder} filled in, ready to show (also from the diary, months later). */
export function sceneText(game: GameState, now: SceneNow, locale: Locale): SceneText {
  const debut = debutOf(game);
  const vars: Record<string, string> = {
    agency: game.agencyName, m: game.managerName, n: now.t ? shortName(now.t.name) : "", o: now.o ? shortName(now.o.name) : now.t ? shortName(now.t.name) : "", teacher: now.teacher ?? "",
    reason: now.reason ? getPostponedReason(locale, now.reason) : "",
    date: debut ? new Date(Date.UTC(2022, 9, 1) + debut.date * 86_400_000).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "",
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (hole, k: string) => vars[k] ?? hole);
  const text = now.id === "noctyra" ? getNoctyra(locale, now.song ?? "none") : getPhase1Scenes(locale)[now.id];
  return {
    ...text, lines: text.lines.filter((_, i) => !skips(now, i)).map(([who, line]) => [who, fill(line)]),
    ...(text.choices ? { choices: text.choices.map((c) => ({ label: c.label, hint: fill(c.hint), after: c.after.map((v) => v.map(([who, line]) => [who, fill(line)])) })) as SceneText["choices"] } : {}),
  };
}
