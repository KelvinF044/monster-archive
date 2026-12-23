import type { Locale } from "@/lib/i18n/config";

/** Fase 2, package 2: small labels of the video and of the countdown that are not in content/mv-copy.ts or content/teaser-copy.ts. */
export type MvExtraCopy = {
  all: string; front: (name: string) => string; best: string; used: (scene: string) => string; emptyScene: string; scenesLeft: (n: number) => string; how: string; keys: string; ready: string; filmed: (n: number) => string;
  fits: string; almost: string; clash: string; drag: string; pickOther: (scene: string) => string; put: (scene: string, moment: string) => string; asks: string; has: string; preview: string; seePreview: string; stopPreview: string; poorBy: (money: string) => string;
  strip: string; ticket: string; cinema: string; seek: string; enter: string; leave: string; saveReady: string; shareReady: string; again: string; poster: string; making: string; failed: string; footer: string; percent: (n: number) => string;
  board: string; days: (n: number) => string; pickPlace: (place: string) => string; planned: string; silent: string; curve: string; plannedCount: (n: number, of: number) => string; postedCount: (n: number, of: number) => string; moment: string; listen: string; stop: string; stage: string; closeBoard: string; signed: string; opening: (d: number) => string; night: string;
};
const mvPt: MvExtraCopy = {
  all: "As sete", front: (n) => `${n} na frente da câmera`, best: "Combina muito", used: (s) => `Já é da ${s.toLowerCase()}`, emptyScene: "Falta escolher", scenesLeft: (n) => (n === 1 ? "Falta 1 cena" : `Faltam ${n} cenas`), how: "O rosto dela muda. Aperte quando a luz ficar verde.", keys: "Toque, clique ou espaço", ready: "Câmera pronta", filmed: (n) => `${n} de 4 filmadas`,
  fits: "Combina", almost: "Quase", clash: "Não combina", drag: "Arraste, ou toque em duas para trocar.", pickOther: (s) => `${s} na mão. Toque em outra para trocar.`, put: (s, m) => `${s}: ${m}`, asks: "Pede", has: "Tem", preview: "Prévia do refrão", seePreview: "Ver a prévia", stopPreview: "Parar a prévia", poorBy: (v) => `Faltam ${v}`,
  strip: "As quatro cenas", ticket: "Sessão única, sete lugares", cinema: "Sala de cinema", seek: "Ponto do vídeo", enter: "Tela cheia", leave: "Sair da tela cheia", saveReady: "Guardar o vídeo pronto", shareReady: "Imagem pronta", again: "Ver de novo", poster: "Cartaz do MV", making: "Preparando...", failed: "Não deu certo. Tente de novo.", footer: "Versão de teste · história e grupo fictícios", percent: (n) => `${n}%`,
  board: "Telão da rua", days: (n) => `−${n}`, pickPlace: (p) => `Escolha um teaser: ${p}`, planned: "No calendário", silent: "Ficou vazio", curve: "Curiosidade", plannedCount: (n, of) => `${n} de ${of} no calendário`, postedCount: (n, of) => `${n} de ${of} no ar`, moment: "Quanto mostra", listen: "Ouvir", stop: "Parar", stage: "Prévia no telão", closeBoard: "Voltar ao calendário", signed: "As sete", opening: (d) => (d === 1 ? "Falta 1 dia" : `Faltam ${d} dias`), night: "Noite do debut",
};
const mvEn: MvExtraCopy = {
  all: "All seven", front: (n) => `${n} in front of the camera`, best: "Great match", used: (s) => `Taken by ${s.toLowerCase()}`, emptyScene: "Still to pick", scenesLeft: (n) => (n === 1 ? "1 scene to go" : `${n} scenes to go`), how: "Her face keeps changing. Press when the light turns green.", keys: "Tap, click or press space", ready: "Camera ready", filmed: (n) => `${n} of 4 filmed`,
  fits: "Good match", almost: "Almost", clash: "Doesn't match", drag: "Drag them, or tap two to swap.", pickOther: (s) => `${s} picked up. Tap another one to swap.`, put: (s, m) => `${s}: ${m}`, asks: "Asks for", has: "Has", preview: "Chorus preview", seePreview: "Watch the preview", stopPreview: "Stop the preview", poorBy: (v) => `${v} short`,
  strip: "The four scenes", ticket: "One showing, seven seats", cinema: "Movie theater", seek: "Point in the video", enter: "Full screen", leave: "Leave full screen", saveReady: "Keep the finished video", shareReady: "Picture ready", again: "Watch again", poster: "MV poster", making: "Getting it ready...", failed: "That didn't work. Try again.", footer: "Test version · fictional story and group", percent: (n) => `${n}%`,
  board: "The big screen downtown", days: (n) => `−${n}`, pickPlace: (p) => `Pick a teaser: ${p}`, planned: "On the calendar", silent: "Left empty", curve: "Curiosity", plannedCount: (n, of) => `${n} of ${of} on the calendar`, postedCount: (n, of) => `${n} of ${of} out`, moment: "How much it shows", listen: "Listen", stop: "Stop", stage: "Preview on the big screen", closeBoard: "Back to the calendar", signed: "All seven of us", opening: (d) => (d === 1 ? "1 day to go" : `${d} days to go`), night: "Debut night",
};
export const getMvExtraCopy = (locale: Locale): MvExtraCopy => (locale === "pt-BR" ? mvPt : mvEn);

/** Fase 2: labels of the debut room that are not in content/debut-copy.ts. In PT the player has no gender. */
export type DebutExtraCopy = {
  road: string; lookAt: (concept: string) => string; seven: string; asks: string;
  strip: string; members: string; free: string; pickSinger: (part: string) => string; dragHint: string; singingNow: string; playSong: string;
  score: (n: number) => string; assigned: (part: string, name: string) => string; best: string; share: string; shareWait: (n: number) => string;
  tapes: string; who: string; seconds: string;
};
const pt: DebutExtraCopy = {
  road: "Ver a estrada", lookAt: (c) => `Ver o conceito ${c}`, seven: "As sete integrantes", asks: "Pede",
  strip: "A música, em ordem", members: "As sete integrantes", free: "Falta escolher", pickSinger: (p) => `${p}: quem canta?`, dragHint: "Também dá para arrastar.", singingNow: "Cantando agora", playSong: "Ouvir com as vozes",
  score: (n) => `Encaixe ${n}`, assigned: (p, n) => `${p}: ${n}`, best: "Melhor encaixe", share: "Tempo de cada uma", shareWait: (n) => (n === 1 ? "Falta 1 voz" : `Faltam ${n} vozes`),
  tapes: "Gravação", who: "Quem canta o quê", seconds: "Segundos de voz",
};
const en: DebutExtraCopy = {
  road: "See the road", lookAt: (c) => `See the ${c} concept`, seven: "The seven members", asks: "Asks for",
  strip: "The song, in order", members: "The seven members", free: "Nobody yet", pickSinger: (p) => `${p}: who sings it?`, dragHint: "You can drag them too.", singingNow: "Singing now", playSong: "Hear it with voices",
  score: (n) => `Fit ${n}`, assigned: (p, n) => `${p}: ${n}`, best: "Best fit", share: "Time for each voice", shareWait: (n) => (n === 1 ? "1 voice to go" : `${n} voices to go`),
  tapes: "Recording", who: "Who sings what", seconds: "Seconds of voice",
};
export const getDebutExtraCopy = (locale: Locale): DebutExtraCopy => (locale === "pt-BR" ? pt : en);
