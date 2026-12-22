import type { Locale } from "@/lib/i18n/config";

/**
 * Labels of the phone and of the album (package P3). Conversations: messages.ts and group-chats.ts.
 * The group is named after what Han Seol says most in rehearsals (the first group chat tells how it got
 * its name), so `groupSub` says that it is a group. Short labels: up to 24 characters; lines up to 80.
 */
export type P3Copy = {
  phone: {
    title: string; open: string; unread: (n: number) => string;
    apps: { chats: string; album: string; daily: string };
    group: string; groupSub: (n: number) => string;
    empty: string; emptyHint: string;
    typing: (name: string) => string; groupTyping: string;
    read: string; you: string; day: (date: string) => string; gone: (name: string) => string;
    pick: string; answered: string; newMessage: (name: string) => string;
  };
  album: {
    title: string; hint: string; count: (n: number, of: number) => string; phase: [string, string];
    locked: string; fresh: string; newPhoto: string; see: string; save: string; close: string; next: string; previous: string;
  };
};

const PT: P3Copy = {
  phone: {
    title: "Celular", open: "Abrir o celular", unread: (n) => (n === 1 ? "1 mensagem nova" : `${n} mensagens novas`),
    apps: { chats: "Conversas", album: "Memórias", daily: "Audição do dia" },
    group: "De novo, do começo", groupSub: (n) => `Grupo · você e mais ${n}`,
    empty: "Tudo quieto por aqui", emptyHint: "Quando algo acontecer, elas escrevem. Pode deixar o tempo correr.",
    typing: (name) => `${name} está digitando`, groupTyping: "alguém está digitando",
    read: "Lida", you: "Você", day: (date) => date, gone: (name) => `${name} saiu da agência. A conversa fica.`,
    pick: "Responder", answered: "Respondida", newMessage: (name) => `Mensagem nova · ${name}`,
  },
  album: {
    title: "Álbum de memórias", hint: "O que aconteceu na sua agência, com legenda na sua letra.", count: (n, of) => `${n} de ${of}`,
    phase: ["Os primeiros meses", "Rumo ao debut"], locked: "Ainda não aconteceu", fresh: "Nova", newPhoto: "Virou memória!", see: "Ver a foto",
    save: "Salvar imagem", close: "Fechar", next: "Próxima", previous: "Anterior",
  },
};

const EN: P3Copy = {
  phone: {
    title: "Phone", open: "Open the phone", unread: (n) => (n === 1 ? "1 new message" : `${n} new messages`),
    apps: { chats: "Chats", album: "Memories", daily: "Daily audition" },
    group: "From the top", groupSub: (n) => `Group · you and ${n} more`,
    empty: "All quiet in here", emptyHint: "They text when something happens. Let time run for a bit.",
    typing: (name) => `${name} is typing`, groupTyping: "someone is typing",
    read: "Read", you: "You", day: (date) => date, gone: (name) => `${name} left the agency. The chat stays.`,
    pick: "Reply", answered: "Answered", newMessage: (name) => `New message · ${name}`,
  },
  album: {
    title: "Memory album", hint: "What happened at your agency, captioned in your own handwriting.", count: (n, of) => `${n} of ${of}`,
    phase: ["The first months", "Road to debut"], locked: "Hasn't happened yet", fresh: "New", newPhoto: "That's a memory!", see: "See the photo",
    save: "Save image", close: "Close", next: "Next", previous: "Previous",
  },
};

export const getP3Copy = (locale: Locale): P3Copy => (locale === "pt-BR" ? PT : EN);
