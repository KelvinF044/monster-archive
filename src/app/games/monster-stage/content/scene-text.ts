import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { debutOf } from "../final";
import { shortName } from "../phone";
import type { SceneNow } from "../plot";
import { getNoctyra, getPostponedReason, type SceneText } from "./phase1-scenes";
import { getSceneText } from "./scenes";

/** A dated scene with every {placeholder} filled in, ready to show (also from the diary, months later). */
export function sceneText(game: GameState, now: SceneNow, locale: Locale): SceneText {
  const debut = debutOf(game);
  const vars: Record<string, string> = {
    agency: game.agencyName, m: game.managerName, n: now.t ? shortName(now.t.name) : "", o: now.o ? shortName(now.o.name) : now.t ? shortName(now.t.name) : "", teacher: now.teacher ?? "",
    reason: now.reason ? getPostponedReason(locale, now.reason) : "",
    date: debut ? new Date(Date.UTC(2022, 9, 1) + debut.date * 86_400_000).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "",
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (hole, k: string) => vars[k] ?? hole);
  const text = now.id === "noctyra" ? getNoctyra(locale, now.song ?? "none") : getSceneText(locale, now.id);
  return {
    ...text, lines: text.lines.map(([who, line]) => [who, fill(line)]),
    ...(text.choices ? { choices: text.choices.map((c) => ({ label: c.label, hint: fill(c.hint), after: c.after.map((v) => v.map(([who, line]) => [who, fill(line)])) })) as SceneText["choices"] } : {}),
  };
}
