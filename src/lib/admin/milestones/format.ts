const MILLION = 1_000_000;

function steps(upTo: number) {
  const values = [10 * MILLION, 50 * MILLION];
  for (let value = 100 * MILLION; value <= 1_000 * MILLION; value += 100 * MILLION) values.push(value);
  for (let value = 1_500 * MILLION; value <= Math.max(upTo, 1_500 * MILLION); value += 500 * MILLION) values.push(value);
  return values;
}

/** Milestones worth a news item: 10M, 50M, every 100M up to 1B, then every 500M. */
export function milestonesBetween(previous: number, current: number) {
  return steps(current).filter((value) => previous < value && current >= value);
}

export function nextMilestone(current: number) {
  return steps(current + 500 * MILLION).find((value) => value > current) ?? null;
}

/** "100 milhões" / "100 million", "1,5 bilhão" / "1.5 billion". */
export function formatMilestone(value: number, locale: "pt-BR" | "en") {
  if (value >= 1_000 * MILLION) {
    const billions = value / (1_000 * MILLION);
    const text = Number.isInteger(billions) ? String(billions) : billions.toFixed(1).replace(".", locale === "en" ? "." : ",");
    return locale === "en" ? `${text} billion` : `${text} ${billions >= 2 ? "bilhões" : "bilhão"}`;
  }
  const millions = Math.round(value / MILLION);
  return locale === "en" ? `${millions} million` : `${millions} milhões`;
}

/** Song or video name for the ready-made news text (the quoted part of the title, when there is one). */
export function videoName(title: string) {
  return /['‘’"“”]([^'‘’"“”]{2,60})['‘’"“”]/.exec(title)?.[1]?.trim() ?? title;
}
