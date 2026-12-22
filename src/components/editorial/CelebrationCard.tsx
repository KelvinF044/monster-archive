"use client";

import Image from "next/image";
import Link from "@/components/SiteLink";
import { fullGroupDebut, type Celebration } from "@/lib/editorial/birthdays";
import type { MemberCatalog } from "@/lib/editorial/data";
import { displayDate } from "@/lib/editorial/model";
import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";

export default function CelebrationCard({ item, members, calendar = false }: {
  item: Celebration;
  members: MemberCatalog[];
  calendar?: boolean;
}) {
  const { t } = useLanguage();
  const debut = item.kind === "debut";
  const title = debut ? t("Estreia com as sete integrantes", "Debut as seven") : `${item.name} DAY`;
  const note = debut ? t("{years} anos de BABYMONS7ER", "{years} years since BABYMONS7ER", { years: item.years })
    : t("{years} anos", "Turns {years}", { years: item.years });
  const href = debut ? fullGroupDebut.source : `/members/${item.slug}`;

  return <Link href={href} className={`group flex h-full flex-col gap-2 rounded-xl border p-2.5 leading-snug focus-visible:outline-2 focus-visible:outline-purple-300 ${debut ? "border-amber-400/30 bg-amber-400/10" : "border-purple-400/30 bg-purple-500/10"}`}>
    <div className="flex flex-wrap items-center gap-1">
      {item.memberSlugs.map(slug => {
        const profile = members.find(member => member.slug === slug);
        const url = profile?.image_url;
        const safeImage = !!url && /^https:\/\/[\w.-]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(url);
        const size = calendar || debut ? 24 : 42;
        return safeImage ? <Image key={slug} src={url} width={size} height={size} alt="" className="shrink-0 rounded-full border border-white/25 object-cover" style={{ width: size, height: size }} sizes={`${size}px`}/>
          : <span key={slug} aria-hidden="true" className="grid shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-xs font-black" style={{ width: size, height: size }}>{(profile?.name ?? slug).slice(0, 1).toUpperCase()}</span>;
      })}
    </div>
    <div>
      <p className={`wrap-break-word font-black group-hover:underline ${calendar ? "text-xs" : "text-sm"}`}><Icon name={debut ? "party" : "cake"} className="mr-1" />{title}</p>
      <p className="mt-1 text-xs text-zinc-300">{note}</p>
      {!calendar && <time className="mt-1 block text-xs text-zinc-300" dateTime={item.date}>{displayDate(item.date, t)}</time>}
    </div>
  </Link>;
}
