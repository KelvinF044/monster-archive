import type { Locale } from "@/lib/i18n/config";

/** Small texts of the visual side of package P4 that are not in content/p4-copy.ts. Always PT and EN. In PT the player has no gender. */
export type P4ExtraCopy = {
  road: {
    here: string;
    evals: (n: number, of: number) => string; evalsNone: string; nextEval: (days: number) => string; ready: string;
    doorVideos: (n: number, of: number) => string;
  };
  film: { rec: string; ready: string; cover: (n: number) => string; expression: string; clap: string; keys: string; who: string; sending: string };
  premiere: { now: string; fan: string[] };
  studio: { bpm: (n: number) => string; preview: string; desk: string; onAir: string; score: string; plus: (n: number) => string; week: string; every: string };
  naming: { placeholder: { group: string; fandom: string } };
  result: { tonight: string; week: string; perMonth: string; fans: string; fame: string; hype: string; sharing: string; shared: string; failed: string; shareText: (title: string) => string; footer: string; sung: string };
  album: { chapter: string };
  evaluation: { stage: string; leaked: string };
};

const PT: P4ExtraCopy = {
  road: {
    here: "Vocês estão aqui",
    evals: (n, of) => `${n} de ${of} feitas`, evalsNone: "A primeira é no fim do mês", nextEval: (d) => (d <= 0 ? "É hoje" : d === 1 ? "A próxima é amanhã" : `A próxima é em ${d} dias`), ready: "Pronto!",
    doorVideos: (n, of) => `${n}/${of} vídeos no ar`,
  },
  film: {
    rec: "REC", ready: "Câmera pronta", cover: (n) => `Capa da tomada ${n}`, expression: "Rosto", clap: "Cena", keys: "Toque, clique ou espaço", who: "Quem", sending: "Indo para a sala de edição",
  },
  premiere: { now: "agora", fan: ["sofá_da_nana", "ponto.e.vírgula", "rua7andar3", "trem_das_seis", "chá_de_cevada", "meia_perdida"] },
  studio: {
    bpm: (n) => `${n} BPM`, preview: "A capa até agora", desk: "Mesa de som", onAir: "Gravando", score: "Nota no Palco", plus: (n) => `+${n} pontos`, week: "Melhor lugar", every: "Todo dia 1º",
  },
  naming: { placeholder: { group: "Nome do grupo", fandom: "Nome do fã-clube" } },
  result: {
    tonight: "Noite de lançamento", week: "Parada da semana", perMonth: "Todo dia 1º", fans: "Fãs", fame: "Fama", hype: "Expectativa", sharing: "Preparando...", shared: "Imagem pronta", failed: "Não deu certo. Tente de novo.", shareText: (t) => `“${t}”, a música do meu grupo no Monster Stage`, footer: "Versão de teste · história e grupo fictícios", sung: "No palco",
  },
  album: { chapter: "A nossa vez" },
  evaluation: { stage: "A música da noite", leaked: "Trecho vazado" },
};

const EN: P4ExtraCopy = {
  road: {
    here: "You are here",
    evals: (n, of) => `${n} of ${of} done`, evalsNone: "The first one is at the end of the month", nextEval: (d) => (d <= 0 ? "It's today" : d === 1 ? "The next one is tomorrow" : `The next one is in ${d} days`), ready: "Ready!",
    doorVideos: (n, of) => `${n}/${of} videos online`,
  },
  film: {
    rec: "REC", ready: "Camera ready", cover: (n) => `Cover from take ${n}`, expression: "Face", clap: "Scene", keys: "Tap, click or press space", who: "Who", sending: "Off to the editing room",
  },
  premiere: { now: "now", fan: ["nanas_sofa", "semi.colon", "street7floor3", "six_oclock_train", "barley_tea", "lost_sock"] },
  studio: {
    bpm: (n) => `${n} BPM`, preview: "The cover so far", desk: "Mixing desk", onAir: "Recording", score: "Stage score", plus: (n) => `+${n} points`, week: "Best place", every: "Every 1st",
  },
  naming: { placeholder: { group: "Group name", fandom: "Fan club name" } },
  result: {
    tonight: "Release night", week: "Weekly chart", perMonth: "Every 1st", fans: "Fans", fame: "Fame", hype: "Hype", sharing: "Getting it ready...", shared: "Image ready", failed: "That didn't work. Try again.", shareText: (t) => `“${t}”, my group's song in Monster Stage`, footer: "Test version · fictional story and group", sung: "On stage",
  },
  album: { chapter: "Our turn" },
  evaluation: { stage: "Tonight's song", leaked: "Leaked clip" },
};

export const getP4ExtraCopy = (locale: Locale): P4ExtraCopy => (locale === "pt-BR" ? PT : EN);
