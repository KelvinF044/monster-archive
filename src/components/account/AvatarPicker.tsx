"use client";

import Image from "next/image";
import type { ProfileCatalog } from "@/lib/profiles/data";
import { eraAccent, memberAccent } from "@/lib/design/colors";

type Copy = { avatar: string; avatarEra: string; initials: string; noAvatarEras: string; chooseMemberFirst: string };

/**
 * Visual avatar chooser: a row of member photos, then the eras that have a photo for that
 * member, shown as a grid of thumbnails. Values are posted by hidden inputs in the parent form.
 */
export default function AvatarPicker({ catalog, member, era, onMember, onEra, copy }: {
  catalog: ProfileCatalog;
  member: string;
  era: string;
  onMember: (id: string) => void;
  onEra: (id: string) => void;
  copy: Copy;
}) {
  const photos = catalog.avatars.filter((photo) => photo.member_id === member);
  const eras = catalog.eras.flatMap((entry) => {
    const photo = photos.find((item) => item.era_id === entry.id);
    return photo ? [{ ...entry, image_url: photo.image_url }] : [];
  });

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="text-sm font-semibold text-zinc-100">{copy.avatar}</legend>
        <div className="-mx-1 mt-2 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
          <button type="button" onClick={() => onMember("")} aria-pressed={!member}
            className={`grid size-14 shrink-0 snap-start place-items-center rounded-full border-2 bg-white/5 text-xs font-bold text-zinc-200 ${!member ? "border-purple-300" : "border-white/15"}`}>
            Aa
            <span className="sr-only">{copy.initials}</span>
          </button>
          {catalog.members.map((entry) => {
            const selected = entry.id === member;
            const color = memberAccent(entry.slug);
            return (
              <button key={entry.id} type="button" onClick={() => onMember(entry.id)} aria-pressed={selected}
                className="flex w-16 shrink-0 snap-start flex-col items-center gap-1 text-[11px] font-bold tracking-wide">
                <span className="relative size-14 overflow-hidden rounded-full border-2 bg-black/30"
                  style={{ borderColor: selected ? color : "rgba(255,255,255,0.15)", boxShadow: selected ? `0 0 0 3px ${color}40` : undefined }}>
                  {entry.image_url && <Image src={entry.image_url} alt="" fill sizes="56px" className="object-cover object-top" />}
                </span>
                <span style={{ color: selected ? color : undefined }} className={selected ? "" : "text-zinc-300"}>{entry.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset disabled={!member}>
        <legend className="text-sm font-semibold text-zinc-100">{copy.avatarEra}</legend>
        {!member ? (
          <p className="mt-2 text-xs text-zinc-400">{copy.chooseMemberFirst}</p>
        ) : !eras.length ? (
          <p className="mt-2 text-xs text-zinc-400">{copy.noAvatarEras}</p>
        ) : (
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {eras.map((entry) => {
              const selected = entry.id === era;
              const color = eraAccent(entry.slug);
              return (
                <button key={entry.id} type="button" onClick={() => onEra(entry.id)} aria-pressed={selected}
                  className="group relative aspect-square overflow-hidden rounded-xl border-2 bg-black/30 text-left"
                  style={{ borderColor: selected ? color : "rgba(255,255,255,0.1)" }}>
                  <Image src={entry.image_url} alt="" fill sizes="(min-width: 640px) 120px, 30vw" className="object-cover object-top transition group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-1.5 pb-1 pt-4 text-[10px] font-bold leading-tight text-white">
                    {entry.name}
                  </span>
                  {selected && <span aria-hidden="true" className="absolute right-1 top-1 grid size-5 place-items-center rounded-full text-[11px] font-black text-black" style={{ background: color }}>✓</span>}
                </button>
              );
            })}
          </div>
        )}
      </fieldset>
    </div>
  );
}
