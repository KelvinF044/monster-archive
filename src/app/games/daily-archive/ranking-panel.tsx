import { useState, useTransition } from "react";

import Icon from "@/components/Icon";
import NavigationLink from "@/components/NavigationLink";
import { useLanguage } from "@/components/LanguageProvider";

import { loadArchiveRanking, setArchiveRankingPublication } from "./actions";
import { getArchiveCopy } from "./copy";
import type { RankingBoards } from "./ranking";

export default function DailyArchiveRanking({ day }: { day: string }) {
  const { t } = useLanguage();
  const copy = getArchiveCopy(t);
  const [open, setOpen] = useState(false);
  const [board, setBoard] = useState<RankingBoards | null>();
  const [weekly, setWeekly] = useState(false);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  function reloadBoards() {
    startTransition(async () => setBoard(await loadArchiveRanking(day).catch(() => null)));
  }

  function toggleBoard() {
    setOpen(!open);
    if (!open && !pending) reloadBoards();
  }

  function publish(enabled: boolean) {
    setError(false);
    startTransition(async () => {
      const updated = await setArchiveRankingPublication(day, enabled).catch(() => null);
      if (updated) setBoard(updated);
      else setError(true);
    });
  }

  const formatDate = new Intl.DateTimeFormat(t.tag, { dateStyle: "medium", timeZone: "UTC" });
  const rows = (board && (weekly ? board.weekly : board.daily)) ?? [];
  const myPosition = board && (weekly ? board.myWeekly : board.myDaily);

  return (
    <div className="daily-archive-ranking">
      <button
        type="button"
        className="daily-archive-ranking-trigger"
        aria-expanded={open}
        aria-controls="archive-rankings-panel"
        onClick={toggleBoard}
      >
        <span className="daily-archive-ranking-trigger-icon" aria-hidden="true"><Icon name="trophy" /></span>
        {open ? copy.rankClose : copy.rankOpen}
        <span className="daily-archive-ranking-chevron" aria-hidden="true" />
      </button>

      <section
        id="archive-rankings-panel"
        className="daily-archive-ranking-panel"
        data-period={weekly ? "weekly" : "daily"}
        aria-labelledby="archive-rankings"
        aria-busy={pending || board === undefined}
        hidden={!open}
      >
        <div className="daily-archive-ranking-header">
          <div>
            <h2 id="archive-rankings">{copy.rankTitle}</h2>
            {board && (
              <p className="daily-archive-ranking-dates">
                {weekly ? formatDate.formatRange(new Date(board.weekStart), new Date(board.weekEnd)) : formatDate.format(new Date(day))}
              </p>
            )}
          </div>
          {board && (
            <div className="daily-archive-ranking-periods" role="group" aria-label={copy.rankPeriod}>
              <button type="button" aria-pressed={!weekly} onClick={() => setWeekly(false)}>{copy.rankDaily}</button>
              <button type="button" aria-pressed={weekly} onClick={() => setWeekly(true)}>{copy.rankWeekly}</button>
            </div>
          )}
        </div>

        {board === undefined && <p role="status">{copy.rankLoading}</p>}
        {board === null && (
          <>
            <p role="status">{copy.rankUnavailable}</p>
            <button type="button" className="daily-archive-ranking-action" onClick={reloadBoards} disabled={pending}>{copy.rankRetry}</button>
          </>
        )}
        {board && (
          <>
            {weekly && <p className="daily-archive-ranking-rules">{copy.rankWeeklyRules}</p>}
            {myPosition != null && (
              <div className="daily-archive-ranking-position">
                <span>{copy.rankYourPlace}</span>
                <strong>#{myPosition}</strong>
              </div>
            )}
            {rows.length ? (
              <ol className="daily-archive-ranking-podium" aria-label={copy.rankPodium} role="list">
                {rows.slice(0, 3).map(({ position, handle, wins, attempts }) => (
                  <li key={handle} data-position={position}>
                    <span className="daily-archive-ranking-medal">#{position}</span>
                    <strong>@{handle}</strong>
                    <span className="daily-archive-ranking-score">
                      {weekly && wins != null && <span>{wins === 1 ? copy.rankOneWin : copy.rankWins(wins)}</span>}
                      <span>{attempts === 1 ? copy.oneAttempt : copy.attempts(attempts)}</span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="daily-archive-ranking-empty">
                <Icon name="trophy" />
                <p>{copy.rankEmpty}</p>
              </div>
            )}
            {rows.length > 3 && (
              <table>
                <caption className="sr-only">{weekly ? copy.rankWeekly : copy.rankDaily}</caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">{copy.rankPlayer}</th>
                    {weekly && <th scope="col">{copy.statsWins}</th>}
                    <th scope="col">{copy.rankAttempts}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(3).map(({ handle, position, wins, attempts }) => (
                    <tr key={handle}>
                      <td>{position}</td>
                      <th scope="row">@{handle}</th>
                      {weekly && <td>{wins}</td>}
                      <td>{attempts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="daily-archive-ranking-sharing">
              {!board.signedIn ? (
                <NavigationLink href="/login?next=daily-archive">{copy.rankSignIn}</NavigationLink>
              ) : !board.eligible ? (
                <p>{copy.rankNextRound}</p>
              ) : board.published || board.canPublish ? (
                <>
                  <p>{board.published ? copy.rankPublished : copy.rankHidden}</p>
                  <button type="button" className="daily-archive-ranking-action" disabled={pending} onClick={() => publish(!board.published)}>
                    {board.published ? copy.rankWithdraw : copy.rankPublish}
                  </button>
                </>
              ) : (
                <NavigationLink href="/account">{copy.rankProfile}</NavigationLink>
              )}
            </div>
            {error && <p role="alert">{copy.rankFailed}</p>}
          </>
        )}
      </section>
    </div>
  );
}
