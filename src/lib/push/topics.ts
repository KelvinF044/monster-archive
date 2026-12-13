/** What a fan can choose to be notified about. Keep in sync with push_subscribe() in the database. */
export const PUSH_TOPICS = ["videos", "news", "schedule", "birthdays", "daily"] as const;
export type PushTopic = (typeof PUSH_TOPICS)[number];

export const TOPIC_LABELS: Record<PushTopic, { "pt-BR": [string, string]; en: [string, string] }> = {
  videos: { "pt-BR": ["Vídeos novos", "MVs, palcos e conteúdos que entram no arquivo"], en: ["New videos", "MVs, stages and content added to the archive"] },
  news: { "pt-BR": ["Notícias", "Quando uma notícia nova é publicada"], en: ["News", "When a new story is published"] },
  schedule: { "pt-BR": ["Agenda", "1 hora antes de cada evento com horário"], en: ["Schedule", "1 hour before each timed event"] },
  birthdays: { "pt-BR": ["Aniversários", "No dia do aniversário de cada integrante"], en: ["Birthdays", "On each member's birthday"] },
  daily: { "pt-BR": ["Arquivo Diário", "Quando o desafio do dia fica disponível"], en: ["Daily Archive", "When the day's challenge is ready"] },
};

export type PushMessage = { title: string; body: string; url: string; tag: string };
