import ScheduleEventView from "@/components/editorial/ScheduleEventView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { editorialRobots } from "@/lib/editorial/metadata";
import { eventBySlug, catalogs, relations } from "@/lib/editorial/data";
import { Loading } from "@/components/editorial/Shared";

export const metadata:Metadata={title:"Event details",robots:editorialRobots};
type Props={params:Promise<{slug:string}>};
export default function EventDetailPage(props:Props){return <Suspense fallback={<Loading/>}><EventContent {...props}/></Suspense>;}
async function EventContent({params}:Props){
  await connection();
  const {slug}=await params;
  const event=await eventBySlug(slug,new Date()).catch(()=>undefined);
  if(event===null)notFound();
  const info=event ? await Promise.all([catalogs(),relations("schedule",event.id)]).catch(()=>null) : null;
  return <ScheduleEventView event={event} info={info} />;
}
