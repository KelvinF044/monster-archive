"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";

export type AdminChartsData = {
  albums: { id: string; title: string; eraId: string | null; hidden: boolean }[];
  tracks: { id: string; title: string; albumId: string | null; status: "none" | "suggested" | "confirmed"; hidden: boolean }[];
  eras: { id: string; name: string }[];
  dataDate: string | null;
  fetchedAt: string | null;
  runs: { at: string | null; status: string; error: string | null; dataDate: string | null }[];
  youtubeSince: string | null;
};

async function send(body: Record<string, unknown>) {
  const response = await fetch("/api/admin/charts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const payload = await response?.json().catch(() => null);
  return { ok: Boolean(response?.ok), payload };
}

export default function AdminCharts({ data }: { data: AdminChartsData }) {
  const { t, locale } = useAdminLocale();
  const router = useRouter();
  const [tracks, setTracks] = useState(data.tracks);
  const [albums, setAlbums] = useState(data.albums);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const tag = locale === "en" ? "en-US" : "pt-BR";
  const when = (value: string | null) => value ? new Intl.DateTimeFormat(tag, { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value)) : "—";
  const day = (value: string | null) => value ? new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`)) : "—";

  const suggested = tracks.filter((track) => track.status === "suggested").length;
  const groups = useMemo(() => {
    const list = albums.map((album) => ({ album, items: tracks.filter((track) => track.albumId === album.id) }));
    return [...list, { album: null, items: tracks.filter((track) => !track.albumId) }];
  }, [albums, tracks]);

  async function saveTrack(id: string, albumId: string | null, hidden: boolean) {
    setBusy(id); setMessage("");
    const { ok } = await send({ action: "track", id, albumId, hidden });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setTracks((current) => current.map((track) => track.id === id ? { ...track, albumId, hidden, status: albumId ? "confirmed" : "none" } : track));
  }

  async function saveAlbum(id: string, eraId: string | null, hidden: boolean) {
    setBusy(id); setMessage("");
    const { ok } = await send({ action: "album", id, eraId, hidden });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setAlbums((current) => current.map((album) => album.id === id ? { ...album, eraId, hidden } : album));
  }

  async function confirmAll() {
    setBusy("all"); setMessage("");
    const { ok } = await send({ action: "confirm_all" });
    setBusy("");
    if (!ok) { setMessage(t("Could not save. Try again.")); return; }
    setTracks((current) => current.map((track) => track.status === "suggested" ? { ...track, status: "confirmed" } : track));
  }

  async function runNow() {
    setBusy("run"); setMessage("");
    const { ok, payload } = await send({ action: "run" });
    setBusy("");
    if (!ok) { setMessage(`${t("kworb could not be read now.")} ${payload?.error ?? ""}`); return; }
    setMessage(payload?.status === "updated" ? t("New numbers saved.") : t("kworb has no new day yet. The site tries again every 30 minutes."));
    router.refresh();
  }

  const lastRun = data.runs[0];

  return (
    <div className="space-y-6">
      <section className={`${adminPanel} flex flex-wrap items-center justify-between gap-4 p-4`}>
        <div className="space-y-1 text-sm">
          <p><span className="text-zinc-400">{t("kworb data from")}</span> <strong>{day(data.dataDate)}</strong> <span className="text-zinc-500">· {t("saved")} {when(data.fetchedAt)}</span></p>
          {lastRun && (
            <p className="text-xs text-zinc-400">
              {t("Last check")}: {when(lastRun.at)} · <span className={lastRun.status === "failed" ? "text-red-300" : "text-zinc-300"}>{t(`run:${lastRun.status}`)}</span>
              {lastRun.error ? <span className="text-red-300"> · {lastRun.error}</span> : null}
            </p>
          )}
          <p className="text-xs text-zinc-500">{t("YouTube daily history")}: {data.youtubeSince ? `${t("last snapshot")} ${day(data.youtubeSince)}` : t("starts with the next daily update")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/status/charts" className={adminButton.secondary} target="_blank">{t("View public page")} ↗</Link>
          <button type="button" className={adminButton.primary} disabled={busy === "run"} onClick={runNow}>{busy === "run" ? t("Reading kworb...") : t("Read kworb now")}</button>
        </div>
      </section>

      {message && <p role="status" className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-zinc-200">{message}</p>}

      {suggested > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-400/30 bg-purple-500/10 p-4">
          <p className="text-sm text-purple-100">
            {suggested} {t("songs have a suggested album: the streams of the songs add up exactly to the album total on kworb. Check them below and confirm.")}
          </p>
          <button type="button" className={adminButton.primary} disabled={busy === "all"} onClick={confirmAll}>{t("Confirm all suggestions")}</button>
        </section>
      )}

      {groups.map(({ album, items }) => (
        <section key={album?.id ?? "none"} className={`${adminPanel} p-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-black">{album ? album.title : t("Singles and other tracks")} <span className="ml-1 text-xs font-bold text-zinc-500">{items.length}</span></h2>
            {album && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <label className="flex items-center gap-2 text-zinc-400">
                  {t("Era (color)")}
                  <select className="rounded-lg border border-white/15 bg-black/40 px-2 py-1.5 text-zinc-100" value={album.eraId ?? ""} disabled={busy === album.id}
                    onChange={(event) => saveAlbum(album.id, event.target.value || null, album.hidden)}>
                    <option value="">—</option>
                    {data.eras.map((era) => <option key={era.id} value={era.id}>{era.name}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-1.5 text-zinc-400">
                  <input type="checkbox" checked={album.hidden} disabled={busy === album.id} onChange={(event) => saveAlbum(album.id, album.eraId, event.target.checked)} />
                  {t("Hide")}
                </label>
              </div>
            )}
          </div>
          {items.length ? (
            <ul className="mt-3 divide-y divide-white/5">
              {items.map((track) => (
                <li key={track.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                  <span className={`min-w-0 flex-1 truncate ${track.hidden ? "text-zinc-500 line-through" : "text-zinc-100"}`}>{track.title}</span>
                  {track.status === "suggested" && <span className="chip chip-violet">{t("suggested")}</span>}
                  <select aria-label={t("Album")} className="max-w-[16rem] rounded-lg border border-white/15 bg-black/40 px-2 py-1.5 text-xs text-zinc-100" value={track.albumId ?? ""} disabled={busy === track.id}
                    onChange={(event) => saveTrack(track.id, event.target.value || null, track.hidden)}>
                    <option value="">{t("Single / other")}</option>
                    {albums.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
                  </select>
                  {track.status === "suggested" && (
                    <button type="button" className={adminButton.link} disabled={busy === track.id} onClick={() => saveTrack(track.id, track.albumId, track.hidden)}>{t("Confirm")}</button>
                  )}
                  <label className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <input type="checkbox" checked={track.hidden} disabled={busy === track.id} onChange={(event) => saveTrack(track.id, track.albumId, event.target.checked)} />
                    {t("Hide")}
                  </label>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-xs text-zinc-500">{t("No songs linked yet.")}</p>}
        </section>
      ))}
    </div>
  );
}
