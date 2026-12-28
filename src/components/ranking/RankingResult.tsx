"use client";

import FanImage, { quietButton } from "@/components/fan-image/FanImage";
import { pictureOf, type Photos } from "@/components/fan-image/ItemPicture";
import { useLanguage } from "@/components/LanguageProvider";
import { drawRanking } from "@/components/ranking/ranking-image";
import Link from "@/components/SiteLink";
import { pageUrl } from "@/lib/i18n/paths";
import type { RankingItem, RankingKind } from "@/lib/ranking/items";

/** The finished ranking, ready to share. */
export default function RankingResult({ kind, ranked, photos, onRestart }: { kind: RankingKind; ranked: RankingItem[]; photos: Photos; onRestart: () => void }) {
  const { t, lang } = useLanguage();
  const songs = kind === "songs";
  const title = songs ? t("Meu top 5", "My top 5") : t("Meu ranking", "My ranking");
  const list = ranked.map((item, index) => `${index + 1}. ${item.name}`).join("\n");

  return (
    <FanImage
      draw={(format) => drawRanking({ kind, format, title, madeByFan: t("Feito por fã", "Made by a fan"), items: ranked.map((item, index) => ({ ...item, picture: pictureOf(item, photos, index ? 384 : 640) })) })}
      drawKey={[lang, Object.keys(photos).length, ...ranked.map((item) => item.slug)].join()}
      alt={`${title}: ${ranked.map((item) => item.name).join(", ")}`}
      fallback={<ol className="grid h-full content-center gap-2 p-8 text-xl font-bold">{ranked.map((item, index) => <li key={item.slug}>{index + 1}. {item.name}</li>)}</ol>}
      fileName={`babymonster-ranking-${kind}.png`}
      text={`${songs ? t("Meu top 5 de músicas do BABYMONSTER:", "My top 5 BABYMONSTER songs:") : t("Meu ranking do BABYMONSTER:", "My BABYMONSTER ranking:")}\n${list}\n\n${t("Faça o seu:", "Make yours:")}`}
      link={pageUrl(`/ranking/${kind}`, lang)}
      intro={<>
        <h2 className="text-3xl leading-tight md:text-5xl">{songs ? t("{name} é a sua número 1!", "{name} is your number 1!", { name: ranked[0].name }) : t("{name} é a sua favorita!", "{name} is your bias!", { name: ranked[0].name })}</h2>
        <p className="mt-3 text-[15px] leading-6 text-zinc-300">{t("Poste a imagem e marque quem precisa fazer também.", "Post the image and tag someone who needs to do it too.")}</p>
      </>}
    >
      <h3 className="mt-8 text-sm font-bold text-zinc-300">{songs ? t("Ouça e veja cada uma", "Listen to and watch each one") : t("Conheça melhor cada uma", "Get to know each one")}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {ranked.map((item) => <li key={item.slug}><Link href={songs ? `/songs/${item.slug}` : `/members/${item.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-white/12 bg-white/[0.05] px-4 text-sm font-bold text-zinc-200 transition hover:border-fuchsia-300/50 hover:text-white">{item.name}</Link></li>)}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
        <button type="button" className={quietButton} onClick={onRestart}>{t("Fazer de novo", "Do it again")}</button>
        <Link href={songs ? "/ranking/members" : "/ranking/songs"} className={quietButton}>{songs ? t("Ranking de integrantes", "Member ranking") : t("Top 5 de músicas", "Top 5 songs")} →</Link>
      </div>
    </FanImage>
  );
}
