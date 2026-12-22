"use client";

import Image from "next/image";
import Link from "@/components/SiteLink";

import type { CSSProperties } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { memberAccent } from "@/lib/design/colors";
import { useBias } from "@/lib/design/bias";
import Icon from "@/components/Icon";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";

type MemberCard = {
  slug: string;
  name: string;
  number: string;
  gradient: string;
  imageUrl: string | null;
  imageAlt: string | null;
};

export default function MembersDirectory({ members }: { members: MemberCard[] }) {
  const { dictionary, t } = useLanguage();
  const copy = dictionary.members;
  const [bias] = useBias();

  return (
    <main className="min-h-screen bg-transparent text-white">

      <section className={`mx-auto max-w-7xl px-6 pb-16 md:pb-20 ${PAGE_TOP}`}>

        {/* PAGE INTRODUCTION */}

        <PageHeader eyebrow={copy.eyebrow} title={copy.title} intro={copy.description} />

        {/* MEMBERS HEADER */}

        <div className="mb-5 mt-7 flex items-center justify-between border-b border-white/10 pb-4 md:mb-8 md:mt-12 md:pb-5">
          <h2 className="text-sm font-bold tracking-widest">
            {copy.allMembers}
          </h2>

          <span className="text-xs text-zinc-400">
            07 {copy.memberCount}
          </span>
        </div>

        {/* MEMBERS GRID */}

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">

          {members.map((member) => (
            <Link
              key={member.slug}
              href={`/members/${member.slug}`}
              style={{ "--accent": memberAccent(member.slug) } as CSSProperties}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-(--accent)/70 hover:shadow-[0_20px_50px_-24px_var(--accent)] focus-visible:outline-2 focus-visible:outline-(--accent)"
            >

              {/* MEMBER PHOTOGRAPH */}

              <div
                className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-gradient-to-br ${member.gradient}`}
              >

                {member.imageUrl && (
                  <Image
                    src={member.imageUrl}
                    alt={
                      member.imageAlt ||
                      `${member.name} — BABYMONSTER`
                    }
                    fill
                    sizes="(max-width: 1023px) calc((100vw - 3.75rem)/2), (max-width: 1279px) calc((100vw - 5.5rem)/3), 18.5rem"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}

                {bias === member.slug && (
                  <span className="absolute left-2 top-2 z-10 rounded-full bg-black/60 px-2 py-1 text-[11px] font-bold text-white backdrop-blur"><Icon name="heartFull" className="size-3 text-(--accent)" /> {t("Sua favorita", "Your favorite")}</span>
                )}

                {/* IMAGE OVERLAY */}

                <div className="absolute inset-0 bg-black/20 transition group-hover:bg-transparent" />

                {/* FALLBACK */}

                {!member.imageUrl && (
                  <span className="relative text-7xl font-black tracking-tighter text-white/10 transition duration-500 group-hover:scale-110">
                    {member.number}
                  </span>
                )}

              </div>

              {/* MEMBER INFORMATION */}

              <div className="h-1 bg-(--accent)" aria-hidden="true" />
              <div className="flex items-center justify-between gap-2 p-3 sm:p-5">
                <h3 className="font-display text-xl uppercase tracking-wide sm:text-3xl">
                  {member.name}
                </h3>

                <span className="font-display text-sm text-(--accent) sm:text-base" aria-hidden="true">
                  {member.number}
                </span>
              </div>

            </Link>
          ))}

        </div>
      </section>

    </main>
  );
}
