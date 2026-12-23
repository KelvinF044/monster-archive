import type { Locale } from "@/lib/i18n/config";

import type { RoomKey } from "../agency/room-life";
import type { Expression } from "../expressions";

/** Small texts of the visual side of package P3 (faces, phone, album). The main ones are in content/p3-copy.ts. */
export type P3ExtraCopy = {
  /** Her face in one word, for whoever cannot see it. */
  mood: Record<Expression, string>;
  moodLine: Record<Expression, string>;
  phone: {
    home: string; back: string; today: string; yesterday: string; now: string;
    /** Under the reply buttons when there is nothing to answer. */
    nothing: string; skip: string; about: string; left: string; nobody: string; place: Record<RoomKey | "street", string>;
    /** Over the phone on a computer, when no chat is open. */
    waiting: (n: number) => string; calm: string;
  };
  album: { inPhoto: string; chapters: string; page: (n: number, of: number) => string; nextPage: string; previousPage: string; saving: string; saved: string; failed: string; back: string };
};

const PT: P3ExtraCopy = {
  mood: { normal: "Tranquila", happy: "Contente", excited: "Radiante", tired: "Exausta", sad: "Chateada" },
  moodLine: {
    normal: "Um dia como os outros.", happy: "Hoje ela treina com gosto.", excited: "Hoje ela quer mostrar tudo.",
    tired: "Um dia de folga cairia bem.", sad: "Um pouco de atenção cairia bem.",
  },
  phone: {
    home: "Tela inicial", back: "Voltar para as conversas", today: "Hoje", yesterday: "Ontem", now: "Agora",
    nothing: "Por hoje é isso.", skip: "Toque para ler tudo", about: "Sobre", left: "Saiu da agência", nobody: "Silêncio por aqui.",
    place: { rest: "Sala de descanso", studio: "Estúdio", dorm: "Dormitório", practice: "Sala de dança", rap: "Sala de rap", vocal: "Sala de canto", office: "Escritório", lobby: "Recepção", cafe: "Café", street: "Em trabalho" },
    waiting: (n) => (n === 1 ? "Uma conversa espera por você." : `${n} conversas esperam por você.`), calm: "Tudo respondido por hoje.",
  },
  album: {
    inPhoto: "Na foto", chapters: "Capítulos", page: (n, of) => `Página ${n} de ${of}`, nextPage: "Virar a página", previousPage: "Voltar a página",
    saving: "Preparando...", saved: "Imagem salva", failed: "Não deu certo. Tente de novo.", back: "Voltar para o álbum",
  },
};

const EN: P3ExtraCopy = {
  mood: { normal: "Calm", happy: "Happy", excited: "Beaming", tired: "Worn out", sad: "Down" },
  moodLine: {
    normal: "A day like any other.", happy: "She enjoys her practice today.", excited: "She wants to show it all today.",
    tired: "A day off would do her good.", sad: "A little attention would do her good.",
  },
  phone: {
    home: "Home screen", back: "Back to the chats", today: "Today", yesterday: "Yesterday", now: "Now",
    nothing: "That is all for now.", skip: "Tap to read it all", about: "About", left: "Left the agency", nobody: "Quiet around here.",
    place: { rest: "Lounge", studio: "Studio", dorm: "Dorm", practice: "Dance room", rap: "Rap room", vocal: "Vocal room", office: "Office", lobby: "Lobby", cafe: "Café", street: "Out on a job" },
    waiting: (n) => (n === 1 ? "One chat is waiting for you." : `${n} chats are waiting for you.`), calm: "Everything answered for today.",
  },
  album: {
    inPhoto: "In the photo", chapters: "Chapters", page: (n, of) => `Page ${n} of ${of}`, nextPage: "Turn the page", previousPage: "Back a page",
    saving: "Getting it ready...", saved: "Image saved", failed: "That didn't work. Try again.", back: "Back to the album",
  },
};

export const getP3ExtraCopy = (locale: Locale): P3ExtraCopy => (locale === "pt-BR" ? PT : EN);
