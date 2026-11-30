import ScheduleFeedView from "@/components/editorial/ScheduleFeedView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { editorialRobots } from "@/lib/editorial/metadata";
import { Loading } from "@/components/editorial/Shared";
import { catalogs, eventFeed } from "@/lib/editorial/data";
import { birthdayDay, scheduleCelebrations } from "@/lib/editorial/birthdays";
import { parseFilters, type SearchParams } from "@/lib/editorial/model";

export const metadata:Metadata={title:"Events",robots:editorialRobots};
type Props={searchParams:Promise<SearchParams>};
export default function SchedulePage(props:Props){return <Suspense fallback={<Loading/>}><ScheduleContent {...props}/></Suspense>;}
async function ScheduleContent({searchParams}:Props){
  await connection();
  const now=new Date();
  const f=parseFilters(await searchParams,"schedule",now);
  const result=await Promise.all([catalogs(),eventFeed(f,now)]).catch(()=>null);
  const today=birthdayDay(now);
  const celebrations=scheduleCelebrations(f,today,result?.[0].members.find(member=>member.id===f.member)?.slug);
  return <ScheduleFeedView result={result} f={f} celebrations={celebrations} now={now.toISOString()} today={today} />;
}
