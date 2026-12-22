import { memo, useSyncExternalStore } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getArchiveCopy } from "./copy";
import { getServerWinsSnapshot, getWinsSnapshot, getWinStats, mergeWins, subscribeToWins } from "./stats";
import type { ArchiveWin } from "./stats";

export default memo(function DailyArchiveStats({ day, revealPending, accountWins }: {
  day: string;
  revealPending: boolean;
  accountWins: ArchiveWin[] | null;
}) {
  const { t } = useLanguage();
  const { locale } = useLanguage();
  const copy = getArchiveCopy(t);
  const snapshot = useSyncExternalStore(subscribeToWins, getWinsSnapshot, getServerWinsSnapshot);
  const history = mergeWins(JSON.parse(snapshot) as ArchiveWin[], accountWins).filter(
    (win) => win.day < day || (win.day === day && !revealPending),
  );
  const stats = getWinStats(history, day);
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const metrics = [
    [copy.statsWins, format.format(stats.total)],
    [copy.statsCurrent, format.format(stats.current)],
    [copy.statsLongest, format.format(stats.longest)],
    [copy.statsAverage, stats.average === null ? "—" : format.format(stats.average)],
  ];

  return (
    <details className="daily-archive-stats">
      <summary>{copy.statsTitle}</summary>
      <div className="daily-archive-stats-panel">
        <dl className="daily-archive-stats-metrics">
          {metrics.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <h2 id="archive-win-history">{copy.statsHistory}</h2>
        {history.length ? (
          <ol className="daily-archive-win-history" aria-labelledby="archive-win-history">
            {history.map(({ day, title, attempts }) => (
              <li key={day}>
                <time dateTime={day}>{dateFormat.format(new Date(day))}</time>
                <span>{title}</span>
                <small>{attempts === 1 ? copy.oneAttempt : copy.attempts(attempts)}</small>
              </li>
            ))}
          </ol>
        ) : <p className="daily-archive-stats-note">{copy.statsEmpty}</p>}
        <p className="daily-archive-stats-note">{accountWins ? copy.statsAccount : copy.statsLocal}</p>
      </div>
    </details>
  );
});
