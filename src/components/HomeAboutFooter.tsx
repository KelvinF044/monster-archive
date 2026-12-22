
"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function HomeAboutFooter() {
  const { dictionary } = useLanguage();
  const home = dictionary.home;

  return (
    <>
      {/* ABOUT */}

      <section
        id="about"
        className="border-t border-white/10 bg-white/[0.02]"
      >
        <div className="mx-auto max-w-7xl px-6 py-20 text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-purple-400">
            {home.aboutEyebrow}
          </p>

          <h2 className="mt-5 text-3xl font-black md:text-5xl">
            {home.aboutTitle}
            <br />

            <span className="text-zinc-400">
              {home.aboutSubtitle}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-zinc-400">
            {home.aboutDescription}
          </p>
        </div>
      </section>
    </>
  );
}
