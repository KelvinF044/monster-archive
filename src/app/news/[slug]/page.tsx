import NewsArticleView from "@/components/editorial/NewsArticleView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { editorialRobots } from "@/lib/editorial/metadata";
import { articleBySlug, catalogs, relations } from "@/lib/editorial/data";
import { Loading } from "@/components/editorial/Shared";

export const metadata:Metadata={title:"News article",robots:editorialRobots};
type Props={params:Promise<{slug:string}>};
export default function NewsDetailPage(props:Props){return <Suspense fallback={<Loading/>}><ArticleContent {...props}/></Suspense>;}
async function ArticleContent({params}:Props){
  await connection();
  const {slug}=await params;
  const article=await articleBySlug(slug,new Date()).catch(()=>undefined);
  if(article===null)notFound();
  const info=article ? await Promise.all([catalogs(),relations("news",article.id)]).catch(()=>null) : null;
  return <NewsArticleView article={article} info={info} />;
}
