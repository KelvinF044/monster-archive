import type { Locale } from "@/lib/i18n/config";

import type { Concept, Extra, Part, SingleBudget } from "../debut.ts";
import type { SongStyle } from "../stage/contract.ts";
import type { Single } from "../debut.ts";

/**
 * Fase 2, package 1: words of the room of the debut. PROVISIONAL: the story team owns this file and rewrites every text.
 * In PT the player has no gender; the seven are "integrantes" from here on.
 */
export type DebutCopy = {
  room: {
    open: string; title: string; hint: string;
    /** The four pieces on the wall. */
    pieces: Record<"concept" | "single" | "video" | "date", string>;
    empty: Record<"concept" | "single" | "video", string>;
    /** Pieces of the next packages. */
    soon: string;
    debutIn: (days: number) => string; date: (date: string) => string; moved: string;
    recording: (days: number) => string; ready: string; go: string; change: string;
    /** Han Seol on the state of the room: nothing chosen, concept chosen, recording, ready. */
    mentor: Record<"concept" | "free" | "recording" | "ready", string[]>;
  };
  concept: {
    title: string; hint: string; fit: string; suggested: string; choose: string; chosen: string; fixed: string;
    list: Record<Concept, { name: string; line: string; look: string; fans: string; /** Han Seol when it is chosen. */ mentor: string }>;
  };
  single: {
    title: string; steps: Record<"demo" | "voices" | "budget", string>;
    demoHint: string; voicesHint: string; listen: string; stop: string; next: string; back: string; start: string; poor: string; suggest: string;
    composers: Record<SongStyle, { name: string; role: string; line: string }>;
    parts: Record<Part, { name: string; hint: string }>;
    extras: Record<Extra, { name: string; hint: string }>;
    extrasHint: string; seconds: (n: number) => string; fit: string;
    share: Record<Single["share"], { name: string; hint: string }>;
    budget: Record<SingleBudget, { name: string; hint: string }>; days: (n: number) => string; points: (n: number) => string;
    bSide: (title: string) => string;
  };
  rehearsal: {
    title: string; hint: string; go: string; again: string; gain: string; wait: (days: number) => string; tired: string; away: (names: string) => string;
    result: string; best: string; lines: Record<"low" | "mid" | "high", string[]>; done: string;
  };
};

const pt: DebutCopy = {
  room: {
    open: "Sala do debut", title: "Sala do debut", hint: "Tudo que o grupo leva para a noite do debut.",
    pieces: { concept: "Conceito", single: "Single", video: "MV", date: "Data" }, empty: { concept: "Que grupo vocês querem ser?", single: "Falta a música", video: "Ainda não" }, soon: "Em breve",
    debutIn: (d) => (d === 1 ? "Falta 1 dia" : `Faltam ${d} dias`), date: (d) => `Debut em ${d}`, moved: "A data mudou.", recording: (d) => (d === 1 ? "Pronto amanhã" : `Pronto em ${d} dias`), ready: "Gravado", go: "Abrir", change: "Mudar",
    mentor: { concept: ["Antes da música, a cara do grupo."], free: ["Agora falta a música."], recording: ["Silêncio, estão gravando."], ready: ["Hora de ensaiar."] },
  },
  concept: {
    title: "Conceito", hint: "A cara do grupo no palco, na capa e no MV.", fit: "Encaixe", suggested: "Combina com elas", choose: "Escolher", chosen: "Escolhido", fixed: "A gravação já começou: o conceito fica.",
    list: {
      elegant: { name: "Elegante", line: "Menos é mais.", look: "Branco, prata e luz fria.", fans: "Esperam voz e postura.", mentor: "Costas retas." }, rebel: { name: "Rebelde", line: "Ninguém pediu licença.", look: "Preto, vermelho e metal.", fans: "Esperam atitude.", mentor: "Aumenta o som." },
      colorful: { name: "Colorido", line: "Tudo ao mesmo tempo.", look: "Rosa, amarelo e azul.", fans: "Esperam energia.", mentor: "Vou precisar de óculos." }, retro: { name: "Retrô", line: "Saudade do que não viveram.", look: "Laranja, vinho e creme.", fans: "Esperam dança.", mentor: "Eu tinha uma jaqueta dessas." },
      dreamy: { name: "Sonhador", line: "De olhos abertos.", look: "Lilás, azul e estrelas.", fans: "Esperam emoção.", mentor: "Fala baixo." },
    },
  },
  single: {
    title: "Single de debut", steps: { demo: "Demo", voices: "Quem canta", budget: "Gravação" }, demoHint: "Três pessoas, três demos. Escolha de ouvido.", voicesHint: "Uma parte para cada integrante.", listen: "Ouvir", stop: "Parar", next: "Continuar", back: "Voltar", start: "Gravar", poor: "Falta dinheiro", suggest: "Sugestão",
    composers: { ballad: { name: "—", role: "Balada", line: "" }, dance: { name: "—", role: "Dance", line: "" }, hiphop: { name: "—", role: "Hip-hop", line: "" } },
    parts: { opening: { name: "Abertura", hint: "" }, verse: { name: "Verso", hint: "" }, rap: { name: "Rap", hint: "" }, pre: { name: "Pré-refrão", hint: "" }, chorus: { name: "Refrão", hint: "" }, bridge: { name: "Ponte", hint: "" }, killing: { name: "Killing part", hint: "" } },
    extras: { echo: { name: "Eco do verso", hint: "" }, harmony: { name: "Segunda voz do refrão", hint: "" }, final: { name: "Última frase", hint: "" } },
    extrasHint: "Três vozes extras para quem você quiser.", seconds: (n) => `${n} s`, fit: "Encaixe das partes",
    share: { even: { name: "Dividido", hint: "O grupo ganha harmonia." }, normal: { name: "Comum", hint: "" }, star: { name: "Destaque", hint: "Uma delas vai aparecer mais." } },
    budget: { simple: { name: "Simples", hint: "" }, full: { name: "Completo", hint: "" }, grand: { name: "Grandioso", hint: "" } }, days: (n) => `${n} dias`, points: (n) => `+${n} na nota`, bSide: (t) => `Lado B: ${t}`,
  },
  rehearsal: {
    title: "Ensaio geral", hint: "As sete no palco vazio, com a música inteira.", go: "Ensaiar", again: "Ensaiar de novo", gain: "Este ensaio conta: harmonia e Expectativa.", wait: (d) => `O próximo que conta é em ${d} dias.`, tired: "Elas precisam descansar antes.", away: (n) => `Falta voltar do trabalho: ${n}.`,
    result: "Ensaio", best: "Melhor ensaio", lines: { low: ["De novo."], mid: ["Está nascendo."], high: ["É isso."] }, done: "Continuar",
  },
};

export const getDebutCopy = (locale: Locale): DebutCopy => (void locale, pt);
