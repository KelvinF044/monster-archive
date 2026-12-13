const HOUR = 3_600_000;
const brtDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });
const kstDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

/** Midnight in Korea on the day of the release. */
function koreaDayStart(startsAt: Date) {
  const day = kstDay.format(startsAt);
  return new Date(`${day}T00:00:00+09:00`);
}

type ReleaseStage = { id: string; at: Date; pt: (title: string, when: string) => [string, string]; en: (title: string, when: string) => [string, string] };

/** Every reminder of a timed release ("comeback"), in order. A stage goes out once, within 30 minutes of its time. */
export function releaseStages(startsAt: Date): ReleaseStage[] {
  const start = startsAt.getTime();
  const dayStart = koreaDayStart(startsAt);
  const stages: ReleaseStage[] = [
    { id: "d-1", at: new Date(start - 24 * HOUR),
      pt: (title, when) => ["Amanhã tem comeback! 💜", `${title} sai amanhã às ${when} (Brasília).`],
      en: (title, when) => ["Comeback tomorrow! 💜", `${title} drops tomorrow at ${when} KST.`] },
    { id: "day", at: dayStart,
      pt: (title, when) => ["Já é dia de comeback na Coreia! 🎉", `${title} sai ${brtDay.format(dayStart) === brtDay.format(startsAt) ? "hoje" : "amanhã"} às ${when} (Brasília).`],
      en: (title, when) => ["It's comeback day in Korea! 🎉", `${title} drops today at ${when} KST.`] },
    { id: "1h", at: new Date(start - HOUR),
      pt: (title) => ["Falta 1 hora para o comeback ⏰", title],
      en: (title) => ["1 hour to the comeback ⏰", title] },
    { id: "10m", at: new Date(start - 10 * 60_000),
      pt: (title) => ["Faltam 10 minutos! 🔥", `${title} está quase saindo.`],
      en: (title) => ["10 minutes to go! 🔥", `${title} is almost here.`] },
    { id: "now", at: startsAt,
      pt: (title) => ["Saiu! O comeback chegou 🎉", `${title} já está no ar. Corre!`],
      en: (title) => ["It's out! The comeback is here 🎉", `${title} is live now. Go!`] },
  ];
  // "Day start" adds nothing when it falls within 2 hours of the release or of the day-before reminder.
  return stages.filter((stage) => stage.id !== "day" || (start - dayStart.getTime() >= 2 * HOUR && dayStart.getTime() - (start - 24 * HOUR) >= 2 * HOUR));
}

