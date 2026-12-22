import ScheduleEventView from "@/components/editorial/ScheduleEventView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { editorialRobots } from "@/lib/editorial/metadata";
import { eventBySlug, catalogs, relations } from "@/lib/editorial/data";
import { Loading } from "@/components/editorial/Shared";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, babymonster, describe, localizedImage, pageMetadata } from "@/lib/seo";
import { getLang, getLocale, getTranslate } from "@/lib/i18n/server";
import { PageTexts } from "@/components/LanguageProvider";
import { pageContentTexts } from "@/lib/translations/content";
import { loadGuideCards, loadWatchLinks } from "@/lib/shows/data";
import { createStatelessAuthClient } from "@/lib/supabase/server";

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const t = await getTranslate();
  await connection();
  const {slug}=await params;
  const event=await eventBySlug(slug,new Date()).catch(()=>null);
  if(!event)return {title:"Event details",robots:editorialRobots};
  const locale=await getLocale();
  const title=t.pick({pt:event.title_pt,en:event.title_en})||t("Evento","Event details");
  const where=[event.venue_name,event.location].filter(Boolean).join(", ");
  const when=event.starts_on??"";
  const fallback=when&&where?t("Evento do BABYMONSTER em {when} · {where}.","BABYMONSTER event on {when} at {where}.",{when,where}):when?t("Evento do BABYMONSTER em {when}.","BABYMONSTER event on {when}.",{when}):where?t("Evento do BABYMONSTER · {where}.","BABYMONSTER event at {where}.",{where}):t("Evento do BABYMONSTER.","BABYMONSTER event.");
  const summary=t.pick({pt:event.summary_pt,en:event.summary_en});
  return pageMetadata({title,description:describe(summary)||fallback,path:`/schedule/${event.slug}`,image:localizedImage(`/schedule/${event.slug}/og`,locale),robots:editorialRobots,locale});
}
const statusMap:Record<string,string>={cancelled:"EventCancelled",postponed:"EventPostponed",rescheduled:"EventRescheduled"};
type Props={params:Promise<{slug:string}>};
export default function EventDetailPage(props:Props){return <Suspense fallback={<Loading/>}><EventContent {...props}/></Suspense>;}
async function EventContent({params}:Props){
  await connection();
  const {slug}=await params;
  const event=await eventBySlug(slug,new Date()).catch(()=>undefined);
  if(event===null)notFound();
  const now=new Date();
  const db=createStatelessAuthClient();
  const [info,guides,watchLinks]=event ? await Promise.all([
    Promise.all([catalogs(),relations("schedule",event.id)]).catch(()=>null),
    loadGuideCards(db).catch(()=>[]),
    loadWatchLinks(db,event.id).catch(()=>[]),
  ]) : [null,[],[]];
  const guide=guides.find(item=>item.dates.some(date=>date.eventId===event?.id));
  const start=event?(event.time_kind==="timed"&&event.starts_at?event.starts_at:event.starts_on):null;
  const end=event?(event.time_kind==="timed"&&event.ends_at?event.ends_at:event.ends_on):null;
  const place=event?.venue_name||event?.location;
  const data=event&&start&&place?{"@type":"Event",name:event.title_en||event.title_pt,description:describe(event.summary_en||event.summary_pt,300)||undefined,startDate:start,...(end?{endDate:end}:{}),eventStatus:`https://schema.org/${statusMap[event.event_status??""]??"EventScheduled"}`,eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",location:{"@type":"Place",name:place,address:event.location||place},performer:babymonster,url:`${SITE_URL}/schedule/${event.slug}`,...(event.official_event_url?{sameAs:event.official_event_url}:{})}:null;
  const texts=await pageContentTexts(await getLang(),[event?.summary_en]);
  return <PageTexts texts={texts}>{data&&<JsonLd data={data}/>}<ScheduleEventView event={event} info={info} guide={guide} watchLinks={watchLinks} now={now.toISOString()} /></PageTexts>;
}
