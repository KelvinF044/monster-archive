"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { isMissingThumbnail, thumbnailSources, type ThumbnailSource } from "@/lib/watch/thumbnails";

type Props = {
  videoId: string;
  thumbnailUrl?: string | null;
  alt: string;
  fallbackGradient: string;
  showLabels?: boolean;
  /** Width the picture takes on screen (same syntax as the `sizes` attribute). The default fits a two-column grid. */
  sizes?: string;
  /** Visible as soon as the page opens: downloads first instead of waiting for the scroll. */
  priority?: boolean;
};

type ThumbnailImageProps = Omit<Props, "videoId" | "thumbnailUrl"> & { sources: ThumbnailSource[] };

// This component is keyed by the video and thumbnail source.
// When either changes, React creates a fresh instance and resets
// the fallback state without requiring a useEffect.
function ThumbnailImage({
  sources,
  alt,
  fallbackGradient,
  showLabels = true,
  sizes = "(max-width: 1023px) 50vw, 400px",
  priority = false,
}: ThumbnailImageProps) {
  const [sourceIndex, setSourceIndex] = useState(0);

  const currentSource = sources[sourceIndex];
  const { locale } = useLanguage();
  const tryNext = () => setSourceIndex((current) => current + 1);

  return (
    <div
      className={`relative flex aspect-video items-center justify-center overflow-hidden bg-gradient-to-br ${fallbackGradient}`}
    >
      {currentSource ? (
        <img
          key={currentSource.src}
          sizes={currentSource.srcSet ? sizes : undefined}
          srcSet={currentSource.srcSet}
          src={currentSource.src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={tryNext}
          onLoad={(event) => {
            const { naturalWidth, clientWidth } = event.currentTarget;
            if (currentSource.srcSet && isMissingThumbnail(naturalWidth, clientWidth)) tryNext();
          }}
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="relative flex flex-col items-center gap-3">
          <span className="text-6xl font-black text-white/20">
            ▶
          </span>

          {showLabels && (
            <span className="text-[10px] font-bold tracking-widest text-white/60">
              {locale === "pt-BR" ? "MINIATURA INDISPONÍVEL" : "THUMBNAIL UNAVAILABLE"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function YouTubeThumbnail({ videoId, thumbnailUrl, ...image }: Props) {
  return <ThumbnailImage key={`${thumbnailUrl ?? ""}|${videoId}`} sources={thumbnailSources(videoId, thumbnailUrl)} {...image} />;
}
