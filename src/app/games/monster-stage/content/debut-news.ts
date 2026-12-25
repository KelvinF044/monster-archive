import type { Locale } from "@/lib/i18n/config";

import { CONCEPTS, type Concept } from "../debut.ts";
import { SOLO_TYPES, dateOf, type SoloType } from "../engine.ts";
import { SHOWS, type ShowId } from "../promo.ts";
import { TEASERS, type Teaser } from "../teasers.ts";
import { getDebutCopy } from "./debut-copy.ts";
import { getLaunchCopy } from "./launch-copy.ts";
import { pick } from "./p2-copy.ts";
import { getPromoCopy, placeName } from "./promo-copy.ts";
import { getTeaserCopy } from "./teaser-copy.ts";

/**
 * News of the day and lines of the log of Fase 2, packages 1 to 5. Used like p4Text: null when the key belongs to somebody
 * else, and the same line always reads the same. `day` in vars is a day of the game and comes out as a date; `concept`
 * is the id and comes out as its name, and so do `teaser`, `solo` (kind of the solo job) and `show` (a music show); `place` comes out as "2º" or "2nd"; `pay` and `cost` are money; `hype` comes out with its sign, `fans` and `people` with the separators of the language. In eventDealCut, `pay` is the part that stayed with the distributor. What may happen many times (rehearsals, teasers, the date moving) has three or more. A line whose vars didn't come is left out when another one fits.
 * News up to 120 characters, log up to 140. No text says why the date moved: it may be the song or the hall.
 */
type Line = { key: string; vars?: Record<string, string | number>; day?: number };
type News = Record<"eventSingleReady" | "eventDebutMoved" | "logConcept" | "logSingleStart" | "logSingleReady" | "logRehearsal" | "logDebutMoved"
  | "eventMvReady" | "eventTeaser" | "eventCountdownOpen" | "logMvShoot" | "logMvReady" | "logTeaser" | "logCountdownDone"
  | "eventDebutToday" | "eventSingleSales" | "eventSolo" | "eventSoloDone" | "logRelease" | "logFirstStage" | "logSingleSales" | "logSoloDone"
  | "eventPromoWeek" | "eventNoctyraDebut" | "eventPractice" | "eventPromoRest" | "logShow" | "logTrophy" | "logSigning" | "logPromoWeek"
  | "eventMeetingOpen" | "eventMeetingMoved" | "eventMeetingToday" | "eventDealCut" | "logMeeting" | "logDeal" | "logPhase2Done", string[]>;

const PT: News = {
  eventSingleReady: ["O single de debut está gravado! Agora são sete pessoas e um palco vazio."],
  eventDebutMoved: ["Nova data do debut: {day}. O que já está pronto continua pronto.", "O debut agora é em {day}. A Han Seol já trocou o bilhete na parede.", "O debut mudou para {day}. Sobra mais tempo para ensaiar."],
  logConcept: ["Escolhemos o conceito do grupo: {concept}. A peça acendeu na parede."],
  logSingleStart: ["Sete vozes, um microfone: começou a gravação do single de debut (−{cost})."],
  logSingleReady: ["O single de debut ficou pronto. Ouvimos três vezes seguidas, sem falar nada."],
  logRehearsal: ["Ensaio geral com as sete: nota {grade}, {score} pontos.", "As sete no palco vazio, a música inteira. Nota {grade}, {score} pontos.", "Mais um ensaio geral no caderno: nota {grade}, {score} pontos."],
  logDebutMoved: ["A data do debut mudou para {day}.", "Riscamos a data antiga na parede. A nova é {day}.", "Debut remarcado: {day}."],
  eventMvReady: ["O MV ficou pronto! Já tem gente disputando lugar na frente da tela."],
  eventTeaser: ["Teaser no ar: {teaser}. A calçada inteira olhou para o telão.", "Saiu mais um teaser: {teaser}. O celular não para quieto na mesa.", "{teaser}: é o teaser de hoje. Já tem gente voltando para ver de novo.", "O teaser do dia está no telão da cidade: {teaser}."],
  eventCountdownOpen: ["A contagem para o debut começa amanhã. São sete lugares no calendário, esperando os teasers."],
  logMvShoot: ["“Ação!”: filmamos as quatro cenas do MV, com roupas e cenários (−{cost})."],
  logMvReady: ["O MV voltou da ilha de edição com nota {grade}. A Tak Nari mandou junto um canudo de papelão."],
  logTeaser: ["Teaser no ar: {teaser} ({hype} de Expectativa).", "Colamos o teaser no calendário e no telão: {teaser} ({hype} de Expectativa).", "A cidade viu o nosso teaser: {teaser} ({hype} de Expectativa).", "Saiu o teaser: {teaser}. Lemos os comentários em voz alta."],
  logCountdownDone: ["A contagem terminou. O calendário está todo riscado, e os alfinetes voltaram para a caixinha."],
  eventDebutToday: ["É hoje! O single sai à meia-noite, e as sete sobem no primeiro palco delas."],
  eventSingleSales: ["Dia 1º: o single de debut rendeu {pay} este mês.", "O single continua vendendo: {pay} entraram no caixa.", "Chegou o pagamento do single de debut: {pay}."],
  eventSolo: ["Uma empresa quer {name} para um trabalho solo: {solo}. Veja a proposta na aba Trabalhos.", "Pediram {name} pelo nome! Trabalho solo: {solo}. A proposta está na aba Trabalhos.", "{name} recebeu um convite para um trabalho solo: {solo}. Aceitar ou não é escolha sua."],
  eventSoloDone: ["{name} voltou do trabalho solo ({solo}): {pay} no caixa e +{fans} fãs.", "{name} terminou o trabalho solo ({solo}) e trouxe {pay} e +{fans} fãs.", "Trabalho solo de {name} concluído ({solo}): {pay} e +{fans} fãs."],
  logRelease: ["À meia-noite, lançamos o single de debut. Nota {grade} e {chart}º lugar na parada da semana."],
  logFirstStage: ["As sete fizeram o primeiro palco delas. Nota {grade}, {score} pontos. Agora elas são um grupo de verdade."],
  logSingleSales: ["O single de debut rendeu {pay} este mês.", "Recebemos {pay} pelas vendas do single de debut.", "Entraram {pay} do single de debut."],
  logSoloDone: ["{name} fez um trabalho solo ({solo}): {pay} no caixa e +{fans} fãs.", "{name} voltou de um trabalho solo ({solo}) com {pay} e +{fans} fãs.", "Trabalho solo de {name} ({solo}): rendeu {pay} e +{fans} fãs."],
  eventPromoWeek: ["Semana {week} de promoção: a agenda está aberta. Veja a sugestão da Han Seol.", "Começou a semana {week} de promoção. Escolha os programas e os dias de descanso na agenda.", "Segunda-feira, semana {week} de promoção: a Han Seol já deixou uma sugestão na agenda."],
  eventNoctyraDebut: ["A NOCTYRA, grupo da Vanta, debutou hoje! A partir de agora, elas também cantam nos programas."],
  eventPractice: ["As sete ensaiaram o single juntas hoje, como estava na agenda. A harmonia subiu.", "Dia de ensaio na agenda: o grupo passou o single inteiro várias vezes. A harmonia subiu.", "Hoje a agenda pedia ensaio, e as sete saíram da sala mais afinadas."],
  eventPromoRest: ["Folga na agenda: as sete descansaram e recuperaram energia.", "Hoje o grupo ficou em casa, como estava na agenda. Todas dormiram até tarde.", "Dia de descanso para as sete: nada de programa, só sofá e sopa."],
  logShow: ["O grupo cantou no {show}: {place} lugar, com {score} pontos.", "Fomos ao {show}. Resultado: {score} pontos e {place} lugar.", "Dia de {show}: as sete fizeram {score} pontos e ficaram em {place} lugar."],
  logTrophy: ["Primeiro lugar no {show}! O troféu foi para a estante da recepção.", "O grupo ganhou o {show} e cantou o bis. A recepção tem um troféu novo.", "Trouxemos um troféu do {show} para casa. A Han Seol abriu espaço na estante."],
  logSigning: ["Tarde de autógrafos na livraria: +{fans} fãs.", "As sete deram autógrafos e conversaram com os fãs na livraria: +{fans} fãs.", "Sábado de autógrafos: muitas canetas, muitas histórias e +{fans} fãs."],
  logPromoWeek: ["Começou a semana {week} de promoção do single.", "Semana {week} de promoção: abrimos a agenda e escolhemos os dias.", "Mais uma segunda-feira: é a semana {week} de promoção."],
  eventMeetingOpen: ["O fã-clube quer conhecer o grupo de perto! O encontro será em {day}. Escolha o lugar e o programa da tarde."],
  eventMeetingMoved: ["Sem lugar reservado, o encontro com o fã-clube passou para {day}. Não teve multa.", "O encontro com o fã-clube agora é em {day}. Falta reservar o lugar.", "Nova data do encontro com o fã-clube: {day}. Reserve o lugar até três dias antes."],
  eventMeetingToday: ["É hoje o encontro com o fã-clube! As sete acordaram antes do despertador."],
  eventDealCut: ["Pelo contrato do adiantamento, {pay} das vendas do single ficaram com a Moraebi.", "A distribuidora Moraebi recebeu a metade dela das vendas do single: {pay}.", "Metade das vendas do single foi para a Moraebi este mês: {pay}."],
  logMeeting: ["Primeiro encontro com o fã-clube: {people} pessoas na plateia e nota {grade}. A carta fez muita gente chorar."],
  logDeal: ["Assinamos com a distribuidora Moraebi: dinheiro agora, em troca de metade das vendas do single nos 6 primeiros meses."],
  logPhase2Done: ["As sete tiraram a foto oficial e aceitaram o convite: vem aí o primeiro mini álbum. Fase 2 concluída."],
};
const EN: News = {
  eventSingleReady: ["The debut single is recorded! Now it's seven people and an empty stage."],
  eventDebutMoved: ["New debut date: {day}. Everything that's ready stays ready.", "The debut is on {day} now. Han Seol has already swapped the note on the wall.", "The debut moved to {day}. That's more time to rehearse."],
  logConcept: ["We chose the group's concept: {concept}. Its piece on the wall lit up."],
  logSingleStart: ["Seven voices, one microphone: we started recording the debut single (−{cost})."],
  logSingleReady: ["The debut single is finished. We played it three times in a row and nobody said a word."],
  logRehearsal: ["Full rehearsal with all seven: grade {grade}, {score} points.", "All seven on an empty stage, the whole song. Grade {grade}, {score} points.", "One more full rehearsal in the notebook: grade {grade}, {score} points."],
  logDebutMoved: ["The debut date moved to {day}.", "We crossed out the old date on the wall. The new one is {day}.", "Debut rescheduled: {day}."],
  eventMvReady: ["The MV is ready! People are already fighting over the best seat."],
  eventTeaser: ["Teaser out now: {teaser}. The whole sidewalk looked up at the big screen.", "Another teaser is out: {teaser}. The phone won't sit still on the table.", "{teaser}: that's today's teaser. People are already coming back for another look.", "Today's teaser is up on the city's big screen: {teaser}."],
  eventCountdownOpen: ["The countdown to the debut starts tomorrow. Seven days on the calendar are waiting for their teasers."],
  logMvShoot: ["“Action!” We filmed all four scenes of the MV, clothes and sets included (−{cost})."],
  logMvReady: ["The MV came back from the editing room with a grade {grade}. Tak Nari sent a cardboard tube along with it."],
  logTeaser: ["Teaser out: {teaser} ({hype} Hype).", "We put the teaser on the calendar and on the big screen: {teaser} ({hype} Hype).", "The city saw our teaser: {teaser} ({hype} Hype).", "The teaser is out: {teaser}. We read the comments out loud."],
  logCountdownDone: ["The countdown is over. Every day on the calendar is crossed out, and the pins are back in their box."],
  eventDebutToday: ["It's today! The single comes out at midnight, and the seven go on their first stage."],
  eventSingleSales: ["1st of the month: the debut single brought in {pay}.", "The single keeps selling: {pay} came in.", "The payment for the debut single is here: {pay}."],
  eventSolo: ["A company wants {name} for a solo job: {solo}. See the offer in the Jobs tab.", "They asked for {name} by name! Solo job: {solo}. The offer is in the Jobs tab.", "{name} was invited to do a solo job: {solo}. Taking it or not is up to you."],
  eventSoloDone: ["{name} is back from her solo job ({solo}): {pay} and +{fans} fans.", "{name} finished her solo job ({solo}) and brought in {pay} and +{fans} fans.", "{name}'s solo job is done ({solo}): {pay} and +{fans} fans."],
  logRelease: ["We released the debut single at midnight. Grade {grade} and No. {chart} on the weekly chart."],
  logFirstStage: ["The seven did their first stage. Grade {grade}, {score} points. They're a real group now."],
  logSingleSales: ["The debut single brought in {pay} this month.", "We got {pay} from sales of the debut single.", "{pay} came in from the debut single."],
  logSoloDone: ["{name} did a solo job ({solo}): {pay} and +{fans} fans.", "{name} came back from a solo job ({solo}) with {pay} and +{fans} fans.", "Solo job for {name} ({solo}): it brought in {pay} and +{fans} fans."],
  eventPromoWeek: ["Promotion week {week}: the agenda is open. Take a look at Han Seol's suggestion.", "Promotion week {week} has started. Choose the shows and the days off on the agenda.", "It's Monday, promotion week {week}: Han Seol has left a suggestion on the agenda."],
  eventNoctyraDebut: ["NOCTYRA, Vanta's group, debuted today! From now on they'll be singing on the music shows too."],
  eventPractice: ["The seven rehearsed the single together today, just as planned. Harmony went up.", "Rehearsal day on the agenda: the group ran the whole single several times. Harmony went up.", "Today's agenda said rehearsal, and the seven left the room sounding even better together."],
  eventPromoRest: ["Day off on the agenda: the seven rested and got their energy back.", "The group stayed home today, just as planned. Everybody slept in.", "A day of rest for the seven: no show, just the couch and some soup."],
  logShow: ["The group sang on {show}: {place} place, with {score} points.", "We went to {show}. The result: {score} points and {place} place.", "{show} day: the seven got {score} points and came in {place}."],
  logTrophy: ["First place on {show}! The trophy went to the shelf at reception.", "The group won {show} and sang the encore. There's a new trophy at reception.", "We brought home a trophy from {show}. Han Seol made room for it on the shelf."],
  logSigning: ["Autograph session at the bookstore: +{fans} fans.", "The seven signed autographs and talked to fans at the bookstore: +{fans} fans.", "Autograph Saturday: lots of pens, lots of stories and +{fans} fans."],
  logPromoWeek: ["Week {week} of the single's promotion has started.", "Promotion week {week}: we opened the agenda and chose the days.", "Another Monday: it's promotion week {week}."],
  eventMeetingOpen: ["The fan club wants to meet the group! The meeting is on {day}. Pick the hall and the program."],
  eventMeetingMoved: ["No hall was booked, so the fan club meeting moved to {day}. There was no fee.", "The fan club meeting is on {day} now. The hall still needs to be booked.", "New date for the fan club meeting: {day}. Book the hall at least three days ahead."],
  eventMeetingToday: ["The fan club meeting is today! The seven were up before the alarm."],
  eventDealCut: ["Under the advance contract, {pay} from the single's sales stayed with Moraebi.", "The distributor Moraebi got its half of the single's sales: {pay}.", "Half of the single's sales went to Moraebi this month: {pay}."],
  logMeeting: ["First fan club meeting: {people} people in the seats and a grade {grade}. The letter made a lot of them cry."],
  logDeal: ["We signed with the distributor Moraebi: money now, in return for half of the single's sales for the first 6 months."],
  logPhase2Done: ["The seven took their official photo and said yes to the invitation: their first mini album is next. Phase 2 complete."],
};

export function debutText(locale: Locale, line: Line, money: (n: number) => string): string | null {
  const all = locale === "pt-BR" ? PT : EN, { key, vars = {} } = line;
  if (!Object.hasOwn(all, key)) return null;
  const lines = all[key as keyof News];
  const say = (k: string, value: string | number) => {
    if (k === "cost" || k === "pay") return money(Number(value));
    if (k === "fans" || k === "people") return Number(value).toLocaleString(locale);
    if (k === "solo" && (SOLO_TYPES as readonly string[]).includes(String(value))) return getLaunchCopy(locale).solo.list[value as SoloType].name.toLowerCase();
    if (k === "day") return dateOf(Number(value)).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    if (k === "concept" && (CONCEPTS as readonly string[]).includes(String(value))) return getDebutCopy(locale).concept.list[value as Concept].name;
    if (k === "teaser" && (TEASERS as readonly string[]).includes(String(value))) return getTeaserCopy(locale).list[value as Teaser].name;
    if (k === "show" && (SHOWS as readonly string[]).includes(String(value))) return getPromoCopy(locale).shows[value as ShowId].name;
    if (k === "place") return placeName(locale, Number(value));
    if (k === "hype") return `${Number(value) < 0 ? "−" : "+"}${Math.abs(Number(value)).toLocaleString(locale)}`;
    return String(value);
  };
  const full = lines.filter((text) => [...text.matchAll(/\{(\w+)\}/g)].every(([, k]) => vars[k] !== undefined));
  return pick(full.length ? full : lines, line).replace(/\{(\w+)\}/g, (hole, k: string) => (vars[k] === undefined ? hole : say(k, vars[k])));
}
