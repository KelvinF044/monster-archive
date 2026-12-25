import type { Locale } from "@/lib/i18n/config";

import type { Phase1SceneId, SceneLine } from "./phase1-scenes";

/**
 * BABYMONSTER in Fases 1 and 2: real news from Jan 2023 to 1 Apr 2024, shown on the office TV or on a phone,
 * followed by our (fictional) trainees reacting.
 *
 * Rules: only public, dated career news. Every item was opened and checked in the page linked in
 * `source` on 22 Dec 2026 (Fase 2: 25 Dec 2026). Dates are Korean time (KST); Soompi stamps some pages one day earlier.
 * No ages, no health, nothing private, no invented quote or number, and the members never speak.
 * If something here changes, change the source too. What was left out, and why, is in
 * docs/monster-stage/enredo-fase-1.md and enredo-fase-2.md.
 *
 * Our people who react are {n}, {o} and Han Seol: a teacher may not be hired, so none speaks here. The news
 * stay in the archive and may be read months later, so no reaction says what our group does or doesn't have.
 * "{n}" is the trainee reacting and "{o}" another one (skip or reuse {n} if there is only one).
 * Headlines up to 45 characters, news up to 140, reactions up to 120.
 */

type NewsText = { headline: string; body: string; note?: string; reaction: SceneLine[] };

export type NewsItem = {
  id: string;
  /** Day it happened, Korean time. */
  date: string;
  screen: "tv" | "phone";
  source: string;
  outlet: string;
  /** Second page that confirms it, when there is one. */
  also?: string;
  /** Already told inside this story scene: keep it for the news archive, don't pop it up again. */
  inScene?: Phase1SceneId;
  /** What it can open or point to in our own game. For the programmer. */
  hook?: string;
  text: Record<Locale, NewsText>;
};

export const BM_NEWS: NewsItem[] = [
  {
    id: "name", date: "2023-01-01", screen: "tv", inScene: "newYear",
    source: "https://www.soompi.com/article/1561056wpp/watch-winner-blackpink-leejung-and-more-introduce-ygs-new-girl-group-baby-monster", outlet: "Soompi",
    also: "https://www.starnewskorea.com/stview.php?no=2023010108011575038",
    text: {
      "pt-BR": {
        headline: "YG revela o nome: BABYMONSTER",
        body: "O primeiro vídeo do novo girl group da YG sai à meia-noite, no canal oficial do grupo. São sete integrantes.",
        reaction: [["narrator", "{n} assiste três vezes sem piscar. Na quarta, levanta e vai alongar."]],
      },
      en: {
        headline: "YG reveals the name: BABYMONSTER",
        body: "The first video of YG's new girl group goes up at midnight on the group's official channel. There are seven members.",
        reaction: [["narrator", "{n} watches it three times without blinking. On the fourth, she gets up and starts stretching."]],
      },
    },
  },
  {
    id: "haram", date: "2023-01-12", screen: "phone",
    source: "https://www.soompi.com/article/1562494wpp/watch-ygs-new-girl-group-babymonster-drops-1st-live-performance-video", outlet: "Soompi",
    hook: "Points to our own introduction videos.",
    text: {
      "pt-BR": {
        headline: "BABYMONSTER apresenta Haram",
        body: "É o primeiro vídeo solo do grupo: Haram canta ao vivo “Let Me Love You”, do Mario.",
        note: "Hoje ela usa o nome artístico Rami.",
        reaction: [["t", "Um microfone, uma luz e a voz. Só isso."], ["narrator", "{n} apaga metade das luzes da sala e tenta fazer igual."]],
      },
      en: {
        headline: "BABYMONSTER introduces Haram",
        body: "It's the group's first solo video: Haram sings Mario's “Let Me Love You” live.",
        note: "She now goes by the stage name Rami.",
        reaction: [["t", "One mic, one light and her voice. That's it."], ["narrator", "{n} turns off half the lights in the room and tries it herself."]],
      },
    },
  },
  {
    id: "ahyeon", date: "2023-01-16", screen: "phone",
    source: "https://www.soompi.com/article/1562977wpp/watch-ygs-new-girl-group-babymonster-introduces-member-ahyeon-with-live-performance-video", outlet: "Soompi",
    also: "https://view.asiae.co.kr/en/article/2023011611280647715",
    text: {
      "pt-BR": {
        headline: "Ahyeon canta e faz rap",
        body: "No segundo vídeo solo do BABYMONSTER, Ahyeon canta e faz rap ao vivo.",
        reaction: [["t", "Ela canta E faz rap. No mesmo vídeo. Isso pode?"], ["o", "Com licença. Vou ali treinar a minha outra metade."]],
      },
      en: {
        headline: "Ahyeon sings and raps",
        body: "In BABYMONSTER's second solo video, Ahyeon sings and raps live.",
        reaction: [["t", "She sings AND raps. In the same video. Is that allowed?"], ["o", "Excuse me. I'm off to train my other half."]],
      },
    },
  },
  {
    id: "dance-video", date: "2023-01-19", screen: "tv",
    source: "https://www.soompi.com/article/1563511wpp/watch-ygs-new-girl-group-babymonster-shows-off-their-dance-moves-in-new-performance-video", outlet: "Soompi",
    hook: "Good right before the first monthly evaluation (31 Jan).",
    text: {
      "pt-BR": {
        headline: "BABYMONSTER mostra a dança",
        body: "Ruka, Haram, Asa, Rora e Ahyeon dançam juntas num vídeo de performance. A coreografia é da Leejung Lee.",
        reaction: [["mentor", "Volta vinte segundos. De novo."], ["narrator", "É a nona vez. {n} já decorou os primeiros oito tempos, sentada, só com os ombros."]],
      },
      en: {
        headline: "BABYMONSTER shows the dancing",
        body: "Ruka, Haram, Asa, Rora and Ahyeon dance together in a performance video. The choreography is by Leejung Lee.",
        reaction: [["mentor", "Back twenty seconds. Again."], ["narrator", "It's the ninth time. {n} has learned the first eight counts sitting down, using only her shoulders."]],
      },
    },
  },
  {
    id: "chiquita", date: "2023-01-23", screen: "phone",
    source: "https://view.asiae.co.kr/en/article/2023012414581194554", outlet: "Asia Business Daily",
    also: "https://soompi.com/article/1563900wpp/watch-ygs-new-girl-group-babymonster-introduces-13-year-old-thai-member-chiquita-with-new-performance-video",
    text: {
      "pt-BR": {
        headline: "Chiquita, da Tailândia, é a terceira",
        body: "No terceiro vídeo solo do BABYMONSTER, Chiquita canta “Bedroom”, de JJ Lin com Anne-Marie.",
        reaction: [["narrator", "{n} manda o vídeo pra família com a legenda: “Olha até onde dá pra ir”."], ["t", "Minha mãe respondeu com onze corações."]],
      },
      en: {
        headline: "Chiquita, from Thailand, is third",
        body: "In BABYMONSTER's third solo video, Chiquita sings “Bedroom” by JJ Lin and Anne-Marie.",
        reaction: [["narrator", "{n} sends the video to her family with the caption: “Look how far you can go.”"], ["t", "My mom answered with eleven hearts."]],
      },
    },
  },
  {
    id: "asa", date: "2023-01-26", screen: "phone",
    source: "https://www.soompi.com/article/1564225wpp/watch-ygs-new-girl-group-babymonster-introduces-japanese-member-asa-with-live-performance-video", outlet: "Soompi",
    text: {
      "pt-BR": {
        headline: "Asa, do Japão, chega com rap",
        body: "O quarto vídeo solo do BABYMONSTER é da Asa, que mostra seu rap ao vivo.",
        reaction: [["o", "Isso é que é flow! Alguém anota!"], ["narrator", "{n} anota. Depois lê a lista do mercado em voz alta. No ritmo, sem perceber."]],
      },
      en: {
        headline: "Asa, from Japan, brings the rap",
        body: "BABYMONSTER's fourth solo video belongs to Asa, rapping live.",
        reaction: [["o", "Now THAT is flow! Somebody write this down!"], ["narrator", "{n} writes it down. Then she reads the grocery list out loud. On the beat, without noticing."]],
      },
    },
  },
  {
    id: "rora", date: "2023-01-30", screen: "phone",
    source: "https://www.soompi.com/article/1564663wpp/watch-ygs-new-girl-group-babymonster-puts-spotlight-on-member-rora-in-live-performance-video", outlet: "Soompi",
    text: {
      "pt-BR": {
        headline: "Rora canta “Forfeit”",
        body: "A quinta integrante apresentada do BABYMONSTER é a Rora, com uma versão ao vivo da música de Kiana Ledé.",
        reaction: [["mentor", "Alguém ouviu onde ela respira? Ninguém. Esse é o segredo."], ["t", "Eu ouvi! ...Tá, não ouvi."]],
      },
      en: {
        headline: "Rora sings “Forfeit”",
        body: "The fifth BABYMONSTER member to be introduced is Rora, with a live version of the Kiana Ledé song.",
        reaction: [["mentor", "Did anyone hear where she breathes? Nobody. That's the secret."], ["t", "I did! ...Okay, I didn't."]],
      },
    },
  },
  {
    id: "pharita", date: "2023-02-02", screen: "phone",
    source: "https://www.soompi.com/article/1565028wpp/watch-ygs-new-girl-group-babymonster-showcases-thai-member-pharita-in-live-performance-video", outlet: "Soompi",
    text: {
      "pt-BR": {
        headline: "Pharita, da Tailândia, é a sexta",
        body: "Pharita canta “What Other People Say”, de Sam Fischer e Demi Lovato, no sexto vídeo solo do BABYMONSTER.",
        reaction: [["narrator", "Ninguém fala nada até a última nota. Aí todo mundo fala ao mesmo tempo."], ["t", "Eu quero cantar com essa calma. Vou treinar calma. AGORA."]],
      },
      en: {
        headline: "Pharita, from Thailand, is sixth",
        body: "Pharita sings “What Other People Say” by Sam Fischer and Demi Lovato in BABYMONSTER's sixth solo video.",
        reaction: [["narrator", "Nobody says a word until the last note. Then everybody talks at once."], ["t", "I want to sing with that kind of calm. I'm going to practice being calm. NOW."]],
      },
    },
  },
  {
    id: "ruka", date: "2023-02-06", screen: "tv",
    source: "https://www.soompi.com/article/1565412wpp/watch-ygs-new-girl-group-babymonster-introduces-final-member-ruka-with-live-performance-video", outlet: "Soompi",
    also: "https://cms.yg-life.com/archives/181348?lang=en",
    hook: "Opens our own introduction videos.",
    text: {
      "pt-BR": {
        headline: "Ruka completa as sete",
        body: "Com o vídeo de rap da Ruka, do Japão, as sete integrantes do BABYMONSTER estão apresentadas.",
        reaction: [["t", "Sete. Agora eu sei o nome de todas."], ["o", "E o nosso? Quem é que já sabe?"], ["mentor", "Boa pergunta. Alguém pega a câmera."]],
      },
      en: {
        headline: "Ruka makes seven",
        body: "With a rap video from Ruka, from Japan, all seven BABYMONSTER members have been introduced.",
        reaction: [["t", "Seven. I know all their names now."], ["o", "And ours? Who knows ours?"], ["mentor", "Good question. Somebody get the camera."]],
      },
    },
  },
  {
    id: "socials", date: "2023-02-08", screen: "phone",
    source: "https://soompi.com/article/1565864wpp/ygs-new-girl-group-babymonster-launches-official-social-media-accounts", outlet: "Soompi",
    hook: "Points to the social media manager role.",
    text: {
      "pt-BR": {
        headline: "BABYMONSTER chega às redes",
        body: "O grupo abre contas oficiais em seis redes sociais.",
        reaction: [["narrator", "{n} segue todas em onze segundos."], ["mentor", "E a nossa conta? Quem lembra a senha?"], ["o", "...Tinha senha?"]],
      },
      en: {
        headline: "BABYMONSTER joins social media",
        body: "The group opens official accounts on six platforms.",
        reaction: [["narrator", "{n} follows all of them in eleven seconds."], ["mentor", "And our account? Who remembers the password?"], ["o", "...There was a password?"]],
      },
    },
  },
  {
    id: "last-evaluation-teaser", date: "2023-03-06", screen: "tv",
    source: "https://www.soompi.com/article/1570522wpp/watch-ygs-new-girl-group-babymonster-learns-not-all-7-members-will-debut-in-teaser-ft-blackpinks-lisa-jennie-and-more", outlet: "Soompi",
    also: "https://cms.yg-life.com/archives/181756?lang=en",
    text: {
      "pt-BR": {
        headline: "Vem aí “Last Evaluation”",
        body: "Um teaser da YG avisa que nem todas as sete vão estrear. Uma última avaliação vai decidir.",
        reaction: [["narrator", "O macarrão esfria. Ninguém mexe nele."], ["t", "As sete são boas. Como é que alguém escolhe?"], ["mentor", "Olhando com calma. Uma por uma."]],
      },
      en: {
        headline: "“Last Evaluation” is coming",
        body: "A YG teaser says not all seven will debut. One last evaluation will decide.",
        reaction: [["narrator", "The noodles go cold. Nobody touches them."], ["t", "All seven are good. How does anyone choose?"], ["mentor", "By looking carefully. One at a time."]],
      },
    },
  },
  {
    id: "last-evaluation", date: "2023-03-10", screen: "tv",
    source: "https://www.soompi.com/article/1570522wpp/watch-ygs-new-girl-group-babymonster-learns-not-all-7-members-will-debut-in-teaser-ft-blackpinks-lisa-jennie-and-more", outlet: "Soompi",
    also: "https://cms.yg-life.com/archives/181799?lang=en",
    hook: "Our monthly evaluation gets more serious from here (P4: on the Stage).",
    text: {
      "pt-BR": {
        headline: "Estreia “Last Evaluation”",
        body: "A série mostra a escolha final das integrantes do BABYMONSTER. Tem episódio novo toda sexta, no canal do grupo.",
        reaction: [["narrator", "Agora, toda sexta, o sofá do escritório lota. Quem se atrasa assiste do chão."], ["t", "Nunca mais eu reclamo de avaliação. Este mês."]],
      },
      en: {
        headline: "“Last Evaluation” premieres",
        body: "The series follows the final selection of BABYMONSTER's members. New episodes every Friday on the group's channel.",
        reaction: [["narrator", "Every Friday now, the office couch fills up. Latecomers watch from the floor."], ["t", "I'm never complaining about evaluations again. This month."]],
      },
    },
  },
  {
    id: "seven", date: "2023-05-12", screen: "tv",
    source: "https://www.soompi.com/article/1586616wpp/watch-yg-entertainment-founder-yang-hyun-suk-announces-final-babymonster-lineup-in-plot-twist-reveal", outlet: "Soompi",
    also: "https://yg-life.com/archives/183557?lang=en",
    text: {
      "pt-BR": {
        headline: "São as sete!",
        body: "Primeiro, a YG anuncia cinco nomes. Logo depois vem a virada: as sete integrantes estão na escalação do BABYMONSTER.",
        reaction: [["narrator", "O grito no escritório acorda até o gato da padaria."], ["t", "SETE! SÃO AS SETE!"], ["mentor", "Viram? Às vezes a resposta certa é “todas”."]],
      },
      en: {
        headline: "It's all seven!",
        body: "First, YG announces five names. Then comes the twist: all seven members are in BABYMONSTER's lineup.",
        reaction: [["narrator", "The scream from the office wakes up even the bakery cat."], ["t", "SEVEN! IT'S ALL SEVEN!"], ["mentor", "See? Sometimes the right answer is “all of them”."]],
      },
    },
  },
  {
    id: "dream", date: "2023-05-14", screen: "phone",
    source: "https://www.soompi.com/article/1587065wpp/watch-ygs-new-girl-group-babymonster-drops-mv-for-pre-debut-song-dream", outlet: "Soompi",
    also: "https://cms.yg-life.com/archives/183695?lang=en",
    hook: "Points to our own pre-debut song.",
    text: {
      "pt-BR": {
        headline: "“DREAM” está no ar",
        body: "O BABYMONSTER lança sua música de pré-debut. O clipe tem cenas de “Last Evaluation”.",
        reaction: [["narrator", "{n} ouve num fone, {o} no outro. Nenhuma das duas pede o fone de volta."], ["t", "Imagina duas pessoas dividindo um fone pra ouvir a gente."]],
      },
      en: {
        headline: "“DREAM” is out",
        body: "BABYMONSTER releases its pre-debut song. The video uses scenes from “Last Evaluation”.",
        reaction: [["narrator", "{n} has one earbud, {o} has the other. Neither asks for hers back."], ["t", "Imagine two people sharing earbuds to listen to us."]],
      },
    },
  },
  {
    id: "dream-billboard", date: "2023-05-25", screen: "tv",
    source: "https://yg-life.com/archives/183872?lang=en", outlet: "YG Entertainment",
    text: {
      "pt-BR": {
        headline: "“DREAM” no topo da Billboard",
        body: "A YG conta que a música chegou ao 1º lugar do ranking Hot Trending Songs, da Billboard, antes da estreia do grupo.",
        reaction: [["t", "Antes de estrear? ANTES?"], ["o", "Sonho grande. Tá até no nome da música."]],
      },
      en: {
        headline: "“DREAM” tops a Billboard chart",
        body: "YG says the song hit No. 1 on Billboard's Hot Trending Songs chart before the group's debut.",
        reaction: [["t", "Before they debut? BEFORE?"], ["o", "Big dream. It's right there in the title."]],
      },
    },
  },
  {
    id: "september-plan", date: "2023-07-11", screen: "phone",
    source: "https://www.soompi.com/article/1599794wpp/ygs-new-girl-group-babymonster-confirms-september-debut", outlet: "Soompi",
    also: "https://cms.yg-life.com/archives/184643?lang=en",
    text: {
      "pt-BR": {
        headline: "Estreia prevista para setembro",
        body: "A YG confirma o plano: o BABYMONSTER deve estrear em setembro.",
        reaction: [["narrator", "{n} circula setembro no calendário da cozinha. De rosa. Três vezes."], ["mentor", "Quem tem tempo de circular tem tempo de alongar."]],
      },
      en: {
        headline: "Debut planned for September",
        body: "YG confirms the plan: BABYMONSTER is set to debut in September.",
        reaction: [["narrator", "{n} circles September on the kitchen calendar. In pink. Three times."], ["mentor", "If you have time to circle, you have time to stretch."]],
      },
    },
  },
  {
    id: "three-million", date: "2023-07-17", screen: "phone",
    source: "https://cms.yg-life.com/archives/184708?lang=en", outlet: "YG Entertainment",
    text: {
      "pt-BR": {
        headline: "3 milhões de inscritos",
        body: "Antes mesmo de estrear, o BABYMONSTER passa de 3 milhões de inscritos no YouTube.",
        reaction: [["t", "O nosso canal também ganhou um inscrito hoje!"], ["mentor", "Fui eu."], ["o", "Ontem também foi você, Han Seol."]],
      },
      en: {
        headline: "3 million subscribers",
        body: "Before even debuting, BABYMONSTER passes 3 million subscribers on YouTube.",
        reaction: [["t", "Our channel got a new subscriber today too!"], ["mentor", "That was me."], ["o", "It was you yesterday too, Han Seol."]],
      },
    },
  },
  {
    id: "dream-50", date: "2023-08-22", screen: "phone",
    source: "https://cms.yg-life.com/archives/185282?lang=en", outlet: "YG Entertainment",
    text: {
      "pt-BR": {
        headline: "“DREAM” passa de 50 milhões",
        body: "O clipe da música de pré-debut do BABYMONSTER ultrapassa 50 milhões de visualizações no YouTube.",
        reaction: [["narrator", "{n} faz a conta num guardanapo: um segundo por visualização dá mais de um ano e meio."], ["t", "Eu ouviria por um ano e meio."]],
      },
      en: {
        headline: "“DREAM” passes 50 million",
        body: "The video for BABYMONSTER's pre-debut song goes over 50 million views on YouTube.",
        reaction: [["narrator", "{n} does the math on a napkin: one second per view is more than a year and a half."], ["t", "I'd listen for a year and a half."]],
      },
    },
  },
  {
    id: "november-plan", date: "2023-10-10", screen: "tv",
    source: "https://www.soompi.com/article/1618694wpp/", outlet: "Soompi",
    also: "https://www.koreatimes.co.kr/entertainment/k-pop/20231010/ygs-new-girl-group-babymonster-to-launch-next-month",
    hook: "Four days before lineupFear (14 Oct): waiting is part of it.",
    text: {
      "pt-BR": {
        headline: "Estreia fica para novembro",
        body: "A YG diz que levou mais tempo para escolher a música principal. O BABYMONSTER estreia em novembro.",
        reaction: [["t", "Então elas também tiveram que esperar."], ["mentor", "Esperar escolhendo bem não é ficar parada."]],
      },
      en: {
        headline: "Debut moves to November",
        body: "YG says it took extra time to choose the title track. BABYMONSTER will debut in November.",
        reaction: [["t", "So they had to wait too."], ["mentor", "Waiting while you choose well isn't standing still."]],
      },
    },
  },
  {
    id: "debut-date", date: "2023-11-10", screen: "tv",
    source: "https://www.soompi.com/article/1625417wpp/yg-announces-babymonsters-debut-date-with-official-teaser", outlet: "Soompi",
    also: "https://v.daum.net/v/20231110155450802",
    hook: "The day after the first night of our final evaluation (26 Nov).",
    text: {
      "pt-BR": {
        headline: "BABYMONSTER estreia em 27/11",
        body: "A YG publica a data oficial: 27 de novembro de 2023, à meia-noite.",
        reaction: [["narrator", "A noite da nossa avaliação final é no dia 26. Ninguém fala nada. Todo mundo fez a conta."], ["t", "Um dia. A gente sobe um dia antes."]],
      },
      en: {
        headline: "BABYMONSTER debuts November 27",
        body: "YG posts the official date: November 27, 2023, at midnight.",
        reaction: [["narrator", "The night of our final evaluation is the 26th. Nobody says anything. Everybody did the math."], ["t", "One day. We go on one day before."]],
      },
    },
  },
  {
    id: "batter-up", date: "2023-11-20", screen: "phone",
    source: "https://www.soompi.com/article/1625879wpp/watch-yg-kicks-off-countdown-to-babymonsters-debut-with-1st-teasers-of-chiquita", outlet: "Soompi",
    also: "https://www.allkpop.com/article/2023/11/babymonster-reveals-official-poster-for-debut-digital-single-batter-up",
    hook: "Bridge to Fase 2.",
    text: {
      "pt-BR": {
        headline: "O single se chama “BATTER UP”",
        body: "A YG revela o nome da música de estreia do BABYMONSTER, a uma semana do lançamento.",
        reaction: [["o", "“Batter up” é o que gritam no beisebol, né? Pra chamar a próxima rebatedora."], ["t", "A próxima..."], ["narrator", "Nessa noite, a luz da sala de ensaio foi a última da rua a apagar."]],
      },
      en: {
        headline: "The single is called “BATTER UP”",
        body: "YG reveals the title of BABYMONSTER's debut song, one week before its release.",
        reaction: [["o", "“Batter up” is what they yell in baseball, right? To call the next one to the plate."], ["t", "The next one..."], ["narrator", "That night, the practice room light was the last one on the street to go out."]],
      },
    },
  },
  /* ---------------- Fase 2: opened and checked on 25 Dec 2026. Never how many debuted in November, or why ---------------- */
  {
    id: "batter-up-out", date: "2023-11-27", screen: "tv",
    source: "https://www.soompi.com/article/1628534wpp/watch-ygs-new-girl-group-babymonster-makes-long-awaited-debut-with-batter-up-mv", outlet: "Soompi",
    text: {
      "pt-BR": {
        headline: "BABYMONSTER estreia com “BATTER UP”",
        body: "O primeiro single digital do grupo saiu à meia-noite de 27 de novembro, junto com o clipe.",
        reaction: [["narrator", "O clipe termina, e {n} aperta o play de novo antes de alguém pedir."], ["t", "Elas esperaram tanto por este dia. Parabéns pra elas!"]],
      },
      en: {
        headline: "BABYMONSTER debuts with “BATTER UP”",
        body: "The group's first digital single came out at midnight on November 27, together with its video.",
        reaction: [["narrator", "The video ends, and {n} presses play again before anyone can ask."], ["t", "They waited so long for this day. Congratulations to them!"]],
      },
    },
  },
  {
    id: "batter-up-24h", date: "2023-11-28", screen: "phone",
    source: "https://yg-life.com/archives/186031?lang=en", outlet: "YG Entertainment",
    text: {
      "pt-BR": {
        headline: "22,59 milhões em um dia",
        body: "A YG conta que o clipe de “BATTER UP” passou de 22,59 milhões de visualizações no YouTube nas primeiras 24 horas.",
        reaction: [["t", "Em UM dia? Eu demoro um dia pra escolher uma foto."], ["o", "Umas quatro dessas visualizações fui eu."]],
      },
      en: {
        headline: "22.59 million views in a day",
        body: "YG says the video for “BATTER UP” passed 22.59 million views on YouTube in its first 24 hours.",
        reaction: [["t", "In ONE day? It takes me a day to pick a photo."], ["o", "About four of those views were me."]],
      },
    },
  },
  {
    id: "batter-up-billboard", date: "2023-12-06", screen: "tv",
    source: "https://cms.yg-life.com/archives/186254?lang=en", outlet: "YG Entertainment",
    text: {
      "pt-BR": {
        headline: "“BATTER UP” entra na Billboard",
        body: "A música de estreia do BABYMONSTER aparece em 101º lugar na Global 200, a parada mundial da Billboard.",
        reaction: [["o", "Global quer dizer que conta o mundo inteiro, né?"], ["mentor", "O mundo inteiro. Na minha época, a gente comemorava quando tocava na cidade vizinha."]],
      },
      en: {
        headline: "“BATTER UP” enters Billboard",
        body: "BABYMONSTER's debut song appears at No. 101 on the Global 200, Billboard's worldwide chart.",
        reaction: [["o", "Global means it counts the whole world, right?"], ["mentor", "The whole world. In my day, we celebrated when they played us in the next town."]],
      },
    },
  },
  {
    id: "batter-up-100", date: "2023-12-15", screen: "phone",
    source: "https://cms.yg-life.com/archives/186398?lang=en", outlet: "YG Entertainment",
    also: "https://soompi.com/article/1631905wpp/",
    text: {
      "pt-BR": {
        headline: "“BATTER UP” chega a 100 milhões",
        body: "O clipe passou de 100 milhões de visualizações no YouTube na madrugada de 15 de dezembro, 18 dias depois da estreia.",
        reaction: [["narrator", "{n} escreve o número no quadro da cozinha e conta os zeros duas vezes."], ["t", "São oito. Oito zeros!"]],
      },
      en: {
        headline: "“BATTER UP” hits 100 million",
        body: "The video passed 100 million views on YouTube in the early hours of December 15, 18 days after its release.",
        reaction: [["narrator", "{n} writes the number on the kitchen board and counts the zeros twice."], ["t", "Eight. That's eight zeros!"]],
      },
    },
  },
  {
    id: "plan-2024", date: "2024-01-01", screen: "tv",
    source: "https://cms.yg-life.com/archives/186582?lang=en", outlet: "YG Entertainment",
    also: "https://www.soompi.com/article/1634498wpp/watch-yang-hyun-suk-shares-plans-for-babymonsters-next-single-1st-album-and-more",
    text: {
      "pt-BR": {
        headline: "Os planos do BABYMONSTER para 2024",
        body: "Em um vídeo publicado à meia-noite, a YG anuncia o single “Stuck In The Middle” para 1º de fevereiro e um mini álbum para abril.",
        reaction: [["mentor", "Uma música de cada vez, com data marcada. É assim que se planeja um ano."], ["t", "Fevereiro e abril. Já coloquei os dois no calendário da cozinha!"]],
      },
      en: {
        headline: "BABYMONSTER's plans for 2024",
        body: "In a video posted at midnight, YG announces the single “Stuck In The Middle” for February 1 and a mini album for April.",
        reaction: [["mentor", "One song at a time, each with its own date. That's how you plan a year."], ["t", "February and April. I've put both on the kitchen calendar!"]],
      },
    },
  },
  {
    // The number was reached at 11:23 p.m. KST on the 19th and told on the 20th.
    id: "batter-up-200", date: "2024-01-20", screen: "phone",
    source: "https://soompi.com/article/1638224wpp/babymonsters-batter-up-becomes-fastest-k-pop-group-debut-mv-to-hit-200-million-views", outlet: "Soompi",
    also: "https://view.asiae.co.kr/en/article/2024012115205010897",
    text: {
      "pt-BR": {
        headline: "“BATTER UP” chega a 200 milhões",
        body: "A YG conta que o clipe passou de 200 milhões de visualizações no YouTube às 23h23 do dia 19 de janeiro.",
        reaction: [["o", "Eles sabem até o minuto certo!"], ["t", "Eu também saberia. Eu ficaria olhando o número subir a noite toda."]],
      },
      en: {
        headline: "“BATTER UP” hits 200 million",
        body: "YG says the video passed 200 million views on YouTube at 11:23 p.m. on January 19.",
        reaction: [["o", "They even know the exact minute!"], ["t", "So would I. I'd stay up all night watching that number go up."]],
      },
    },
  },
  {
    // Only this: nothing about why there are new versions.
    id: "seven-versions", date: "2024-01-25", screen: "tv",
    // Checked on Soompi too (article 1639057wpp). The link shown to the player is the one with a neutral address.
    source: "https://entertainment.inquirer.net/?p=538642", outlet: "Inquirer",
    text: {
      "pt-BR": {
        headline: "Versões novas com as sete",
        body: "A YG anuncia que as sete integrantes do BABYMONSTER vão gravar versões novas de “BATTER UP” e “Stuck In The Middle”.",
        reaction: [["t", "Com as sete vozes! Eu quero ouvir as duas."], ["mentor", "Repare em quem canta cada verso. É um ótimo exercício."]],
      },
      en: {
        headline: "New versions with all seven",
        body: "YG announces that BABYMONSTER's seven members will record new versions of “BATTER UP” and “Stuck In The Middle.”",
        reaction: [["t", "With all seven voices! I want to hear both."], ["mentor", "Notice who sings each line. It's a great exercise."]],
      },
    },
  },
  {
    id: "stuck-in-the-middle", date: "2024-02-01", screen: "tv",
    source: "https://www.soompi.com/article/1640281wpp/watch-babymonster-returns-with-enchanting-mv-for-new-single-stuck-in-the-middle", outlet: "Soompi",
    text: {
      "pt-BR": {
        headline: "“Stuck In The Middle” está no ar",
        body: "O BABYMONSTER lança à meia-noite o seu segundo single, uma balada pop que destaca as vozes do grupo.",
        reaction: [["narrator", "Ninguém dança desta vez. {n} fecha os olhos e escuta até o fim."], ["o", "Primeiro uma música forte, depois uma balada. Elas sabem fazer as duas coisas."]],
      },
      en: {
        headline: "“Stuck In The Middle” is out",
        body: "At midnight BABYMONSTER releases its second single, a pop ballad that shows off the group's voices.",
        reaction: [["narrator", "Nobody dances this time. {n} closes her eyes and listens to the end."], ["o", "First a powerful song, then a ballad. They can do both."]],
      },
    },
  },
  {
    id: "mini-album-name", date: "2024-02-28", screen: "phone",
    source: "https://www.soompi.com/article/1645340wpp/babymonster-announces-1st-mini-album-babymons7er", outlet: "Soompi",
    text: {
      "pt-BR": {
        headline: "O mini álbum se chama “BABYMONS7ER”",
        body: "O primeiro mini álbum do BABYMONSTER ganha nome e data: sai em 1º de abril, à meia-noite.",
        reaction: [["t", "Tem um 7 no lugar do T! Demorei um minuto pra perceber."], ["o", "Eu li certo de primeira. Tá, foi de segunda."]],
      },
      en: {
        headline: "The mini album is “BABYMONS7ER”",
        body: "BABYMONSTER's first mini album has a name and a date: it comes out on April 1 at midnight.",
        reaction: [["t", "There's a 7 where the T should be! It took me a minute to see it."], ["o", "I got it the first time. Okay, the second time."]],
      },
    },
  },
  {
    id: "fan-meeting-tour", date: "2024-03-18", screen: "tv",
    source: "https://cms.yg-life.com/archives/187477?lang=en", outlet: "YG Entertainment",
    also: "https://yg-life.com/archives/187505?lang=en",
    hook: "Close to our own meeting with the fan club.",
    text: {
      "pt-BR": {
        headline: "A primeira turnê de encontros com fãs",
        body: "O BABYMONSTER anuncia encontros com os fãs em Tóquio, Jacarta, Singapura, Taipei e Bangkok.",
        reaction: [["t", "Cinco cidades! Imagina a mala."], ["mentor", "Encontro com fã é bom em qualquer tamanho. O segredo é olhar para as pessoas."]],
      },
      en: {
        headline: "The first fan meeting tour",
        body: "BABYMONSTER announces fan meetings in Tokyo, Jakarta, Singapore, Taipei and Bangkok.",
        reaction: [["t", "Five cities! Imagine the suitcase."], ["mentor", "Meeting fans is good at any size. The secret is to look at the people in front of you."]],
      },
    },
  },
  {
    id: "babymons7er", date: "2024-04-01", screen: "tv",
    source: "https://yg-life.com/archives/187834?lang=en", outlet: "YG Entertainment",
    also: "https://soompi.com/article/1652218wpp/watch-babymonster-is-back-with-all-7-members-in-fierce-mv-for-sheesh",
    hook: "Bridge to Fase 3.",
    text: {
      "pt-BR": {
        headline: "“BABYMONS7ER” está no ar",
        body: "O primeiro mini álbum do BABYMONSTER sai à meia-noite de 1º de abril. A música principal é “SHEESH”.",
        reaction: [["narrator", "No escritório, ninguém pula nenhuma faixa. {n} conta nos dedos qual foi a favorita e acaba usando todos."], ["o", "Um mini álbum inteiro. Deve dar um trabalho enorme. Eu quero esse trabalho."]],
      },
      en: {
        headline: "“BABYMONS7ER” is out",
        body: "BABYMONSTER's first mini album comes out at midnight on April 1. The title track is “SHEESH.”",
        reaction: [["narrator", "At the office nobody skips a track. {n} counts her favorites on her fingers and ends up using all of them."], ["o", "A whole mini album. It must be so much work. I want that work."]],
      },
    },
  },
];

export type NewsView = Omit<NewsItem, "text"> & NewsText;

/** All the news in one language, oldest first, with the names filled in. */
export function getBmNews(locale: Locale, vars: Partial<Record<"n" | "o", string>> = {}): NewsView[] {
  const fill = (s: string) => s.replaceAll("{n}", vars.n ?? "{n}").replaceAll("{o}", vars.o ?? "{o}");
  return BM_NEWS.map(({ text, ...item }) => ({
    ...item,
    ...text[locale],
    reaction: text[locale].reaction.map(([who, line]) => [who, fill(line)] as SceneLine),
  }));
}
