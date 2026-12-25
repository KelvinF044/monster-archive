import type { Locale } from "@/lib/i18n/config";

import type { ChoiceEffect, PersonEffect } from "../../content/effects";
import { hypeName } from "../../content/launch-copy";
import { getCopy } from "../../copy";
import { ATTRS, M, type Attr, type GameState } from "../../engine";
import { ATTR_ICONS, IconBell, IconCalendar, IconCap, IconEnergy, IconFame, IconFans, IconFlame, IconHeart, IconMood, IconMoney, IconRest, IconSparkle, IconVocal, type IconComponent } from "../../icons";
import { finishScene, sceneEffects, type SceneNow } from "../../plot";
import { roadOf, songStep } from "../../road";
import { getP5ExtraCopy } from "../../sheets/p5-extra-copy";

/**
 * What an answer gives and takes, as chips with an icon. The numbers come from the declared effect (the same data the
 * game applies) and everything a number can't say comes from comparing the game before and after, so a chip can never
 * promise something else. Shared by the two answers, by "what changed" and by the event window.
 */
export type Gain = { key: string; Icon: IconComponent; good: boolean; value: string; label: string; /** Whose: everybody, one of the two, the rest. */ who?: "all" | "t" | "o" | "both" | "others" };

const sign = (n: number, locale: Locale) => `${n > 0 ? "+" : "−"}${Math.abs(n).toLocaleString(locale)}`;
const won = (millions: number, locale: Locale) => `${millions > 0 ? "+" : "−"}₩${Math.abs(millions).toLocaleString(locale, { maximumFractionDigits: 1 })} ${locale === "pt-BR" ? "mi" : "M"}`;

export function gainsOf(e: ChoiceEffect | null | undefined, locale: Locale, /** The name of hype on that day: another one after the debut. */ hype?: string): Gain[] {
  if (!e) return [];
  const x = getP5ExtraCopy(locale), attrs = getCopy(locale).attrs, list: Gain[] = [];
  if (e.money) list.push({ key: "money", Icon: IconMoney, good: e.money > 0, value: won(e.money, locale), label: x.effects.money });
  for (const [key, Icon] of [["fame", IconFame], ["fans", IconFans], ["hype", IconFlame], ["harmony", IconHeart]] as const) if (e[key]) list.push({ key, Icon, good: e[key]! > 0, value: sign(e[key]!, locale), label: key === "hype" && hype ? hype : x.effects[key] });
  const person = (p: PersonEffect | undefined, who: NonNullable<Gain["who"]>) => {
    if (p?.mood) list.push({ key: `mood-${who}`, Icon: IconMood, good: p.mood > 0, value: sign(p.mood, locale), label: x.effects.mood, who });
    if (p?.energy) list.push({ key: `energy-${who}`, Icon: IconEnergy, good: p.energy > 0, value: sign(p.energy, locale), label: x.effects.energy, who });
    for (const [a, n] of Object.entries(p?.attrs ?? {})) if (n) list.push({ key: `${a}-${who}`, Icon: ATTR_ICONS[a as Attr] ?? IconSparkle, good: n > 0, value: sign(n, locale), label: a === "weakest" ? x.scene.weakest : a === "current" ? x.scene.current : attrs[a as Attr], who });
  };
  person(e.all, "all");
  // The same for the two of them: one chip.
  if (e.t && e.o && JSON.stringify(e.t) === JSON.stringify(e.o)) person(e.t, "both");
  else { person(e.t, "t"); person(e.o, "o"); }
  person(e.others, "others");
  if (e.skipDay) list.push({ key: "skip", Icon: IconRest, good: false, value: "", label: e.skipDay === "t" ? x.scene.oneNoTraining : x.scene.noTraining, who: e.skipDay === "t" ? "t" : e.skipDay === "both" ? "both" : "all" });
  return list;
}

/** What only shows by comparing: a teacher who stays or goes, days of better or worse training, the song. */
function rulesOf(before: GameState, after: GameState, now: SceneNow, choice: 0 | 1, locale: Locale): Gain[] {
  const x = getP5ExtraCopy(locale).scene, list: Gain[] = [], day = before.day, p = before.plot, q = after.plot;
  const add = (key: string, Icon: IconComponent, good: boolean, label: string, value = "") => list.push({ key, Icon, good, value, label });
  const pay = (g: GameState) => g.teachers.reduce((sum, t) => sum + t.salary, 0);
  if (after.teachers.some((t) => (before.teachers.find((b) => b.id === t.id)?.level ?? t.level) < t.level)) { add("level", IconCap, true, x.teacherUp, "+1"); add("salary", IconMoney, false, x.salary(won((pay(after) - pay(before)) / M, locale))); }
  if (after.teachers.length < before.teachers.length) { add("gone", IconVocal, false, x.teacherGone, "−1"); add("saved", IconMoney, true, x.salary(won((pay(before) - pay(after)) / M, locale))); }
  if ((q?.heatUntil ?? -1) > (p?.heatUntil ?? -1)) add("heat", IconFlame, false, x.heat(30, q!.heatUntil! - day));
  if ((q?.intensiveUntil ?? -1) > (p?.intensiveUntil ?? -1)) add("boost", IconSparkle, true, x.boost(20, q!.intensiveUntil! - day));
  if ((q?.restUntil ?? -1) > (p?.restUntil ?? -1)) add("rest", IconRest, false, x.breather(q!.restUntil! - day));
  if (now.id === "investor" && choice === 0) add("check", IconBell, false, x.check);
  if (q?.deal && !p?.deal) add("deal", IconMoney, false, x.deal(Math.round(q.deal.share * 100)));
  const snow = (after.debutRoom?.video?.score ?? 0) - (before.debutRoom?.video?.score ?? 0);
  if (snow > 0) add("snow", IconSparkle, true, x.mvPoints, `+${snow}`);
  if (now.id === "firstSun" && choice === 1) { add("reserves", IconMood, true, x.reservesUp); add("seven", IconMood, false, x.sevenDown); }
  if (now.id === "noctyra") {
    const a = roadOf(before).song, b = roadOf(after).song, days = (b?.readyDay ?? 0) - (a?.readyDay ?? 0) || (q?.nextSong?.days ?? 0), off = q?.nextSong?.discount ?? 0;
    const points = ((b as { bonus?: number } | undefined)?.bonus ?? 0) - ((a as { bonus?: number } | undefined)?.bonus ?? 0);
    if (days) add("songDays", IconCalendar, days < 0, x.songDays(days));
    if (off) add("songOff", IconMoney, true, x.songCheaper(Math.round(off * 100)));
    if (points > 0) add("songPoints", IconVocal, true, x.songPoints(points));
    if (!days && !off && !points && songStep(before) !== "out" && choice === 0) add("songSame", IconCalendar, true, x.sameDate);
  }
  return list;
}

/** Everything one answer does in this save. `choice` undefined: a scene without a choice. */
export function sceneGains(game: GameState, now: SceneNow, choice: 0 | 1 | undefined, outcome: ChoiceEffect | undefined, locale: Locale): { gains: Gain[]; after: GameState } {
  const after = finishScene(game, choice, 0);
  const hype = hypeName(locale, game);
  if (choice === undefined) return { gains: gainsOf(outcome, locale, hype), after };
  return { gains: [...gainsOf(sceneEffects(now)?.[choice], locale, hype), ...rulesOf(game, after, now, choice, locale)], after };
}

export function GainChip({ gain, locale, big = false }: { gain: Gain; locale: Locale; big?: boolean }) {
  const x = getP5ExtraCopy(locale).scene, { Icon } = gain, who = gain.who === "all" ? x.all : gain.who === "both" ? x.both : gain.who === "others" ? x.others : null;
  return (
    <span className={`inline-flex items-center rounded-full border-2 border-[#160c28] font-extrabold leading-none ${gain.good ? "bg-[#b9f5c9] text-[#0b3d20]" : "bg-[#ffd0cc] text-[#6b0f16]"} ${big ? "gap-1.5 px-2.5 py-1.5 text-sm lg:px-3.5 lg:py-2 lg:text-lg" : "gap-1 px-2 py-1 text-xs lg:text-[0.95rem]"}`}>
      <Icon size={big ? "1.35em" : "1.25em"} duo={false} className="shrink-0" />{gain.value ? <b className="tabular-nums">{gain.value}</b> : null}
      <span className={gain.value ? "font-bold opacity-90" : ""}>{gain.label}{who && gain.key !== "skip" ? ` · ${who}` : ""}</span>
    </span>
  );
}

/** Who changed, before and after: mood and energy of each one. */
export const moved = (before: GameState, after: GameState) => before.trainees.flatMap((t) => {
  const b = after.trainees.find((x) => x.id === t.id);
  if (!b) return [];
  const best = ATTRS.map((a) => ({ a, n: Math.round((b.attrs[a] - t.attrs[a]) * 10) / 10 })).filter((v) => v.n).sort((p, q) => Math.abs(q.n) - Math.abs(p.n))[0];
  return [{ t, mood: [t.mood, b.mood] as const, energy: [t.energy, b.energy] as const, attr: best ?? null }];
});
