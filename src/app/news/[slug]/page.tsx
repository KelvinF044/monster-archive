import NewsArticleView from "@/components/editorial/NewsArticleView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { editorialRobots } from "@/lib/editorial/metadata";
import { articleBySlug, catalogs, relations } from "@/lib/editorial/data";
import { Loading } from "@/components/editorial/Shared";
import JsonLd from "@/components/JsonLd";
import { SITE_NAME, SITE_URL, babymonster, describe, pageMetadata } from "@/lib/seo";
import { getLang, getLocale, getTranslate } from "@/lib/i18n/server";
import { PageTexts } from "@/components/LanguageProvider";
import { pageContentTexts } from "@/lib/translations/content";

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const t = await getTranslate();
  await connection();
  const {slug}=await params;
  const article=await articleBySlug(slug).catch(()=>null);
  if(!article)return {title:"News article",robots:editorialRobots};
  const locale=await getLocale();
  const title=t.pick({pt:article.title_pt,en:article.title_en})||t("Notícia","News article");
  const description=t.pick({pt:article.summary_pt,en:article.summary_en})||t.pick({pt:article.body_pt,en:article.body_en});
  const alt=t.pick({pt:article.cover_image_alt_pt,en:article.cover_image_alt_en});
  return pageMetadata({title,description:describe(description),path:`/news/${article.slug}`,image:article.cover_image_url,imageAlt:alt||title,type:"article",robots:editorialRobots,locale});
}
type Props={params:Promise<{slug:string}>};
export default function NewsDetailPage(props:Props){return <Suspense fallback={<Loading/>}><ArticleContent {...props}/></Suspense>;}
async function ArticleContent({params}:Props){
  await connection();
  const {slug}=await params;
  const article=await articleBySlug(slug).catch(()=>undefined);
  if(article===null)notFound();
  const info=article ? await Promise.all([catalogs(),relations("news",article.id)]).catch(()=>null) : null;
  const data=article?{"@type":"NewsArticle",headline:article.title_en||article.title_pt,description:describe(article.summary_en||article.summary_pt,300),datePublished:article.display_date,url:`${SITE_URL}/news/${article.slug}`,...(article.cover_image_url?{image:[article.cover_image_url]}:{}),about:babymonster,publisher:{"@type":"Organization",name:SITE_NAME,url:SITE_URL}}:null;
  const texts=await pageContentTexts(await getLang(),[article?.summary_en,article?.body_en]);
  return <PageTexts texts={texts}>{data&&<JsonLd data={data}/>}<NewsArticleView article={article} info={info} /></PageTexts>;
}
