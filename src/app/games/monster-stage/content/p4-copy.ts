import type { Locale } from "@/lib/i18n/config";

import type { FanColor, SongBudget, VideoBlock, VideoFit } from "../road.ts";
import type { TakeMark } from "../road/filming.ts";

/**
 * Labels of the road to the debut (package P4). Ideas, lines and lyrics: road-copy.ts. News of the
 * day and log: p4-news.ts. Titles up to 28 characters, buttons up to 24, hints up to 110.
 * In PT the player has no gender.
 */
type Five = [string, string, string, string, string];
export type P4Copy = {
  road: {
    title: string; hint: string; open: string; hype: string;
    /** One name and one line for each step of HYPE_STEPS: how the street outside looks. */
    steps: Five; stepLines: Five;
    next: (points: number) => string; full: string; cold: string; locked: string;
    videos: string; videosCount: (n: number, of: number) => string; editing: (name: string, days: number) => string;
    song: string; songSteps: Record<"studio" | "free" | "recording" | "ready" | "out", string>;
    group: string; groupEmpty: string; fandom: string; fandomEmpty: string; fandomReady: string;
    evaluations: string; final: string; finalHint: string; go: string; change: string;
  };
  film: {
    title: string; pickWho: string; pickIdea: string; fit: Record<VideoFit, string>; fitHint: Record<VideoFit, string>;
    blocked: Record<NonNullable<VideoBlock>, string>; cost: (money: string, energy: number, days: number) => string;
    how: string; action: string; auto: string; autoHint: string; take: (n: number, of: number) => string; press: string; cut: string;
    marks: Record<TakeMark, string>; pickCover: string; finish: string; sent: (days: number) => string; back: string;
  };
  premiere: { title: string; live: string; views: (n: string) => string; fans: (n: number) => string; hype: (n: number) => string; comments: string; again: string; close: string };
  studio: {
    title: string; steps: { genre: string; theme: string; demo: string; voices: string; budget: string }; next: string; back: string;
    demo: (n: number) => string; listen: string; stop: string; demoHint: string; voices: [string, string, string]; voicesHint: string; killing: string;
    budget: Record<SongBudget, { name: string; hint: string }>; days: (n: number) => string; start: string; poor: string; fewPeople: string;
    recording: (days: number) => string; ready: string; release: string; needName: string;
    /** On the line-up of the street and of the evaluation. */
    ours: string;
  };
  stage: { title: string; hint: string; go: string; later: string; result: string; chart: (n: number) => string; royalty: (money: string) => string; share: string; close: string; by: (group: string) => string };
  naming: {
    group: { title: string; hint: string; label: string; ideas: string; save: string }; fandom: { title: string; hint: string; label: string; color: string; ideas: string; save: string };
    colors: Record<FanColor, string>; groupIdeas: string[]; fandomIdeas: string[]; left: (n: number) => string;
  };
  evalStage: { title: string; hint: string; go: string; skip: string; done: string; rule: string; leaked: (hype: number) => string };
};

const pt: P4Copy = {
  road: {
    title: "Rumo ao debut", hint: "Tudo o que falta para subirem num palco de verdade.", open: "Rumo ao debut", hype: "Expectativa",
    steps: ["Quem?", "Já ouvi falar", "Tem gente esperando", "A rua sabe o nome", "Todo mundo na porta"],
    stepLines: ["A rua passa e não olha.", "Alguém parou para ler o cartaz.", "Um grupinho espera do outro lado da rua.", "Tem fila, tem cartaz e tem luz na mão.", "Não dá mais para sair pela porta da frente."],
    next: (p) => `Faltam ${p} pontos para a próxima parada`, full: "A rua inteira espera por vocês", cold: "Faz tempo que não sai novidade. O público está olhando para o lado.", locked: "Abre em 12 de janeiro de 2023",
    videos: "Vídeos de apresentação", videosCount: (n, of) => `${n} de ${of} no ar`, editing: (n, d) => (d <= 1 ? `${n}: vai ao ar amanhã` : `${n}: vai ao ar em ${d} dias`),
    song: "Música de pré-debut", songSteps: { studio: "Primeiro, o Estúdio reformado", free: "O estúdio está livre", recording: "Gravando", ready: "Pronta para o primeiro palco", out: "Lançada" },
    group: "Nome do grupo", groupEmpty: "Ainda sem nome", fandom: "Fã-clube", fandomEmpty: "Aparece quando houver gente esperando", fandomReady: "Escolha o nome e a cor",
    evaluations: "Avaliações mensais", final: "Avaliação final", finalHint: "Em breve", go: "Ir", change: "Mudar",
  },
  film: {
    title: "Vídeo de apresentação", pickWho: "De quem é o vídeo?", pickIdea: "Qual é a ideia?", fit: { match: "A cara dela", other: "Combina", weak: "Um desafio" },
    fitHint: { match: "É o ponto forte: o público espera mais.", other: "Um resultado bom, sem surpresa.", weak: "Ela aprende (+2), mas o público espera menos." },
    blocked: { phase: "Abre em 12 de janeiro de 2023", done: "Já está no ar", editing: "A sala de edição está ocupada", away: "Está num trabalho", tired: "Precisa descansar antes", money: "Falta dinheiro no caixa" },
    cost: (m, e, d) => `${m} · −${e} de energia · ${d} dias de edição`, how: "Aperte quando o rosto dela estiver no ponto. São três tomadas.", action: "Ação!", auto: "Deixar com a equipe", autoHint: "Três tomadas boas, sem você apertar nada.",
    take: (n, of) => `Tomada ${n} de ${of}`, press: "Agora!", cut: "Corta!", marks: { perfect: "É essa!", good: "Boa!", miss: "Passou" }, pickCover: "Escolha a capa", finish: "Mandar para a edição", sent: (d) => `Vai ao ar em ${d} dias.`, back: "Voltar",
  },
  premiere: { title: "Estreia", live: "No ar agora", views: (n) => `${n} visualizações`, fans: (n) => `+${n} fãs`, hype: (n) => `+${n} de expectativa`, comments: "Comentários", again: "Ver de novo", close: "Continuar" },
  studio: {
    title: "A nossa música", steps: { genre: "Estilo", theme: "Assunto", demo: "Base", voices: "Vozes", budget: "Produção" }, next: "Próximo", back: "Voltar",
    demo: (n) => `Base ${n}`, listen: "Ouvir", stop: "Parar", demoHint: "As três são suas. Escolha de ouvido.", voices: ["Verso", "Refrão", "Killing part"], voicesHint: "As três cantam no palco. As outras fazem o coro.", killing: "Como é a killing part?",
    budget: { quick: { name: "Direto ao ponto", hint: "Barata e rápida." }, full: { name: "Com capricho", hint: "Nota maior." }, gala: { name: "Sem economizar", hint: "A maior nota, e a conta também." } },
    days: (n) => `${n} dias`, start: "Começar a gravar", poor: "Falta dinheiro no caixa", fewPeople: "Precisa de três trainees", recording: (d) => (d <= 1 ? "Pronta amanhã" : `Pronta em ${d} dias`), ready: "A música está pronta", release: "Lançar no Palco", needName: "Antes, o grupo precisa de um nome", ours: "A nossa",
  },
  stage: { title: "Primeiro palco", hint: "Hoje a música sai do estúdio. Depois desta apresentação, ela é de todo mundo.", go: "Subir no Palco", later: "Ainda não", result: "Lançamento", chart: (n) => `${n}º na parada da semana`, royalty: (m) => `+${m} todo dia 1º`, share: "Compartilhar", close: "Voltar para a agência", by: (g) => g },
  naming: {
    group: { title: "Como vocês se chamam?", hint: "O nome vai na capa da música e fica para sempre.", label: "Nome do grupo", ideas: "Ideias da casa", save: "É esse!" },
    fandom: { title: "Eles merecem um nome", hint: "A cor acende na plateia do Palco e na rua da agência.", label: "Nome do fã-clube", color: "Cor da luz", ideas: "Ideias da casa", save: "É esse!" },
    colors: { rose: "Rosa", gold: "Dourado", mint: "Menta", sky: "Céu", violet: "Violeta", coral: "Coral" }, groupIdeas: [], fandomIdeas: [], left: (n) => `${n} letras livres`,
  },
  evalStage: { title: "Uma música para a banca", hint: "Três delas cantam antes das notas. É opcional.", go: "Subir no Palco", skip: "Só a banca", done: "Música apresentada", rule: "Para as três, a apresentação vale no lugar da sorte do dia.", leaked: (h) => `Um trecho vazou: +${h} de expectativa` },
};

const en: P4Copy = {
  road: {
    title: "Road to debut", hint: "Everything between them and a real stage.", open: "Road to debut", hype: "Hype",
    steps: ["Who?", "Rings a bell", "People are waiting", "The street knows their name", "Everybody at the door"],
    stepLines: ["The street walks by without looking.", "Somebody stopped to read the poster.", "A small group waits across the street.", "There's a line, there are signs, there are lights.", "Nobody leaves by the front door anymore."],
    next: (p) => `${p} points to the next stop`, full: "The whole street is waiting for you", cold: "It's been a while since the last news. People are looking elsewhere.", locked: "Opens on January 12, 2023",
    videos: "Introduction videos", videosCount: (n, of) => `${n} of ${of} online`, editing: (n, d) => (d <= 1 ? `${n}: online tomorrow` : `${n}: online in ${d} days`),
    song: "Pre-debut song", songSteps: { studio: "First, the renovated Studio", free: "The studio is free", recording: "Recording", ready: "Ready for its first stage", out: "Released" },
    group: "Group name", groupEmpty: "No name yet", fandom: "Fan club", fandomEmpty: "Shows up once people are waiting", fandomReady: "Pick a name and a color",
    evaluations: "Monthly evaluations", final: "Final evaluation", finalHint: "Coming soon", go: "Go", change: "Change",
  },
  film: {
    title: "Introduction video", pickWho: "Whose video is it?", pickIdea: "What's the idea?", fit: { match: "So her", other: "Works", weak: "A challenge" },
    fitHint: { match: "Her strong point: people expect more.", other: "A good result, no surprises.", weak: "She learns (+2), but people expect less." },
    blocked: { phase: "Opens on January 12, 2023", done: "Already online", editing: "The editing room is busy", away: "Out on a job", tired: "Needs to rest first", money: "Not enough cash" },
    cost: (m, e, d) => `${m} · −${e} energy · ${d} days of editing`, how: "Press when her face is just right. There are three takes.", action: "Action!", auto: "Leave it to the team", autoHint: "Three good takes, nothing to press.",
    take: (n, of) => `Take ${n} of ${of}`, press: "Now!", cut: "Cut!", marks: { perfect: "That's the one!", good: "Nice!", miss: "Missed it" }, pickCover: "Pick the cover", finish: "Send to editing", sent: (d) => `Online in ${d} days.`, back: "Back",
  },
  premiere: { title: "Premiere", live: "Online now", views: (n) => `${n} views`, fans: (n) => `+${n} fans`, hype: (n) => `+${n} hype`, comments: "Comments", again: "Watch again", close: "Continue" },
  studio: {
    title: "Our song", steps: { genre: "Style", theme: "Theme", demo: "Demo", voices: "Voices", budget: "Production" }, next: "Next", back: "Back",
    demo: (n) => `Demo ${n}`, listen: "Listen", stop: "Stop", demoHint: "All three are yours. Pick by ear.", voices: ["Verse", "Chorus", "Killing part"], voicesHint: "These three sing on stage. The others sing along.", killing: "What's the killing part like?",
    budget: { quick: { name: "Straight to it", hint: "Cheap and quick." }, full: { name: "With care", hint: "A higher score." }, gala: { name: "All in", hint: "The highest score, and bill." } },
    days: (n) => `${n} days`, start: "Start recording", poor: "Not enough cash", fewPeople: "It takes three trainees", recording: (d) => (d <= 1 ? "Ready tomorrow" : `Ready in ${d} days`), ready: "The song is ready", release: "Release it on the Stage", needName: "First, the group needs a name", ours: "Ours",
  },
  stage: { title: "First stage", hint: "Today the song leaves the studio. After this performance, it belongs to everyone.", go: "Take the Stage", later: "Not yet", result: "Release", chart: (n) => `No. ${n} on the weekly chart`, royalty: (m) => `+${m} on every 1st`, share: "Share", close: "Back to the agency", by: (g) => g },
  naming: {
    group: { title: "What are you called?", hint: "The name goes on the cover of the song, for good.", label: "Group name", ideas: "Ideas from the house", save: "That's it!" },
    fandom: { title: "They deserve a name", hint: "The color lights up the Stage audience and the street outside.", label: "Fan club name", color: "Light color", ideas: "Ideas from the house", save: "That's it!" },
    colors: { rose: "Rose", gold: "Gold", mint: "Mint", sky: "Sky", violet: "Violet", coral: "Coral" }, groupIdeas: [], fandomIdeas: [], left: (n) => `${n} letters left`,
  },
  evalStage: { title: "A song for the judges", hint: "Three of them sing before the scores. It's optional.", go: "Take the Stage", skip: "Judges only", done: "Song performed", rule: "For the three, the performance counts instead of the luck of the day.", leaked: (h) => `A clip leaked: +${h} hype` },
};

export const getP4Copy = (locale: Locale): P4Copy => (locale === "pt-BR" ? pt : en);
