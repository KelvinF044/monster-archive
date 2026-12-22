"use client";

import { useRouter } from "next/navigation";

import { FailedView } from "@/components/ErrorViews";
import { useLanguage } from "@/components/LanguageProvider";

type Props = {
  section: "watch";
  title: "errorTitle" | "collectionErrorTitle" | "collectionVideosErrorTitle" | "videosErrorTitle";
} | {
  section: "videoPage";
  title: "collectionErrorTitle" | "videoErrorTitle" | "relationshipErrorTitle";
};

/** A video page that could not read the archive. The technical reason stays in the server log. */
export default function WatchPageError(props: Props) {
  const { dictionary } = useLanguage();
  const router = useRouter();
  const title = props.section === "watch" ? dictionary.watch[props.title] : dictionary.videoPage[props.title];
  return <FailedView title={title} onRetry={() => router.refresh()} />;
}
