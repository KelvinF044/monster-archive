import type { Locale } from "@/lib/i18n/config";

import type { Rank } from "./engine";
import type { EvalType } from "./phase1";
import type { EventId } from "./phase0";

/**
 * Short lines for the animations (audition rank reveal, event outcome stamps, evaluation verdict,
 * judge comments and judge signatures). Story team texts, always PT and EN with the same meaning.
 * Limits: rank lines, stamps and verdicts up to 60 characters; judge comments up to 80 ({n} = name).
 * Everything here is fictional: no BABYMONSTER member speaks or is controlled.
 */

/** Judge comment bands, same cut-offs as bandOf() in phase1-copy.ts. */
export type FxBand = "high" | "mid" | "low";

export type FxCopy = {
  /** Audition: one line shown with the rank letter. Two versions per rank, pick by index % 2. */
  rankReveal: Record<Rank, [string, string]>;
  /** Event outcome stamp per event and choice (0 = first button, 1 = second). */
  eventStamp: Record<EventId, [string, string]>;
  /** Monthly evaluation: Han Seol's line next to the group average grade. */
  evalVerdict: Record<Rank, string>;
  /** Extra judge comments (4 per band), appended to phase1-copy.ts comments. */
  judgeExtra: Record<FxBand, [string, string, string, string]>;
  /** One short signature line per judge and band. */
  judgeSignature: Record<EvalType, Record<FxBand, string>>;
};

const pt: FxCopy = {
  rankReveal: {
    D: ["Ainda crua. Mas todo mundo começa em algum lugar.", "Precisa de muito treino. Muito mesmo."],
    C: ["Tem base. Falta brilho.", "Dá pra trabalhar com isso."],
    B: ["Boa! Já dá pra ver o palco nos olhos dela.", "Sólida. Uma aposta segura."],
    A: ["Isso sim é talento!", "A sala inteira parou pra olhar."],
    S: ["Uau. Agências grandes brigariam por ela.", "Essa menina nasceu pra isso."],
    SS: ["...Fiquei arrepiada. Contrata. Agora.", "Uma em mil. Talvez uma em dez mil."],
  },
  eventStamp: {
    homesick: ["Coração em casa", "Firme no treino"],
    solo: ["Solo decidido", "Teste justo"],
    cover: ["No ar!", "Fica pra próxima"],
    cold: ["Repouso", "Na raça"],
    birthday: ["Festa!", "Com carinho"],
    scout: ["Flash!", "Foco total"],
    lateNight: ["Esforço visto", "Boa noite"],
    chicken: ["Noite especial", "Regra é regra"],
    fanLetter: ["Na parede", "Respondida"],
    vanta: ["Vendida", "Ela fica"],
  },
  evalVerdict: {
    SS: "Mês histórico. Guardem esse vídeo.",
    S: "Isso já parece um grupo de verdade.",
    A: "Mês forte. Ninguém ficou pra trás.",
    B: "Bom mês. Dá pra ser ótimo.",
    C: "Mês difícil. A gente ajusta a rotina.",
    D: "Hoje doeu. Amanhã a gente recomeça.",
  },
  judgeExtra: {
    high: [
      "{n}, eu esqueci que estava avaliando. Isso é raro.",
      "Hoje você não treinou a música. Você foi a música, {n}.",
      "Nada a corrigir. Só uma coisa: faça de novo no mês que vem, {n}.",
      "{n}, isso foi palco de verdade. Pode se orgulhar.",
    ],
    mid: [
      "{n}, a primeira metade foi ótima. A segunda pediu fôlego.",
      "Técnica boa, olhar perdido. Olhe pra plateia, {n}.",
      "Você está quase lá, {n}. Quase é a parte mais difícil.",
      "Gostei da escolha, {n}. Agora falta coragem pra ir até o fim.",
    ],
    low: [
      "{n}, respira. Um mês ruim não define ninguém.",
      "Hoje faltou energia, {n}. Vamos cuidar do descanso antes do treino.",
      "Eu vi o nervosismo, {n}. A gente treina isso também.",
      "Começa pelo básico, {n}. Base forte, palco forte.",
    ],
  },
  judgeSignature: {
    vocal: { high: "Que respiração linda.", mid: "A voz está lá. Solta mais.", low: "Primeiro o ar, depois a nota." },
    dance: { high: "Limpo. Muito limpo.", mid: "Do oito, mais firme.", low: "Contagem. Volta pra contagem." },
    rap: { high: "Isso é flow, time!", mid: "Cadê a atitude?", low: "O beat não espera ninguém." },
    free: { high: "Isso é palco.", mid: "Quase. Eu acredito.", low: "Amanhã a gente recomeça." },
  },
};

const en: FxCopy = {
  rankReveal: {
    D: ["Still raw. But everyone starts somewhere.", "She needs a lot of training. A lot."],
    C: ["She has the basics. No sparkle yet.", "We can work with this."],
    B: ["Nice! You can see the stage in her eyes.", "Solid. A safe bet."],
    A: ["Now that's talent!", "The whole room stopped to watch."],
    S: ["Wow. Big agencies would fight over her.", "This girl was born for this."],
    SS: ["...I got chills. Sign her. Now.", "One in a thousand. Maybe one in ten thousand."],
  },
  eventStamp: {
    homesick: ["Heart at home", "Holding on"],
    solo: ["Solo decided", "Fair test"],
    cover: ["Live!", "Next time"],
    cold: ["Rest", "Pushing through"],
    birthday: ["Party!", "With love"],
    scout: ["Flash!", "Full focus"],
    lateNight: ["Effort seen", "Good night"],
    chicken: ["Special night", "Rules are rules"],
    fanLetter: ["On the wall", "Answered"],
    vanta: ["Sold", "She stays"],
  },
  evalVerdict: {
    SS: "A historic month. Save this video.",
    S: "This already looks like a real group.",
    A: "A strong month. Nobody fell behind.",
    B: "A good month. It can be great.",
    C: "A hard month. We'll adjust the routine.",
    D: "Today hurt. Tomorrow we start again.",
  },
  judgeExtra: {
    high: [
      "{n}, I forgot I was judging. That's rare.",
      "Today you didn't rehearse the song. You were the song, {n}.",
      "Nothing to fix. Just one thing: do it again next month, {n}.",
      "{n}, that was a real stage. Be proud.",
    ],
    mid: [
      "{n}, the first half was great. The second needed more breath.",
      "Good technique, lost eyes. Look at the audience, {n}.",
      "You're almost there, {n}. Almost is the hardest part.",
      "I liked the choice, {n}. Now find the courage to go all the way.",
    ],
    low: [
      "{n}, breathe. One bad month doesn't define anyone.",
      "Low energy today, {n}. Let's fix rest before training.",
      "I saw the nerves, {n}. We train that too.",
      "Start with the basics, {n}. Strong base, strong stage.",
    ],
  },
  judgeSignature: {
    vocal: { high: "What beautiful breathing.", mid: "The voice is there. Let it out.", low: "Air first, then the note." },
    dance: { high: "Clean. Very clean.", mid: "From eight, firmer.", low: "Counts. Back to the counts." },
    rap: { high: "That's flow, team!", mid: "Where's the attitude?", low: "The beat waits for no one." },
    free: { high: "That's a stage.", mid: "Almost. I believe it.", low: "Tomorrow we start again." },
  },
};

export const getFxCopy = (locale: Locale): FxCopy => (locale === "pt-BR" ? pt : en);
