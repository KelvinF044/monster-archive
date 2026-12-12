"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { AgendaFound } from "@/lib/admin/review/data";

type Outcome = { key: string; id?: string; error?: string; existing?: boolean };

/**
 * Agenda items found by the automatic search, with every detail it read from
 * the official source. Saving creates drafts only: the editor still checks
 * the official evidence and publishes in Events.
 */
export default function AgendaFoundList({ items }: { items: AgendaFound[] }) {
  const { t, locale } = useAdminLocale();
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(() => new Set(items.map((item) => item.fields.slug)));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const tag = locale === "en" ? "en-US" : "pt-BR";
  const day = (value: string) => new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
  const chosen = items.filter((item) => selected.has(item.fields.slug));

  function toggle(slug: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug); else next.add(slug);
      return next;
    });
  }

  async function save() {
    if (!chosen.length) return;
    setBusy(true);
    setMessage(null);
    const response = await fetch("/api/admin/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "batch_import", confirmEvidence: false, items: chosen.map(({ fields, sourceId }) => ({ fields, sourceId })) }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null) as { outcomes?: Outcome[] } | null;
    setBusy(false);
    if (!response?.ok || !Array.isArray(data?.outcomes)) {
      setMessage({ ok: false, text: t("Could not save the drafts. Try again or use Events.") });
      return;
    }
    const created = data.outcomes.filter((item) => item.id && !item.existing).length;
    const existing = data.outcomes.filter((item) => item.existing).length;
    const failed = data.outcomes.filter((item) => item.error).length;
    const parts = [`${created} ${t("events saved as drafts.")}`];
    if (existing) parts.push(`${existing} ${t("were already in the agenda.")}`);
    if (failed) parts.push(`${failed} ${t("could not be saved. Open Events to add them by hand.")}`);
    setMessage({ ok: failed === 0, text: parts.join(" ") });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {message && (
        <p role={message.ok ? "status" : "alert"} className={`rounded-lg p-3 text-sm ${message.ok ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}>
          {message.text}
        </p>
      )}
      <ul className={`${adminPanel} divide-y divide-white/10`}>
        {items.map(({ fields }) => {
          const title = (locale === "en" ? fields.title_en || fields.title_pt : fields.title_pt || fields.title_en);
          return (
            <li key={fields.slug}>
              <label className="flex cursor-pointer items-start gap-3 p-4 text-sm">
                <input
                  type="checkbox"
                  checked={selected.has(fields.slug)}
                  onChange={() => toggle(fields.slug)}
                  className="mt-1 size-4 shrink-0 accent-purple-500"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-1 block text-xs text-zinc-400">
                    {day(fields.starts_on)}
                    {fields.start_time && ` · ${fields.start_time.slice(0, 5)}${fields.timezone ? ` (${fields.timezone})` : ""}`}
                    {fields.location && ` · ${fields.location}`}
                  </span>
                  {(!fields.title_pt || !fields.title_en) && (
                    <span className="mt-1 block text-xs text-amber-200">{t("Only one language came from the source. Complete PT and EN before publishing.")}</span>
                  )}
                  {fields.official_event_url && (
                    <a
                      href={fields.official_event_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="mt-1 inline-block text-xs text-purple-300 hover:underline"
                    >
                      {t("Open official source")} ↗
                    </a>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy || !chosen.length} onClick={save} className={adminButton.primary}>
          {busy ? t("Saving...") : `${t("Save as drafts")} (${chosen.length})`}
        </button>
        <p className="text-xs text-zinc-400">{t("Drafts are not published. Check the official evidence in Events before publishing.")}</p>
      </div>
    </div>
  );
}
