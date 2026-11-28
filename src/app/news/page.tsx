import NewsFeedView from "@/components/editorial/NewsFeedView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { editorialRobots } from "@/lib/editorial/metadata";
import { Loading } from "@/components/editorial/Shared";
import { catalogs, newsFeed } from "@/lib/editorial/data";
import { parseFilters, type SearchParams } from "@/lib/editorial/model";

export const metadata: Metadata = { title: "News", robots: editorialRobots };
type Props = { searchParams: Promise<SearchParams> };
export default function NewsPage(props: Props) {
  return <Suspense fallback={<Loading/>}><NewsContent {...props}/></Suspense>;
}
async function NewsContent({searchParams}:Props) {
  await connection();
  const now = new Date();
  const f = parseFilters(await searchParams,"news",now);
  const result = await Promise.all([catalogs(),newsFeed(f,now)]).catch(()=>null);
  return <NewsFeedView result={result} f={f} />;
}
