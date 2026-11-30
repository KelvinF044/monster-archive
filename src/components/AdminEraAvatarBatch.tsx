"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { avatarStatusMessages, type EraAvatarOption } from "@/components/AdminEraAvatars";
import { useAdminText } from "@/components/useAdminText";
import { saveBatchAvatars, type AvatarActionState } from "@/lib/admin/avatars/actions";
import {
  avatarBatchSize, avatarFileNameExtension, matchAvatarFilename, type AvatarCatalogLabel,
} from "@/lib/admin/avatars/batch";
import { avatarUploadLimit } from "@/lib/admin/avatars/files";
import { uploadAvatarFile } from "@/lib/admin/avatars/upload";

type AvatarStatus = NonNullable<AvatarActionState["status"]>;

const pickerStyle = "inline-flex cursor-pointer rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-zinc-100 hover:border-purple-400 peer-focus-visible:outline-2 peer-focus-visible:outline-purple-400 peer-disabled:cursor-default peer-disabled:opacity-50";
const acceptedImages = ".jpg,.jpeg,.png,.webp";

export default function AdminEraAvatarBatch({ members, eras, photos }: {
  members: AvatarCatalogLabel[];
  eras: AvatarCatalogLabel[];
  photos: EraAvatarOption[];
}) {
  const t = useAdminText();
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<Record<number, AvatarStatus>>({});
  const [replace, setReplace] = useState(false);
  const [pending, startTransition] = useTransition();

  const existing = new Map(photos.map((photo) => [`${photo.memberId}/${photo.eraId}`, photo.reference]));
  const pairCounts = new Map<string, number>();
  const rows = files.map((file, index) => {
    const match = matchAvatarFilename(file.name, members, eras);
    const pair = match ? `${match.member.id}/${match.era.id}` : "";
    const invalidFile = !avatarFileNameExtension.test(file.name) || !file.size || file.size > avatarUploadLimit;
    if (pair && !invalidFile) pairCounts.set(pair, (pairCounts.get(pair) ?? 0) + 1);
    return { file, index, match, pair, invalidFile, reference: existing.get(pair) ?? null };
  }).map((row) => ({
    ...row,
    issue: row.invalidFile ? "Use a JPEG, PNG or WebP image up to 5 MB."
      : !row.match ? "Filename does not match a member and an era."
      : (pairCounts.get(row.pair) ?? 0) > 1 ? "More than one file for this member and era."
      : row.reference && !replace ? "Existing photo will be kept." : null,
  }));

  const ready = rows.filter((row) => !row.issue && row.match && results[row.index] !== "saved");

  function chooseFiles(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.files?.length) {
      setFiles(Array.from(event.currentTarget.files));
      setResults({});
      setReplace(false);
    }
    event.currentTarget.value = "";
  }

  function importPhotos() {
    startTransition(async () => {
      for (let start = 0; start < ready.length; start += avatarBatchSize) {
        const batch = ready.slice(start, start + avatarBatchSize);
        const next: Record<number, AvatarStatus> = {};
        const uploads = (await Promise.all(batch.map(async ({ file, index, match, reference }) => {
          if (!match) return null;
          try {
            const upload = await uploadAvatarFile(file);
            if ("status" in upload) {
              next[index] = upload.status;
              return null;
            }
            return { index, data: { member: match.member.id, era: match.era.id, reference, path: upload.path } };
          } catch {
            next[index] = "uploadFailed";
            return null;
          }
        }))).filter((entry) => entry !== null);

        if (uploads.length) {
          const statuses = await saveBatchAvatars(uploads.map(({ data }) => data)).catch(() => []);
          uploads.forEach(({ index }, position) => {
            next[index] = statuses[position] ?? "unavailable";
          });
        }
        setResults((previous) => ({ ...previous, ...next }));
      }
    });
  }

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <h2 className="text-base font-semibold text-white">{t("Import avatars in bulk")}</h2>
      <p className="mt-1 text-sm text-zinc-300">
        {t("Name each file with the member and era, for example chiquita-choom.jpg, pharita-drip.png or asa-sheesh.webp.")}
      </p>

      <fieldset disabled={pending} className="mt-4 flex flex-wrap items-center gap-2">
        <label>
          <input type="file" multiple accept={acceptedImages} className="peer sr-only" onChange={chooseFiles} />
          <span className={pickerStyle}>{t("Select avatar files")}</span>
        </label>
        <label>
          <input type="file" multiple className="peer sr-only" onChange={chooseFiles} ref={(input) => {
            input?.setAttribute("webkitdirectory", "");
          }} />
          <span className={pickerStyle}>{t("Select a folder")}</span>
        </label>
      </fieldset>

      {rows.length > 0 && (
        <>
          <label className="mt-4 inline-flex items-center gap-2 text-sm text-zinc-200">
            <input type="checkbox" checked={replace} disabled={pending} onChange={(event) => setReplace(event.target.checked)} />
            {t("Replace existing avatar photos")}
          </label>

          <div className="mt-4 max-h-96 overflow-auto rounded-lg border border-white/10">
            <table className="w-full text-left text-xs text-zinc-200">
              <thead className="sticky top-0 bg-[#191421]">
                <tr>
                  <th className="p-2.5">{t("File")}</th>
                  <th className="p-2.5">{t("Member and era")}</th>
                  <th className="p-2.5">{t("Status")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ file, index, match, reference, issue }) => (
                  <tr className="border-t border-white/10" key={index}>
                    <td className="break-all p-2.5">{file.webkitRelativePath || file.name}</td>
                    <td className="p-2.5">{match ? `${match.member.name} · ${match.era.name}` : "—"}</td>
                    <td className={`p-2.5 ${results[index] === "saved" ? "text-emerald-300" : issue ? "text-amber-300" : "text-zinc-300"}`}>
                      {results[index] ? t(avatarStatusMessages[results[index]]) : t(issue ?? (reference ? "Replace era photo" : "Save era photo"))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={importPhotos} disabled={pending || ready.length === 0} className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-500 disabled:opacity-50">
              {t(pending ? "Importing avatar photos…" : "Import selected photos")}
              {pending ? "" : ` (${ready.length})`}
            </button>
            <p role="status" className="text-sm text-zinc-300">
              {t("Photos imported")}{`: ${Object.values(results).filter((status) => status === "saved").length}`}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
