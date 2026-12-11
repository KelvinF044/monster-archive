
"use client";

import Image from "next/image";
import { useLanguage } from "@/components/LanguageProvider";

type HomeHeroProps = {
  heroImage: string | null;
};

export default function HomeHero({ heroImage }: HomeHeroProps) {
  const { dictionary } = useLanguage();
  const home = dictionary.home;

  return (
    <section className="relative min-h-[650px] overflow-hidden border-b border-white/10 md:min-h-[clamp(760px,92svh,1000px)]">

      {/* RESPONSIVE BACKGROUND IMAGE */}

      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#151020] via-[#0c0c12] to-[#07060b] md:aspect-auto md:h-[clamp(760px,92svh,1000px)]">

        {heroImage ? (
          <Image
            src={heroImage}
            alt={home.heroImageAlt}
            fill
            sizes="100vw"
            quality={90}
            fetchPriority="high"
            className="archive-hero-image object-cover object-center md:object-top"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#151020] via-[#0c0c12] to-[#07060b]" />
        )}

        {/* IMAGE FADE */}

        <div className="absolute inset-0 bg-gradient-to-b from-[#07060b]/10 via-[#07060b]/25 to-[#07060b] md:bg-gradient-to-t md:from-[#07060b]/85 md:via-transparent md:to-[#07060b]/15" />

      </div>

      {/* DARK OVERLAYS */}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07060b]/65 via-[#07060b]/35 to-[#07060b]/20 md:from-[#07060b]/85 md:via-[#07060b]/55 md:to-[#07060b]/20" />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07060b]/45 via-transparent to-transparent" />

      {/* PURPLE EFFECTS */}

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_30%,rgba(124,58,237,0.22),transparent_55%)]" />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_10%_90%,rgba(88,28,135,0.15),transparent_50%)]" />

      {/* HERO CONTENT */}

      <div className="relative z-10 mx-auto max-w-7xl px-6 pt-[52vw] pb-12 sm:pt-[44vw] md:py-36">

        <div className="mb-8 flex items-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-violet-400 to-hot" />

          <span className="text-xs font-bold tracking-[0.3em] text-purple-300">
            {home.heroEyebrow}
          </span>
        </div>

        <h1 className="max-w-4xl text-[clamp(2.25rem,11vw,3.5rem)] uppercase leading-[0.95] sm:text-6xl md:text-8xl lg:text-[7.5rem]">
          {home.heroLine1}
          <br />
          {home.heroLine2}
          <br />

          <span className="bg-gradient-to-r from-violet-300 via-fuchsia-400 to-hot bg-clip-text text-transparent">
            {home.heroLine3}
          </span>
        </h1>

        <p className="mt-7 max-w-xl text-sm leading-7 text-zinc-300 md:mt-8 md:text-lg md:text-zinc-400">
          {home.heroDescription}
        </p>

        {/* HERO BUTTONS */}

        <div className="mt-8 flex flex-wrap gap-3 md:mt-10 md:gap-4">
          <a
            href="#watch"
            className="rounded-full bg-white px-6 py-3.5 text-xs font-bold text-black shadow-[0_0_0_0_rgba(255,46,136,0)] transition hover:bg-violet-100 hover:shadow-[0_0_28px_rgba(255,46,136,0.35)] sm:px-7 sm:py-4 sm:text-sm"
          >
            {home.exploreArchive}
          </a>

          <a
            href="#about"
            className="rounded-full border border-white/30 bg-black/10 px-6 py-3.5 text-xs font-bold text-white transition hover:bg-white/10 sm:px-7 sm:py-4 sm:text-sm"
          >
            {home.aboutProject}
          </a>
        </div>

        {/* ARCHIVE STATS */}

        <div className="mt-12 grid w-full max-w-2xl grid-cols-3 gap-2 border-t border-white/10 pt-6 sm:gap-6 md:mt-20 md:pt-7">

          <div className="min-w-0">
            <p className="text-xl font-black leading-none sm:text-2xl">
              07
            </p>

            <p className="mt-2 break-words text-[9px] leading-tight text-zinc-400 sm:text-xs">
              {home.membersStat}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xl font-black leading-none sm:text-2xl">
              ∞
            </p>

            <p className="mt-2 break-words text-[9px] leading-tight text-zinc-400 sm:text-xs">
              {home.memoriesStat}
            </p>
          </div>

          <div className="min-w-0">
            <p className="whitespace-nowrap text-[clamp(0.875rem,4vw,1.5rem)] font-black leading-none tracking-tight">
              {home.communityValue}
            </p>

            <p className="mt-2 break-words text-[9px] leading-tight text-zinc-400 sm:text-xs">
              {home.communityStat}
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
