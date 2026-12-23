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

/**
 * Invented names, the same in both languages. On 23 Dec 2026 each one was searched twice on the web (with
 * and without "kpop / group / fandom") and no group, artist, fandom or brand with that name came up. A
 * search is not a guarantee: search again before adding or changing one (docs, enredo-fase-1.md, section 8).
 */
const GROUP_IDEAS = ["Papercomet", "Octavelle", "Moonthread", "Tigerlace", "Plum Thunder", "Ninth Window", "Loud Lantern", "Hushbloom", "Novarelle", "Kitebloom", "Peach Meridian", "Starknock"];
const FANDOM_IDEAS = ["Echolings", "Stairmates", "Glowmates", "Encorians", "Moonposts", "Curbstars", "Cheerbells", "Rowmates", "Lanternies", "Windowlights", "Third Steppers", "Sidewalkies"];

const pt: P4Copy = {
  road: {
    title: "Rumo ao debut", hint: "Tudo o que falta entre a sala de ensaio e um palco de verdade.", open: "Rumo ao debut", hype: "Expectativa",
    steps: ["Quem?", "Já ouvi falar", "Tem gente esperando", "Fila na calçada", "Todo mundo na porta"],
    stepLines: ["A rua passa e não olha.", "Alguém parou para ler o cartaz até o fim.", "Um grupinho espera do outro lado, fingindo que não.", "Tem fila, cartaz feito à mão e luz acesa antes de escurecer.", "A porta da frente virou plateia. Hoje vocês saem pelos fundos."],
    next: (p) => (p <= 1 ? "Falta 1 ponto para a próxima parada" : `Faltam ${p} pontos para a próxima parada`), full: "A rua inteira espera por vocês", cold: "Faz tempo que não sai novidade, e o público já está olhando para o lado.", locked: "Abre em 12 de janeiro de 2023",
    videos: "Vídeos de apresentação", videosCount: (n, of) => `${n} de ${of} no ar`, editing: (n, d) => (d <= 1 ? `${n} estreia amanhã` : `${n} estreia em ${d} dias`),
    song: "Música de pré-debut", songSteps: { studio: "Falta reformar o Estúdio", free: "O estúdio está livre", recording: "Gravando", ready: "Pronta, à espera do palco", out: "Lançada" },
    group: "Nome do grupo", groupEmpty: "Ainda sem nome", fandom: "Fã-clube", fandomEmpty: "Ganha nome quando houver gente esperando na rua", fandomReady: "Já merece nome e cor",
    evaluations: "Avaliações do mês", final: "Avaliação final", finalHint: "Quatro metas, uma noite e a banca inteira olhando", go: "Ir", change: "Mudar",
  },
  film: {
    title: "Vídeo de apresentação", pickWho: "Quem vai dizer oi?", pickIdea: "Qual é a ideia?", fit: { match: "A cara dela", other: "Combina", weak: "Um desafio" },
    fitHint: { match: "É o ponto forte dela. O vídeo que mais anima o público.", other: "Fica bom, sem susto. Anima o público na medida.", weak: "Fora da zona de conforto: ela aprende (+2), e o público se anima menos." },
    blocked: { phase: "Abre em 12 de janeiro de 2023", done: "O vídeo dela já está no ar", editing: "A sala de edição está ocupada", away: "Está fora, num trabalho", tired: "Precisa descansar antes", money: "Falta dinheiro no caixa" },
    cost: (m, e, d) => `${m} · −${e} de energia · ${d} dias de edição`, how: "O rosto dela muda. Quando estiver no ponto, aperte. São três tomadas.", action: "Ação!", auto: "Deixar com a equipe", autoHint: "Três tomadas boas, e você só assiste.",
    take: (n, of) => `Tomada ${n} de ${of}`, press: "Agora!", cut: "Corta!", marks: { perfect: "É essa!", good: "Boa!", miss: "Passou" }, pickCover: "Qual vai na capa?", finish: "Mandar para a edição", sent: (d) => (d <= 1 ? "Estreia amanhã." : `Estreia em ${d} dias.`), back: "Voltar",
  },
  premiere: { title: "Estreia", live: "No ar agora", views: (n) => `${n} visualizações`, fans: (n) => (n === 1 ? "+1 fã" : `+${n} fãs`), hype: (n) => `+${n} de expectativa`, comments: "O que estão dizendo", again: "Ver de novo", close: "Continuar" },
  studio: {
    title: "A nossa música", steps: { genre: "Estilo", theme: "Assunto", demo: "Base", voices: "Vozes", budget: "Produção" }, next: "Próximo", back: "Voltar",
    demo: (n) => `Base ${n}`, listen: "Ouvir", stop: "Parar", demoHint: "Não tem base errada. Fique com a que fizer o seu pé bater.", voices: ["Verso", "Refrão", "Killing part"], voicesHint: "Estas três sobem no palco. As outras fazem o coro.", killing: "Como é a killing part?",
    budget: {
      quick: { name: "Simples", hint: "A mais barata e a mais rápida. A nota depende só delas." },
      full: { name: "Caprichada", hint: "Leva mais tempo e dá um empurrão na nota do palco." },
      gala: { name: "Superprodução", hint: "O maior empurrão na nota. Também a mais cara e a mais demorada." },
    },
    days: (n) => (n === 1 ? "1 dia" : `${n} dias`), start: "Começar a gravar", poor: "Falta dinheiro no caixa", fewPeople: "Precisa de três trainees", recording: (d) => (d <= 1 ? "Fica pronta amanhã" : `Fica pronta em ${d} dias`), ready: "A música está pronta!", release: "Lançar no Palco", needName: "Antes, o grupo precisa de um nome", ours: "A nossa música",
  },
  stage: { title: "O primeiro palco", hint: "Até hoje, só este prédio conhecia a música. Depois desta apresentação, ela é de todo mundo.", go: "Subir ao palco", later: "Ainda não", result: "A música saiu!", chart: (n) => `${n}º na parada da semana`, royalty: (m) => `+${m} todo dia 1º`, share: "Compartilhar", close: "Voltar para a agência", by: (g) => g },
  naming: {
    group: { title: "Como vocês se chamam?", hint: "Vai na capa da música. Dá para mudar até o lançamento.", label: "Nome do grupo", ideas: "Ideias da casa", save: "É esse!" },
    fandom: { title: "Eles merecem um nome", hint: "A cor acende na plateia do Palco e na rua da agência.", label: "Nome do fã-clube", color: "Cor da luz", ideas: "Ideias da casa", save: "É esse!" },
    colors: { rose: "Rosa", gold: "Dourado", mint: "Menta", sky: "Azul-céu", violet: "Violeta", coral: "Coral" }, groupIdeas: GROUP_IDEAS, fandomIdeas: FANDOM_IDEAS, left: (n) => (n === 1 ? "Cabe mais 1 letra" : `Cabem mais ${n} letras`),
  },
  evalStage: { title: "Uma música para a banca", hint: "Três delas cantam antes das notas. Só se vocês quiserem.", go: "Subir ao palco", skip: "Ir direto às notas", done: "Já cantaram este mês", rule: "Para as três, a apresentação entra no lugar da sorte do dia.", leaked: (h) => `Um trecho foi parar na internet: +${h} de expectativa` },
};

const en: P4Copy = {
  road: {
    title: "Road to debut", hint: "Everything between the practice room and a real stage.", open: "Road to debut", hype: "Hype",
    steps: ["Who?", "Rings a bell", "People are waiting", "Line on the sidewalk", "Everybody at the door"],
    stepLines: ["The street walks right by.", "Somebody read the poster all the way to the end.", "A few people wait across the street, pretending they aren't.", "There's a line, handmade signs, and lights on before dark.", "The front door is an audience now. Take the back way out."],
    next: (p) => (p <= 1 ? "1 point to the next stop" : `${p} points to the next stop`), full: "The whole street is waiting for you", cold: "It's been a while since the last news, and people are starting to look elsewhere.", locked: "Opens on January 12, 2023",
    videos: "Introduction videos", videosCount: (n, of) => `${n} of ${of} online`, editing: (n, d) => (d <= 1 ? `${n} premieres tomorrow` : `${n} premieres in ${d} days`),
    song: "Pre-debut song", songSteps: { studio: "The Studio needs renovating", free: "The studio is free", recording: "Recording", ready: "Ready and waiting for a stage", out: "Released" },
    group: "Group name", groupEmpty: "No name yet", fandom: "Fan club", fandomEmpty: "Gets a name once people are waiting outside", fandomReady: "Ready for a name and a color",
    evaluations: "Monthly evaluations", final: "Final evaluation", finalHint: "Four goals, one night and the whole panel watching", go: "Go", change: "Change",
  },
  film: {
    title: "Introduction video", pickWho: "Who's saying hi?", pickIdea: "What's the idea?", fit: { match: "So her", other: "Good fit", weak: "A challenge" },
    fitHint: { match: "It's her strong point. The video people get most excited about.", other: "Turns out nice, no surprises. A fair amount of hype.", weak: "Out of her comfort zone: she learns (+2), but it builds less hype." },
    blocked: { phase: "Opens on January 12, 2023", done: "Her video is already online", editing: "The editing room is busy", away: "Out on a job", tired: "Needs to rest first", money: "Not enough cash" },
    cost: (m, e, d) => `${m} · −${e} energy · ${d} days of editing`, how: "Her face keeps changing. Press when it's just right. You get three takes.", action: "Action!", auto: "Leave it to the team", autoHint: "Three good takes, and you just watch.",
    take: (n, of) => `Take ${n} of ${of}`, press: "Now!", cut: "Cut!", marks: { perfect: "That's the one!", good: "Nice!", miss: "Just missed" }, pickCover: "Which one's the cover?", finish: "Send it to editing", sent: (d) => (d <= 1 ? "Premieres tomorrow." : `Premieres in ${d} days.`), back: "Back",
  },
  premiere: { title: "Premiere", live: "Online now", views: (n) => `${n} views`, fans: (n) => (n === 1 ? "+1 fan" : `+${n} fans`), hype: (n) => `+${n} hype`, comments: "What people are saying", again: "Watch again", close: "Continue" },
  studio: {
    title: "Our song", steps: { genre: "Style", theme: "Theme", demo: "Demo", voices: "Voices", budget: "Production" }, next: "Next", back: "Back",
    demo: (n) => `Demo ${n}`, listen: "Listen", stop: "Stop", demoHint: "There's no wrong pick. Go with the one that gets your foot tapping.", voices: ["Verse", "Chorus", "Killing part"], voicesHint: "These three go on stage. Everyone else sings backup.", killing: "What's the killing part?",
    budget: {
      quick: { name: "Simple", hint: "The cheapest and the fastest. The score is all up to them." },
      full: { name: "Polished", hint: "Takes longer and gives the stage score a push." },
      gala: { name: "Blockbuster", hint: "The biggest push to the score. Also the priciest and the slowest." },
    },
    days: (n) => (n === 1 ? "1 day" : `${n} days`), start: "Start recording", poor: "Not enough cash", fewPeople: "It takes three trainees", recording: (d) => (d <= 1 ? "Ready tomorrow" : `Ready in ${d} days`), ready: "The song is ready!", release: "Release it on stage", needName: "First, the group needs a name", ours: "Our own song",
  },
  stage: { title: "The first stage", hint: "Until today, only this building knew the song. After this performance, it belongs to everyone.", go: "Go on stage", later: "Not yet", result: "The song is out!", chart: (n) => `No. ${n} on the weekly chart`, royalty: (m) => `+${m} on every 1st`, share: "Share", close: "Back to the agency", by: (g) => g },
  naming: {
    group: { title: "What do we call you?", hint: "It goes on the cover of the song. You can change it until the release.", label: "Group name", ideas: "Ideas from the house", save: "That's the one!" },
    fandom: { title: "They deserve a name", hint: "The color lights up the Stage crowd and the street outside.", label: "Fan club name", color: "Light color", ideas: "Ideas from the house", save: "That's the one!" },
    colors: { rose: "Rose", gold: "Gold", mint: "Mint", sky: "Sky blue", violet: "Violet", coral: "Coral" }, groupIdeas: GROUP_IDEAS, fandomIdeas: FANDOM_IDEAS, left: (n) => (n === 1 ? "1 letter left" : `${n} letters left`),
  },
  evalStage: { title: "A song for the judges", hint: "Three of them sing before the scores. Only if you want to.", go: "Go on stage", skip: "Straight to the scores", done: "Already sang this month", rule: "For those three, the performance replaces the luck of the day.", leaked: (h) => `A clip made it online: +${h} hype` },
};

export const getP4Copy = (locale: Locale): P4Copy => (locale === "pt-BR" ? pt : en);
