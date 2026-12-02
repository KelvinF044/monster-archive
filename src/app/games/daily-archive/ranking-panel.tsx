import { useEffect, useState, useTransition } from "react";

import NavigationLink from "@/components/NavigationLink";
import { useLanguage } from "@/components/LanguageProvider";

import { loadArchiveRanking, setArchiveRankingPublication } from "./actions";
import { getArchiveCopy } from "./copy";
import type { RankingBoards } from "./ranking";

export default function DailyArchiveRanking({ day }: { day: string }) {
  const { locale } = useLanguage();
  const copy = getArchiveCopy(locale);
  const [board, setBoard] = useState<RankingBoards | null>();
  const [weekly, setWeekly] = useState(false);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    loadArchiveRanking(day).catch(() => null).then((loaded) => {
      if (active) setBoard(loaded);
    });
    return () => { active = false; };
  }, [day]);

  function reloadBoards() {
    startTransition(async () => setBoard(await loadArchiveRanking(day).catch(() => null)));
  }

  function publish(enabled: boolean) {
    setError(false);
    startTransition(async () => {
      const updated = await setArchiveRankingPublication(day, enabled).catch(() => null);
      if (updated) setBoard(updated);
      else setError(true);
    });
  }

  const formatDate = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const rows = board && (weekly ? board.weekly : board.daily);
  const myPosition = board && (weekly ? board.myWeekly : board.myDaily);

  return (
    <section className="daily-archive-ranking" aria-labelledby="archive-rankings" aria-busy={pending || board === undefined}>
      <h2 id="archive-rankings">{copy.rankTitle}</h2>
      {board === undefined && <p role="status">{copy.rankLoading}</p>}
      {board === null && (
        <>
          <p role="status">{copy.rankUnavailable}</p>
          <button type="button" onClick={reloadBoards} disabled={pending}>{copy.rankRetry}</button>
        </>
      )}
      {board && (
        <>
          <div className="daily-archive-ranking-periods" role="group" aria-label={copy.rankPeriod}>
            <button type="button" aria-pressed={!weekly} onClick={() => setWeekly(false)}>{copy.rankDaily}</button>
            <button type="button" aria-pressed={weekly} onClick={() => setWeekly(true)}>{copy.rankWeekly}</button>
          </div>
          <p className="daily-archive-ranking-dates">
            {weekly ? formatDate.formatRange(new Date(board.weekStart), new Date(board.weekEnd)) : formatDate.format(new Date(day))}
          </p>
          {weekly && <p>{copy.rankWeeklyRules}</p>}
          {rows?.length ? (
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
                {rows.map(({ handle, position, wins, attempts }) => (
                  <tr key={handle}>
                    <td>{position}</td>
                    <th scope="row">@{handle}</th>
                    {weekly && <td>{wins}</td>}
                    <td>{attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p>{copy.rankEmpty}</p>}
          {myPosition != null && <p className="daily-archive-ranking-position">{copy.rankPosition(myPosition)}</p>}
          <div className="daily-archive-ranking-sharing">
            {!board.signedIn ? (
              <NavigationLink href="/login?next=daily-archive">{copy.rankSignIn}</NavigationLink>
            ) : !board.eligible ? (
              <p>{copy.rankNextRound}</p>
            ) : board.published || board.canPublish ? (
              <>
                <p>{board.published ? copy.rankPublished : copy.rankConsent}</p>
                <button type="button" disabled={pending} onClick={() => publish(!board.published)}>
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
  );
}
