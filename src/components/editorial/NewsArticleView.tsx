"use client";

import type { Article, Catalogs, Relations } from "@/lib/editorial/data";
import { displayDate, localText } from "@/lib/editorial/model";
import { editorialCopy, label } from "@/lib/editorial/copy";
import { BackLink, ExternalLink, Message, PageFrame, RelationPanel } from "@/components/editorial/Shared";
import Cover from "@/components/editorial/Cover";
import AutomaticSeal from "@/components/translations/AutomaticSeal";
import { useLanguage } from "@/components/LanguageProvider";

export default function NewsArticleView({ article, info }: { article?: Article; info: [Catalogs, Relations] | null }) {
  const { t } = useLanguage();
  const c = editorialCopy(t);
  if (!article) return <PageFrame><BackLink section="news"/><Message text={c.unavailable}/></PageFrame>;

  const era=info?.[0].eras.find(e=>e.id===article.era_id);
  const body = localText(article.body_pt, article.body_en, t);
  const original = info?.[1].sources[0];
  return <PageFrame><BackLink section="news"/>
    <article className="mx-auto max-w-6xl">
      <header className="mb-8 max-w-4xl"><p className="text-xs font-bold uppercase tracking-widest text-purple-300">{label(article.category,t)}{era?" / "+era.name:""}</p>
      <h1 className="mt-4 text-4xl font-black leading-tight md:text-6xl">{localText(article.title_pt,article.title_en,t)}</h1>
      <p className="mt-5 text-sm text-zinc-400">{c.published} <time dateTime={article.display_date??undefined}>{displayDate(article.display_date,t)}</time></p>
      <AutomaticSeal className="mt-4" of={[article.title_en, article.summary_en, article.body_en]}/></header>
      {article.cover_image_url&&<figure className="mb-8 overflow-hidden rounded-xl border border-white/10"><Cover url={article.cover_image_url} alt={localText(article.cover_image_alt_pt,article.cover_image_alt_en,t)} contain/>
        {(article.cover_image_credit||article.cover_image_source_url)&&<figcaption className="flex flex-wrap gap-x-4 gap-y-2 bg-white/[0.03] px-4 py-3 text-xs text-zinc-400">{article.cover_image_credit&&<span>{c.imageCredit}: {article.cover_image_credit}</span>}{article.cover_image_source_url&&<ExternalLink url={article.cover_image_source_url}>{c.imageSource}</ExternalLink>}</figcaption>}
      </figure>}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0"><p className="whitespace-pre-wrap break-words text-xl font-semibold leading-9 text-zinc-200">{localText(article.summary_pt,article.summary_en,t)}</p>
          {body && <section className="mt-7">
            <h2 className="mb-3 text-lg font-bold">{c.articleBody}</h2>
            <div className="whitespace-pre-wrap break-words text-base leading-8 text-zinc-300">{body}</div>
          </section>}
          {original && <p className="mt-6 text-sm font-semibold">
            <ExternalLink url={original.source_url}>{c.readOriginal} · {original.source_name}</ExternalLink>
          </p>}
        </div>
        {info?<RelationPanel relations={info[1]} section="news"/>:<Message text={c.unavailable}/>}
      </div>
    </article>
  </PageFrame>;
}
