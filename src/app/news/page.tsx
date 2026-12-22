import NewsFeedView from "@/components/editorial/NewsFeedView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { editorialRobots } from "@/lib/editorial/metadata";
import { Loading } from "@/components/editorial/Shared";
import { catalogs, newsFeed } from "@/lib/editorial/data";
import { parseFilters, type SearchParams } from "@/lib/editorial/model";
import { getLang, getTranslate } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { PageTexts } from "@/components/LanguageProvider";
import { pageContentTexts } from "@/lib/translations/content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return pageMetadata({
    title: t("Notícias", "News"),
    description: t("Notícias do BABYMONSTER com fonte: lançamentos, turnê, prêmios e atividades das integrantes.", "BABYMONSTER news with sources: releases, tour, awards and member activities."),
    path: "/news",
    robots: editorialRobots,
  });
}
type Props = { searchParams: Promise<SearchParams> };
export default function NewsPage(props: Props) {
  return <Suspense fallback={<Loading/>}><NewsContent {...props}/></Suspense>;
}
async function NewsContent({searchParams}:Props) {
  await connection();
  const f = parseFilters(await searchParams,"news",new Date());
  const result = await Promise.all([catalogs(),newsFeed(f)]).catch(()=>null);
  const feed = result?.[1];
  const texts = await pageContentTexts(await getLang(), [feed?.featured, ...(feed?.articles ?? [])].map((item) => item?.summary_en));
  return <PageTexts texts={texts}><NewsFeedView result={result} f={f} /></PageTexts>;
}
