import type { Locale } from "@/lib/i18n/config";

import { PARTS, debutWork, theSeven } from "../debut.ts";
import type { GameState } from "../engine.ts";
import { PHASE2, isDebuted } from "../launch.ts";
import { mvOf } from "../mv.ts";
import { GRAND_AFTER, PROMO_WEEKS, lastShow, promoOf, promoOver, stagesDone, type ActId, type Expression, type Plan, type ShowId, type ShowPiece, type SigningCard, type Slot, type SlotBlock, type Tone } from "../promo.ts";
import { hypeOf } from "../road.ts";
import { countdownOf } from "../teasers.ts";
import { getDebutCopy } from "./debut-copy.ts";
import { fillText } from "./launch-copy.ts";
import { getMvCopy } from "./mv-copy.ts";
import { getTeaserCopy } from "./teaser-copy.ts";

/**
 * Fase 2, package 4: words of the promotion weeks: the agenda, the four music shows, the final pose, the scoreboard and
 * the autograph session. News and log: debut-news.ts. The wall: fan-wall.ts. The phone: messages.ts and group-chats.ts.
 *
 * Every text has to make sense for somebody who only sees that sentence. The other acts are always good at what they do,
 * and no place is ever called the last one. The fans at the table are adults or children with a grown-up; nobody asks for
 * a contact, a gift or a secret, and nobody talks about how anybody looks: only the song, the stage, the MV and clothes.
 * Shows and acts are made up and have the same name in both languages (what was searched: enredo-fase-2.md, section 9).
 * In PT the player has no gender; the seven are "integrantes" and the reserves are "trainees". Han Seol: warm and plain.
 * Sizes: labels and buttons 24, Han Seol 110, hints 110, requests at the table 130, answers 60, thanks and her words 90.
 */
export const WEEK_MOODS = ["first", "tired", "grand", "cold", "near", "extra", "won", "calm", "over"] as const;
export type WeekMood = (typeof WEEK_MOODS)[number];
export type SigningText = { /** Who is in front of her, in a few words. */ fan: string; asks: string; replies: Record<Tone, string>; thanks: { fit: string; other: string } };

export type PromoCopy = {
  week: {
    title: (n: number) => string; hint: string; mentor: string[]; plans: Record<Plan, { name: string; hint: string }>; slots: Record<Slot, { day: string; name: string; hint: string }>; block: Record<SlotBlock, string>; save: string;
    /** Han Seol about this week: agendaMentor() chooses the list and the line. */
    says: Record<WeekMood, string[]>;
    /** `short`: day of the week in three letters. `near`: the automatic points of today's group. `done` of a day that is over. */
    short: Record<Slot, string>; kicker: string; suggest: string; suggested: string; looks: string; rivals: string; near: (n: number) => string; points: (n: number) => string; today: string; free: string;
    done: { show: (place: number, points: number) => string; signing: (fans: string) => string; practice: string; rest: string };
    /** The road to the goals. `invite`: how many stages are missing for the Sunday show. */
    stages: (n: number, of: number) => string; invite: (n: number) => string; /** A rehearsal that would not raise the harmony yet (practiceCounts() is false). */ practiceSoon: string; extra: string; trophies: (n: number) => string; noTrophies: string; full: string;
    over: { title: string; hint: string }; doors: { fans: string; room: string; road: string }; open: string; fresh: string;
  };
  /** `looks`: what counts in this show. `short`: the same in a label. `place`: what the stage looks like. */
  shows: Record<ShowId, { name: string; looks: string; short: string; place: string }>;
  /** `kind`: what they are, in a label. `hello`: what they say backstage. `cheers`: what they say after the result, whoever won. */
  acts: Record<ActId, { name: string; line: string; kind: string; hello: string; cheers: string }>;
  show: {
    title: string; mentor: string[]; rivals: string; backup: string; go: string; auto: string; pose: string; poseHint: string; press: string; expressions: Record<Expression, string>;
    /** `goal`: points that beat both rivals. `forecast`: the automatic points of the seven. */
    goal: (n: number) => string; forecast: (n: number) => string; you: string; autoHint: string; tiredMentor: string[]; firstMentor: string[];
    backupHint: string; backupOn: string; backupOff: string; backupGives: (points: number) => string; backupCosts: (energy: number) => string; backupNone: string; backupTired: (names: string) => string;
    /** Never a lock: only what is going to happen. `names` comes ready ("Ploy e Mio"). */
    warn: { /** `points`: tiredness().points, what it takes from the score today. */ tired: (names: string, n: number, points?: number) => string; empty: string; out: (names: string, n: number) => string };
    skip: { button: string; ask: string; yes: string; no: string };
    poseWho: string; poseFace: string; poseAuto: string; poseMentor: string[]; faceHints: Record<Expression, string>; /** For poseNote(). fits: with her or with the concept. again: the same member or the same expression as in the last show. */ note: { fits: string; again: string }; worth: (points: number) => string;
    click: { perfect: string; good: string; soft: string; auto: string }; viral: (name: string) => string; photo: (name: string) => string;
  };
  result: {
    title: string; pieces: Record<ShowPiece, string>; place: (n: number) => string; won: string; encore: string; done: string;
    pieceHints: Record<ShowPiece, string>; total: string; board: string; mentor: Record<1 | 2 | 3, string[]>; firstWin: string; trophy: string; trophyHint: string; encoreHint: string; encoreLine: string[];
    fans: (n: string) => string; fame: (n: string) => string; hype: (n: string) => string; pay: (won: string) => string; poseFans: (name: string, n: string) => string; stagePieces: string;
  };
  signing: {
    title: string; hint: string; auto: string; done: string; cards: Record<SigningCard, SigningText>;
    mentor: string[]; place: string; turn: (n: number, of: number) => string; pick: (name: string) => string; tones: Record<Tone, { name: string; hint: string }>; suits: (traits: string) => string; next: string; last: string; skip: string; autoHint: string;
    /** What she tells the manager after answering, whatever the request was. */
    her: { fit: string[]; other: string[] }; fit: string; other: string; herFans: (name: string, n: string) => string;
    result: { title: string; hint: string; fans: (n: string) => string; hype: (n: string) => string; fits: (n: number, of: number) => string; mentor: Record<"many" | "some", string[]> };
  };
  /** A job that would keep one of the seven away on a day marked "go". */
  jobClash: { short: string; hint: (day: string) => string; open: string };
  /** In the building: the van at the door on a day of show or autographs, and the shelf at the reception. */
  agency: { van: string; shelf: (n: number) => string };
};

const nth = (n: number) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
const PT: PromoCopy = {
  week: {
    title: (n) => `Semana ${n} de promoção`, hint: "Escolha o que o grupo faz em cada dia. Dá para mudar os dias que ainda não chegaram.",
    mentor: ["Eu já preenchi a semana com a minha sugestão. Mude o que quiser.", "Ir a tudo cansa, e descansar demais faz o público esquecer. O segredo é misturar."],
    plans: {
      go: { name: "Ir", hint: "O grupo sai da agência: traz fãs e Embalo, mas gasta energia." },
      practice: { name: "Ensaiar", hint: "As sete ensaiam o single juntas: a harmonia sobe, e a energia desce um pouco." },
      rest: { name: "Descansar", hint: "Folga para as sete: recuperam energia, humor e um pouco de harmonia." },
    },
    slots: {
      votes: { day: "Terça", name: "Lantern Vote", hint: "Programa de música decidido pelos votos dos fãs." },
      plays: { day: "Quinta", name: "Replay Box", hint: "Programa de música que olha quanto o single e o MV foram tocados." },
      live: { day: "Sexta", name: "Red Brick Live", hint: "Programa de música que dá nota para a apresentação ao vivo." },
      signing: { day: "Sábado", name: "Tarde de autógrafos", hint: "As sete recebem os fãs em uma livraria, um de cada vez." },
      grand: { day: "Domingo", name: "Sunday Stairs", hint: "O maior programa da semana: conta um pouco de tudo." },
    },
    block: { past: "Este dia já está decidido.", closed: `O Sunday Stairs convida grupos que já fizeram ${GRAND_AFTER} apresentações.`, meeting: "Este sábado é do encontro com o fã-clube." }, save: "Pronto",
    says: {
      first: ["Esta é a primeira semana de promoção. Eu deixei uma sugestão na agenda: veja se gosta.", "Em cada dia, escolha entre ir, ensaiar ou descansar. Comece pelo programa que combina com vocês.", "No tempo do Moonveil, eu quis fazer tudo na primeira semana. Dormi em pé. Vá com calma."],
      tired: ["As meninas estão cansadas. Um dia de descanso agora vale mais do que um programa.", "Elas vão se eu pedir, mas a nota cai quando a energia está baixa. Que tal uma folga?", "Vi duas dormindo no sofá da recepção. Deixe pelo menos um dia livre esta semana."],
      grand: ["Chegou o convite do Sunday Stairs, o programa de domingo! É o mais difícil dos quatro.", "O programa de domingo já aceita vocês. Se quiser ir, guarde energia no sábado."],
      cold: ["O público está falando menos do grupo. Um programa ou os autógrafos ajudam a voltar.", "O Embalo esfriou. Escolha pelo menos um dia para o grupo aparecer.", "Faz uns dias que ninguém vê o grupo. Está na hora de aparecer de novo."],
      near: ["Falta pouco para as 8 apresentações! Dois bons programas por semana resolvem.", "Estou contando nos dedos: vocês estão quase nas 8 apresentações.", "Já dá para ver a meta das 8 apresentações daqui. Continuem no ritmo de vocês."],
      extra: ["As seis semanas passaram, e a gente ganhou mais tempo. Sem pressa: a meta continua aí.", "Os programas ainda querem vocês. Vamos usar as semanas extras para chegar à meta.", "Tem grupo que precisa de mais semanas para ser descoberto. O meu precisou."],
      won: ["O troféu ficou lindo na recepção! Mas não precisa ganhar toda semana.", "Depois de um primeiro lugar, muita gente nova vai assistir. Mostrem o que vocês sabem.", "Eu tirei o pó do troféu três vezes hoje. Pronto, agora vamos ver a semana."],
      calm: ["Dois ou três compromissos por semana já é um bom ritmo.", "Olhe o que cada programa valoriza e escolha os que combinam com vocês.", "Quinta e sexta são dias seguidos. Se for aos dois, deixe um descanso por perto.", "O sábado de autógrafos cansa menos do que um programa, e os fãs adoram.", "Um dia de ensaio também conta: a harmonia aparece no palco."],
      over: ["A promoção do single terminou. Foi muito bonito ver vocês crescerem semana a semana.", "Agora a agência volta ao ritmo normal. O mural dos fãs continua aberto.", "Guardei os crachás dos programas em uma caixa. Um dia vocês vão querer ver."],
    },
    short: { votes: "ter", plays: "qui", live: "sex", signing: "sáb", grand: "dom" }, kicker: "Agenda da promoção", suggest: "Usar a sugestão", suggested: "Sugestão da Han Seol", looks: "O que conta aqui", rivals: "Quem vai estar lá", near: (n) => `Vocês: perto de ${n} pontos`, points: (n) => (n === 1 ? "1 ponto" : `${n} pontos`), today: "Hoje", free: "Segunda e quarta seguem a rotina de sempre.",
    done: { show: (place, points) => `${place}º lugar, ${points} pontos`, signing: (fans) => `+${fans} fãs`, practice: "Ensaiaram", rest: "Descansaram" },
    stages: (n, of) => `${n} de ${of} apresentações`, invite: (n) => (n === 1 ? "Falta 1 apresentação para o convite de domingo." : `Faltam ${n} apresentações para o convite de domingo.`), practiceSoon: "Elas ensaiaram há pouco: neste dia, a harmonia ainda não sobe.", extra: "Semana extra", trophies: (n) => (n === 1 ? "1 troféu na estante" : `${n} troféus na estante`), noTrophies: "A estante espera o primeiro troféu. Sem pressa.", full: "Semana cheia: elas chegam cansadas, e cada dia a mais traz menos fãs novos.",
    over: { title: "A promoção terminou", hint: "O single já teve as semanas dele nos programas. A agência segue normal, e o mural dos fãs continua aberto." }, doors: { fans: "Mural dos fãs", room: "Sala do debut", road: "O caminho até aqui" }, open: "Abrir a agenda da promoção", fresh: "Semana nova",
  },
  shows: {
    votes: { name: "Lantern Vote", looks: "Os fãs votam em casa. Conta quantos fãs vocês têm e o quanto estão animados.", short: "Votos dos fãs", place: "Um palco cheio de lanternas, com corações acesos no fundo." },
    plays: { name: "Replay Box", looks: "Conta quanto o single e o MV foram tocados. Uma música bem gravada ajuda muito.", short: "Música e MV", place: "Um palco cercado de painéis de luz." },
    live: { name: "Red Brick Live", looks: "Conta o que acontece no palco: voz, dança e treino. Aqui os números de fãs pesam pouco.", short: "Apresentação ao vivo", place: "Um galpão de tijolos, com lâmpadas penduradas no teto." },
    grand: { name: "Sunday Stairs", looks: "Conta um pouco de tudo: fãs, música, MV e palco. É o programa mais difícil da semana.", short: "Um pouco de tudo", place: "Uma escadaria enorme, debaixo de lustres." },
  },
  acts: {
    noctyra: { name: "NOCTYRA", kind: "Grupo da Vanta", line: "São cinco e dançam como se fossem uma só. Muito talentosas.", hello: "“Vimos o MV de vocês no ensaio. Adoramos! Bom palco.”", cheers: "“Que palco bonito o de vocês! Até o próximo programa.”" },
    act1: { name: "SIXLANE", kind: "Grupo de seis rapazes", line: "Os saltos deles são altos e caem todos ao mesmo tempo.", hello: "“Cuidado com o degrau da esquerda, eu tropecei nele agora. Bom palco!”", cheers: "“Aprendemos o refrão de vocês no camarim. Parabéns!”" },
    act2: { name: "Noh Dallae", kind: "Cantora solo", line: "Canta baladas quase sem mexer as mãos, e a plateia fica em silêncio.", hello: "“Eu também fico nervosa toda vez. Respirem fundo e cantem.”", cheers: "“Ouvi vocês do corredor. Que bonito cantar em sete vozes!”" },
    act3: { name: "Slow Elevator", kind: "Banda de quatro músicos", line: "Tocam tudo ao vivo, e o baterista nunca erra o tempo.", hello: "“Se faltar uma palheta, a gente tem quarenta. Divirtam-se!”", cheers: "“O nosso baterista batucou a música de vocês na mesa. Foi ótimo!”" },
    act4: { name: "Paper Comet", kind: "Grupo de quatro meninas", line: "A música delas é alegre, e todo mundo sai cantando.", hello: "“Trouxemos balas para todos os camarins. Peguem uma!”", cheers: "“Vocês foram muito bem! Vamos tirar uma foto juntas?”" },
    act5: { name: "Pyo Sanho", kind: "Cantor de trot", line: "Canta trot, a música favorita de muitas avós, e conversa com cada fileira.", hello: "“A minha mãe é fã de vocês. Ela me mandou desejar boa sorte!”", cheers: "“Bravo! Cantem sempre assim, olhando para as pessoas.”" },
  },
  show: {
    title: "Nos bastidores", rivals: "Quem também canta hoje", backup: "Dançarinas de apoio", go: "Subir no palco", auto: "Ir direto para a nota", pose: "A pose final", poseHint: "No fim da música, a câmera para em uma delas. Escolha quem, a expressão e a hora da foto.", press: "Agora!",
    mentor: ["Cinco minutos! Confiram os microfones e bebam um pouco de água.", "Cantem para quem está na última fileira. As outras ouvem junto.", "Não olhem para o placar. Olhem para a plateia, que é por ela que vocês vieram.", "Vocês sabem esta música de cor. Agora é só aproveitar.", "Passei nos outros camarins para dar boa sorte. Todo mundo ensaiou muito hoje."],
    firstMentor: ["É o primeiro programa de vocês! Funciona igual ao palco do debut, só que com um placar no fim.", "Primeiro programa! Ninguém espera o troféu hoje. Cantem, sorriam e conheçam a casa."],
    tiredMentor: ["Elas estão cansadas. Vão cantar bem, mas a nota deve ser um pouco menor.", "Se preferir, a gente volta para casa hoje. Não tem multa, e o programa convida de novo."],
    expressions: { smile: "Sorriso", wink: "Piscadinha", serious: "Olhar sério", heart: "Coração" }, faceHints: { smile: "Um sorriso aberto, de quem gostou de estar ali.", wink: "Uma piscadinha rápida, com humor.", serious: "Um olhar firme, sem sorrir, até a luz apagar.", heart: "Um coração com as mãos para a plateia." },
    goal: (n) => `Para o 1º lugar: ${n} pontos`, forecast: (n) => `No automático: perto de ${n} pontos`, you: "Vocês", autoHint: "Você vê a nota sem tocar a música. O automático faz uma apresentação boa.",
    backupHint: "As trainees da reserva podem dançar atrás das sete. O palco fica mais cheio, e a nota sobe.", backupOn: "Chamar as trainees", backupOff: "Só as sete", backupGives: (n) => `+${n} ${n === 1 ? "ponto" : "pontos"}`, backupCosts: (n) => `−${n} de energia para cada uma`, backupNone: "Não há trainees na reserva para dançar hoje. As sete sobem sozinhas.", backupTired: (names) => `${names}: sem energia para dançar hoje.`,
    warn: { tired: (names, n, points = 0) => `${names} ${n === 1 ? "está cansada" : "estão cansadas"}. A nota do grupo deve ficar ${points > 0 ? `${points} ${points === 1 ? "ponto" : "pontos"} menor` : "um pouco menor"}.`, empty: "O grupo está sem energia. Dá para subir assim mesmo, mas a nota vai ser menor.", out: (names, n) => (n === 1 ? `${names} está em um trabalho hoje. As outras cantam a parte dela.` : `${names} estão em um trabalho hoje. As outras cantam as partes delas.`) },
    skip: { button: "Hoje não", ask: "Voltar para casa hoje? As sete descansam, e não tem multa.", yes: "Voltar para casa", no: "Continuar aqui" },
    poseWho: "Quem fica no centro da foto?", poseFace: "Com qual expressão?", poseAuto: "Deixar com a equipe", poseMentor: ["A última imagem é a que fica na memória. Escolha quem combina com ela.", "Mude de integrante e de expressão a cada programa. O público gosta de surpresa.", "Quando a luz da câmera acender, aperte. Se perder a hora, a foto sai boa do mesmo jeito."],
    note: { fits: "Combina: vale mais", again: "Parecida com a última pose: vale menos" }, worth: (n) => `Até +${n} ${n === 1 ? "ponto" : "pontos"}`,
    click: { perfect: "Na hora certa!", good: "Boa foto!", soft: "Um pouco tremida, e bonita assim mesmo.", auto: "A equipe tirou uma boa foto." }, viral: (n) => `A pose de ${n} viralizou! Muita gente nova quer saber quem ela é.`, photo: (n) => `${n} fechou a apresentação de hoje.`,
  },
  result: {
    title: "O placar", pieces: { stage: "Palco", taste: "O que o programa olha", team: "Dançarinas de apoio", practice: "Ensaio recente", pose: "Pose final" }, pieceHints: { practice: "O grupo ensaiou junto há poucos dias.", stage: "Treino, energia, harmonia e a sua mão no Palco.", taste: "Cada programa valoriza uma coisa. Hoje, valeu isto.", team: "Pontos das trainees que dançaram junto.", pose: "Quem fechou a música, a expressão e a hora da foto." },
    place: (n) => `${n}º lugar`, won: "Primeiro lugar!", encore: "Cantar o bis", done: "Voltar para a agência", total: "Total", board: "Os três da noite",
    mentor: {
      1: ["Primeiro lugar! Eu gritei tanto que o segurança veio ver se estava tudo bem.", "Vocês ganharam! Agradeçam à plateia, abracem quem estiver do lado e respirem.", "Este troféu é das sete, das trainees e de quem segurou o cabo da câmera. Parabéns!", "O Moonveil nunca ganhou um destes. Hoje eu sei como é. Obrigada, meninas."],
      2: ["Segundo lugar, e muita gente nova descobriu vocês hoje. Que apresentação bonita!", "Vocês ficaram a um lugar do troféu, e não faltou nada no palco. Estou orgulhosa.", "Ouvi a plateia cantando o refrão com vocês. Isso vale muito.", "Segundo lugar! Hoje a gente comemora com sopa quente em casa."],
      3: ["Terceiro lugar em uma noite de gente muito boa. E vocês saem daqui com fãs novos.", "Vocês cantaram bem até a última nota. Cada programa ensina uma coisa para o próximo.", "O que conta para mim: nenhuma de vocês parou de sorrir. Vamos para casa?", "Teve gente que veio por outro grupo e saiu perguntando o nome do nosso."],
    },
    firstWin: "O primeiro troféu do grupo!", trophy: "Troféu na estante", trophyHint: "Ele fica na recepção da agência. Toque na estante para abrir a agenda.", encoreHint: "Quem ganha canta mais uma vez, sem nota e sem pressa.", encoreLine: ["As sete cantam de novo, meio rindo, meio chorando, com confete no cabelo.", "Ninguém segue a coreografia no bis. Elas correm pelo palco e cantam com a plateia.", "No bis, a plateia canta o refrão sozinha, e as sete só escutam."],
    fans: (n) => `+${n} fãs`, fame: (n) => `+${n} de fama`, hype: (n) => `+${n} de Embalo`, pay: (won) => `Cachê: ${won}`, poseFans: (name, n) => `+${n} fãs para ${name}, pela pose`, stagePieces: "De onde veio a nota do palco",
  },
  signing: {
    title: "Tarde de autógrafos", hint: "Cinco fãs vão passar pela mesa. Escolha a resposta que combina com o jeito de cada integrante.", auto: "Deixar com elas", done: "Voltar para a agência", place: "Livraria, sábado à tarde",
    mentor: ["Não existe resposta errada. A que combina com ela só fica mais natural.", "Veja a personalidade dela embaixo do nome. Isso ajuda a escolher.", "Quem está na fila esperou bastante. Cada um merece um minuto inteiro de atenção.", "Eu trouxe canetas de sobra. Na minha época, a gente dividia uma só."],
    turn: (n, of) => `Fã ${n} de ${of}`, pick: (name) => `O que ${name} responde?`, tones: { playful: { name: "Brincalhona", hint: "Responde com uma piada leve." }, warm: { name: "Carinhosa", hint: "Responde com carinho e atenção." }, honest: { name: "Sincera", hint: "Conta a verdade, com simplicidade." }, proud: { name: "Confiante", hint: "Responde com orgulho do grupo." } },
    suits: (traits) => `Combina com: ${traits}`, next: "Próximo fã", last: "Terminar a sessão", skip: "Hoje não", autoHint: "Cada uma responde do seu jeito, e você vê como foi no fim.",
    her: {
      fit: ["Nem precisei pensar. Eu falaria isso em casa também.", "Essa resposta foi bem do meu jeito!", "Gostei de falar assim. Deu para ver que a pessoa ficou feliz.", "Foi fácil. Parecia que a gente já se conhecia."],
      other: ["Eu falaria de outro jeito, mas gostei de tentar.", "Fiquei com vergonha no meio da frase. Mesmo assim, deu certo!", "Não é muito o meu estilo, mas a pessoa saiu sorrindo.", "Treinei essa frase na cabeça antes de falar. Foi bem!"],
    },
    fit: "Combinou com ela", other: "Agradou também", herFans: (name, n) => `+${n} fãs para ${name}`,
    result: { title: "A mesa ficou vazia", hint: "Todos os fãs da fila levaram um autógrafo.", fans: (n) => `+${n} fãs`, hype: (n) => `+${n} de Embalo`, fits: (n, of) => `${n} de ${of} respostas combinaram com elas`, mentor: { many: ["Vocês conheceram bem cada pessoa que sentou ali. Os fãs saíram contando para os amigos.", "Ouvi risada a tarde inteira. O dono da livraria pediu para vocês voltarem."], some: ["Todo mundo saiu com um autógrafo e um sorriso. Foi uma boa tarde.", "Falar com fãs também se aprende. Na próxima, vai ser ainda mais fácil."] } },
    cards: {
      first: { fan: "Um rapaz que veio sozinho", asks: "É a minha primeira tarde de autógrafos. Ensaiei o que ia dizer e esqueci tudo! O que eu falo agora?", replies: { playful: "Fala o seu nome. Essa parte você lembra, né?", warm: "Não precisa falar nada. Que bom que você veio!", honest: "Eu também esqueço tudo quando fico nervosa. Sem pressa.", proud: "Fala que a gente é o seu grupo favorito. Eu já sabia!" }, thanks: { fit: "Lembrei! Eu queria dizer que adoro a música de vocês.", other: "Obrigado! Na próxima, eu trago a frase escrita." } },
      poster: { fan: "Uma moça com um pôster", asks: "Este pôster do grupo fica na porta do meu quarto. Onde você quer assinar?", replies: { playful: "Bem no meio! Brincadeira, vou achar um cantinho.", warm: "Do lado da minha foto, com um coração para você.", honest: "No canto de baixo, para não cobrir ninguém.", proud: "No alto e bem grande! Quero que leiam do corredor." }, thanks: { fit: "Ficou a sua cara! Vou mostrar para todo mundo em casa.", other: "Ficou lindo! Hoje mesmo ele volta para a minha porta." } },
      letter: { fan: "Um senhor com um envelope", asks: "Escrevi uma carta contando como conheci o grupo de vocês. Quando você vai ler?", replies: { playful: "Hoje, em voz alta e com efeitos sonoros!", warm: "Hoje à noite, junto com as meninas. Obrigada por escrever.", honest: "Depois do jantar. Leio devagar, para não perder nada.", proud: "Hoje! Quero ser a primeira das sete a ler." }, thanks: { fit: "Que alegria! São três páginas, então separe um tempinho.", other: "Fico feliz só de saber que a carta chegou até vocês." } },
      dance: { fan: "Duas amigas de um grupo de dança", asks: "A gente ensaia a dança do single, mas sempre se perde no refrão. Você tem uma dica?", replies: { playful: "Tenho: se errar, sorri e finge que era assim mesmo!", warm: "Façam devagar, olhando uma para a outra. Vai dar certo!", honest: "Repetir. Eu errei o refrão muitas vezes no ensaio.", proud: "Contem até oito em voz alta. Comigo sempre funciona!" }, thanks: { fit: "Vamos testar hoje! Depois a gente conta no mural se deu certo.", other: "Anotado! Vamos ensaiar de novo quando chegar em casa." } },
      sister: { fan: "Uma moça com dois álbuns", asks: "A minha irmã está trabalhando e não conseguiu vir. Você pode escrever um recado para ela?", replies: { playful: "Claro! “Sua irmã guardou o seu lugar na fila.” Assinado!", warm: "Claro! “Um abraço para você, que trabalhou hoje.”", honest: "Claro! “Que pena que hoje não deu. Espero você na próxima.”", proud: "Claro! “Na próxima, quero ver as duas na primeira fila!”" }, thanks: { fit: "Ela vai ler isso umas dez vezes! Muito obrigada.", other: "Ela vai adorar! Entrego assim que ela chegar em casa." } },
      song: { fan: "Uma mulher com fones de ouvido", asks: "Ouço o single todo dia no ônibus e dá vontade de cantar alto. Você acha que eu devo?", replies: { playful: "Deve! Se o motorista cantar junto, me conta.", warm: "Canta baixinho, só para você. Já alegra o caminho.", honest: "No ônibus eu só canto em pensamento. Em casa, bem alto!", proud: "Com certeza! Essa música foi feita para cantar alto." }, thanks: { fit: "Combinado! Amanhã, no ônibus, vou lembrar de você.", other: "Boa! Vou pensar nisso amanhã, no caminho do trabalho." } },
      set: { fan: "Um estudante de cinema", asks: "Vi o MV dez vezes por causa da cena “{set}”. Como foi o dia da gravação para vocês?", replies: { playful: "Divertido! Alguém sempre ria na hora errada. Era eu.", warm: "Muito bom. A equipe cuidou de cada uma de nós.", honest: "Longo! A gente esperou bastante entre uma cena e outra.", proud: "Incrível! Eu já sabia que o MV ia ficar bonito." }, thanks: { fit: "Que legal! Vou assistir pela décima primeira vez hoje.", other: "Obrigado por contar! Vou rever o MV pensando nisso." } },
      concept: { fan: "Uma costureira com uma jaqueta", asks: "Costurei uma jaqueta no estilo {concept}, igual ao conceito de vocês. O que você achou?", replies: { playful: "Achei que era a minha! Vou conferir o armário.", warm: "Ficou linda! Dá para ver o carinho em cada ponto.", honest: "A costura está melhor que a da nossa. É verdade!", proud: "Com essa jaqueta, você já pode subir no palco com a gente!" }, thanks: { fit: "Ganhei o dia! Foram três semanas de costura.", other: "Obrigada! Agora vou fazer uma para a minha prima." } },
      teaser: { fan: "Um rapaz com um caderno", asks: "Vi o teaser “{teaser}” e inventei vinte teorias sobre o MV. Errei todas! Vocês leram as nossas teorias?", replies: { playful: "Lemos! A minha favorita tinha um dragão. Era a sua?", warm: "Lemos juntas, no sofá. Obrigada por pensar tanto na gente.", honest: "Algumas. Umas chegaram tão perto que a gente se assustou!", proud: "Lemos, e guardamos bem o segredo! Tenta de novo no próximo." }, thanks: { fit: "Que bom! Já comecei a lista de teorias do próximo MV.", other: "Obrigado! No próximo MV, eu acerto pelo menos uma." } },
      part: { fan: "Uma menina com a mãe", asks: "No recreio, eu e as minhas amigas cantamos o single. Eu canto a sua parte: “{part}”! Tem uma dica?", replies: { playful: "Canta segurando uma escova de cabelo. Sempre funciona!", warm: "Canta sorrindo. Quem ouve percebe e sorri também.", honest: "Respira fundo antes de começar. Isso me ajuda muito.", proud: "Canta como se o recreio inteiro fosse a sua plateia!" }, thanks: { fit: "Vou fazer isso amanhã, no recreio!", other: "Vou contar para as minhas amigas que foi você que ensinou!" } },
      street: { fan: "A dona de uma barraca de lanches", asks: "Vocês fizeram um palco de rua do lado da minha barraca, e eu assisti! Você ainda lembra dos palcos de rua?", replies: { playful: "Lembro, e do cheiro da sua barraca também!", warm: "Muito. Cada pessoa que parou ali ajudou a gente.", honest: "Lembro. Dava medo, e foi ali que a gente aprendeu.", proud: "Claro! A gente já sabia que ia chegar longe." }, thanks: { fit: "Eu sabia! Vou contar essa para todos os meus clientes.", other: "Que bom! A música de vocês toca na barraca até hoje." } },
      night: { fan: "Um padeiro de avental", asks: "Na noite do debut, fiquei acordado até meia-noite para ouvir o single. Como estava a agência naquela hora?", replies: { playful: "Sete pessoas gritando em volta de um computador só!", warm: "Cheia de gente feliz, pensando em quem estava acordado.", honest: "Eu estava com medo. Aí chegaram os primeiros comentários.", proud: "Uma festa! Eu sabia que a gente nunca ia esquecer." }, thanks: { fit: "Adorei saber! Valeu a pena abrir a padaria com sono.", other: "Que bom que a gente viveu essa noite ao mesmo tempo." } },
      drawing: { fan: "Um menino com o pai", asks: "Eu desenhei você no palco! Gastei o lápis roxo inteiro. Você gostou?", replies: { playful: "Amei! Coitado do lápis roxo. Ele foi um herói.", warm: "Amei! Vou colar na parede da sala de ensaio.", honest: "Gostei muito! Você desenhou até a fita do chão.", proud: "Fiquei com cara de estrela! Você desenha muito bem." }, thanks: { fit: "Vou fazer outro, agora com as sete!", other: "Oba! Vou contar na escola que você viu o meu desenho." } },
      dictionary: { fan: "Um senhor com um livro", asks: "Entrei na livraria para comprar um dicionário e acabei nesta fila. Quem são vocês?", replies: { playful: "A gente canta! Mas eu também sei onde fica o dicionário.", warm: "Somos um grupo de sete. Que bom que o senhor ficou!", honest: "Um grupo de K-pop que estreou há pouco tempo. Prazer!", proud: "O grupo que o senhor vai ouvir hoje, quando chegar em casa!" }, thanks: { fit: "Gostei de você! Vou levar o dicionário e ouvir a música.", other: "Muito prazer! Vou pedir para a minha filha me mostrar a música." } },
      badDay: { fan: "Um rapaz de crachá", asks: "Tive um dia difícil no trabalho, ouvi a música de vocês e melhorei. Vim só agradecer.", replies: { playful: "Boa! São sete de nós contra um dia ruim.", warm: "Eu que agradeço. Tomara que amanhã seja mais leve.", honest: "Eu também tenho dias assim. Obrigada por me contar.", proud: "Que orgulho ouvir isso! É para isso que a gente canta." }, thanks: { fit: "Já estou bem melhor do que quando entrei na fila.", other: "Obrigado! Vou ouvir a música de novo na volta para casa." } },
      teacher: { fan: "Uma professora de música", asks: "Os meus alunos vão cantar o single na festa da escola. Que conselho você dá para eles?", replies: { playful: "Se alguém errar, batam palma. Vira parte da música!", warm: "Cantem olhando uns para os outros. Fica mais fácil.", honest: "Ensaiem bem o começo. É a parte que dá mais medo.", proud: "Cantem para a última fileira ouvir. Eles vão arrasar!" }, thanks: { fit: "Vou escrever isso no quadro amanhã cedo!", other: "Obrigada! Eles não vão acreditar que o conselho veio de você." } },
      grandma: { fan: "Uma avó com a neta", asks: "A minha neta me ensinou a dança do refrão. Ensaiei a semana toda na cozinha. Quer ver?", replies: { playful: "Quero! E depois a senhora me ensina, combinado?", warm: "Quero muito! Eu bato palma no ritmo.", honest: "Quero! Na primeira semana, eu também errava tudo.", proud: "Quero! Vamos dançar juntas, para a loja inteira ver." }, thanks: { fit: "Viu, minha neta? Eu disse que ia dar certo!", other: "Pronto! A minha neta filmou tudo para a família." } },
      friends: { fan: "Dois amigos da faculdade", asks: "Nós viramos amigos porque gostamos do seu grupo. Você escreve uma dedicatória para os dois?", replies: { playful: "Claro! “Dividam este papel sem brigar.” Assinado!", warm: "Claro! “Para dois amigos que a música apresentou.”", honest: "Claro! Escrevi os dois nomes do mesmo tamanho. Eu medi.", proud: "Claro! “Do grupo que juntou vocês dois.” Bem grande!" }, thanks: { fit: "Vamos pôr em uma moldura! Uma semana na casa de cada um.", other: "Obrigado! Já temos assunto para a volta inteira." } },
      singer: { fan: "Uma menina com o irmão mais velho", asks: "Eu quero ser cantora quando crescer. Por onde eu começo?", replies: { playful: "Pelo chuveiro! Eu comecei lá, e o som é ótimo.", warm: "Canta para quem gosta de você. Eles vão te dar coragem.", honest: "Treinando um pouquinho por dia. Eu treino até hoje.", proud: "Começa hoje! Um dia eu peço o seu autógrafo." }, thanks: { fit: "Vou começar hoje! O meu irmão disse que aguenta.", other: "Vou escrever isso no meu caderno de cantora!" } },
      train: { fan: "Uma moça de mochila", asks: "Viajei quatro horas de trem para conhecer vocês. Aonde eu vou antes de voltar para casa?", replies: { playful: "A uma padaria! Qualquer uma. É o meu passeio favorito.", warm: "Ver o rio no fim da tarde. Leva um casaco, que venta!", honest: "Eu quase só conheço a sala de ensaio! Mas o rio é bonito.", proud: "O melhor você já viu: nós sete! Depois, vai ver o rio." }, thanks: { fit: "Perfeito! Vou fazer isso antes de pegar o trem.", other: "Obrigada! Valeu cada hora de viagem." } },
      note: { fan: "Um rapaz com um bilhete", asks: "Tenho vergonha de falar, então escrevi: “A sua voz me faz companhia quando eu estudo.”", replies: { playful: "Vou responder por escrito também: “Boa prova!”", warm: "Que bilhete bonito. Não precisa falar, eu entendi tudo.", honest: "Eu também escrevo melhor do que falo. Obrigada!", proud: "Obrigada! Conta comigo até a última página." }, thanks: { fit: "Obrigado... Falei! Na próxima, eu digo uma frase inteira.", other: "Obrigado... Vou guardar o seu autógrafo no meu livro." } },
      show: { fan: "Uma moça com um cartaz enrolado", asks: "Vi vocês no {show} e pulei tanto que o vizinho reclamou. Como é estar naquele palco?", replies: { playful: "Tem fita colorida no chão, e eu sempre piso na errada!", warm: "É ver a plateia toda e saber que vocês vieram.", honest: "Passa muito rápido! Quando eu vejo, a música acabou.", proud: "É o meu lugar favorito. Dá vontade de não sair mais!" }, thanks: { fit: "Que bom saber! Já estou esperando o próximo programa.", other: "Obrigada! No próximo, eu prometo pular mais baixo." } },
    },
  },
  jobClash: { short: "O grupo tem compromisso", hint: (day) => `${day}: o grupo todo tem compromisso, e ela precisa ir junto. Para liberar o dia, mude a agenda da promoção.`, open: "Abrir a agenda" },
  agency: { van: "A van está na porta para levar o grupo", shelf: (n) => `Estante de troféus: ${n}. Abrir a agenda da promoção` },
};

const EN: PromoCopy = {
  week: {
    title: (n) => `Promotion week ${n}`, hint: "Choose what the group does each day. You can change any day that hasn't come yet.",
    mentor: ["I've already filled in the week with my suggestion. Change anything you like.", "Doing everything wears them out, and resting too much makes people forget. The trick is to mix."],
    plans: {
      go: { name: "Go", hint: "The group goes out: it brings fans and Momentum, but it costs energy." },
      practice: { name: "Rehearse", hint: "All seven rehearse the single together: harmony goes up, energy drops a little." },
      rest: { name: "Rest", hint: "A day off for all seven: they get back energy, mood and a little harmony." },
    },
    slots: {
      votes: { day: "Tuesday", name: "Lantern Vote", hint: "A music show decided by the fans' votes." },
      plays: { day: "Thursday", name: "Replay Box", hint: "A music show that looks at how much the single and the MV were played." },
      live: { day: "Friday", name: "Red Brick Live", hint: "A music show that scores the live performance." },
      signing: { day: "Saturday", name: "Autograph session", hint: "The seven meet their fans at a bookstore, one at a time." },
      grand: { day: "Sunday", name: "Sunday Stairs", hint: "The biggest show of the week: a bit of everything counts." },
    },
    block: { past: "This day is already decided.", closed: `Sunday Stairs invites groups that have already performed ${GRAND_AFTER} times.`, meeting: "This Saturday belongs to the fan club meeting." }, save: "Done",
    says: {
      first: ["This is the first promotion week. I left a suggestion on the agenda: see if you like it.", "For each day, choose to go, rehearse or rest. Start with the show that suits you best.", "Back in Moonveil, I wanted to do everything in week one. I fell asleep standing up. Take it easy."],
      tired: ["The girls are tired. A day of rest is worth more than a show right now.", "They'll go if I ask, but the score drops when energy is low. How about a day off?", "I found two of them asleep on the reception couch. Leave at least one day free this week."],
      grand: ["The invitation from Sunday Stairs is here! It's the hardest of the four shows.", "The Sunday show will take you now. If you want to go, save some energy on Saturday."],
      cold: ["People are talking less about the group. A show or the autographs would help.", "Momentum has cooled down. Pick at least one day for the group to be seen.", "Nobody has seen the group for a few days. It's time to show up again."],
      near: ["You're close to the 8 stages! Two good shows a week will do it.", "I'm counting on my fingers: you've almost done the 8 stages.", "I can see the 8-stage goal from here. Just keep going at your own pace."],
      extra: ["The six weeks are over and we got more time. No rush: the goal is still there.", "The shows still want you. Let's use these extra weeks to reach the goal.", "Some groups need more weeks to be discovered. Mine did."],
      won: ["That trophy looks lovely at reception! But you don't have to win every week.", "After a first place, a lot of new people will be watching. Show them what you can do.", "I've dusted the trophy three times today. All right, let's look at the week."],
      calm: ["Two or three commitments a week is already a good pace.", "Look at what each show cares about and pick the ones that suit you.", "Thursday and Friday are back to back. If you go to both, keep a day off nearby.", "Saturday's autographs are less tiring than a show, and fans love them.", "A day of rehearsal counts too: you can see the harmony on stage."],
      over: ["The single's promotion is over. It was lovely to watch you grow week after week.", "Now the agency goes back to its normal pace. The fan wall stays open.", "I kept our passes from the shows in a box. You'll want to look at them one day."],
    },
    short: { votes: "Tue", plays: "Thu", live: "Fri", signing: "Sat", grand: "Sun" }, kicker: "Promotion agenda", suggest: "Use the suggestion", suggested: "Han Seol's suggestion", looks: "What counts here", rivals: "Who will be there", near: (n) => `You: about ${n} points`, points: (n) => (n === 1 ? "1 point" : `${n} points`), today: "Today", free: "Monday and Wednesday follow the usual routine.",
    done: { show: (place, points) => `${nth(place)} place, ${points} points`, signing: (fans) => `+${fans} fans`, practice: "They rehearsed", rest: "They rested" },
    stages: (n, of) => `${n} of ${of} stages`, invite: (n) => (n === 1 ? "1 more stage and the Sunday show invites you." : `${n} more stages and the Sunday show invites you.`), practiceSoon: "They rehearsed not long ago: harmony won't go up on this day yet.", extra: "Extra week", trophies: (n) => (n === 1 ? "1 trophy on the shelf" : `${n} trophies on the shelf`), noTrophies: "The shelf is waiting for its first trophy. No rush.", full: "A full week: they get tired, and each extra day brings fewer new fans.",
    over: { title: "The promotion is over", hint: "The single had its weeks on the music shows. The agency goes on as usual, and the fan wall stays open." }, doors: { fans: "Fan wall", room: "Debut room", road: "The road so far" }, open: "Open the promotion agenda", fresh: "New week",
  },
  shows: {
    votes: { name: "Lantern Vote", looks: "Fans vote from home. What counts is how many fans you have and how excited they are.", short: "Fan votes", place: "A stage full of lanterns, with glowing hearts in the background." },
    plays: { name: "Replay Box", looks: "What counts is how much the single and the MV were played. A well-made song helps a lot.", short: "Song and MV", place: "A stage surrounded by panels of light." },
    live: { name: "Red Brick Live", looks: "What counts happens on stage: voice, dance and training. Fan numbers matter little here.", short: "Live performance", place: "A brick warehouse with light bulbs hanging from the ceiling." },
    grand: { name: "Sunday Stairs", looks: "A bit of everything counts: fans, song, MV and stage. It's the hardest show of the week.", short: "A bit of everything", place: "A huge staircase under crystal chandeliers." },
  },
  acts: {
    noctyra: { name: "NOCTYRA", kind: "Vanta's group", line: "There are five of them, and they dance like one person. Very talented.", hello: "“We watched your MV during rehearsal and loved it! Have a great stage.”", cheers: "“Your stage was beautiful! See you at the next show.”" },
    act1: { name: "SIXLANE", kind: "Six-member boy group", line: "They jump high, and they all land at exactly the same time.", hello: "“Watch out for the step on the left. I just tripped on it. Good luck!”", cheers: "“We learned your chorus in the dressing room. Congratulations!”" },
    act2: { name: "Noh Dallae", kind: "Solo singer", line: "She sings ballads while barely moving her hands, and the whole crowd goes quiet.", hello: "“I still get nervous every time. Take a deep breath and sing.”", cheers: "“I heard you from the hallway. Seven voices together sound lovely!”" },
    act3: { name: "Slow Elevator", kind: "Four-piece band", line: "They play everything live, and their drummer never misses a beat.", hello: "“If you need a guitar pick, we have forty. Have fun out there!”", cheers: "“Our drummer tapped your song on the table. That was great!”" },
    act4: { name: "Paper Comet", kind: "Four-member girl group", line: "Their songs are cheerful, and everyone leaves singing them.", hello: "“We brought candy for every dressing room. Take one!”", cheers: "“You were so good! Can we all take a picture together?”" },
    act5: { name: "Pyo Sanho", kind: "Trot singer", line: "He sings trot, the music many grandmothers love, and he talks to every single row.", hello: "“My mother is a fan of yours. She told me to wish you good luck!”", cheers: "“Bravo! Always sing like that, looking right at people.”" },
  },
  show: {
    title: "Backstage", rivals: "Who else is singing today", backup: "Backup dancers", go: "Go on stage", auto: "Skip to the score", pose: "The final pose", poseHint: "At the end of the song the camera stops on one of them. Choose who, her expression and when to click.", press: "Now!",
    mentor: ["Five minutes! Check your microphones and drink some water.", "Sing for the person in the very last row. Everyone else will hear it too.", "Don't look at the scoreboard. Look at the crowd: they're the reason you came.", "You know this song by heart. Now just enjoy it.", "I stopped by the other dressing rooms to wish them luck. Everyone rehearsed hard today."],
    firstMentor: ["It's your first music show! It works just like the debut stage, with a scoreboard at the end.", "First show! Nobody expects a trophy today. Sing, smile and get to know the place."],
    tiredMentor: ["They're tired. They'll sing well, but the score will probably be a little lower.", "If you'd rather, we can go home today. There's no penalty, and the show will invite us again."],
    expressions: { smile: "Smile", wink: "Wink", serious: "Serious look", heart: "Heart" }, faceHints: { smile: "A big smile that says she loved being there.", wink: "A quick wink, just for fun.", serious: "A steady look, no smile, until the lights go out.", heart: "A heart made with her hands, for the crowd." },
    goal: (n) => `For 1st place: ${n} points`, forecast: (n) => `On automatic: about ${n} points`, you: "You", autoHint: "You see the score without playing the song. Automatic always gives a good performance.",
    backupHint: "The reserve trainees can dance behind the seven. The stage looks fuller and the score goes up.", backupOn: "Bring the trainees", backupOff: "Just the seven", backupGives: (n) => `+${n} ${n === 1 ? "point" : "points"}`, backupCosts: (n) => `−${n} energy for each of them`, backupNone: "There are no reserve trainees to dance today. The seven go on by themselves.", backupTired: (names) => `${names}: too low on energy to dance today.`,
    warn: { tired: (names, n, points = 0) => `${names} ${n === 1 ? "is" : "are"} tired. The group's score should be ${points > 0 ? `${points} ${points === 1 ? "point" : "points"}` : "a little"} lower.`, empty: "The group is out of energy. They can still go on, but the score will be lower.", out: (names, n) => (n === 1 ? `${names} is away on a job today. The others will sing her part.` : `${names} are away on a job today. The others will sing their parts.`) },
    skip: { button: "Not today", ask: "Go home today? The seven get to rest, and there's no penalty.", yes: "Go home", no: "Stay here" },
    poseWho: "Who is in the center of the shot?", poseFace: "With which expression?", poseAuto: "Leave it to the crew", poseMentor: ["The last image is the one people remember. Choose the look that suits her.", "Change the member and the expression from show to show. People like a surprise.", "When the camera light comes on, press. If you miss it, the photo still turns out fine."],
    note: { fits: "Good match: worth more", again: "Too close to the last pose: worth less" }, worth: (n) => `Up to +${n} ${n === 1 ? "point" : "points"}`,
    click: { perfect: "Right on time!", good: "Nice shot!", soft: "A little blurry, and still lovely.", auto: "The crew took a good shot." }, viral: (n) => `${n}'s pose went viral! Lots of new people want to know who she is.`, photo: (n) => `${n} closed today's performance.`,
  },
  result: {
    title: "The scoreboard", pieces: { stage: "Stage", taste: "What the show looks at", team: "Backup dancers", practice: "Recent rehearsal", pose: "Final pose" }, pieceHints: { practice: "The group rehearsed together a few days ago.", stage: "Training, energy, harmony and how you played on the Stage.", taste: "Each show cares about something different. This is what it gave you today.", team: "Points from the trainees who danced along.", pose: "Who closed the song, her expression and the timing of the photo." },
    place: (n) => `${nth(n)} place`, won: "First place!", encore: "Sing the encore", done: "Back to the agency", total: "Total", board: "Tonight's top three",
    mentor: {
      1: ["First place! I screamed so loud that security came to see if I was okay.", "You won! Thank the crowd, hug whoever is next to you, and breathe.", "This trophy belongs to the seven, the trainees and whoever held the camera cable. Congratulations!", "Moonveil never won one of these. Now I know what it feels like. Thank you, girls."],
      2: ["Second place, and a lot of new people found you today. What a beautiful performance!", "One place away from the trophy, and nothing was missing on that stage. I'm proud of you.", "I heard the crowd singing the chorus with you. That's worth a lot.", "Second place! Tonight we celebrate at home with hot soup."],
      3: ["Third place on a night full of great acts. And you're leaving with new fans.", "You sang well to the very last note. Every show teaches you something for the next one.", "Here's what counts for me: not one of you stopped smiling. Shall we go home?", "Some people came for another group and left asking what ours is called."],
    },
    firstWin: "The group's first trophy!", trophy: "Trophy on the shelf", trophyHint: "It stays at the agency's reception. Tap the shelf to open the agenda.", encoreHint: "The winners sing one more time, with no score and no hurry.", encoreLine: ["The seven sing it again, half laughing, half crying, with confetti in their hair.", "Nobody follows the choreography in the encore. They run around and sing with the crowd.", "In the encore, the crowd sings the chorus alone and the seven just listen."],
    fans: (n) => `+${n} fans`, fame: (n) => `+${n} fame`, hype: (n) => `+${n} Momentum`, pay: (won) => `Fee: ${won}`, poseFans: (name, n) => `+${n} fans for ${name}, for the pose`, stagePieces: "Where the stage score came from",
  },
  signing: {
    title: "Autograph session", hint: "Five fans will come to the table. Choose the answer that suits each member's personality.", auto: "Leave it to them", done: "Back to the agency", place: "Bookstore, Saturday afternoon",
    mentor: ["There's no wrong answer. The one that suits her just comes more naturally.", "Look at the personality under her name. It helps you choose.", "The people in line waited a long time. Each of them deserves a whole minute of attention.", "I brought plenty of pens. In my day, we all shared one."],
    turn: (n, of) => `Fan ${n} of ${of}`, pick: (name) => `What does ${name} say?`, tones: { playful: { name: "Playful", hint: "She answers with a light joke." }, warm: { name: "Warm", hint: "She answers with affection and care." }, honest: { name: "Honest", hint: "She tells the simple truth." }, proud: { name: "Confident", hint: "She answers with pride in the group." } },
    suits: (traits) => `Suits: ${traits}`, next: "Next fan", last: "Finish the session", skip: "Not today", autoHint: "Each member answers in her own way, and you see how it went at the end.",
    her: {
      fit: ["I didn't even have to think. I'd say that at home too.", "That answer was so me!", "I liked saying it like that. I could tell it made them happy.", "That was easy. It felt like we already knew each other."],
      other: ["I'd have said it another way, but I'm glad I tried.", "I got shy halfway through the sentence. It still worked!", "It's not really my style, but they left smiling.", "I practiced that line in my head before I said it. It went well!"],
    },
    fit: "It suited her", other: "They liked it too", herFans: (name, n) => `+${n} fans for ${name}`,
    result: { title: "The line is over", hint: "Every fan in line went home with an autograph.", fans: (n) => `+${n} fans`, hype: (n) => `+${n} Momentum`, fits: (n, of) => `${n} of ${of} answers suited them`, mentor: { many: ["You really got to know everyone who sat there. The fans left telling their friends about it.", "I heard laughing all afternoon. The bookstore owner asked you to come back."], some: ["Everyone left with an autograph and a smile. It was a good afternoon.", "Talking to fans is something you learn too. Next time will be even easier."] } },
    cards: {
      first: { fan: "A young man on his own", asks: "This is my first autograph session. I rehearsed what to say and forgot all of it! What do I say now?", replies: { playful: "Say your name. You remember that part, right?", warm: "You don't have to say anything. I'm so glad you came!", honest: "I forget everything when I'm nervous too. Take your time.", proud: "Say we're your favorite group. I already knew it!" }, thanks: { fit: "I remember now! I wanted to say that I love your song.", other: "Thank you! Next time I'll bring it in writing." } },
      poster: { fan: "A woman with a poster", asks: "This poster of the group hangs on my bedroom door. Where do you want to sign it?", replies: { playful: "Right in the middle! Kidding, I'll find a little corner.", warm: "Next to my picture, with a heart for you.", honest: "In the bottom corner, so I don't cover anyone.", proud: "At the top, nice and big! So you can read it from the hall." }, thanks: { fit: "That's so you! I'm going to show everyone at home.", other: "It's lovely! It goes back on my door today." } },
      letter: { fan: "An older man with an envelope", asks: "I wrote a letter about how I found your group. When are you going to read it?", replies: { playful: "Tonight, out loud, with sound effects!", warm: "Tonight, together with the girls. Thank you for writing.", honest: "After dinner. I read slowly so I don't miss anything.", proud: "Today! I want to be the first of the seven to read it." }, thanks: { fit: "Wonderful! It's three pages long, so save some time for it.", other: "I'm happy just knowing the letter got to you." } },
      dance: { fan: "Two friends from a dance club", asks: "We're learning the dance to your single, but we always get mixed up in the chorus. Do you have a tip?", replies: { playful: "Yes: if you mess up, smile and act like you meant it!", warm: "Go slowly and look at each other. You'll get it!", honest: "Repeat it. I got the chorus wrong many times in rehearsal.", proud: "Count to eight out loud. It always works for me!" }, thanks: { fit: "We'll try it today! We'll tell you on the fan wall if it worked.", other: "Got it! We'll practice again when we get home." } },
      sister: { fan: "A woman with two albums", asks: "My sister is working and couldn't come. Could you write a message for her?", replies: { playful: "Sure! “Your sister saved your spot in line.” Signed!", warm: "Sure! “A big hug to you for working today.”", honest: "Sure! “Sorry you couldn't come. I hope to see you soon.”", proud: "Sure! “Next time I want you both in the front row!”" }, thanks: { fit: "She's going to read this about ten times! Thank you so much.", other: "She'll love it! I'll give it to her as soon as she's home." } },
      song: { fan: "A woman with headphones", asks: "I play your single on the bus every day and I want to sing out loud. Do you think I should?", replies: { playful: "You should! If the driver joins in, let me know.", warm: "Sing it softly, just for you. It'll brighten the ride.", honest: "On the bus I only sing in my head. At home, very loud!", proud: "Absolutely! That song was made to be sung out loud." }, thanks: { fit: "Deal! I'll think of you on the bus tomorrow.", other: "Good idea! I'll remember that on my way to work." } },
      set: { fan: "A film student", asks: "I've watched the MV ten times because of the “{set}” scene. What was the day of the shoot like for you?", replies: { playful: "Fun! Someone always laughed at the wrong time. It was me.", warm: "Really nice. The crew took care of every one of us.", honest: "Long! We waited quite a while between scenes.", proud: "Amazing! I already knew the MV would turn out beautiful." }, thanks: { fit: "That's so cool! I'm watching it for the eleventh time today.", other: "Thanks for telling me! I'll watch the MV again with that in mind." } },
      concept: { fan: "A seamstress with a jacket", asks: "I sewed a jacket in the {concept} style, just like your group's concept. What do you think of it?", replies: { playful: "I thought it was mine! Let me check my closet.", warm: "It's beautiful! I can see the love in every stitch.", honest: "The sewing is better than on ours. I mean it!", proud: "With that jacket, you can come on stage with us!" }, thanks: { fit: "You made my day! It took me three weeks to sew.", other: "Thank you! Now I'm going to make one for my cousin." } },
      teaser: { fan: "A young man with a notebook", asks: "I saw the “{teaser}” teaser and came up with twenty theories about the MV. All wrong! Did you read our theories?", replies: { playful: "We did! My favorite had a dragon in it. Was that yours?", warm: "We read them together. Thank you for thinking about us!", honest: "Some. A few came so close that we got scared!", proud: "Yes, and we kept the secret well! Try again next time." }, thanks: { fit: "Nice! I've already started a list of theories for the next MV.", other: "Thank you! I'll get at least one right for the next MV." } },
      part: { fan: "A girl with her mom", asks: "My friends and I sing your single at recess. I do your part: “{part}”! Do you have a tip?", replies: { playful: "Hold a hairbrush while you sing. It always works!", warm: "Smile while you sing. People hear it and smile too.", honest: "Take a deep breath before you start. It helps me a lot.", proud: "Sing like the whole playground is your audience!" }, thanks: { fit: "I'm going to do that at recess tomorrow!", other: "I'm going to tell my friends that you taught me!" } },
      street: { fan: "A woman who runs a snack stall", asks: "You did a street stage right next to my stall, and I watched it! Do you still remember the street stages?", replies: { playful: "I do, and I remember the smell of your stall too!", warm: "So much. Every person who stopped there helped us.", honest: "I do. It was scary, and that's where we learned.", proud: "Of course! We already knew we'd go far." }, thanks: { fit: "I knew it! I'm telling this story to all my customers.", other: "I'm glad! Your song still plays at my stall every day." } },
      night: { fan: "A baker in his apron", asks: "On the night of your debut, I stayed up until midnight to hear the single. What was it like at the agency?", replies: { playful: "Seven people screaming around one computer!", warm: "Full of happy people, thinking of everyone still awake.", honest: "I was scared. Then the first comments came in.", proud: "A party! I knew we'd never forget that night." }, thanks: { fit: "I love knowing that! It was worth opening the bakery half asleep.", other: "It's nice that we were all awake for it together." } },
      drawing: { fan: "A little boy with his dad", asks: "I drew you on stage! I used up my whole purple pencil. Do you like it?", replies: { playful: "I love it! Poor purple pencil. What a hero.", warm: "I love it! I'm putting it up in the practice room.", honest: "I really like it! You even drew the tape on the floor.", proud: "I look like a star! You're really good at drawing." }, thanks: { fit: "I'm going to draw another one, with all seven of you!", other: "Yay! I'm going to tell my class that you saw my drawing." } },
      dictionary: { fan: "An older man with a book", asks: "I came to the bookstore for a dictionary and ended up in this line. Who are you all?", replies: { playful: "We sing! But I also know where the dictionaries are.", warm: "We're a group of seven. I'm so glad you stayed!", honest: "A K-pop group that debuted not long ago. Nice to meet you!", proud: "The group you'll be listening to when you get home!" }, thanks: { fit: "I like you! I'll get the dictionary and listen to the song.", other: "Nice to meet you! I'll ask my daughter to play me the song." } },
      badDay: { fan: "A young man with a work badge", asks: "I had a hard day at work, played your song and felt better. I just came to say thank you.", replies: { playful: "Good! It's seven of us against one bad day.", warm: "Thank you. I hope tomorrow is easier on you.", honest: "I have days like that too. Thanks for telling me.", proud: "I'm so proud to hear that! It's why we sing." }, thanks: { fit: "I already feel much better than when I got in line.", other: "Thank you! I'll play the song again on my way home." } },
      teacher: { fan: "A music teacher", asks: "My students are singing your single at the school show. What advice do you have for them?", replies: { playful: "If someone slips up, clap. It becomes part of the song!", warm: "Look at each other while you sing. It gets easier.", honest: "Rehearse the start well. It's the scariest part.", proud: "Sing so the last row can hear. They'll be amazing!" }, thanks: { fit: "I'm writing that on the board first thing tomorrow!", other: "Thank you! They won't believe the advice came from you." } },
      grandma: { fan: "A grandmother and granddaughter", asks: "My granddaughter taught me the dance to your chorus. I practiced in the kitchen all week. Want to see?", replies: { playful: "Yes! And then you have to teach me, deal?", warm: "I'd love to! I'll clap along for you.", honest: "Yes! I got it all wrong in my first week too.", proud: "Yes! Let's dance it together for the whole store." }, thanks: { fit: "See, sweetie? I told you it would work!", other: "There! My granddaughter filmed it all for the family." } },
      friends: { fan: "Two college friends", asks: "We became friends because we both like your group. Would you write something for the two of us?", replies: { playful: "Sure! “Share this paper without fighting.” Signed!", warm: "Sure! “To two friends who met through a song.”", honest: "Sure! I wrote both names the same size. I checked.", proud: "Sure! “From the group that brought you together.”" }, thanks: { fit: "We're framing it! One week at each of our places.", other: "Thank you! We'll be talking about this the whole way back." } },
      singer: { fan: "A girl with her older brother", asks: "I want to be a singer when I grow up. How do I start?", replies: { playful: "In the shower! I started there, and it sounds great.", warm: "Sing for people who love you. They'll make you brave.", honest: "Practice a little every day. I still do.", proud: "Start today! One day I'll ask for your autograph." }, thanks: { fit: "I'm starting today! My brother says he can take it.", other: "I'm going to write that in my singer notebook!" } },
      train: { fan: "A woman with a backpack", asks: "I spent four hours on a train to meet you. Where should I go before I head home?", replies: { playful: "To a bakery! Any bakery. It's my favorite kind of trip.", warm: "To see the river at sunset. Take a jacket, it's windy!", honest: "I mostly know our practice room! But the river is pretty.", proud: "You've seen the best part: us! After that, the river." }, thanks: { fit: "Perfect! I'll do that before I catch my train.", other: "Thank you! It was worth every hour on that train." } },
      note: { fan: "A young man with a note", asks: "I'm too shy to talk, so I wrote it down: “Your voice keeps me company when I study.”", replies: { playful: "I'll answer in writing too: “Good luck on your test!”", warm: "What a lovely note. You don't have to talk, I get it.", honest: "I write better than I talk too. Thank you!", proud: "Thank you! Count on me until the very last page." }, thanks: { fit: "Thank you... I said it! Next time I'll say a whole sentence.", other: "Thank you... I'll keep your autograph in my textbook." } },
      show: { fan: "A woman with a rolled-up sign", asks: "I saw you on {show} and jumped so much that my neighbor complained. What's it like on that stage?", replies: { playful: "There's colored tape all over, and I step on the wrong one!", warm: "It's seeing the whole crowd and knowing you all came.", honest: "It goes by so fast! I blink and the song is over.", proud: "It's my favorite place. I never want to leave!" }, thanks: { fit: "I'm so happy to hear that! I can't wait for the next show.", other: "Thank you! Next time I promise to jump more quietly." } },
    },
  },
  jobClash: { short: "The group is booked", hint: (day) => `${day}: the whole group has a commitment and she has to be there. To free the day, change the promotion agenda.`, open: "Open the agenda" },
  agency: { van: "The van is at the door to take the group", shelf: (n) => `Trophy shelf: ${n}. Open the promotion agenda` },
};
export const getPromoCopy = (locale: Locale): PromoCopy => (locale === "pt-BR" ? PT : EN);

/** "2º" or "2nd", to go before "lugar" or "place". */
export const placeName = (locale: Locale, n: number) => (locale === "pt-BR" ? `${n}º` : nth(n));

/* ---------- Which line ---------- */

/** What the week looks like for Han Seol. */
export function weekMood(game: GameState): WeekMood {
  const promo = promoOf(game), seven = theSeven(game), stages = stagesDone(game), last = lastShow(game);
  if (!promo) return isDebuted(game) ? "first" : "calm";
  if (promoOver(game)) return "over";
  if (promo.week > PROMO_WEEKS) return "extra";
  if (promo.week === 1) return "first";
  if (seven.length && seven.reduce((n, t) => n + t.energy, 0) / seven.length < TIRED) return "tired";
  if (stages >= GRAND_AFTER && !promo.shows.some((x) => x.show === "grand") && last && game.day - last.day < 7) return "grand";
  if (hypeOf(game) < COLD) return "cold";
  if (stages < PHASE2.stages && PHASE2.stages - stages <= 2) return "near";
  return last?.place === 1 && game.day - last.day < 7 ? "won" : "calm";
}
const TIRED = 45, COLD = 35;
/** The same week always reads the same. `mood`: when the rules already know it (for example, "over"). */
export function agendaMentor(locale: Locale, game: GameState, mood: WeekMood = weekMood(game)): string {
  const list = getPromoCopy(locale).week.says[mood];
  return list[((promoOf(game)?.week ?? 0) + Math.abs(game.seed)) % list.length];
}
/** Han Seol backstage: the first show, a tired group, or an ordinary day. */
export function showMentor(locale: Locale, game: GameState): string {
  const { firstMentor, tiredMentor, mentor } = getPromoCopy(locale).show, seven = theSeven(game);
  const list = !promoOf(game)?.shows.length ? firstMentor : seven.reduce((n, t) => n + t.energy, 0) / Math.max(1, seven.length) < TIRED ? tiredMentor : mentor;
  return list[game.day % list.length];
}

/* ---------- The table ---------- */

/** What a card remembers. A card is only for a save that has all of its facts: hasFact(). */
export const CARD_FACTS = ["set", "concept", "teaser", "part", "street", "show"] as const;
export type CardFact = (typeof CARD_FACTS)[number];
/** The cards that remember something the player did. The others are true for everybody (they all debuted). */
export const CARD_NEEDS: Partial<Record<SigningCard, CardFact>> = { set: "set", concept: "concept", teaser: "teaser", part: "part", street: "street", show: "show" };

/** The fact in words, or null when this save doesn't have it. `who`: the member at the table. */
function factText(locale: Locale, game: GameState, need: CardFact, who?: string): string | null {
  if (need === "street") return (game.street?.times ?? 0) > 0 ? "" : null;
  if (need === "set") { const scenes = mvOf(game)?.scenes ?? [], scene = scenes.find((x) => who && x.cast.includes(who)) ?? scenes[0]; return scene ? getMvCopy(locale).sets[scene.set].name : null; }
  if (need === "concept") { const { concept } = debutWork(game); return concept ? getDebutCopy(locale).concept.list[concept].name.toLowerCase() : null; }
  if (need === "teaser") { const { posted } = countdownOf(game), one = posted.findLast((p) => p.rises) ?? posted.at(-1); return one ? getTeaserCopy(locale).list[one.teaser].name : null; }
  if (need === "part") { const { single } = debutWork(game), part = PARTS.find((p) => single?.voices.parts[p] === who) ?? (who ? undefined : PARTS[0]); return single && part ? getDebutCopy(locale).single.parts[part].name : null; }
  const last = lastShow(game);
  return last ? getPromoCopy(locale).shows[last.show].name : null;
}
/** Is this card true for this save? For cardFits() in promo.ts. */
export const hasFact = (game: GameState, card: SigningCard, who?: string) => { const need = CARD_NEEDS[card]; return !need || factText("en", game, need, who) !== null; };
/** A card with the facts of this save already written in it. */
export function signingText(locale: Locale, game: GameState, card: SigningCard, who: string): SigningText {
  const text = getPromoCopy(locale).signing.cards[card] ?? getPromoCopy(locale).signing.cards.first, need = CARD_NEEDS[card];
  return need ? { ...text, asks: fillText(text.asks, { [need]: factText(locale, game, need, who) ?? "" }) } : text;
}
/** What she says to the manager after her answer. `turn`: the place in the line, so the five don't say the same. */
export function herWords(locale: Locale, game: GameState, turn: number, fit: boolean): string {
  const list = getPromoCopy(locale).signing.her[fit ? "fit" : "other"];
  return list[(game.day + turn) % list.length];
}
