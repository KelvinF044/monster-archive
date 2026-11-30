"use client";

import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import { useAdminText } from "@/components/useAdminText";
import { coverStorageResult } from "@/lib/admin/editorial/cover-storage-result";
import { saveManualAvatar, useEraPortrait, type AvatarActionState } from "@/lib/admin/avatars/actions";
import { avatarFileExtension, avatarMime, avatarUploadLimit } from "@/lib/admin/avatars/files";
import { createClient } from "@/lib/supabase/client";

export type EraAvatarOption = { memberId: string; eraId: string; imageUrl: string; reference: string };
export type AvatarEra = { id: string; name: string };

const messages = {
  saved: "Image saved successfully!",
  invalid: "Check the era, file and links.",
  duplicate: "An identical image is already in the avatar catalog.",
  unavailable: "Could not update the era photos. Please try again.",
  imageUnavailable: "Use a JPEG, PNG or WebP image up to 5 MB.",
  uploadFailed: "The avatar upload failed. Try again.",
  sourceDisabled: "Use a local file for a Fandom image.",
  stale: "This era photo changed. Review the current image and try again.",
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

export default function AdminEraAvatars({ member, eras, photos }: {
  member: string;
  eras: AvatarEra[];
  photos: EraAvatarOption[];
}) {
  const t = useAdminText();
  const [era, setEra] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [portraitState, portraitAction, applying] = useActionState(useEraPortrait, {});
  const portrait = photos.find((entry) => entry.eraId === era);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const [state, save, saving] = useActionState<AvatarActionState & { eraId?: string }, FormData>(async (_, fields) => {
    const file = fields.get("file");
    const hasFile = file instanceof File && file.size > 0;
    const hasLink = Boolean(String(fields.get("imageUrl") ?? "").trim());
    fields.delete("file");

    try {
      if (hasFile === hasLink) return { status: "invalid", eraId: era };
      if (hasFile) {
        if (file.size > avatarUploadLimit) return { status: "imageUnavailable", eraId: era };
        const bytes = await file.arrayBuffer();
        const extension = avatarFileExtension(new Uint8Array(bytes));
        if (!extension) return { status: "imageUnavailable", eraId: era };

        const digest = await crypto.subtle.digest("SHA-256", bytes);
        const hash = Array.from(new Uint8Array(digest).slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
        const path = `avatars/catalog/${hash}.${extension}`;
        const original = new Blob([bytes], { type: avatarMime[extension] });
        const { error } = await createClient().storage.from("archive-images").upload(path, original, {
          cacheControl: "31536000", upsert: false,
        });
        if (error && coverStorageResult(error) !== "existing") return { status: "uploadFailed", eraId: era };
        fields.set("uploadedPath", path);
      }

      return { ...await saveManualAvatar(fields), eraId: era };
    } catch {
      return { status: "unavailable", eraId: era };
    } finally {
      setPreview(null);
    }
  }, {});

  const image = preview ?? portrait?.imageUrl;

  return (
    <details className="space-y-3 border-b border-white/10 pb-4">
      <summary className="cursor-pointer text-sm font-bold text-purple-300">{t("Era photos")}</summary>
      <label className="block space-y-1 text-xs text-zinc-300">
        <span>{t("Choose an era")}</span>
        <select className={inputStyle} value={era} disabled={saving || applying} onChange={(event) => {
          setEra(event.target.value);
          setPreview(null);
        }}>
          <option value="">{t("Select")}</option>
          {eras.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </select>
      </label>
      {image && <Image className="size-32 rounded-md object-cover object-top" width={128} height={128} alt={t("Era photo preview")} src={image} unoptimized />}
      {era && <form action={save} key={era} className="space-y-2">
        <input type="hidden" name="member" value={member} />
        <input type="hidden" name="era" value={era} />
        <input type="hidden" name="reference" value={portrait?.reference ?? ""} />
        <fieldset disabled={saving || applying} className="space-y-2">
          <label className="block space-y-1 text-xs text-zinc-300">
            <span>{t("Avatar image file")}</span>
            <input name="file" type="file" accept="image/jpeg,image/png,image/webp" className={inputStyle} onChange={(event) => {
              const file = event.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : null);
            }} />
          </label>
          <p className="text-xs text-zinc-400">{t("Use a JPEG, PNG or WebP image up to 5 MB.")}</p>
          <details className="space-y-2">
            <summary className="cursor-pointer text-xs text-zinc-300">{t("Or use a direct image link")}</summary>
            <label className="block space-y-1 text-xs text-zinc-300">
              <span>{t("Direct image link")}</span>
              <input name="imageUrl" type="url" maxLength={2000} className={inputStyle} />
            </label>
          </details>
          <label className="block space-y-1 text-xs text-zinc-300">
            <span>{t("Image source (optional)")}</span>
            <input name="sourceUrl" type="url" maxLength={2000} className={inputStyle} />
          </label>
          <label className="block space-y-1 text-xs text-zinc-300">
            <span>{t("Image credit (optional)")}</span>
            <input name="credit" maxLength={200} className={inputStyle} />
          </label>
          <button className={buttonStyle}>{t(saving ? "Saving…" : portrait ? "Replace era photo" : "Save era photo")}</button>
        </fieldset>
        {state.eraId === era && <AvatarStatus state={state} />}
      </form>}
      {portrait && <form action={portraitAction} className="space-y-2">
        <input type="hidden" name="member" value={member} />
        <input type="hidden" name="era" value={era} />
        <button disabled={applying || saving} className={buttonStyle}>{t(applying ? "Saving…" : "Use as main photo")}</button>
        <AvatarStatus state={portraitState} />
      </form>}
    </details>
  );
}
