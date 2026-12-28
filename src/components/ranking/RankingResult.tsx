"use client";

import { useEffect, useState } from "react";

import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { pictureOf, type Photos } from "@/components/ranking/ItemPicture";
import { drawRanking, type RankingFormat } from "@/components/ranking/ranking-image";
import Link from "@/components/SiteLink";
import { pageUrl } from "@/lib/i18n/paths";
import type { RankingItem, RankingKind } from "@/lib/ranking/items";

const main = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 text-[15px] font-bold text-white shadow-lg shadow-violet-900/40 transition hover:brightness-115 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400";
const quiet = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-zinc-100 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-purple-400";

type Drawn = { file: File; url: string; shareable: boolean };

/** The finished ranking as an image made in the browser (post or story), ready to share. */
export default function RankingResult({ kind, ranked, photos, onRestart }: { kind: RankingKind; ranked: RankingItem[]; photos: Photos; onRestart: () => void }) {
  const { t, lang } = useLanguage();
  const [format, setFormat] = useState<RankingFormat>("post");
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const [failed, setFailed] = useState(false);
  const songs = kind === "songs";
  const title = songs ? t("Meu top 5", "My top 5") : t("Meu ranking", "My ranking");
  const madeByFan = t("Feito por fã", "Made by a fan");
  const key = ranked.map((item) => item.slug).join(",");
  const link = pageUrl(`/ranking/${kind}`, lang);
  const list = ranked.map((item, index) => `${index + 1}. ${item.name}`).join("\n");
  const text = `${songs ? t("Meu top 5 de músicas do BABYMONSTER:", "My top 5 BABYMONSTER songs:") : t("Meu ranking do BABYMONSTER:", "My BABYMONSTER ranking:")}\n${list}\n\n${t("Faça o seu:", "Make yours:")}`;

  useEffect(() => {
    let alive = true;
    let url = "";
    drawRanking({ kind, format, title, madeByFan, items: ranked.map((item, index) => ({ ...item, picture: pictureOf(item, photos, index ? 384 : 640) })) })
      .then((blob) => {
        if (!alive) return;
        url = URL.createObjectURL(blob);
        const file = new File([blob], `babymonster-ranking-${kind}.png`, { type: "image/png" });
        // Computers may "share" files too, but the download is what helps there.
        const shareable = window.matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [file] }));
        setDrawn({ file, url, shareable });
        setFailed(false);
      })
      .catch((error) => { console.error("Could not draw the ranking:", error); if (alive) setFailed(true); });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
    // `key` stands for the ranking: the list itself is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, kind, format, title, madeByFan, photos]);

  async function share() {
    if (drawn) await navigator.share({ files: [drawn.file], text: `${text} ${link}` }).catch(() => undefined);
  }

  return (
    <section className="mt-6 grid gap-7 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-10">
      <div>
        <div role="group" aria-label={t("Formato da imagem", "Image format")} className="mb-3 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
          {(["post", "story"] as const).map((value) => (
            <button key={value} type="button" aria-pressed={format === value} onClick={() => setFormat(value)}
              className={`min-h-10 rounded-full text-sm font-bold transition ${format === value ? "bg-white text-night" : "text-zinc-300 hover:text-white"}`}>
              {value === "post" ? t("Post", "Post") : t("Story", "Story")}
            </button>
          ))}
        </div>
        <div className={`relative mx-auto overflow-hidden rounded-2xl border border-white/10 bg-night-800 ${format === "post" ? "aspect-[4/5]" : "aspect-[9/16] max-w-80"}`}>
          {drawn && !failed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={drawn.url} alt={`${title}: ${ranked.map((item) => item.name).join(", ")}`} data-testid="ranking-image" className="h-full w-full object-contain" />
          ) : failed ? (
            <ol className="grid h-full content-center gap-2 p-8 text-xl font-bold">{ranked.map((item, index) => <li key={item.slug}>{index + 1}. {item.name}</li>)}</ol>
          ) : <span className="absolute inset-0 animate-pulse bg-white/5" />}
        </div>
      </div>

      <div>
        <h2 className="text-3xl leading-tight md:text-5xl">{songs ? t("{name} é a sua número 1!", "{name} is your number 1!", { name: ranked[0].name }) : t("{name} é a sua favorita!", "{name} is your bias!", { name: ranked[0].name })}</h2>
        <p className="mt-3 text-[15px] leading-6 text-zinc-300">{t("Poste a imagem e marque quem precisa fazer também.", "Post the image and tag someone who needs to do it too.")}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {drawn?.shareable
            ? <button type="button" className={main} onClick={share}><Icon name="share" className="size-4" />{t("Compartilhar imagem", "Share image")}</button>
            : <a className={`${main} ${drawn ? "" : "pointer-events-none opacity-50"}`} href={drawn?.url} download={drawn?.file.name}>{t("Baixar imagem", "Download image")}</a>}
          <a className={quiet} target="_blank" rel="noopener noreferrer" href={`https://x.com/intent/post?${new URLSearchParams({ text, url: link })}`}>{t("Postar no X", "Post on X")}</a>
        </div>
        {!drawn?.shareable && <p className="mt-3 text-xs leading-5 text-zinc-400">{t("No X, anexe a imagem que você baixou: o texto e o link já vão prontos.", "On X, attach the image you downloaded: the text and the link are already filled in.")}</p>}

        <h3 className="mt-8 text-sm font-bold text-zinc-300">{songs ? t("Ouça e veja cada uma", "Listen to and watch each one") : t("Conheça melhor cada uma", "Get to know each one")}</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {ranked.map((item) => <li key={item.slug}><Link href={songs ? `/songs/${item.slug}` : `/members/${item.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-white/12 bg-white/[0.05] px-4 text-sm font-bold text-zinc-200 transition hover:border-fuchsia-300/50 hover:text-white">{item.name}</Link></li>)}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
          <button type="button" className={quiet} onClick={onRestart}>{t("Fazer de novo", "Do it again")}</button>
          <Link href={songs ? "/ranking/members" : "/ranking/songs"} className={quiet}>{songs ? t("Ranking de integrantes", "Member ranking") : t("Top 5 de músicas", "Top 5 songs")} →</Link>
        </div>
      </div>
    </section>
  );
}
