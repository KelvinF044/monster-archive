import type { Locale } from "@/lib/i18n/config";

import type { Level, Loved, Trouble } from "../feedback.ts";

/** Texts of the opinion card (package P6). Always PT and EN together. */
type FeedbackCopy = {
  title: string; hint: string; open: string; openHint: string; says: string; thanks: string;
  fun: { ask: string; options: [string, string, string, string, string] };
  level: { ask: string; options: Record<Level, string> };
  trouble: { ask: string; options: Record<Trouble, string> };
  loved: { ask: string; options: Record<Loved, string> };
  text: { ask: string; placeholder: string; tell: string };
  copy: string; copied: string; share: string; failed: string; empty: string; privacy: string;
  report: { fun: string; level: string; trouble: string; loved: string; text: string; where: string; screen: string; phone: string; computer: string; numbers: (team: number, evals: number, fans: number) => string };
};

const pt: FeedbackCopy = {
  title: "O que você achou?", hint: "Um minuto já ajuda muito. Responda só o que quiser.",
  open: "Contar o que achei", openHint: "O jogo ainda está em teste, e a sua opinião muda ele.",
  says: "Pode falar a verdade. Eu já li crítica pior, e de gente que nem assistiu.",
  thanks: "Pronto! Agora é só colar na conversa de quem te mandou o jogo.",
  fun: { ask: "Se divertiu?", options: ["Não foi para mim", "Um pouco", "Legal", "Gostei muito", "Não consigo parar"] },
  level: { ask: "E a dificuldade?", options: { easy: "Fácil demais", right: "Na medida", hard: "Difícil demais" } },
  trouble: { ask: "Alguma coisa deu errado?", options: { none: "Tudo certo", odd: "Algo estranho", frozen: "Travou" } },
  loved: { ask: "O que mais gostou?", options: { stage: "O Palco", girls: "As trainees", stories: "As histórias", agency: "Cuidar da agência", road: "Vídeos e música", look: "O visual" } },
  text: { ask: "Quer contar mais?", placeholder: "O que você mudaria? O que faltou?", tell: "Em que tela foi, e o que você tinha acabado de fazer?" },
  copy: "Copiar minha opinião", copied: "Copiado!", share: "Enviar", failed: "Não deu para copiar. Selecione o texto abaixo e copie.",
  empty: "Toque em alguma resposta para montar o cartão.",
  privacy: "Nada é enviado sozinho. O texto leva suas respostas, o dia do jogo e o tamanho da tela. Nenhum nome.",
  report: { fun: "Diversão", level: "Dificuldade", trouble: "Problemas", loved: "Mais gostei", text: "Comentário", where: "No jogo", screen: "Tela", phone: "celular", computer: "computador",
    numbers: (team, evals, fans) => `${team} trainees, ${evals} avaliações, ${fans} fãs` },
};

const en: FeedbackCopy = {
  title: "What did you think?", hint: "One minute already helps a lot. Answer only what you want.",
  open: "Tell us what you think", openHint: "The game is still being tested, and your opinion shapes it.",
  says: "Be honest. I've read worse reviews, from people who didn't even watch.",
  thanks: "Done! Now just paste it in the chat with whoever sent you the game.",
  fun: { ask: "Did you have fun?", options: ["Not for me", "A little", "Nice", "Liked it a lot", "Can't stop playing"] },
  level: { ask: "And the difficulty?", options: { easy: "Too easy", right: "Just right", hard: "Too hard" } },
  trouble: { ask: "Did anything go wrong?", options: { none: "All good", odd: "Something odd", frozen: "It froze" } },
  loved: { ask: "What did you like most?", options: { stage: "The Stage", girls: "The trainees", stories: "The stories", agency: "Running the agency", road: "Videos and song", look: "The look" } },
  text: { ask: "Want to say more?", placeholder: "What would you change? What was missing?", tell: "Which screen was it, and what had you just done?" },
  copy: "Copy my opinion", copied: "Copied!", share: "Send", failed: "Couldn't copy it. Select the text below and copy it.",
  empty: "Tap an answer to put the card together.",
  privacy: "Nothing is sent by itself. The text has your answers, the day in the game and the screen size. No names.",
  report: { fun: "Fun", level: "Difficulty", trouble: "Problems", loved: "Liked most", text: "Comment", where: "In the game", screen: "Screen", phone: "phone", computer: "computer",
    numbers: (team, evals, fans) => `${team} trainees, ${evals} evaluations, ${fans} fans` },
};

export const getFeedbackCopy = (locale: Locale): FeedbackCopy => (locale === "pt-BR" ? pt : en);
