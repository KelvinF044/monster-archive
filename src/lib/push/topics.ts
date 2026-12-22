/** What a fan can choose to be notified about. Keep in sync with push_subscribe() in the database. */
export const PUSH_TOPICS = ["releases", "videos", "news", "schedule", "birthdays", "daily", "votes"] as const;
export type PushTopic = (typeof PUSH_TOPICS)[number];

export const TOPIC_LABELS: Record<PushTopic, { "pt-BR": [string, string]; en: [string, string] }> = {
  releases: { "pt-BR": ["Comebacks e lançamentos", "1 dia antes, na virada do dia na Coreia, 1h e 10 min antes e na hora"], en: ["Comebacks & releases", "1 day before, at midnight in Korea, 1h and 10 min before, and on time"] },
  videos: { "pt-BR": ["Vídeos novos", "MVs, palcos e conteúdos que entram no arquivo, e marcos dos MVs (100 milhões, 200 milhões...)"], en: ["New videos", "MVs, stages and content added to the archive, and M/V milestones (100 million, 200 million...)"] },
  news: { "pt-BR": ["Notícias", "Quando uma notícia nova é publicada"], en: ["News", "When a new story is published"] },
  schedule: { "pt-BR": ["Agenda", "1 hora antes de cada evento com horário"], en: ["Schedule", "1 hour before each timed event"] },
  birthdays: { "pt-BR": ["Aniversários", "Quando o dia vira na Coreia (meio-dia em Brasília)"], en: ["Birthdays", "When the day starts in Korea (00:00 KST)"] },
  daily: { "pt-BR": ["Arquivo Diário", "Quando o desafio do dia fica disponível"], en: ["Daily Archive", "When the day's challenge is ready"] },
  votes: { "pt-BR": ["Votações", "Um lembrete por dia, às 20h, enquanto houver votação aberta"], en: ["Votes", "One reminder a day while an award vote is open"] },
};

/** `image`: big picture under the text (Android and computers; iPhones show only text). */
export type PushMessage = { title: string; body: string; url: string; tag: string; image?: string };
