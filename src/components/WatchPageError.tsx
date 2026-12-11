"use client";

import { useLanguage } from "@/components/LanguageProvider";

type Props = ({
  section: "watch";
  title: "errorTitle" | "collectionErrorTitle" | "collectionVideosErrorTitle" | "videosErrorTitle";
} | {
  section: "videoPage";
  title: "collectionErrorTitle" | "videoErrorTitle" | "relationshipErrorTitle";
}) & { detail: string; showDescription?: boolean };

export default function WatchPageError(props: Props) {
  const { dictionary } = useLanguage();
  const title = props.section === "watch" ? dictionary.watch[props.title] : dictionary.videoPage[props.title];

  return (
    <main className="min-h-[60vh] bg-transparent px-6 py-20 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-black text-red-400">{title}</h1>
        {props.showDescription && <p className="mt-4 text-sm text-zinc-400">{dictionary.watch.errorDescription}</p>}
        <p className="mt-4 break-words text-sm text-zinc-400">{props.detail}</p>
      </div>
    </main>
  );
}
