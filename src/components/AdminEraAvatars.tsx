"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { useAdminText } from "@/components/useAdminText";
import { addAvatarPhoto, useEraPortrait, type AvatarActionState, type AvatarScanState } from "@/lib/admin/avatars/actions";
import type { AvatarEra, GalleryPhoto } from "@/lib/admin/avatars/gallery";

export type EraAvatarOption = { memberId: string; eraId: string; imageUrl: string };

const messages = {
  saved: "Image saved successfully!",
  invalid: "Check the member, era, image link and credit.",
  existing: "This member already has a photo for that era.",
  unavailable: "Could not update the era photos. Please try again.",
  imageUnavailable: "Could not read the image. Use a direct JPEG, PNG or WebP link up to 3 MB.",
  sourceDisabled: "Automatic Fandom updates require permission to use the source.",
} satisfies Record<NonNullable<AvatarActionState["status"]>, string>;

const inputStyle = "w-full rounded-lg border border-white/15 bg-[#121019] px-3 py-2 text-xs text-white focus-visible:outline-2 focus-visible:outline-purple-400";
const buttonStyle = "rounded-lg border border-purple-400/50 px-3 py-2 text-xs font-bold text-white hover:bg-purple-500/20 disabled:opacity-50";

function AvatarStatus({ state }: { state: AvatarActionState }) {
  const t = useAdminText();
  if (!state.status) return null;
  return (
    <p role={state.status === "saved" ? "status" : "alert"} className="text-xs text-zinc-300">
      {t(messages[state.status])}
    </p>
  );
}

export function EraGalleryScan({ scan, action, pending, enabled, matches }: {
  scan: AvatarScanState;
  action: () => void;
  pending: boolean;
  enabled: boolean;
  matches: (EraAvatarOption & { memberName: string; eraName: string })[];
}) {
  const t = useAdminText();
  return (
    <section className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <form action={action}>
        <button className={buttonStyle} disabled={pending}>
          {t(pending ? "Searching for era photos…" : "Find era photos")}
        </button>
      </form>
      {!enabled && <p className="text-xs text-zinc-400">{t("Search the archive photo catalog. Automatic Fandom import is awaiting permission.")}</p>}
      <AvatarStatus state={scan} />
      {typeof scan.catalogCount === "number" && <p role="status" className="text-xs text-zinc-300">
        {t("Photos available in the avatar catalog")}{`: ${scan.catalogCount}`}
      </p>}
      {typeof scan.catalogCount === "number" && matches.length > 0 && <ul className="flex flex-wrap gap-2">
        {matches.map(({ memberId, eraId, imageUrl, memberName, eraName }) => (
          <li key={`${memberId}/${eraId}`}>
            <a href={`#member-era-photos-${memberId}`} className="flex items-center gap-2 rounded-lg border border-white/10 px-2 py-1.5 text-xs text-zinc-200 hover:border-purple-400">
              <Image src={imageUrl} alt="" width={32} height={32} unoptimized className="size-8 rounded object-cover" />
              {memberName} · {eraName}
            </a>
          </li>
        ))}
      </ul>}
      {scan.photos && <p role="status" className="text-xs text-zinc-300">
        {t("New photo suggestions")}{`: ${scan.photos.length}`}
      </p>}
      {Boolean(scan.failedMembers?.length) && <p role="alert" className="text-xs text-amber-200">
        {t("Could not read these galleries")}{`: ${scan.failedMembers?.join(", ")}`}
      </p>}
    </section>
  );
}

export default function AdminEraAvatars({ member, eras, photos, suggestions, galleryUrl }: {
  member: string;
  eras: AvatarEra[];
  photos: EraAvatarOption[];
  suggestions: GalleryPhoto[];
  galleryUrl?: string;
}) {
  const t = useAdminText();
  const [portraitEra, setPortraitEra] = useState("");
  const [addEra, setAddEra] = useState("");
  const [addState, addAction, adding] = useActionState(addAvatarPhoto, {});
  const [useStateResult, useAction, applying] = useActionState(useEraPortrait, {});
  const portrait = photos.find((entry) => entry.eraId === portraitEra);
  const suggestion = suggestions.find((entry) => entry.eraId === addEra);
  const photoEras = new Set(photos.map((entry) => entry.eraId));
  const available = eras.filter(({ id }) => !photoEras.has(id));

  return (
    <details className="space-y-3 border-b border-white/10 pb-4">
      <summary className="cursor-pointer text-sm font-bold text-purple-300">{t("Era photos")}</summary>
      <span id={`member-era-photos-${member}`} className="block scroll-mt-24" />
      {galleryUrl && <a href={galleryUrl} target="_blank" rel="noreferrer" className="inline-block text-xs font-semibold text-purple-300 underline">
        {t("View promotional gallery")}
      </a>}
      {photos.length > 0 && <form action={useAction} className="space-y-2">
        <input type="hidden" name="member" value={member} />
        <label className="block space-y-1 text-xs text-zinc-300">
          <span>{t("Choose a photo from the era catalog")}</span>
          <select className={inputStyle} name="era" value={portraitEra} onChange={(event) => setPortraitEra(event.target.value)} required>
            <option value="">{t("Select")}</option>
            {eras.filter(({ id }) => photoEras.has(id)).map((era) => <option key={era.id} value={era.id}>{era.name}</option>)}
          </select>
        </label>
        {portrait && <Image className="size-24 rounded-md object-cover" width={96} height={96} alt={t("Era photo preview")} src={portrait.imageUrl} unoptimized />}
        <button disabled={!portrait || applying} className={buttonStyle}>
          {t(applying ? "Saving…" : "Use as main photo")}
        </button>
        <AvatarStatus state={useStateResult} />
      </form>}

      {available.length > 0 && <form action={addAction} className="space-y-2">
        <input type="hidden" name="member" value={member} />
        <label className="block space-y-1 text-xs text-zinc-300">
          <span>{t("Add a photo for an era")}</span>
          <select className={inputStyle} name="era" value={addEra} onChange={(event) => setAddEra(event.target.value)} required>
            <option value="">{t("Select")}</option>
            {available.map((era) => <option key={era.id} value={era.id}>
              {era.name}{suggestions.some((entry) => entry.eraId === era.id) ? ` · ${t("Gallery suggestion")}` : ""}
            </option>)}
          </select>
        </label>
        {addEra && !photoEras.has(addEra) && <fieldset key={addEra} disabled={adding} className="space-y-2">
          {suggestion && <a href={suggestion.sourceUrl} target="_blank" rel="noreferrer" className="block text-xs font-semibold text-purple-300 underline">
            {t("Verify the suggested photo and its credit")}
          </a>}
          <label className="block space-y-1 text-xs text-zinc-300">
            <span>{t("Direct image link")}</span>
            <input name="imageUrl" type="url" required maxLength={2000} className={inputStyle} defaultValue={suggestion?.imageUrl} />
          </label>
          <label className="block space-y-1 text-xs text-zinc-300">
            <span>{t("ORIGINAL IMAGE SOURCE")}</span>
            <input name="sourceUrl" type="url" required maxLength={2000} className={inputStyle} defaultValue={suggestion?.sourceUrl} />
          </label>
          <label className="block space-y-1 text-xs text-zinc-300">
            <span>{t("IMAGE CREDIT")}</span>
            <input name="credit" required maxLength={200} className={inputStyle} />
          </label>
          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input name="approved" type="checkbox" required />
            {t("I have permission to use this photo.")}
          </label>
          <button className={buttonStyle}>{t(adding ? "Saving…" : "Add to avatar catalog")}</button>
        </fieldset>}
        <AvatarStatus state={addState} />
      </form>}
    </details>
  );
}
