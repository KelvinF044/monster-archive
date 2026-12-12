"use client";

import Link from "next/link";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminPanel } from "@/components/admin-ui";
import { ALERT_AFTER_DAYS, reasonKey, type HealthArea, type HealthStatus, type SourceHealth } from "@/lib/admin/sources/health";

const AREAS: { id: HealthArea; label: string; manage: string; manageLabel: string }[] = [
  { id: "videos", label: "VIDEOS (YOUTUBE)", manage: "/admin/import", manageLabel: "Manage in the Content Import Center →" },
  { id: "news", label: "NEWS", manage: "/admin/editorial", manageLabel: "Manage in Sources and editorial queue →" },
  { id: "agenda", label: "AGENDA", manage: "/admin/editorial", manageLabel: "Manage in Sources and editorial queue →" },
  { id: "charts", label: "CHARTS (SPOTIFY)", manage: "/admin/charts", manageLabel: "Manage in Charts →" },
];

const STATUS: Record<HealthStatus, { label: string; className: string }> = {
  ok: { label: "Working", className: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" },
  failing: { label: "Failing", className: "border-amber-400/30 bg-amber-400/10 text-amber-300" },
  alert: { label: "Failing for 3+ days", className: "border-red-400/40 bg-red-500/15 text-red-300" },
  pending: { label: "Not checked yet", className: "border-white/15 bg-white/[0.04] text-zinc-400" },
};

export default function AdminSourceHealth({ rows }: { rows: SourceHealth[] }) {
  const { t, locale } = useAdminLocale();
  const tag = locale === "en" ? "en-US" : "pt-BR";
  const when = (value: string | null) => value
    ? new Intl.DateTimeFormat(tag, { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value))
    : "—";

  const alerts = rows.filter((row) => row.status === "alert").length;
  const failing = rows.filter((row) => row.status === "failing").length;
  const working = rows.filter((row) => row.status === "ok").length;

  return (
    <div className="mt-8 space-y-8">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Working", value: working, tone: "text-emerald-300" },
          { label: "Failing", value: failing, tone: failing ? "text-amber-300" : "text-zinc-500" },
          { label: "Failing for 3+ days", value: alerts, tone: alerts ? "text-red-300" : "text-zinc-500" },
        ].map((item) => (
          <div key={item.label} className={`${adminPanel} p-4`}>
            <span className="block text-xs font-bold text-zinc-400">{t(item.label)}</span>
            <span className={`mt-2 block text-2xl font-black ${item.tone}`}>{item.value}</span>
          </div>
        ))}
      </div>

      {alerts > 0 && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm leading-6 text-red-200">
          {t("Sources failing for {days} days or more are not bringing new content. Check if the site changed its address, turn the source off, or ask Claude to look into it.").replace("{days}", String(ALERT_AFTER_DAYS))}
        </p>
      )}

      {AREAS.map((area) => {
        const items = rows.filter((row) => row.area === area.id);
        return (
          <section key={area.id} aria-labelledby={`health-${area.id}`}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={`health-${area.id}`} className="text-sm font-bold tracking-widest text-zinc-400">{t(area.label)}</h2>
              <Link href={area.manage} className="text-xs font-bold text-purple-300 hover:text-purple-200">{t(area.manageLabel)}</Link>
            </div>
            {items.length === 0 ? (
              <p className={`${adminPanel} p-4 text-sm text-zinc-400`}>{t("No search recorded for these sources in the last 7 days.")}</p>
            ) : (
              <ul className={`${adminPanel} divide-y divide-white/[0.06]`}>
                {items.map((row) => {
                  const status = STATUS[row.status];
                  const reason = reasonKey(row.reason);
                  return (
                    <li key={`${row.area}-${row.name}`} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{row.name}</p>
                        <p className="mt-1 text-xs leading-5 text-zinc-400">
                          {row.status === "ok" && `${t("Last checked:")} ${when(row.lastChecked)}`}
                          {(row.status === "failing" || row.status === "alert") && (
                            <>
                              {t("Failing since")} {when(row.failingSince)} · {t("Failed checks in a row:")} {row.failedChecks}
                              {" · "}{t("Last success:")} {row.lastOk ? when(row.lastOk) : t("more than 7 days ago")}
                            </>
                          )}
                          {row.status === "pending" && t("It will be checked in the next automatic search.")}
                        </p>
                        {row.reason && row.status !== "ok" && (
                          <p className="mt-1 text-xs text-zinc-500">
                            {reason ? t(reason) : t("Technical detail:")} {reason ? <span className="text-zinc-600">({row.reason})</span> : row.reason}
                          </p>
                        )}
                      </div>
                      <span className={`shrink-0 self-start rounded-full border px-3 py-1 text-xs font-bold sm:self-center ${status.className}`}>{t(status.label)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
