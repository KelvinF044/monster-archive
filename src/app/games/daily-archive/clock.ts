const minutesInDay = 24 * 60;
const minuteMs = 60_000;
const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getArchiveDay(time = Date.now()) {
  const parts = formatter.formatToParts(time);
  const year = parts.find(({ type }) => type === "year")?.value;
  const month = parts.find(({ type }) => type === "month")?.value;
  const day = parts.find(({ type }) => type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function getPreviousDay(day: string) {
  return new Date(Date.parse(`${day}T00:00:00Z`) - minutesInDay * minuteMs)
    .toISOString().slice(0, 10);
}

export function getNextRollover(day: string, time: number) {
  let low = Math.floor(time / minuteMs);
  let high = low + minutesInDay + 120;

  while (high - low > 1) {
    const midpoint = Math.floor((low + high) / 2);
    if (getArchiveDay(midpoint * minuteMs) === day) low = midpoint;
    else high = midpoint;
  }

  return high * minuteMs;
}

export function getArchiveClock(time = Date.now()) {
  const day = getArchiveDay(time);
  return { day, rolloverAt: getNextRollover(day, time) };
}
