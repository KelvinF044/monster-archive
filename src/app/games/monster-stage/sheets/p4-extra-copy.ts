import type { Locale } from "@/lib/i18n/config";

/** Small texts of the visual side of package P4 that are not in content/p4-copy.ts. Always PT and EN. In PT the player has no gender. */
export type P4ExtraCopy = {
  road: {
    street: string; here: string; slotEmpty: string; slotEditing: string; watch: string;
    evals: (n: number, of: number) => string; evalsNone: string; nextEval: (days: number) => string; lastGrade: string; ready: string; soon: string;
    doorVideos: (n: number, of: number) => string;
  };
  film: { rec: string; light: string; sound: string; ready: string; retry: string; cover: (n: number) => string; expression: string; cancel: string; clap: string; keys: string; who: string; sending: string; chosen: string };
  premiere: { channel: string; watching: string; now: string; card: string; fan: string[]; paused: string };
  studio: { empty: (part: string) => string; bpm: (n: number) => string; preview: string; desk: string; onAir: string; score: string; plain: string; plus: (n: number) => string; out: string; week: string; every: string; lyrics: string; take: string };
  naming: { sign: string; crowd: string; placeholder: { group: string; fandom: string } };
  result: { tonight: string; week: string; before: string; perMonth: string; fans: string; fame: string; hype: string; sharing: string; shared: string; failed: string; shareText: (title: string) => string; footer: string; sung: string };
  album: { chapter: string };
  evaluation: { stage: string; judges: string; leaked: string };
};

const PT: P4ExtraCopy = {
  road: {
    street: "A rua hoje", here: "Vocês estão aqui", slotEmpty: "Sem vídeo", slotEditing: "Na edição", watch: "No ar",
    evals: (n, of) => `${n} de ${of} feitas`, evalsNone: "A primeira é no fim do mês", nextEval: (d) => (d <= 0 ? "É hoje" : d === 1 ? "A próxima é amanhã" : `A próxima é em ${d} dias`), lastGrade: "Última nota", ready: "Pronto!", soon: "Em breve",
    doorVideos: (n, of) => `${n}/${of} vídeos no ar`,
  },
  film: {
    rec: "REC", light: "Luz", sound: "Som", ready: "Câmera pronta", retry: "Próxima tomada", cover: (n) => `Capa da tomada ${n}`, expression: "Rosto", cancel: "Trocar a ideia", clap: "Cena", keys: "Toque, clique ou espaço", who: "Quem", sending: "Indo para a sala de edição", chosen: "Capa escolhida",
  },
  premiere: { channel: "Canal da agência", watching: "assistindo", now: "agora", card: "Fim", fan: ["sofá_da_nana", "ponto.e.vírgula", "rua7andar3", "trem_das_seis", "chá_de_cevada", "meia_perdida"], paused: "Vídeo" },
  studio: {
    empty: (p) => `Escolha: ${p}`, bpm: (n) => `${n} BPM`, preview: "A capa até agora", desk: "Mesa de som", onAir: "Gravando", score: "Nota no Palco", plain: "sem extra", plus: (n) => `+${n} pontos`, out: "No ar desde o lançamento", week: "Melhor lugar", every: "Todo dia 1º", lyrics: "Refrão", take: "Tomada",
  },
  naming: { sign: "Letreiro da agência", crowd: "Quem espera na rua", placeholder: { group: "Nome do grupo", fandom: "Nome do fã-clube" } },
  result: {
    tonight: "Noite de lançamento", week: "Parada da semana", before: "fora da parada", perMonth: "Todo dia 1º", fans: "Fãs", fame: "Fama", hype: "Expectativa", sharing: "Preparando...", shared: "Imagem pronta", failed: "Não deu certo. Tente de novo.", shareText: (t) => `“${t}”, a música do meu grupo no Monster Stage`, footer: "Versão de teste · história e grupo fictícios", sung: "No palco",
  },
  album: { chapter: "Rumo ao debut" },
  evaluation: { stage: "A música da noite", judges: "A banca", leaked: "Trecho vazado" },
};

const EN: P4ExtraCopy = {
  road: {
    street: "The street today", here: "You are here", slotEmpty: "No video", slotEditing: "In editing", watch: "Online",
    evals: (n, of) => `${n} of ${of} done`, evalsNone: "The first one is at the end of the month", nextEval: (d) => (d <= 0 ? "It's today" : d === 1 ? "The next one is tomorrow" : `The next one is in ${d} days`), lastGrade: "Last grade", ready: "Ready!", soon: "Coming soon",
    doorVideos: (n, of) => `${n}/${of} videos online`,
  },
  film: {
    rec: "REC", light: "Light", sound: "Sound", ready: "Camera ready", retry: "Next take", cover: (n) => `Cover from take ${n}`, expression: "Face", cancel: "Change the idea", clap: "Scene", keys: "Tap, click or press space", who: "Who", sending: "Off to the editing room", chosen: "Cover picked",
  },
  premiere: { channel: "Agency channel", watching: "watching", now: "now", card: "The end", fan: ["nanas_sofa", "semi.colon", "street7floor3", "six_oclock_train", "barley_tea", "lost_sock"], paused: "Video" },
  studio: {
    empty: (p) => `Pick: ${p}`, bpm: (n) => `${n} BPM`, preview: "The cover so far", desk: "Mixing desk", onAir: "Recording", score: "Stage score", plain: "no extra", plus: (n) => `+${n} points`, out: "Out since release night", week: "Best place", every: "Every 1st", lyrics: "Chorus", take: "Take",
  },
  naming: { sign: "The agency's sign", crowd: "Who waits on the street", placeholder: { group: "Group name", fandom: "Fan club name" } },
  result: {
    tonight: "Release night", week: "Weekly chart", before: "off the chart", perMonth: "Every 1st", fans: "Fans", fame: "Fame", hype: "Hype", sharing: "Getting it ready...", shared: "Image ready", failed: "That didn't work. Try again.", shareText: (t) => `“${t}”, my group's song in Monster Stage`, footer: "Test version · fictional story and group", sung: "On stage",
  },
  album: { chapter: "Road to debut" },
  evaluation: { stage: "Tonight's song", judges: "The judges", leaked: "Leaked clip" },
};

export const getP4ExtraCopy = (locale: Locale): P4ExtraCopy => (locale === "pt-BR" ? PT : EN);
