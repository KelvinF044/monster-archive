"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { GapTab } from "@/lib/admin/gaps/constants";
import type { GapArticle, GapCounts, GapsData } from "@/lib/admin/gaps/data";

type Result = { updated?: number; created?: number; error?: string };

async function postGaps(body: Record<string, unknown>): Promise<Result | null> {
  const response = await fetch("/api/admin/gaps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  if (!response) return null;
  return (await response.json().catch(() => null)) as Result | null;
}

const reasonLabels = {
  same_day_show: "Same program, same day",
  next_day_show: "Same program, next day",
  same_day: "Published the same day",
} as const;

function useDay() {
  const { locale } = useAdminLocale();
  const tag = locale === "en" ? "en-US" : "pt-BR";
  return (value: string | null) => value
    ? new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value.length === 10 ? `${value}T00:00:00Z` : value))
    : "—";
}

function useSelection(initial: string[]) {
  const [selected, setSelected] = useState(() => new Set(initial));
  return {
    selected,
    has: (key: string) => selected.has(key),
    toggle: (key: string) => setSelected((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    }),
    set: (keys: string[]) => setSelected(new Set(keys)),
  };
}

function Section({ title, hint, children, actions }: { title: string; hint?: string; children: ReactNode; actions?: ReactNode }) {
  const { t } = useAdminLocale();
  // A section whose list is empty (it renders <Empty>) shrinks to one green
  // "✓ title" line so the page only shows what still needs work.
  return (
    <section className={`${adminPanel} group/sec p-5 has-[[data-empty]]:border-emerald-400/15 has-[[data-empty]]:bg-transparent has-[[data-empty]]:py-3`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-black group-has-[[data-empty]]/sec:text-sm group-has-[[data-empty]]/sec:font-bold group-has-[[data-empty]]/sec:text-emerald-300 group-has-[[data-empty]]/sec:before:content-['✓_']">{t(title)}</h2>
          {hint && <p className="mt-1 max-w-3xl text-sm leading-6 text-zinc-400 group-has-[[data-empty]]/sec:hidden">{t(hint)}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2 group-has-[[data-empty]]/sec:hidden">{actions}</div>}
      </div>
      <div className="mt-5 group-has-[[data-empty]]/sec:hidden">{children}</div>
    </section>
  );
}

function Empty({ children }: { children: string }) {
  const { t } = useAdminLocale();
  return <p data-empty className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm text-emerald-200">{t(children)}</p>;
}

function Check({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <input type="checkbox" checked={checked} onChange={onChange} aria-label={label} className="mt-1 h-4 w-4 shrink-0 accent-purple-400" />;
}

export default function AdminGapsPanel({ data, counts, initialTab }: { data: GapsData; counts: GapCounts; initialTab: GapTab }) {
  const { t } = useAdminLocale();
  const router = useRouter();
  const [tab, setTab] = useState<GapTab>(initialTab);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function openTab(next: GapTab) {
    setTab(next);
    setMessage(null);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.replaceState(window.history.state, "", url);
  }

  async function run(body: Record<string, unknown>, done: string) {
    setBusy(true);
    setMessage(null);
    const result = await postGaps(body);
    setBusy(false);
    if (!result || result.error) {
      setMessage({ ok: false, text: t("Could not save. Refresh the page and try again.") });
      return;
    }
    const total = result.updated ?? result.created ?? 0;
    setMessage({ ok: true, text: `${t(done)} ${total}` });
    router.refresh();
  }

  // Selections start over whenever the refreshed lists change.
  const version = [
    data.eventVideos.length, data.eventArticles.length, data.eventsWithoutMembers.length, data.articlesWithoutMembers.length,
    data.eventsWithoutEra.length, data.articlesWithoutEra.length, data.pastConfirmed.length,
  ].join("-");

  const tabs: { id: GapTab; label: string; count: number }[] = [
    { id: "links", label: "Links", count: counts.links },
    { id: "members", label: "Members", count: counts.members },
    { id: "eras", label: "Eras", count: counts.eras },
    { id: "status", label: "Past events", count: counts.pastConfirmed },
  ];

  return (
    <div className="mt-8 space-y-6">
      <div role="tablist" aria-label={t("Gaps")} className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => openTab(item.id)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition ${tab === item.id ? "border-purple-400/70 bg-purple-500/15 text-white" : "border-white/10 text-zinc-300 hover:border-white/30"}`}
          >
            {t(item.label)}
            <span className={`rounded-full px-2 py-0.5 text-[11px] ${item.count ? "bg-purple-400/20 text-purple-100" : "bg-white/5 text-zinc-500"}`}>{item.count}</span>
          </button>
        ))}
      </div>

      {message && (
        <p role="status" className={`rounded-lg border p-3 text-sm ${message.ok ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-200" : "border-red-400/20 bg-red-500/10 text-red-200"}`}>
          {message.text}
        </p>
      )}

      <div key={version}>
        {tab === "links" && <LinksTab data={data} busy={busy} run={run} />}
        {tab === "members" && <MembersTab data={data} busy={busy} run={run} />}
        {tab === "eras" && <ErasTab data={data} busy={busy} run={run} />}
        {tab === "status" && <StatusTab data={data} busy={busy} run={run} />}
      </div>
    </div>
  );
}

type TabProps = { data: GapsData; busy: boolean; run: (body: Record<string, unknown>, done: string) => Promise<void> };

function EventLabel({ id, data }: { id: string; data: GapsData }) {
  const day = useDay();
  const event = data.events[id];
  if (!event) return null;
  return (
    <span className="min-w-0">
      <Link href={`/admin/schedule?edit=${id}`} className="font-bold text-white hover:text-purple-200">{event.title}</Link>
      <span className="ml-2 text-xs text-zinc-500">{day(event.startsOn)}{event.endsOn && event.endsOn !== event.startsOn ? ` – ${day(event.endsOn)}` : ""}</span>
    </span>
  );
}

function LinksTab({ data, busy, run }: TabProps) {
  const { t } = useAdminLocale();
  const day = useDay();
  const videoKey = (eventId: string, videoId: string) => `${eventId}:${videoId}`;
  const videos = useSelection(data.eventVideos.filter((item) => item.reason !== "same_day").map((item) => videoKey(item.eventId, item.videoId)));
  const articles = useSelection([]);
  const byEvent = new Map<string, typeof data.eventVideos>();
  for (const item of data.eventVideos) byEvent.set(item.eventId, [...(byEvent.get(item.eventId) ?? []), item]);

  return (
    <div className="space-y-6">
      <Section
        title="Videos for agenda events"
        hint="Videos published on the day of an event. The ones from the same program come pre-selected; check the others before linking. Linked videos appear on the public event page."
        actions={
          <button type="button" disabled={busy || !videos.selected.size} className={adminButton.primary}
            onClick={() => run({ action: "link", items: [...videos.selected].map((key) => { const [parentId, targetId] = key.split(":"); return { kind: "event_video", parentId, targetId }; }) }, "Links created:")}>
            {t("Link selected")} ({videos.selected.size})
          </button>
        }
      >
        {byEvent.size === 0 ? <Empty>No suggestions right now. Every event with a matching video is already linked.</Empty> : (
          <ul className="space-y-4">
            {[...byEvent].map(([eventId, items]) => (
              <li key={eventId} className="rounded-lg border border-white/10 p-4">
                <EventLabel id={eventId} data={data} />
                <ul className="mt-3 space-y-2">
                  {items.map((item) => {
                    const key = videoKey(item.eventId, item.videoId);
                    return (
                      <li key={key}>
                        <label className="flex cursor-pointer items-start gap-3 text-sm">
                          <Check checked={videos.has(key)} onChange={() => videos.toggle(key)} label={item.videoTitle} />
                          <span className="min-w-0">
                            <span className="block text-zinc-200">{item.videoTitle}</span>
                            <span className="text-xs text-zinc-500">{day(item.videoPublishedAt)} · {t(reasonLabels[item.reason])}</span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="News about agenda events"
        hint="News and events that mention the same place or festival. Nothing comes pre-selected: confirm that the news is really about that date."
        actions={
          <button type="button" disabled={busy || !articles.selected.size} className={adminButton.primary}
            onClick={() => run({ action: "link", items: [...articles.selected].map((key) => { const [parentId, targetId] = key.split(":"); return { kind: "event_article", parentId, targetId }; }) }, "Links created:")}>
            {t("Link selected")} ({articles.selected.size})
          </button>
        }
      >
        {data.eventArticles.length === 0 ? <Empty>No suggestions right now.</Empty> : (
          <ul className="space-y-2">
            {data.eventArticles.map((item) => {
              const key = `${item.eventId}:${item.articleId}`;
              return (
                <li key={key} className="rounded-lg border border-white/10 p-3">
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <Check checked={articles.has(key)} onChange={() => articles.toggle(key)} label={item.articleTitle} />
                    <span className="min-w-0 space-y-1">
                      <EventLabel id={item.eventId} data={data} />
                      <span className="block text-zinc-300">↔ <Link href={`/admin/news?edit=${item.articleId}`} className="hover:text-purple-200">{item.articleTitle}</Link></span>
                      <span className="block text-xs text-zinc-500">{t("In common:")} {item.words.join(", ")}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
}

function MemberChips({ data, selected, toggle }: { data: GapsData; selected: Set<string>; toggle: (id: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {data.members.map((member) => (
        <button key={member.id} type="button" aria-pressed={selected.has(member.id)} onClick={() => toggle(member.id)}
          className={`rounded-full border px-3 py-1 text-xs font-bold transition ${selected.has(member.id) ? "border-purple-400 bg-purple-500/20 text-white" : "border-white/10 text-zinc-400 hover:border-white/30"}`}>
          {member.name}
        </button>
      ))}
    </div>
  );
}

function ArticleMembersRow({ article, data, busy, run }: { article: GapArticle } & TabProps) {
  const { t } = useAdminLocale();
  const day = useDay();
  const [selected, setSelected] = useState(() => new Set(article.suggestedMembers.length ? article.suggestedMembers : data.members.map((member) => member.id)));
  const toggle = (id: string) => setSelected((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  return (
    <li className="rounded-lg border border-white/10 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className="min-w-0">
          <Link href={`/admin/news?edit=${article.id}`} className="font-bold text-white hover:text-purple-200">{article.title}</Link>
          <span className="ml-2 text-xs text-zinc-500">{day(article.publishedAt)}</span>
          <span className="mt-1 block text-xs text-zinc-500">
            {article.suggestedMembers.length ? t("Members named in the text are pre-selected.") : t("No member is named: the whole group is pre-selected.")}
          </span>
        </span>
        <button type="button" disabled={busy || !selected.size} className={adminButton.secondary}
          onClick={() => run({ action: "link", items: [...selected].map((targetId) => ({ kind: "article_member", parentId: article.id, targetId })) }, "Links created:")}>
          {t("Save members")}
        </button>
      </div>
      <div className="mt-3"><MemberChips data={data} selected={selected} toggle={toggle} /></div>
    </li>
  );
}

function MembersTab(props: TabProps) {
  const { data, busy, run } = props;
  const { t } = useAdminLocale();
  const day = useDay();
  const events = useSelection(data.eventsWithoutMembers);
  const memberNames = new Map(data.members.map((member) => [member.id, member.name]));

  return (
    <div className="space-y-6">
      <Section
        title="Agenda events without members"
        hint="BABYMONSTER events are usually with the whole group. Linking the members makes the event appear in the member filter of the public agenda. Uncheck solo or partial appearances and set them in the editor."
        actions={
          <>
            <button type="button" className={adminButton.secondary} onClick={() => events.set(events.selected.size ? [] : data.eventsWithoutMembers)}>{events.selected.size ? t("Clear selection") : t("Select all")}</button>
            <button type="button" disabled={busy || !events.selected.size} className={adminButton.primary}
              onClick={() => run({ action: "link", items: [...events.selected].flatMap((parentId) => data.members.map((member) => ({ kind: "event_member", parentId, targetId: member.id }))) }, "Links created:")}>
              {t("Link the whole group")} ({events.selected.size})
            </button>
          </>
        }
      >
        {data.eventsWithoutMembers.length === 0 ? <Empty>Every published event has members.</Empty> : (
          <ul className="grid gap-2 md:grid-cols-2">
            {data.eventsWithoutMembers.map((id) => (
              <li key={id} className="flex items-start gap-3 rounded-lg border border-white/10 p-3 text-sm">
                <Check checked={events.has(id)} onChange={() => events.toggle(id)} label={data.events[id]?.title ?? id} />
                <EventLabel id={id} data={data} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="News without members" hint="Choose who the news is about and save. You can change it later in the news editor.">
        {data.articlesWithoutMembers.length === 0 ? <Empty>Every published news item has members.</Empty> : (
          <ul className="space-y-3">
            {data.articlesWithoutMembers.map((article) => <ArticleMembersRow key={article.id} article={article} {...props} />)}
          </ul>
        )}
      </Section>

      <Section
        title="Videos without members"
        hint="Open the video list filtered by videos without members to fix several at once, or edit one by one."
        actions={<Link href="/admin/videos?members=none&size=100" className={adminButton.secondary}>{t("Edit in bulk")}</Link>}
      >
        {data.videosWithoutMembers.length === 0 ? <Empty>Every published video has members.</Empty> : (
          <ul className="grid gap-2 md:grid-cols-2">
            {data.videosWithoutMembers.map((video) => (
              <li key={video.id} className="flex items-start justify-between gap-3 rounded-lg border border-white/10 p-3 text-sm">
                <span className="min-w-0">
                  <span className="block text-zinc-200">{video.title}</span>
                  <span className="text-xs text-zinc-500">
                    {day(video.publishedAt)}
                    {video.suggestedMembers.length > 0 && <> · {t("Named in the title:")} {video.suggestedMembers.map((id) => memberNames.get(id)).join(", ")}</>}
                  </span>
                </span>
                <Link href={`/admin/videos/${video.id}/edit`} className={adminButton.link}>{t("Edit")}</Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

function ErasTab({ data, busy, run }: TabProps) {
  const { t } = useAdminLocale();
  const day = useDay();
  const [eventEras, setEventEras] = useState<Record<string, string>>(() =>
    Object.fromEntries(data.eventsWithoutEra.map((item) => [item.eventId, item.suggestedEra ?? ""])));
  const [articleEras, setArticleEras] = useState<Record<string, string>>({});
  const eraName = new Map(data.eras.map((era) => [era.id, era.name]));

  async function apply(kind: "event" | "article", choices: Record<string, string>) {
    const byEra = new Map<string, string[]>();
    for (const [id, eraId] of Object.entries(choices)) if (eraId) byEra.set(eraId, [...(byEra.get(eraId) ?? []), id]);
    for (const [eraId, ids] of byEra) await run({ action: "set_era", kind, eraId, ids }, "Items updated:");
  }

  const select = (value: string, onChange: (value: string) => void, label: string) => (
    <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label}
      className="min-h-10 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white">
      <option value="">{t("No era")}</option>
      {data.eras.map((era) => <option key={era.id} value={era.id}>{era.name}</option>)}
    </select>
  );
  const eventChoices = Object.values(eventEras).filter(Boolean).length;
  const articleChoices = Object.values(articleEras).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <Section
        title="Agenda events without era"
        hint="When a linked or same-program video has an era, it comes pre-filled. Check each choice: only events left without an era are changed."
        actions={
          <button type="button" disabled={busy || !eventChoices} className={adminButton.primary} onClick={() => apply("event", eventEras)}>
            {t("Apply eras")} ({eventChoices})
          </button>
        }
      >
        {data.eventsWithoutEra.length === 0 ? <Empty>Every published event has an era.</Empty> : (
          <ul className="space-y-2">
            {data.eventsWithoutEra.map((item) => (
              <li key={item.eventId} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-3 text-sm">
                <span className="min-w-0">
                  <EventLabel id={item.eventId} data={data} />
                  {item.suggestedEra && <span className="mt-1 block text-xs text-purple-300">{t("Suggested by the videos:")} {eraName.get(item.suggestedEra)}</span>}
                </span>
                {select(eventEras[item.eventId] ?? "", (value) => setEventEras((current) => ({ ...current, [item.eventId]: value })), data.events[item.eventId]?.title ?? "")}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="News without era"
        actions={
          <button type="button" disabled={busy || !articleChoices} className={adminButton.primary} onClick={() => apply("article", articleEras)}>
            {t("Apply eras")} ({articleChoices})
          </button>
        }
      >
        {data.articlesWithoutEra.length === 0 ? <Empty>Every published news item has an era.</Empty> : (
          <ul className="space-y-2">
            {data.articlesWithoutEra.map((article) => (
              <li key={article.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-3 text-sm">
                <span className="min-w-0">
                  <Link href={`/admin/news?edit=${article.id}`} className="font-bold text-white hover:text-purple-200">{article.title}</Link>
                  <span className="ml-2 text-xs text-zinc-500">{day(article.publishedAt)}</span>
                </span>
                {select(articleEras[article.id] ?? "", (value) => setArticleEras((current) => ({ ...current, [article.id]: value })), article.title)}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

function StatusTab({ data, busy, run }: TabProps) {
  const { t } = useAdminLocale();
  const events = useSelection(data.pastConfirmed);
  return (
    <Section
      title="Past events still marked as confirmed"
      hint="The date has passed, so the public page still shows the Confirmed badge. Mark them as completed. Uncheck any event that was cancelled or postponed and change it in the editor instead."
      actions={
        <>
          <button type="button" className={adminButton.secondary} onClick={() => events.set(events.selected.size ? [] : data.pastConfirmed)}>{events.selected.size ? t("Clear selection") : t("Select all")}</button>
          <button type="button" disabled={busy || !events.selected.size} className={adminButton.primary}
            onClick={() => run({ action: "complete_events", ids: [...events.selected] }, "Events marked as completed:")}>
            {t("Mark as completed")} ({events.selected.size})
          </button>
        </>
      }
    >
      {data.pastConfirmed.length === 0 ? <Empty>No past event is still marked as confirmed.</Empty> : (
        <ul className="grid gap-2 md:grid-cols-2">
          {data.pastConfirmed.map((id) => (
            <li key={id} className="flex items-start gap-3 rounded-lg border border-white/10 p-3 text-sm">
              <Check checked={events.has(id)} onChange={() => events.toggle(id)} label={data.events[id]?.title ?? id} />
              <EventLabel id={id} data={data} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
