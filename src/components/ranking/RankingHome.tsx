"use client";

import PageHeader, { PAGE_TOP } from "@/components/PageHeader";
import ItemPicture from "@/components/fan-image/ItemPicture";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "@/components/SiteLink";
import { useMemberImages } from "@/lib/design/useMemberImages";
import type { RankingItem } from "@/lib/ranking/items";

const card = "group block overflow-hidden rounded-3xl border border-white/10 bg-night-800 transition hover:border-fuchsia-300/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400";
const button = "mt-5 inline-flex min-h-11 items-center rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 text-sm font-bold text-white shadow-lg shadow-violet-900/40 transition group-hover:brightness-115";

/** The two rankings of the site. */
export default function RankingHome({ members, songs }: { members: RankingItem[]; songs: RankingItem[] }) {
  const { t } = useLanguage();
  const photos = useMemberImages();
  const covers = songs.filter((song) => song.videoId).slice(-6);

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className={`mx-auto max-w-7xl px-4 pb-16 sm:px-6 ${PAGE_TOP}`}>
        <PageHeader eyebrow={t("1 CONTRA 1", "1 VS 1")} title={t("Seu ranking", "Your ranking")}
          intro={t("Escolha entre duas de cada vez. No final, leve uma imagem pronta para postar.", "Choose between two at a time. At the end, take an image ready to post.")} />
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          <Link href="/ranking/members" className={card}>
            <div className="flex h-56 sm:h-72">
              {members.map((member) => <span key={member.slug} className="relative flex-1 overflow-hidden"><ItemPicture item={member} photos={photos} width={256} lettering={false} /></span>)}
            </div>
            <div className="p-5 sm:p-6">
              <h2 className="text-3xl leading-none md:text-4xl">{t("Integrantes", "Members")}</h2>
              <p className="mt-2.5 text-[15px] leading-6 text-zinc-300">{t("As sete em ordem, da sua favorita em diante. Leva cerca de um minuto.", "All seven in order, starting with your bias. It takes about a minute.")}</p>
              <span className={button}>{t("Montar o ranking", "Make the ranking")} →</span>
            </div>
          </Link>
          <Link href="/ranking/songs" className={card}>
            <div className="grid h-56 grid-cols-3 sm:h-72">
              {covers.map((song) => <span key={song.slug} className="relative overflow-hidden"><ItemPicture item={song} photos={photos} width={320} /></span>)}
            </div>
            <div className="p-5 sm:p-6">
              <h2 className="text-3xl leading-none md:text-4xl">{t("Top 5 de músicas", "Top 5 songs")}</h2>
              <p className="mt-2.5 text-[15px] leading-6 text-zinc-300">{t("Marque as músicas de que você mais gosta e decida os duelos entre elas.", "Mark the songs you like most and decide the duels between them.")}</p>
              <span className={button}>{t("Escolher as músicas", "Choose the songs")} →</span>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
