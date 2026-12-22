import type { Locale } from "@/lib/i18n/config";

/** Labels of the phone and of the album (package P3). Conversations: messages.ts and group-chats.ts. */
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
    group: "Sala de ensaio", groupSub: (n) => `Você e mais ${n}`,
    empty: "Nenhuma conversa ainda", emptyHint: "Quando algo acontecer com elas, a mensagem chega aqui.",
    typing: (name) => `${name} está digitando`, groupTyping: "digitando",
    read: "Lida", you: "Você", day: (date) => date, gone: (name) => `${name} não está mais na agência.`,
    pick: "Responder", answered: "Respondida", newMessage: (name) => `Mensagem de ${name}`,
  },
  album: {
    title: "Álbum de memórias", hint: "Cada foto é um momento que só aconteceu na sua agência.", count: (n, of) => `${n} de ${of}`,
    phase: ["Abertura", "Pré-debut"], locked: "Ainda não aconteceu", fresh: "Nova", newPhoto: "Nova memória", see: "Ver a foto",
    save: "Guardar imagem", close: "Fechar", next: "Próxima", previous: "Anterior",
  },
};

const EN: P3Copy = {
  phone: {
    title: "Phone", open: "Open the phone", unread: (n) => (n === 1 ? "1 new message" : `${n} new messages`),
    apps: { chats: "Chats", album: "Memories", daily: "Daily audition" },
    group: "Practice room", groupSub: (n) => `You and ${n} more`,
    empty: "No chats yet", emptyHint: "When something happens to them, the message shows up here.",
    typing: (name) => `${name} is typing`, groupTyping: "typing",
    read: "Read", you: "You", day: (date) => date, gone: (name) => `${name} is no longer in the agency.`,
    pick: "Reply", answered: "Answered", newMessage: (name) => `Message from ${name}`,
  },
  album: {
    title: "Memory album", hint: "Every photo is a moment that only happened in your agency.", count: (n, of) => `${n} of ${of}`,
    phase: ["Opening", "Pre-debut"], locked: "Not yet", fresh: "New", newPhoto: "New memory", see: "See the photo",
    save: "Save image", close: "Close", next: "Next", previous: "Previous",
  },
};

export const getP3Copy = (locale: Locale): P3Copy => (locale === "pt-BR" ? PT : EN);
