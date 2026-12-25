import type { Locale } from "@/lib/i18n/config";

/**
 * The few words the screens of package P5 needed beyond content/p5-copy.ts. The Story team may reword them:
 * keep the keys and arguments. Always PT and EN together. In PT nothing agrees with the player.
 */
const pt = {
  scene: {
    begin: "Começar", onTv: "Na TV", onPhone: "No celular", all: "Todas", weakest: "Ponto mais fraco", current: "Treino de hoje", noTraining: "Sem treino hoje", oneNoTraining: "Ela não treina hoje",
    teacherUp: "Aula melhor", salary: (won: string) => `${won} por mês`, teacherGone: "Uma vaga de professor", heat: (pct: number, days: number) => `Treino −${pct}% por ${days} dias`,
    boost: (pct: number, days: number) => `Treino +${pct}% por ${days} dias`, breather: (days: number) => `${days} dias de descanso`, check: "Prova em maio: B", deal: (pct: number) => `−${pct}% das vendas por 6 meses`, mvPoints: "Nota do MV", reservesUp: "Reservas: +10 humor e treino", sevenDown: "As sete: −3 humor", songDays: (days: number) => (days > 0 ? `Música +${days} dias` : `Música −${-days} dias`),
    songCheaper: (pct: number) => `Gravação −${pct}%`, songPoints: (n: number) => `Nota da música +${n}`, sameDate: "Música na data", same: "Tudo como estava", speed: "Texto na hora",
    others: "As outras", both: "As duas",
  },
  effects: { money: "Caixa", fame: "Fama", fans: "Fãs", hype: "Expectativa", harmony: "Harmonia", mood: "Humor", energy: "Energia" },
  final: { fast: "Modo rápido", skip: "Ir para o resultado", reserve: "Reserva", start: "Chamar a primeira", nextOne: "Próxima", song: "Ouvir a nota da música", total: "Ver a decisão", needs: (n: number) => `Faltam ${n} pontos para B`, over: "Passou da linha!", points: "Pontos do grupo", onlySeven: "Só as sete melhores contam", sum: "70% sozinhas + 30% música",
    calls: "A banca chama", tap: "Toque para continuar", nowSong: "Agora, a música de vocês", hold: "A banca fecha os cadernos...", onStage: "No palco", outside: "Fora da conta",
    passedLine: (n: number) => (n === 0 ? "Bem na linha. A banca inteira levantou da cadeira." : `${n === 1 ? "1 ponto" : `${n} pontos`} acima da linha. A banca inteira levantou da cadeira.`),
    failedLine: (n: number) => `${n === 1 ? "Faltou 1 ponto" : `Faltaram ${n} pontos`}. A banca pediu para guardar as cadeiras no mesmo lugar.` },
  lineup: { fits: "Encaixe", bench: "Trainees", best: "Melhor para o lugar", sureTitle: "São estas sete?", yes: "São elas!", no: "Pensar mais", away: "Tirar do palco", age: (n: number) => `${n} anos`,
    now: (n: string, p: string) => `${n} agora é ${p}.`, moving: (n: string) => `Onde ${n} brilha mais? Os números no palco são o encaixe dela em cada lugar.`, choosing: "Nos cartões, o encaixe de cada uma.",
    short: { leader: "Líder", vocal: "Vocal", dance: "Dançarina", rap: "Rapper", visual: "Visual", center: "Center", maknae: "Maknae" },
    mark: "Banca", open: "Vaga", on: (p: string) => `no palco: ${p}` },
  done: { year: "O ano em números", film: "O que ficou na parede", of: (n: string) => `por ${n}`, member: "As sete", saving: "Pintando o cartaz...", saved: "Cartaz pronto!", failed: "Não deu. Tente de novo", poster: "Cartaz de debut", debut: "Debut", shareText: (n: string) => `${n} vai estrear! Montei este grupo no Monster Stage.`, footer: "Grupo fictício do jogo Monster Stage · Monster Archive", yearShort: "O nosso primeiro ano" },
  news: { unread: "Não vista", archive: "Arquivo", mood: (n: number) => `+${n} de humor para todas`, again: "Ver de novo", couch: "No sofá", openTv: "Ligar a TV", next: "Continuar", real: "Notícia real" },
  diary: { read: "Ler a página", pages: "Páginas", outcome: "O que aconteceu", close: "Voltar ao diário", with: "Quem estava", newer: "Página seguinte", older: "Página anterior", open: "Abrir o diário", month: "Mês em branco", back: "Primeiro ano" },
  road: { stage: "O palco das sete", ready: "É hoje!", place: (n: number, total: number) => `${n} de ${total} metas`, passed: (date: string) => `Debut em ${date}` },
  event: { harmony: "Harmonia", hype: "Expectativa", today: "Hoje na agência", money: "Caixa" },
  days: (n: number) => (n === 1 ? "1 dia" : `${n} dias`),
  // Visual, part B: news, diary, events and road.
  tv: { nextNews: "Próxima notícia", aloneLine: "Vou guardar no arquivo. Quando a casa encher, a gente assiste junto.", unseen: (n: number) => (n === 1 ? "1 não vista" : `${n} não vistas`), opensTab: "abre em outra aba", waiting: "No ar em breve", stored: (n: number) => (n === 1 ? "1 notícia guardada" : `${n} notícias guardadas`), openNew: (n: number) => (n === 1 ? "Ligar a TV. 1 notícia nova" : `Ligar a TV. ${n} notícias novas`) },
  book: { hint: "Cada cena do ano, com quem estava lá e o que você respondeu.", scenes: (n: number) => (n === 1 ? "1 cena" : `${n} cenas`), blankPast: "Nada escrito neste mês.", soon: "Esta página ainda espera.", left: "Não mora mais aqui", noChoice: "Não teve pergunta. Só aconteceu.", goTo: (title: string) => `Abrir a página: ${title}` },
};

const en: typeof pt = {
  scene: {
    begin: "Start", onTv: "On TV", onPhone: "On the phone", all: "Everyone", weakest: "Weakest skill", current: "Today's training", noTraining: "No training today", oneNoTraining: "She skips training today",
    teacherUp: "Better lessons", salary: (won) => `${won} a month`, teacherGone: "One teacher less", heat: (pct, days) => `Training −${pct}% for ${days} days`,
    boost: (pct, days) => `Training +${pct}% for ${days} days`, breather: (days) => `${days} days of rest`, check: "Test in May: B", deal: (pct) => `−${pct}% of sales for 6 months`, mvPoints: "MV score", reservesUp: "Reserves: +10 mood and training", sevenDown: "The seven: −3 mood", songDays: (days) => (days > 0 ? `Song +${days} days` : `Song −${-days} days`),
    songCheaper: (pct) => `Recording −${pct}%`, songPoints: (n) => `Song score +${n}`, sameDate: "Song on schedule", same: "Everything stays the same", speed: "Instant text",
    others: "The others", both: "Both",
  },
  effects: { money: "Cash", fame: "Fame", fans: "Fans", hype: "Hype", harmony: "Harmony", mood: "Mood", energy: "Energy" },
  final: { fast: "Fast mode", skip: "Go to the result", reserve: "Reserve", start: "Call the first one", nextOne: "Next", song: "Hear the song's score", total: "See the decision", needs: (n) => `${n} points to reach B`, over: "Over the line!", points: "Group points", onlySeven: "Only the top seven count", sum: "70% solos + 30% song",
    calls: "The panel calls", tap: "Tap to continue", nowSong: "And now, your song", hold: "The panel closes its notebooks...", onStage: "On stage", outside: "Not counted",
    passedLine: (n) => (n === 0 ? "Right on the line. The whole panel stood up." : `${n === 1 ? "1 point" : `${n} points`} over the line. The whole panel stood up.`),
    failedLine: (n) => `${n === 1 ? "1 point short" : `${n} points short`}. The panel asked to keep the chairs right where they are.` },
  lineup: { fits: "Fit", bench: "Trainees", best: "Best for this spot", sureTitle: "Are these the seven?", yes: "It's them!", no: "Think again", away: "Take off the stage", age: (n) => `Age ${n}`,
    now: (n, p) => `${n} is now ${p}.`, moving: (n) => `Where does ${n} shine? The numbers on the stage show how well she fits each spot.`, choosing: "On the cards: how well each one fits.",
    short: { leader: "Leader", vocal: "Vocal", dance: "Dancer", rap: "Rapper", visual: "Visual", center: "Center", maknae: "Maknae" },
    mark: "Panel", open: "Open", on: (p) => `on stage: ${p}` },
  done: { year: "The year in numbers", film: "What stayed on the wall", of: (n) => `by ${n}`, member: "The seven", saving: "Painting the poster...", saved: "Poster ready!", failed: "That didn't work. Try again", poster: "Debut poster", debut: "Debut", shareText: (n) => `${n} is about to debut! I built this group in Monster Stage.`, footer: "Fictional group from the game Monster Stage · Monster Archive", yearShort: "Our first year" },
  news: { unread: "New", archive: "Archive", mood: (n) => `+${n} mood for everyone`, again: "Watch again", couch: "On the couch", openTv: "Turn on the TV", next: "Continue", real: "Real news" },
  diary: { read: "Read the page", pages: "Pages", outcome: "What happened", close: "Back to the diary", with: "Who was there", newer: "Next page", older: "Previous page", open: "Open the diary", month: "Blank month", back: "First year" },
  road: { stage: "The stage of the seven", ready: "It's today!", place: (n, total) => `${n} of ${total} goals`, passed: (date) => `Debut on ${date}` },
  event: { harmony: "Harmony", hype: "Hype", today: "Today at the agency", money: "Cash" },
  days: (n) => (n === 1 ? "1 day" : `${n} days`),
  tv: { nextNews: "Next story", aloneLine: "I'll keep it in the archive. When the house fills up, we'll watch it together.", unseen: (n) => (n === 1 ? "1 new" : `${n} new`), opensTab: "opens in a new tab", waiting: "Coming up", stored: (n) => (n === 1 ? "1 story kept" : `${n} stories kept`), openNew: (n) => (n === 1 ? "Turn on the TV. 1 new story" : `Turn on the TV. ${n} new stories`) },
  book: { hint: "Every scene of the year, with who was there and what you answered.", scenes: (n) => (n === 1 ? "1 scene" : `${n} scenes`), blankPast: "Nothing written this month.", soon: "This page is still waiting.", left: "No longer lives here", noChoice: "No question this time. It just happened.", goTo: (title) => `Open the page: ${title}` },
};

export type P5ExtraCopy = typeof pt;
export const getP5ExtraCopy = (locale: Locale): P5ExtraCopy => (locale === "pt-BR" ? pt : en);
