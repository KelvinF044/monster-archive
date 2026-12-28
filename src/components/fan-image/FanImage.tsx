"use client";

import { useEffect, useState, type ReactNode } from "react";

import type { ImageFormat } from "@/components/fan-image/poster";
import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";

const main = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 text-[15px] font-bold text-white shadow-lg shadow-violet-900/40 transition hover:brightness-115 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400";
export const quietButton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-zinc-100 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-purple-400";

type Drawn = { file: File; url: string; shareable: boolean };

/** Result of a fan activity as an image made in the browser (post or story), with the buttons to share it. */
export default function FanImage({ draw, drawKey, alt, fallback, fileName, text, link, intro, children }: {
  draw: (format: ImageFormat) => Promise<Blob>;
  /** Changes when the image has to be drawn again. */
  drawKey: string;
  alt: string; fallback: ReactNode; fileName: string; text: string; link: string; intro: ReactNode; children: ReactNode;
}) {
  const { t } = useLanguage();
  const [format, setFormat] = useState<ImageFormat>("post");
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    let url = "";
    draw(format)
      .then((blob) => {
        if (!alive) return;
        url = URL.createObjectURL(blob);
        const file = new File([blob], fileName, { type: "image/png" });
        // Computers may "share" files too, but the download is what helps there.
        const shareable = window.matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [file] }));
        setDrawn({ file, url, shareable });
        setFailed(false);
      })
      .catch((error) => { console.error("Could not draw the image:", error); if (alive) setFailed(true); });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
    // `drawKey` stands for `draw`, which is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawKey, format, fileName]);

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
            <img src={drawn.url} alt={alt} data-testid="fan-image" className="h-full w-full object-contain" />
          ) : failed ? fallback : <span className="absolute inset-0 animate-pulse bg-white/5" />}
        </div>
      </div>

      <div>
        {intro}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {drawn?.shareable
            ? <button type="button" className={main} onClick={share}><Icon name="share" className="size-4" />{t("Compartilhar imagem", "Share image")}</button>
            : <a className={`${main} ${drawn ? "" : "pointer-events-none opacity-50"}`} href={drawn?.url} download={drawn?.file.name}>{t("Baixar imagem", "Download image")}</a>}
          <a className={quietButton} target="_blank" rel="noopener noreferrer" href={`https://x.com/intent/post?${new URLSearchParams({ text, url: link })}`}>{t("Postar no X", "Post on X")}</a>
        </div>
        {!drawn?.shareable && <p className="mt-3 text-xs leading-5 text-zinc-400">{t("No X, anexe a imagem que você baixou: o texto e o link já vão prontos.", "On X, attach the image you downloaded: the text and the link are already filled in.")}</p>}
        {children}
      </div>
    </section>
  );
}
