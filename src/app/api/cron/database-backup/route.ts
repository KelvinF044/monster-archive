import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 15;

const REPOSITORY = "KelvinF044/monster-archive-backups";
const WORKFLOW = "database-backup.yml";

/**
 * Daily job (see vercel.json, 06:23 UTC = 03:23 in Brasília): starts the
 * "Database backup" GitHub Action of the PRIVATE monster-archive-backups
 * repository (this repository is public, so its artifacts are downloadable).
 * GitHub's own schedule skipped several days, while Vercel crons run on time,
 * so Vercel is the clock and GitHub does the work.
 *
 * Needs BACKUP_DISPATCH_TOKEN: a fine-grained GitHub token with access to the
 * backups repository and only "Actions: Read and write" permission.
 */
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const token = process.env.BACKUP_DISPATCH_TOKEN;
  if (!token) {
    return NextResponse.json({ ok: false, error: "BACKUP_DISPATCH_TOKEN is not configured." }, { status: 503 });
  }

  try {
    const response = await fetch(`https://api.github.com/repos/${REPOSITORY}/actions/workflows/${WORKFLOW}/dispatches`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "monster-archive-cron",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({ ref: "main" }),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Backup dispatch failed:", response.status, (await response.text()).slice(0, 300));
      return NextResponse.json({ ok: false, error: "github_dispatch_failed", status: response.status }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Backup dispatch failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, error: "github_unreachable" }, { status: 502 });
  }
}
