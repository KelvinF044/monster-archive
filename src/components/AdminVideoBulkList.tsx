"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { adminButton } from "@/components/admin-ui";
import { useAdminText } from "@/components/useAdminText";

type AdminVideo = {
  id: string;
  slug: string;
  title: string;
  status: string;
  published_at: string | null;
  source_name: string;
  source_url: string;
  created_at: string;
  era: string | null;
  era_id: string | null;
  collectionIds: string[];
  memberIds: string[];
};

type Option = { id: string; name: string };

type Props = {
  videos: AdminVideo[];
  eras: Option[];
  collections: Option[];
  members: Option[];
};

type Action = "set_era" | "add_collection" | "remove_collection" | "add_members" | "remove_members" | "publish" | "unpublish";

const ACTIONS: { id: Action; label: string }[] = [
  { id: "set_era", label: "Change era" },
  { id: "add_collection", label: "Add to collection" },
  { id: "remove_collection", label: "Remove from collection" },
  { id: "add_members", label: "Add members" },
  { id: "remove_members", label: "Remove members" },
  { id: "publish", label: "Publish" },
  { id: "unpublish", label: "Return to draft" },
];

const fieldClass = "min-h-10 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-purple-400";

export default function AdminVideoBulkList({ videos, eras, collections, members }: Props) {
  const t = useAdminText();
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [action, setAction] = useState<Action>("set_era");
  const [eraId, setEraId] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [showOnProfile, setShowOnProfile] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const collectionName = useMemo(() => new Map(collections.map((item) => [item.id, item.name])), [collections]);
  const memberName = useMemo(() => new Map(members.map((item) => [item.id, item.name])), [members]);
  const selectedVideos = videos.filter((video) => selectedIds.includes(video.id));
  const allSelected = videos.length > 0 && videos.every((video) => selectedIds.includes(video.id));
  const drafts = videos.filter((video) => video.status === "draft").map((video) => video.id);

  function toggleVideo(videoId: string) {
    setSelectedIds((current) => current.includes(videoId) ? current.filter((id) => id !== videoId) : [...current, videoId]);
    setFeedback(null);
  }

  function selectOnly(ids: string[]) {
    setSelectedIds(ids);
    setFeedback(null);
  }

  function toggleMember(id: string) {
    setMemberIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  const ready =
    selectedIds.length > 0 &&
    (action === "add_collection" || action === "remove_collection" ? Boolean(collectionId) :
      action === "add_members" || action === "remove_members" ? memberIds.length > 0 : true);

  function summary() {
    switch (action) {
      case "set_era": return eraId ? `${t("Era")}: ${eras.find((era) => era.id === eraId)?.name ?? ""}` : t("Remove the era");
      case "add_collection": return `${t("Add to collection")}: ${collectionName.get(collectionId) ?? ""}`;
      case "remove_collection": return `${t("Remove from collection")}: ${collectionName.get(collectionId) ?? ""}`;
      case "add_members": return `${t("Add members")}: ${memberIds.map((id) => memberName.get(id)).join(", ")}${showOnProfile ? ` (${t("shown on their profiles")})` : ""}`;
      case "remove_members": return `${t("Remove members")}: ${memberIds.map((id) => memberName.get(id)).join(", ")}`;
      case "publish": return t("Publish the selected drafts");
      case "unpublish": return t("Return the selected videos to draft. They leave the public site until published again.");
    }
  }

  const notes: Partial<Record<Action, string>> = {
    remove_collection: "Videos that would be left without any collection are skipped.",
    publish: "Only drafts with at least one collection are published. Published videos are skipped.",
    unpublish: "Only published videos change. Drafts are skipped.",
    add_members: "Members already linked stay as they are.",
  };

  async function apply() {
    if (!ready || saving) return;
    setSaving(true);
    setFeedback(null);
    const body: Record<string, unknown> = { action, videoIds: selectedIds };
    if (action === "set_era") body.eraId = eraId || null;
    if (action === "add_collection" || action === "remove_collection") body.collectionId = collectionId;
    if (action === "add_members" || action === "remove_members") body.memberIds = memberIds;
    if (action === "add_members") body.showOnProfile = showOnProfile;

    const response = await fetch("/api/admin/videos/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    const result = (await response?.json().catch(() => null)) as { updated?: number; skipped?: number; error?: string } | null;
    setSaving(false);
    setConfirmOpen(false);

    if (!response?.ok || !result) {
      setFeedback({
        type: "error",
        message: result?.error === "stale"
          ? t("Some selected videos no longer exist. Refresh the list and try again.")
          : t("Could not apply the change. Refresh the page and try again."),
      });
      return;
    }
    const updated = result.updated ?? 0;
    const skipped = result.skipped ?? 0;
    setFeedback({
      type: updated ? "success" : "error",
      message: `${updated} ${t("videos changed.")}${skipped ? ` ${skipped} ${t("skipped (nothing to change or not allowed).")}` : ""}`,
    });
    setSelectedIds([]);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-purple-400/20 bg-purple-400/[0.05] p-4">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-zinc-200">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={() => selectOnly(allSelected ? [] : videos.map((video) => video.id))}
            className="h-4 w-4 accent-purple-500"
          />
          {t("Select all on this page")}
        </label>
        {drafts.length > 0 && (
          <button type="button" onClick={() => selectOnly(drafts)} className={adminButton.link}>
            {t("Select only drafts")} ({drafts.length})
          </button>
        )}
        <span className="text-xs text-zinc-400">{selectedIds.length} {t("videos selected")}</span>
      </section>

      {selectedIds.length > 0 && (
        <section
          aria-label={t("Bulk edit")}
          className="sticky top-2 z-20 space-y-4 rounded-xl border border-purple-400/40 bg-[#14121c]/95 p-4 shadow-xl backdrop-blur"
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-bold text-zinc-400">
              {t("WHAT TO CHANGE")}
              <select value={action} onChange={(event) => setAction(event.target.value as Action)} className={fieldClass}>
                {ACTIONS.map((item) => <option key={item.id} value={item.id}>{t(item.label)}</option>)}
              </select>
            </label>

            {action === "set_era" && (
              <label className="flex flex-col gap-1 text-xs font-bold text-zinc-400">
                {t("ERA")}
                <select value={eraId} onChange={(event) => setEraId(event.target.value)} className={fieldClass}>
                  <option value="">{t("No era")}</option>
                  {eras.map((era) => <option key={era.id} value={era.id}>{era.name}</option>)}
                </select>
              </label>
            )}

            {(action === "add_collection" || action === "remove_collection") && (
              <label className="flex flex-col gap-1 text-xs font-bold text-zinc-400">
                {t("COLLECTION")}
                <select value={collectionId} onChange={(event) => setCollectionId(event.target.value)} className={fieldClass}>
                  <option value="">{t("Choose a collection")}</option>
                  {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
                </select>
              </label>
            )}

            <button type="button" disabled={!ready || saving} onClick={() => setConfirmOpen(true)} className={adminButton.primary}>
              {t("Apply to")} {selectedIds.length} {t("videos")}
            </button>
            <button type="button" onClick={() => selectOnly([])} className={adminButton.secondary}>{t("Clear selection")}</button>
          </div>

          {(action === "add_members" || action === "remove_members") && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {members.map((member) => (
                  <button
                    key={member.id}
                    type="button"
                    aria-pressed={memberIds.includes(member.id)}
                    onClick={() => toggleMember(member.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-bold transition ${memberIds.includes(member.id) ? "border-purple-300 bg-purple-500 text-white" : "border-white/10 text-zinc-400 hover:border-white/30"}`}
                  >
                    {member.name}
                  </button>
                ))}
                <button type="button" onClick={() => setMemberIds(memberIds.length === members.length ? [] : members.map((member) => member.id))} className={adminButton.link}>
                  {memberIds.length === members.length ? t("Clear members") : t("Whole group")}
                </button>
              </div>
              {action === "add_members" && (
                <label className="flex items-center gap-2 text-xs text-zinc-300">
                  <input type="checkbox" checked={showOnProfile} onChange={() => setShowOnProfile(!showOnProfile)} className="h-4 w-4 accent-purple-500" />
                  {t("Also show these videos on the members' profiles")}
                </label>
              )}
            </div>
          )}

          {notes[action] && <p className="text-xs text-zinc-400">{t(notes[action]!)}</p>}
        </section>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={feedback.type === "error"
            ? "rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
            : "rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300"}
        >
          {feedback.message}
        </div>
      )}

      <div className="space-y-3">
        {videos.map((video) => (
          <article
            key={video.id}
            className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5 transition ${selectedIds.includes(video.id) ? "border-purple-400/60 bg-purple-500/[0.06]" : "border-white/10 bg-white/[0.03] hover:border-purple-400/30"}`}
          >
            <label className="flex shrink-0 cursor-pointer items-center self-center">
              <input
                type="checkbox"
                checked={selectedIds.includes(video.id)}
                onChange={() => toggleVideo(video.id)}
                className="h-4 w-4 accent-purple-500"
                aria-label={t("Select video") + ": " + video.title}
              />
            </label>

            <div className="min-w-0 flex-1">
              <p className="break-words font-bold">{video.title}</p>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500">
                <span>{video.published_at || t("Date not registered")}</span>
                <span>{video.source_name}</span>
                {video.era && <span className="font-bold text-purple-300">{t("ERA:")} {video.era}</span>}
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                {video.collectionIds.map((id) => (
                  <span key={id} className="rounded-full border border-white/10 px-2 py-0.5 text-zinc-300">{collectionName.get(id) ?? "—"}</span>
                ))}
                {video.memberIds.length === members.length && members.length > 0 ? (
                  <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-purple-200">{t("Whole group")}</span>
                ) : video.memberIds.length ? video.memberIds.map((id) => (
                  <span key={id} className="rounded-full bg-purple-500/15 px-2 py-0.5 text-purple-200">{memberName.get(id) ?? "—"}</span>
                )) : (
                  <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-amber-200">{t("Without members")}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={
                  "rounded-full px-3 py-2 text-[10px] font-bold uppercase " +
                  (video.status === "published"
                    ? "bg-green-500/10 text-green-400"
                    : video.status === "draft"
                      ? "bg-yellow-500/10 text-yellow-400"
                      : "bg-zinc-500/10 text-zinc-400")
                }
              >
                {video.status === "published" ? t("Published") : video.status === "draft" ? t("Draft") : video.status}
              </span>

              <a href={video.source_url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-purple-400 transition hover:text-purple-300">
                {t("SOURCE ↗")}
              </a>

              <Link
                href={"/admin/videos/" + video.id + "/edit"}
                className="rounded-lg border border-purple-400/30 px-4 py-2 text-xs font-bold text-purple-300 transition hover:border-purple-400 hover:bg-purple-400/10"
              >
                {t("EDIT")}
              </Link>
            </div>
          </article>
        ))}
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setConfirmOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="bulk-edit-title"
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#101116] p-6 shadow-2xl"
          >
            <p className="text-xs font-bold tracking-[0.25em] text-purple-400">{t("FINAL REVIEW")}</p>
            <h2 id="bulk-edit-title" className="mt-3 text-2xl font-black text-white">{t("Confirm bulk change")}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-300">{summary()}</p>

            <div className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs font-bold text-zinc-400">{selectedVideos.length} {t("videos selected")}</p>
              <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto">
                {selectedVideos.map((video) => <li key={video.id} className="break-words text-sm text-zinc-200">{video.title}</li>)}
              </ul>
            </div>

            {notes[action] && <p className="mt-4 text-xs leading-5 text-zinc-400">{t(notes[action]!)}</p>}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" disabled={saving} onClick={() => setConfirmOpen(false)} className={adminButton.secondary}>{t("CANCEL")}</button>
              <button type="button" disabled={saving || !ready} onClick={apply} className={adminButton.primary}>
                {saving ? t("Saving...") : t("Confirm")}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
