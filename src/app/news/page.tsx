import NewsFeedView from "@/components/editorial/NewsFeedView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { editorialRobots } from "@/lib/editorial/metadata";
import { Loading } from "@/components/editorial/Shared";
import { catalogs, newsFeed } from "@/lib/editorial/data";
import { parseFilters, type SearchParams } from "@/lib/editorial/model";
import { getTranslate } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  return { title: t("Notícias", "News"), robots: editorialRobots };
}
type Props = { searchParams: Promise<SearchParams> };
export default function NewsPage(props: Props) {
  return <Suspense fallback={<Loading/>}><NewsContent {...props}/></Suspense>;
}
async function NewsContent({searchParams}:Props) {
  await connection();
  const f = parseFilters(await searchParams,"news",new Date());
  const result = await Promise.all([catalogs(),newsFeed(f)]).catch(()=>null);
  return <NewsFeedView result={result} f={f} />;
}
