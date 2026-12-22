import ScheduleFeedView from "@/components/editorial/ScheduleFeedView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { editorialRobots } from "@/lib/editorial/metadata";
import { Loading } from "@/components/editorial/Shared";
import { catalogs, eventFeed, latestTour } from "@/lib/editorial/data";
import { birthdayDay, scheduleCelebrations } from "@/lib/editorial/birthdays";
import { parseFilters, type SearchParams } from "@/lib/editorial/model";
import { loadGuideCards } from "@/lib/shows/data";
import { guideIsCurrent } from "@/lib/shows/model";
import { createStatelessAuthClient } from "@/lib/supabase/server";
import { getTranslate } from "@/lib/i18n/server";

export async function generateMetadata():Promise<Metadata>{
  const t=await getTranslate();
  return {title:t("Agenda","Events"),robots:editorialRobots};
}
type Props={searchParams:Promise<SearchParams>};
export default function SchedulePage(props:Props){return <Suspense fallback={<Loading/>}><ScheduleContent {...props}/></Suspense>;}
async function ScheduleContent({searchParams}:Props){
  await connection();
  const now=new Date();
  const f=parseFilters(await searchParams,"schedule",now);
  const firstPage=f.view==="upcoming"&&f.page===1;
  const [result,tour,guides]=await Promise.all([
    Promise.all([catalogs(),eventFeed(f,now)]).catch(()=>null),
    firstPage?latestTour().catch(()=>null):Promise.resolve(null),
    firstPage?loadGuideCards(createStatelessAuthClient()).catch(()=>[]):Promise.resolve([]),
  ]);
  const today=birthdayDay(now);
  const celebrations=scheduleCelebrations(f,today,result?.[0].members.find(member=>member.id===f.member)?.slug);
  return <ScheduleFeedView result={result} tour={tour} guides={guides.filter(guide=>guideIsCurrent(guide,now,365,14))} f={f} celebrations={celebrations} now={now.toISOString()} today={today} />;
}
