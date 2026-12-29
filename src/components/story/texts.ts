import { isLang, langFromQuery, languageOf, type Lang } from "@/lib/i18n/config";

/** Texts of the story cards, in the four languages. They stay here, and not in the i18n tables, because they are written for the drawing: short, in fan tone, and with a font loaded for their letters. */
type StoryTexts = {
  /** Invitation before the site address. */
  makeYours: string;
  fanMade: string;
  /** Stamp on the ticket, in two lines: it must be clear that the card gives no entrance. */
  notice: [string, string];
  birthday: string;
  birthdayToday: string;
  postponed: string;
  cancelled: string;
  noDate: string;
  seeSite: string;
  /** Show: before, on the day and after. */
  showBefore: string;
  showToday: string;
  after: string;
  /** Poster (TV, awards, release), or an event without countdown. */
  saveDate: string;
  posterToday: string;
};

export const STORY_TEXTS: Record<Lang, StoryTexts> = {
  "pt-BR": {
    makeYours: "Faça o seu:",
    fanMade: "FEITO POR FÃ",
    notice: ["LEMBRANÇA DE FÃ", "NÃO É INGRESSO"],
    birthday: "Quem mais está contando os dias?",
    birthdayToday: "Deixe seu parabéns aqui",
    postponed: "ADIADO",
    cancelled: "CANCELADO",
    noDate: "A DEFINIR",
    seeSite: "Veja os detalhes no site",
    showBefore: "Vai ou surta de casa?",
    showToday: "É hoje! Quem vai?",
    after: "Qual momento ficou com você?",
    saveDate: "Já marcou na agenda?",
    posterToday: "É hoje! Vai acompanhar?",
  },
  en: {
    makeYours: "Make yours:",
    fanMade: "FAN-MADE",
    notice: ["FAN KEEPSAKE", "NOT A TICKET"],
    birthday: "Who else is counting down?",
    birthdayToday: "Leave your birthday wishes",
    postponed: "POSTPONED",
    cancelled: "CANCELLED",
    noDate: "TBA",
    seeSite: "See the details on the site",
    showBefore: "Going, or screaming from home?",
    showToday: "It's today! Who's going?",
    after: "Which moment stayed with you?",
    saveDate: "Saved the date?",
    posterToday: "It's today! Are you watching?",
  },
  ko: {
    makeYours: "나도 만들기:",
    fanMade: "팬메이드",
    notice: ["팬메이드 기념 카드", "실제 티켓 아님"],
    birthday: "같이 디데이 세는 사람?",
    birthdayToday: "생일 축하 한마디 남기고 가요",
    postponed: "일정 연기",
    cancelled: "일정 취소",
    noDate: "날짜 미정",
    seeSite: "자세한 내용은 사이트에서 확인하세요",
    showBefore: "현장 가요? 아니면 방구석 1열?",
    showToday: "드디어 오늘! 가는 사람?",
    after: "어떤 순간이 제일 기억에 남아요?",
    saveDate: "달력에 표시해 뒀어요?",
    posterToday: "드디어 오늘! 같이 볼 사람?",
  },
  ja: {
    makeYours: "あなたも作ろう:",
    fanMade: "ファンメイド",
    notice: ["ファンの記念カード", "入場には使えません"],
    birthday: "一緒にカウントダウンしてる人いる？",
    birthdayToday: "お祝いメッセージを残してね",
    postponed: "延期",
    cancelled: "中止",
    noDate: "日程未定",
    seeSite: "詳しくはサイトをチェック",
    showBefore: "参戦する？それとも家で絶叫？",
    showToday: "ついに今日！参戦する人？",
    after: "いちばん心に残った瞬間は？",
    saveDate: "カレンダーに入れた？",
    posterToday: "ついに今日！一緒に見る人？",
  },
};

/** Language of a story address: ?lang=pt, en, ko or ja ("pt-BR" also works). Anything else is English. */
export const storyLang = (query: string | null | undefined): Lang => langFromQuery(query) ?? (query && isLang(query) ? query : "en");

const format = (day: string, lang: Lang, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(languageOf(lang).tag, { ...options, timeZone: "UTC" }).format(new Date(`${day.slice(0, 10)}T00:00:00Z`));

/** "April 11", "11 de abril", "4월 11일", "4月11日". `day` is YYYY-MM-DD. */
export const dayAndMonth = (day: string, lang: Lang) => format(day, lang, { day: "numeric", month: "long" });

/** Date of an event without and with the year, or null when there is no date. */
export function dateLabels(date: string | null, lang: Lang) {
  if (!date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return null;
  if (lang === "ko" || lang === "ja") return { short: dayAndMonth(date, lang), full: format(date, lang, { day: "numeric", month: "long", year: "numeric" }) };
  const month = format(date, lang, { month: "short" }).replace(".", "").toUpperCase();
  const day = Number(date.slice(8, 10));
  const year = date.slice(0, 4);
  return lang === "pt-BR" ? { short: `${day} ${month}`, full: `${day} ${month} ${year}` } : { short: `${month} ${day}`, full: `${month} ${day}, ${year}` };
}
