import type { Locale } from "@/lib/i18n/config";

import type { Camera, Moment, MvBudget, MvPiece, MvSet } from "../mv.ts";

/** Fase 2, package 2: words of the music video. PROVISIONAL: Enredo writes them. Labels up to 24 characters, the rest 90. */
export type MvCopy = {
  studio: {
    title: string; hint: string; steps: Record<"scenes" | "shoot" | "edit" | "send", string>;
    scene: (n: number) => string; pickSet: string; pickCast: string; pickCamera: string; castSizes: string; loved: string; missing: (names: string) => string; suggest: string;
    /** The director (a fictional adult) says how each step is done, on the set. 3 or 4 versions. */
    director: { name: string; role: string; plan: string[]; rolling: string[]; perfect: string[]; good: string[]; miss: string[]; edit: string[]; sent: string[] };
    action: string; cut: string; shoot: string; shootAll: string; again: string; next: string; back: string; send: string; poor: string; tired: (names: string) => string; away: (names: string) => string;
    editHint: string; energy: Record<1 | 2 | 3, string>; energyOf: string; days: (n: number) => string; points: (n: number) => string; takes: string; editing: (days: number) => string;
  };
  sets: Record<MvSet, { name: string; line: string }>;
  cameras: Record<Camera, { name: string; hint: string }>;
  moments: Record<Moment, { name: string; asks: string }>;
  budget: Record<MvBudget, { name: string; hint: string }>;
  premiere: {
    title: string; ready: string; play: string; pause: string; again: string; save: string; saving: string; saved: string; cantSave: string; share: string; shareText: (title: string, group: string) => string;
    score: string; pieces: Record<MvPiece, string>; done: string; lines: Record<"low" | "mid" | "high", string[]>;
    /** On the last card of the video. */
    credits: { by: string; directed: string; starring: string; thanks: string };
  };
  /** On the wall of the room. */
  wall: Record<"locked" | "free" | "editing" | "ready", string>;
};
const pt: MvCopy = {
  studio: {
    title: "Gravação do MV", hint: "Quatro cenas. O lugar, quem aparece e a câmera são escolha sua.", steps: { scenes: "Cenas", shoot: "Filmagem", edit: "Montagem", send: "Finalização" },
    scene: (n) => `Cena ${n}`, pickSet: "Lugar", pickCast: "Quem aparece", pickCamera: "Câmera", castSizes: "Uma, duas, três ou as sete.", loved: "A cara do conceito", missing: (n) => `Ainda sem cena: ${n}`, suggest: "Sugestão da casa",
    director: { name: "Direção", role: "Direção do MV", plan: ["Onde começa?"], rolling: ["Gravando."], perfect: ["É essa."], good: ["Valeu."], miss: ["Dá para usar."], edit: ["Agora a ordem."], sent: ["Para a ilha de edição."] },
    action: "Ação!", cut: "Agora!", shoot: "Filmar", shootAll: "Deixar com a equipe", again: "Filmar de novo", next: "Continuar", back: "Voltar", send: "Finalizar o MV", poor: "Falta dinheiro para este orçamento.", tired: (n) => `Sem energia para filmar: ${n}`, away: (n) => `Fora a trabalho: ${n}`,
    editHint: "Cada momento da música pede uma energia.", energy: { 1: "Calma", 2: "Viva", 3: "No máximo" }, energyOf: "Energia", days: (n) => (n === 1 ? "1 dia" : `${n} dias`), points: (n) => `+${n} na nota`, takes: "Tomadas", editing: (d) => (d <= 1 ? "Fica pronto amanhã" : `Fica pronto em ${d} dias`),
  },
  sets: { ballroom: { name: "Salão de espelhos", line: "" }, warehouse: { name: "Galpão", line: "" }, laundry: { name: "Lavanderia", line: "" }, rink: { name: "Pista de patins", line: "" }, clouds: { name: "Lua de papel", line: "" }, rooftop: { name: "Terraço com neve", line: "" }, platform: { name: "Plataforma", line: "" }, arcade: { name: "Fliperama", line: "" } },
  cameras: { push: { name: "Aproximar", hint: "" }, track: { name: "Acompanhar", hint: "" }, orbit: { name: "Girar", hint: "" } },
  moments: { opening: { name: "Abertura", asks: "" }, chorus: { name: "Refrão", asks: "" }, bridge: { name: "Ponte", asks: "" }, finale: { name: "Final", asks: "" } },
  budget: { simple: { name: "Simples", hint: "" }, full: { name: "Completo", hint: "" }, grand: { name: "Grandioso", hint: "" } },
  premiere: {
    title: "O nosso MV", ready: "O MV está pronto", play: "Assistir", pause: "Pausar", again: "Ver de novo", save: "Salvar o vídeo", saving: "Gravando o vídeo...", saved: "Vídeo salvo.", cantSave: "Este navegador não grava vídeo. A imagem funciona em todos.", share: "Compartilhar imagem", shareText: (t, g) => `${g}, “${t}”: o MV que a minha agência fez no Monster Stage.`,
    score: "Nota do MV", pieces: { sets: "Lugares", cast: "Quem aparece", takes: "Tomadas", order: "Montagem", everyone: "As sete em cena", budget: "Orçamento" }, done: "Voltar à sala", lines: { low: ["Tem o nosso jeito."], mid: ["Ficou bonito."], high: ["Vou ver de novo."] },
    credits: { by: "Uma produção", directed: "Direção", starring: "Com", thanks: "Obrigada por assistir" },
  },
  wall: { locked: "Primeiro, a música", free: "Hora de filmar", editing: "Na ilha de edição", ready: "Pronto para assistir" },
};
export const getMvCopy = (locale: Locale): MvCopy => (void locale, pt);
