import type { Locale } from "@/lib/i18n/config";

import { dateOf, type GameState } from "../engine";
import { IconAuditions, IconBoard, IconCalendar, IconHeart, IconMic, IconMoney, IconSparkle, IconSpot, IconTrophy, type IconComponent } from "../icons";
import { upcomingDays, type DayMarkerKind } from "../phase1";
import { getFacilitiesCopy } from "../content/facilities-copy";
import { routineOf, weekdayOf } from "../routine";
import { BLOCK_LOOK, blockIcon } from "../sheets/look";
import { getR4Copy } from "../r4-copy";
import { getR4ExtraCopy } from "../r4-extra-copy";
import { getHudCopy } from "./hud-copy";
import { getMeetingLines } from "./meeting-text";
import { getStageCopy } from "../stage/stage-copy";

const MARK: Record<DayMarkerKind, { Icon: IconComponent; cls: string }> = {
  final: { Icon: IconSparkle, cls: "bg-amber-300 text-black shadow-[0_0_0.5rem_rgba(252,211,77,0.9)]" },
  eval: { Icon: IconTrophy, cls: "bg-amber-400/20 text-amber-200" },
  installment: { Icon: IconMoney, cls: "bg-red-500/20 text-red-200" },
  story: { Icon: IconSparkle, cls: "bg-[#ff2e88]/20 text-pink-200" },
  showcase: { Icon: IconCalendar, cls: "bg-violet-500/25 text-violet-100" },
  audition: { Icon: IconAuditions, cls: "bg-emerald-500/20 text-emerald-200" },
  street: { Icon: IconMic, cls: "bg-[#ff2e88]/25 text-pink-100" },
  single: { Icon: IconMic, cls: "bg-amber-300 text-black" },
  video: { Icon: IconSpot, cls: "bg-amber-300 text-black" },
  teaser: { Icon: IconBoard, cls: "bg-[#ff2e88]/25 text-pink-100" },
  show: { Icon: IconMic, cls: "bg-[#ff2e88] text-white" },
  signing: { Icon: IconHeart, cls: "bg-pink-300 text-[#4a0f2c]" },
  meeting: { Icon: IconHeart, cls: "bg-amber-300 text-[#4a0f2c]" },
  noctyra: { Icon: IconSparkle, cls: "bg-indigo-400/40 text-indigo-50" },
  debut: { Icon: IconSparkle, cls: "bg-amber-300 text-black shadow-[0_0_0.5rem_rgba(252,211,77,0.9)]" },
};

/**
 * R4 · "Next 7 days": today and the 6 days after it, with the known dates (monthly evaluation, loan
 * installment, story scenes, showcase, audition cooldown ending, street stage opening; Fase 2: single and MV ready, teasers and debut, then the shows, the autographs, the debut of NOCTYRA and the fan club meeting). Compact and scrollable on phones.
 */
export default function WeekStrip({ game, locale }: { game: GameState; locale: Locale }) {
  const t = getR4Copy(locale);
  const x = getR4ExtraCopy(locale);
  const hud = getHudCopy(locale);
  const days = upcomingDays(game, 7);
  const week = routineOf(game).group, blocks = getFacilitiesCopy(locale).planner.blocks;
  return (
    <section data-testid="week-strip" aria-label={t.weekStripTitle} className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-black/30 px-3 py-1">
      <h3 className="hidden shrink-0 text-[0.6rem] font-bold uppercase leading-tight tracking-wider text-zinc-400 sm:block sm:w-14">{t.weekStripTitle}</h3>
      <ol className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
        {days.map((d) => {
          const date = dateOf(d.day);
          const label = d.offset === 0 ? t.weekStripToday : date.toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }).replace(".", "");
          const names = d.markers.map((m) => (m.kind === "street" ? getStageCopy(locale).street.name : m.kind in hud.days ? hud.days[m.kind as keyof typeof hud.days] : m.kind === "meeting" ? getMeetingLines(locale).mark : t.weekStrip[m.kind as keyof typeof t.weekStrip]));
          const title = `${date.toLocaleDateString(locale, { day: "2-digit", month: "short", timeZone: "UTC" })}: ${[...names, ...(week ? [blocks[week[weekdayOf(d.day)].kind].name] : [])].join(", ") || x.weekStripNone}`;
          const block = week && !d.markers.length ? week[weekdayOf(d.day)] : null, Plan = block ? blockIcon(block) : null;
          return (
            <li key={d.day} data-testid="week-strip-day" data-offset={d.offset} data-markers={d.markers.map((m) => m.kind).join(",")} title={title} aria-label={title}
              className={`flex min-w-[2.6rem] flex-1 flex-col items-center rounded-lg px-0.5 py-0.5 ${d.markers.some((m) => m.kind === "final" || m.kind === "debut") ? "bg-amber-400/25 ring-1 ring-amber-300/80" : d.offset === 0 ? "bg-violet-600/30 ring-1 ring-violet-400/60" : d.markers.length ? "bg-white/[0.07]" : "bg-white/[0.03]"}`}>
              <span className={`text-[0.6rem] uppercase leading-tight ${d.offset === 0 ? "font-bold text-violet-100" : "text-zinc-400"}`}>{label}</span>
              <span className="text-xs font-semibold tabular-nums leading-tight text-zinc-100">{date.getUTCDate()}</span>
              <span className="flex h-4 items-center gap-0.5" aria-hidden="true">
                {/* Nothing on the calendar: what the group's plan says for the day. */}
                {Plan && block ? <Plan size={13} duo={false} style={{ color: BLOCK_LOOK[block.kind].edge }} /> : null}
                {d.markers.slice(0, 2).map((m, i) => {
                  const { Icon, cls } = MARK[m.kind];
                  return <span key={i} className={`grid h-4 w-4 place-items-center rounded ${cls}`}><Icon size={11} duo={false} /></span>;
                })}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
