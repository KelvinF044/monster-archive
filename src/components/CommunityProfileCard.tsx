import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";
import { eraAccent, memberAccent } from "@/lib/design/colors";
import type { ProfileCatalog } from "@/lib/profiles/data";
import { profileMessages } from "@/lib/profiles/messages";
import { themeStyles, type Profile } from "@/lib/profiles/model";

export type ProfileStat = { label: string; value: number; href?: string };

export default function CommunityProfileCard({
  profile,
  catalog,
  locale,
  fallbackName,
  heading,
  stats,
  actions,
}: {
  profile: Profile | null;
  catalog: ProfileCatalog;
  locale: Locale;
  fallbackName?: string;
  heading: "h1" | "h2";
  stats?: ProfileStat[];
  actions?: ReactNode;
}) {
  const copy = profileMessages(locale);
  const Heading = heading;
  const name = profile?.display_name || fallbackName || copy.unnamed;
  const avatar = catalog.members.find((member) => member.id === profile?.avatar_member_id);
  const avatarPhoto = catalog.avatars.find((photo) =>
    photo.member_id === profile?.avatar_member_id && photo.era_id === profile.avatar_era_id);
  const avatarEra = avatarPhoto && catalog.eras.find((entry) => entry.id === avatarPhoto.era_id);
  const avatarUrl = avatarPhoto?.image_url ?? avatar?.image_url;
  const bias = catalog.members.find((member) => member.id === profile?.bias_member_id);
  const era = catalog.eras.find((entry) => entry.id === profile?.favorite_era_id);
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
  // The ring follows the avatar member, then the bias, so the photo always matches its color.
  const ring = memberAccent(avatar?.slug ?? bias?.slug);

  return (
    <section className={`relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br ${themeStyles[profile?.theme ?? "violet"]} p-5 text-white shadow-xl shadow-black/25 sm:p-8`}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full opacity-30 blur-3xl" style={{ background: ring }} />
      <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
        <div className="relative shrink-0">
          <div aria-hidden="true" className="relative grid size-28 place-items-center overflow-hidden rounded-full border-4 bg-black/35 text-3xl font-black sm:size-32" style={{ borderColor: ring, boxShadow: `0 0 0 6px ${ring}33` }}>
            {avatarUrl ? (
              <Image src={avatarUrl} alt="" fill quality={85} sizes="128px" className="object-cover object-top" />
            ) : initials}
          </div>
          {avatar && avatarEra && (
            <span className="chip chip-accent absolute -bottom-2 left-1/2 -translate-x-1/2 shadow-lg shadow-black/40" style={{ "--accent": eraAccent(avatarEra.slug), background: `color-mix(in oklab, ${eraAccent(avatarEra.slug)} 28%, #120d1c)` } as CSSProperties}>
              {avatarEra.name}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Heading className="break-words text-3xl font-black sm:text-4xl">{name}</Heading>
          {profile?.handle && <p className="mt-1 break-all text-sm text-white/75">@{profile.handle}</p>}
          {(bias || era) && (
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {bias && (
                <Link href={`/members/${bias.slug}`} className="chip chip-accent" style={{ "--accent": memberAccent(bias.slug) } as CSSProperties}>
                  <span className="opacity-70">{copy.bias}</span> {bias.name}
                </Link>
              )}
              {era && (
                <span className="chip chip-accent" style={{ "--accent": eraAccent(era.slug) } as CSSProperties}>
                  <span className="opacity-70">{copy.era}</span> {era.name}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      {profile?.bio && <p className="relative mt-5 whitespace-pre-wrap break-words text-center text-sm leading-7 text-white/90 sm:text-left">{profile.bio}</p>}
      {stats && stats.length > 0 && (
        <ul className="relative mt-5 grid grid-cols-3 gap-2 border-t border-white/15 pt-4 text-center">
          {stats.map((stat) => {
            const body = (
              <>
                <span className="text-2xl font-black tabular-nums">{stat.value}</span>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-white/70">{stat.label}</span>
              </>
            );
            return (
              <li key={stat.label}>
                {stat.href
                  ? <Link href={stat.href} className="flex flex-col rounded-xl py-1 hover:bg-white/10">{body}</Link>
                  : <div className="flex flex-col py-1">{body}</div>}
              </li>
            );
          })}
        </ul>
      )}
      {actions && <div className="relative mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">{actions}</div>}
    </section>
  );
}
