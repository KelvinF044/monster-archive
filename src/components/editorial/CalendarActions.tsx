"use client";

import { useState } from "react";

import type { Event } from "@/lib/editorial/data";
import { googleCalendarUrl } from "@/lib/editorial/ics";
import type { Locale } from "@/lib/i18n/config";

const button = "inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3.5 text-sm font-semibold text-zinc-100 hover:border-purple-400/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-purple-400";
const icon = <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;

/** "Add to Google Calendar" and ".ics" download for one event. */
export function AddToCalendar({ event, locale }: { event: Event; locale: Locale }) {
  const lang = locale === "pt-BR" ? "pt" : "en";
  if (event.event_status === "cancelled" || event.event_status === "completed" || !event.starts_on) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <a className={button} href={googleCalendarUrl(event, lang)} target="_blank" rel="noopener noreferrer">
        {icon}{lang === "pt" ? "Adicionar ao Google Agenda" : "Add to Google Calendar"}
      </a>
      <a className={button} href={`/schedule/${event.slug}/ics?lang=${lang}`} download>
        {icon}{lang === "pt" ? "Baixar para o calendário (.ics)" : "Download for calendar (.ics)"}
      </a>
    </div>
  );
}

/** Subscribe to the whole schedule: new events then appear in the fan's calendar on their own. */
export function SubscribeCalendar({ locale }: { locale: Locale }) {
  const pt = locale === "pt-BR";
  const lang = pt ? "pt" : "en";
  const [copied, setCopied] = useState(false);
  // Always the public site: calendar apps cannot read protected Preview deployments.
  const feed = `www.themonsterarchive.com/schedule/calendar.ics?lang=${lang}`;
  const google = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(`webcal://${feed}`)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`https://${feed}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch { /* clipboard blocked: the link stays visible in the title attribute */ }
  }

  return (
    <details className="mb-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
      <summary className="cursor-pointer font-bold text-purple-200">{pt ? "Receba a agenda no seu calendário" : "Get the schedule in your calendar"}</summary>
      <p className="mt-3 text-zinc-400">
        {pt
          ? "Assine uma vez e os eventos novos e as mudanças de data aparecem sozinhos no seu calendário, com o horário no seu fuso."
          : "Subscribe once and new events and date changes show up in your calendar on their own, in your time zone."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a className={button} href={google} target="_blank" rel="noopener noreferrer">{icon}Google Agenda</a>
        <a className={button} href={`webcal://${feed}`}>{icon}{pt ? "iPhone / Mac / Outlook" : "iPhone / Mac / Outlook"}</a>
        <button type="button" className={button} onClick={copy} title={`https://${feed}`}>
          {copied ? (pt ? "Link copiado" : "Link copied") : (pt ? "Copiar link da agenda" : "Copy calendar link")}
        </button>
      </div>
    </details>
  );
}
