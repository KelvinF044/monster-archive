import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { NEWS_CATEGORIES, publicUrl } from "@/lib/admin/news/model";
import { EVENT_CATEGORIES, EVENT_STATUSES } from "@/lib/admin/schedule/model";
import { editorialHref, localText, PUBLIC_PAGE_SIZE, type Filters } from "@/lib/editorial/model";
import { editorialCopy, label } from "@/lib/editorial/copy";
import type { Catalogs, Event, Relations } from "@/lib/editorial/data";
import { eventVisual } from "./EventVisual";

export const panel = "rounded-xl border border-white/10 bg-white/[0.03]";
export const button = "inline-flex items-center justify-center rounded-full border border-white/15 px-4 py-2.5 text-sm font-bold transition hover:border-purple-400 hover:text-purple-300 focus-visible:outline-2 focus-visible:outline-purple-400";
const control = "mt-2 min-w-0 w-full rounded-lg border border-white/15 bg-[#111217] px-3 text-sm text-white focus:border-purple-400 focus:outline-none";
export function PageFrame({ children }: { children: ReactNode }) { return <main className="min-h-screen bg-transparent px-5 py-12 text-white md:px-10 md:py-20"><div className="mx-auto max-w-7xl">{children}</div></main>; }
export function Heading({ section, locale }: { section:"news"|"schedule"; locale:Locale }) {
  const c = editorialCopy(locale);
  return <header className="mb-10"><p className="mb-4 text-xs font-bold tracking-[0.26em] text-purple-400">MONSTER ARCHIVE / {c[section].toUpperCase()}</p><h1 className="text-5xl font-black tracking-tight md:text-7xl">{c[section]}<span className="text-purple-400">.</span></h1><p className="mt-5 max-w-2xl leading-7 text-zinc-400">{section === "news" ? c.newsIntro : c.scheduleIntro}</p></header>;
}
export function Loading() { return <PageFrame><div className="h-16 w-56 animate-pulse rounded bg-white/5"/><div className="mt-10 grid gap-5 md:grid-cols-3">{[1,2,3].map(i=><div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-white/5"/>)}</div></PageFrame>; }
export function Message({ text, hint }: { text:string; hint?:string }) { return <div className={panel+" p-10 text-center"}><p className="font-bold">{text}</p>{hint && <p className="mt-3 text-sm text-zinc-400">{hint}</p>}</div>; }
export function FilterForm({ section, f, catalog, locale }: { section:"news"|"schedule"; f:Filters; catalog:Catalogs; locale:Locale }) {
  const c = editorialCopy(locale);
  const pt = locale === "pt-BR";
  const categories = section === "news" ? NEWS_CATEGORIES : EVENT_CATEGORIES;
  const select = (name:string,title:string,value:string,options:{id:string;name:string}[]) => <label className="block min-w-0 text-xs font-bold text-zinc-400">{title}<select className={control+" h-10 py-2"} name={name} defaultValue={value}><option value="">{c.all}</option>{options.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label>;
  const active = [
    f.q && { key:"q", text:`“${f.q}”` },
    f.era && { key:"era", text:catalog.eras.find(e=>e.id===f.era)?.name ?? f.era },
    f.member && { key:"member", text:catalog.members.find(m=>m.id===f.member)?.name ?? f.member },
    section === "schedule" && f.status && { key:"status", text:label(f.status,locale) },
  ].filter(Boolean) as { key:"q"|"era"|"member"|"status"; text:string }[];
  const panelFilters = [f.era, f.member, section === "schedule" ? f.status : ""].filter(Boolean).length;
  const chip = (on:boolean) => "tap-target inline-flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-purple-300 " + (on ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/12 bg-white/[0.04] text-zinc-300 hover:border-white/30 hover:text-white");
  return <form key={editorialHref(section,f,{page:1})} action={"/"+section} method="get" className="mb-6 space-y-3">
    {section === "schedule" && <input type="hidden" name="view" value={f.view}/>}
    {section === "schedule" && f.view === "calendar" && <input type="hidden" name="month" value={f.month}/>}
    {f.category && <input type="hidden" name="category" value={f.category}/>}
    <div className="flex items-center gap-2">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">{c.search}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" className="h-11 w-full rounded-full border border-white/12 bg-white/[0.04] pl-10 pr-4 text-sm text-white placeholder:text-zinc-400 focus:border-purple-400 focus:outline-none" name="q" defaultValue={f.q} maxLength={100} placeholder={c.searchPlaceholder}/>
      </label>
      <details className="group relative shrink-0">
        <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 text-sm font-bold text-zinc-200 transition hover:border-white/30 focus-visible:outline-2 focus-visible:outline-purple-300 group-open:border-violet-400 [&::-webkit-details-marker]:hidden">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
          <span className="hidden sm:inline">{pt ? "Filtros" : "Filters"}</span>
          {panelFilters > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-hot px-1 text-[11px] font-black text-white">{panelFilters}</span>}
          <span className="sr-only sm:hidden">{pt ? "Filtros" : "Filters"}</span>
        </summary>
        <div className="absolute right-0 z-30 mt-2 w-[min(20rem,calc(100vw-2.5rem))] space-y-3 rounded-2xl border border-white/12 bg-night-800 p-4 shadow-2xl shadow-black/60">
          {select("era",c.era,f.era,catalog.eras)}
          {select("member",c.member,f.member,catalog.members)}
          {section === "schedule" && select("status",c.status,f.status,EVENT_STATUSES.map(id=>({id,name:label(id,locale)})))}
          <div className="flex items-center gap-2 pt-1">
            <button className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 text-sm font-black text-white hover:brightness-110" type="submit">{c.apply}</button>
            <Link className="inline-flex h-10 items-center justify-center rounded-full border border-white/15 px-4 text-sm font-bold text-zinc-300 hover:text-white" href={editorialHref(section,f,{q:"",category:"",era:"",member:"",status:"",page:1})}>{c.reset}</Link>
          </div>
        </div>
      </details>
    </div>
    {active.length > 0 && <div className="flex flex-wrap gap-2">
      {active.map(item => <Link key={item.key} href={editorialHref(section,f,{[item.key]:"",page:1})} aria-label={(pt ? "Remover filtro " : "Remove filter ")+item.text} className="tap-target inline-flex h-8 items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/15 pl-3 pr-2 text-xs font-bold text-violet-100 hover:border-violet-300">
        {item.text}<span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-white/10 text-[11px]">✕</span>
      </Link>)}
    </div>}
    <nav aria-label={c.category} className="-mx-5 flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
      <Link href={editorialHref(section,f,{category:"",page:1})} aria-current={!f.category ? "page" : undefined} className={chip(!f.category)}>{c.all}</Link>
      {categories.map(id => <Link key={id} href={editorialHref(section,f,{category:id,page:1})} aria-current={f.category===id ? "page" : undefined} className={chip(f.category===id)}>
        {section === "schedule" && <span aria-hidden="true">{eventVisual(id as Event["category"]).icon}</span>}{label(id,locale)}
      </Link>)}
    </nav>
  </form>;
}
export function Pagination({ section, f, total, locale }: { section:"news"|"schedule"; f:Filters;total:number;locale:Locale }) {
  const c = editorialCopy(locale), pages = Math.max(1,Math.ceil(total/PUBLIC_PAGE_SIZE));
  if (pages===1 && f.page===1) return null;
  return <nav aria-label={locale === "pt-BR" ? "Paginação" : "Pagination"} className="mt-8 flex items-center justify-center gap-4">
    {f.page>1 ? <Link className={button} href={editorialHref(section,f,{page:Math.min(pages,f.page-1)})}>{c.previous}</Link> : <span className="text-sm text-zinc-500">{c.previous}</span>}
    <span className="text-sm tabular-nums text-zinc-400">{f.page} / {pages}</span>
    {f.page<pages ? <Link className={button} href={editorialHref(section,f,{page:f.page+1})}>{c.next}</Link> : <span className="text-sm text-zinc-500">{c.next}</span>}
  </nav>;
}
export function ExternalLink({ url, children }: { url:string|null;children:ReactNode }) {
  const safe = publicUrl(url);
  return safe ? <a className="break-words text-purple-300 underline-offset-4 hover:underline" href={safe} target="_blank" rel="noopener noreferrer">{children} ↗</a> : <span>{children}</span>;
}
export function RelationPanel({ relations, locale, section }: { relations:Relations;locale:Locale;section:"news"|"schedule" }) {
  const c=editorialCopy(locale);
  const title = section === "schedule" ? (locale === "pt-BR" ? "Notícias relacionadas" : "Related news")
    : (locale === "pt-BR" ? "Eventos relacionados" : "Related events");
  return <aside className="space-y-5">
    {relations.editorial.length>0 && <section className={panel+" p-5"}>
      <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-zinc-400">{title}</h2>
      <ul className="space-y-3 text-sm">{relations.editorial.map(item=><li key={item.href}>
        <Link className="text-purple-300 hover:underline" href={item.href}>{localText(item.title_pt,item.title_en,locale)} ↗</Link>
      </li>)}</ul>
    </section>}
    {relations.sources.length>0&&<section className={panel+" p-5"}><h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-zinc-400">{c.source}</h2><ul className="space-y-3 text-sm">{relations.sources.map((s,i)=><li key={i}><ExternalLink url={s.source_url}>{s.source_name}</ExternalLink></li>)}</ul></section>}
    {relations.members.length>0&&<section className={panel+" p-5"}><h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-zinc-400">{c.relatedMembers}</h2><div className="flex flex-wrap gap-2">{relations.members.map(m=><Link key={m.id} className={button} href={"/members/"+encodeURIComponent(m.slug)}>{m.name}</Link>)}</div></section>}
    {relations.videos.length>0&&<section className={panel+" p-5"}><h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-zinc-400">{c.relatedVideos}</h2><ul className="space-y-3 text-sm">{relations.videos.map(v=><li key={v.href}><Link className="text-purple-300 hover:underline" href={v.href}>{v.title} ↗</Link></li>)}</ul></section>}
  </aside>;
}
export function BackLink({ section,locale }: { section:"news"|"schedule";locale:Locale }) { const c=editorialCopy(locale);return <Link href={"/"+section} className="mb-7 inline-flex text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-purple-300">← {c.back} {c[section]}</Link>; }
