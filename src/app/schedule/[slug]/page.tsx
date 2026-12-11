import ScheduleEventView from "@/components/editorial/ScheduleEventView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { editorialRobots } from "@/lib/editorial/metadata";
import { eventBySlug, catalogs, relations } from "@/lib/editorial/data";
import { Loading } from "@/components/editorial/Shared";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, babymonster, describe, pageMetadata } from "@/lib/seo";

export async function generateMetadata({params}:Props):Promise<Metadata>{
  await connection();
  const {slug}=await params;
  const event=await eventBySlug(slug,new Date()).catch(()=>null);
  if(!event)return {title:"Event details",robots:editorialRobots};
  const title=event.title_en||event.title_pt||"Event details";
  const where=[event.venue_name,event.location].filter(Boolean).join(", ");
  const when=event.starts_on??"";
  const fallback=`BABYMONSTER event${when?` on ${when}`:""}${where?` at ${where}`:""}.`;
  return pageMetadata({title,description:describe(event.summary_en||event.summary_pt)||fallback,path:`/schedule/${event.slug}`,robots:editorialRobots});
}
const statusMap:Record<string,string>={cancelled:"EventCancelled",postponed:"EventPostponed",rescheduled:"EventRescheduled"};
type Props={params:Promise<{slug:string}>};
export default function EventDetailPage(props:Props){return <Suspense fallback={<Loading/>}><EventContent {...props}/></Suspense>;}
async function EventContent({params}:Props){
  await connection();
  const {slug}=await params;
  const event=await eventBySlug(slug,new Date()).catch(()=>undefined);
  if(event===null)notFound();
  const info=event ? await Promise.all([catalogs(),relations("schedule",event.id)]).catch(()=>null) : null;
  const start=event?(event.time_kind==="timed"&&event.starts_at?event.starts_at:event.starts_on):null;
  const end=event?(event.time_kind==="timed"&&event.ends_at?event.ends_at:event.ends_on):null;
  const place=event?.venue_name||event?.location;
  const data=event&&start&&place?{"@type":"Event",name:event.title_en||event.title_pt,description:describe(event.summary_en||event.summary_pt,300)||undefined,startDate:start,...(end?{endDate:end}:{}),eventStatus:`https://schema.org/${statusMap[event.event_status??""]??"EventScheduled"}`,eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",location:{"@type":"Place",name:place,address:event.location||place},performer:babymonster,url:`${SITE_URL}/schedule/${event.slug}`,...(event.official_event_url?{sameAs:event.official_event_url}:{})}:null;
  return <>{data&&<JsonLd data={data}/>}<ScheduleEventView event={event} info={info} /></>;
}
