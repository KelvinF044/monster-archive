"use client";

import Link from "next/link";
import { useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminPanel } from "@/components/admin-ui";
import type { ActivityArea, ActivityGroup } from "@/lib/admin/activity/groups";

const AREAS: { id: ActivityArea | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "videos", label: "Videos and eras" },
  { id: "news", label: "News" },
  { id: "agenda", label: "Agenda" },
  { id: "sources", label: "Sources" },
  { id: "automation", label: "Automatic search" },
];

const ACTORS = { you: "You", automatic: "Automatic", other: "Another admin" } as const;
const DAYS = [1, 7, 30];

function Entry({ group }: { group: ActivityGroup }) {
  const { t, locale } = useAdminLocale();
  const [open, setOpen] = useState(false);
  const tag = locale === "en" ? "en-US" : "pt-BR";
  const time = new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(group.at));
  const labels = group.labels.filter((item) => item.label);
  const details = group.details.map((detail) => detail.split(" → ").map((part) => t(part)).join(" → "))
    .map((detail) => detail.replace(/^(\d+) (videos|news|agenda)$/, (_, n: string, word: string) => `${n} ${t(word)}`));

  return (
    <li className="flex gap-4 border-b border-white/5 py-3 last:border-0">
      <span className="w-16 shrink-0 pt-0.5 text-xs tabular-nums text-zinc-500">{time}</span>
      <div className="min-w-0 flex-1 text-sm">
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${group.actor === "automatic" ? "bg-sky-400/10 text-sky-200" : group.actor === "you" ? "bg-purple-400/15 text-purple-100" : "bg-amber-400/10 text-amber-200"}`}>
            {t(ACTORS[group.actor])}
          </span>
          <span className="font-bold text-white">{t(group.action)}</span>
          {labels.length > 1 && <span className="text-zinc-400"> · {labels.length} {t("items")}</span>}
        </p>
        {labels.length === 1 && (
          labels[0].href
            ? <Link href={labels[0].href} className="mt-1 block break-words text-zinc-300 hover:text-purple-200">{labels[0].label}</Link>
            : <p className="mt-1 break-words text-zinc-300">{labels[0].label}</p>
        )}
        {details.length > 0 && <p className="mt-1 text-xs text-zinc-500">{details.join(" · ")}</p>}
        {labels.length > 1 && (
          <>
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-1 text-xs font-bold text-purple-300 hover:underline">
              {open ? t("Hide items") : t("Show items")}
            </button>
            {open && (
              <ul className="mt-2 space-y-1 text-xs text-zinc-300">
                {labels.map((item, index) => (
                  <li key={index} className="break-words">
                    {item.href ? <Link href={item.href} className="hover:text-purple-200">{item.label}</Link> : item.label}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </li>
  );
}

export default function AdminActivityLog({ groups, days, archiveReady }: { groups: ActivityGroup[]; days: number; archiveReady: boolean }) {
  const { t, locale } = useAdminLocale();
  const [area, setArea] = useState<ActivityArea | "all">("all");
  const [onlyMine, setOnlyMine] = useState(false);
  const tag = locale === "en" ? "en-US" : "pt-BR";
  const dayLabel = (value: string) => new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(new Date(value));
  const dayKey = (value: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(value));

  const visible = groups.filter((group) => (area === "all" || group.area === area) && (!onlyMine || group.actor === "you"));
  const byDay = new Map<string, ActivityGroup[]>();
  for (const group of visible) byDay.set(dayKey(group.at), [...(byDay.get(dayKey(group.at)) ?? []), group]);

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Area")}>
          {AREAS.map((item) => (
            <button key={item.id} type="button" aria-pressed={area === item.id} onClick={() => setArea(item.id)}
              className={`min-h-10 rounded-lg border px-3 text-xs font-bold transition ${area === item.id ? "border-purple-400/70 bg-purple-500/15 text-white" : "border-white/10 text-zinc-300 hover:border-white/30"}`}>
              {t(item.label)}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          <input type="checkbox" checked={onlyMine} onChange={() => setOnlyMine(!onlyMine)} className="h-4 w-4 accent-purple-500" />
          {t("Only my changes")}
        </label>
        <div className="ml-auto flex gap-2" role="group" aria-label={t("Period")}>
          {DAYS.map((value) => (
            <Link key={value} href={`/admin/activity?days=${value}`} aria-current={days === value ? "page" : undefined}
              className={`min-h-10 rounded-lg border px-3 py-2.5 text-xs font-bold transition ${days === value ? "border-purple-400/70 bg-purple-500/15 text-white" : "border-white/10 text-zinc-300 hover:border-white/30"}`}>
              {value === 1 ? t("Last 24 hours") : `${value} ${t("days")}`}
            </Link>
          ))}
        </div>
      </div>

      {!archiveReady && (
        <p className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-200">
          {t("Video and era changes start being recorded after this update is published.")}
        </p>
      )}

      {byDay.size === 0 ? (
        <p className={`${adminPanel} p-6 text-sm text-zinc-400`}>{t("Nothing happened in this period.")}</p>
      ) : (
        [...byDay].map(([key, items]) => (
          <section key={key} className={`${adminPanel} p-5`}>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-zinc-400">{dayLabel(items[0].at)}</h2>
            <ul>{items.map((group, index) => <Entry key={`${group.at}-${index}`} group={group} />)}</ul>
          </section>
        ))
      )}
    </div>
  );
}
