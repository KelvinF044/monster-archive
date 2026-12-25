import type { Locale } from "@/lib/i18n/config";

import type { Concept } from "../debut.ts";
import type { SongStyle } from "../stage/contract.ts";

/**
 * Fase 2, package 1: the debut songs, one for each concept and composer (5 x 3). All original.
 * The title is the same in every language. `lines`: what is on screen while each part is sung; the number of lines of
 * each part is fixed (it follows the music): opening 1, verse 2, rap 4, pre 1, chorus 3, bridge 2, killing 1.
 *
 * What they sing about: practice, home, nerve, each other and the first night. No love songs. Each language rhymes on
 * its own (rap in pairs, chorus with at least two lines); one is not a translation of the other. The killing line is
 * the one people quote, so it has to make sense alone.
 * Sizes: title up to 24 characters, mood 80, every line 42. Titles were searched on the web on 23 Dec 2026 (docs,
 * enredo-fase-2.md): search again before changing one.
 */
export type SingleSheet = {
  title: string; mood: string;
  lines: { opening: [string]; verse: [string, string]; rap: [string, string, string, string]; pre: [string]; chorus: [string, string, string]; bridge: [string, string]; killing: [string] };
};
type Words = Omit<SingleSheet, "title">;
type DebutSong = { title: string; pt: Words; en: Words };

const SONGS: Record<Concept, Record<SongStyle, DebutSong>> = {
  elegant: {
    ballad: {
      title: "Silver Button",
      pt: {
        mood: "Mãos geladas no camarim, e alguém que fecha o último botão por você.",
        lines: {
          opening: ["Minha mão treme no último botão."],
          verse: ["O corredor tem cheiro de verniz,", "e eu ensaio de novo o que eu já fiz."],
          rap: ["Casaco branco, gola no lugar,", "ninguém me vê contando até chegar.", "Um passo, outro, o chão não vai fugir,", "caí mil vezes pra não mais cair."],
          pre: ["Você fecha o que eu não sei fechar,"],
          chorus: ["botão de prata, perto do coração,", "fecha por mim, me empresta a tua mão,", "que eu levo a gente inteira na canção."],
          bridge: ["Se a luz apagar antes do fim,", "procura no escuro um brilho em mim."],
          killing: ["Eu tremo, mas em linha reta."],
        },
      },
      en: {
        mood: "Cold hands backstage, and somebody who does up your last button.",
        lines: {
          opening: ["My hands are shaking on the last button."],
          verse: ["Varnish and dust in the backstage air,", "I've been smiling at an empty chair."],
          rap: ["White coat, collar high, chin in line,", "counting my steps so the steps stay mine.", "Fell a thousand times on a practice floor,", "falling doesn't scare me anymore."],
          pre: ["You reach across and you pull it through,"],
          chorus: ["silver button, hold me together,", "one small moon in the stormy weather,", "fasten it once and it's fastened forever."],
          bridge: ["If the lights give out before the end,", "find the shine on the coat of a friend."],
          killing: ["I'm shaking. Look how straight I stand."],
        },
      },
    },
    dance: {
      title: "Curtsy",
      pt: {
        mood: "Salto fino, batida grossa e uma reverência que vira o passo.",
        lines: {
          opening: ["Boa noite. Com licença. Som."],
          verse: ["Salão vazio, lustre emprestado,", "meu tênis velho muito bem guardado."],
          rap: ["Um joelho dobra, o outro não cede,", "eu peço a pista e ninguém me impede.", "Prata no punho, gelo no olhar,", "caí na escada e aprendi a entrar."],
          pre: ["Abaixa a luz, que eu já vou subir,"],
          chorus: ["faz a curtsy, desce devagar,", "queixo pra cima na hora de voltar,", "uma por uma, até o chão rodar."],
          bridge: ["Ninguém guardou pra nós esse lugar,", "a gente varreu o palco pra chegar."],
          killing: ["Eu me curvo. Não me dobro."],
        },
      },
      en: {
        mood: "Thin heels, thick bass, and a bow that turns into the move.",
        lines: {
          opening: ["Good evening. Pardon me. Bass."],
          verse: ["Empty ballroom, borrowed chandelier,", "we swept this floor to be standing here."],
          rap: ["One knee bends and the other says no,", "manners up top and a riot below.", "Silver at the wrist and ice in the stare,", "learned to walk in by falling downstairs."],
          pre: ["Dim it a little, I'm coming through,"],
          chorus: ["curtsy, curtsy, low and slow,", "chin comes up and away we go,", "curtsy, curtsy, steal the show."],
          bridge: ["Nobody saved us a place in line,", "we drew a new one. It looks just fine."],
          killing: ["I bow. I don't bend."],
        },
      },
    },
    hiphop: {
      title: "Politely",
      pt: {
        mood: "Boas maneiras, grave pesado e um recado sem levantar a voz.",
        lines: {
          opening: ["Por gentileza, abaixe o seu volume."],
          verse: ["Servi o chá, puxei a cadeira,", "ouvi seu “não” a noite inteira."],
          rap: ["Valeu pela dica, eu anotei,", "guardei na gaveta e nunca mais achei.", "Eu falo baixinho, o grave fala mais,", "peço licença e deixo o medo pra trás."],
          pre: ["Com todo o respeito, olha pra cá:"],
          chorus: ["politely, politely, eu cheguei,", "bati na porta e depois eu entrei,", "limpei o pé no tapete que eu comprei."],
          bridge: ["Minha vó me ensinou a agradecer,", "e a não pedir desculpa por querer."],
          killing: ["Licença. Esse palco é meu. Obrigada."],
        },
      },
      en: {
        mood: "Good manners, heavy bass, and a message at indoor volume.",
        lines: {
          opening: ["Kindly turn yourself down."],
          verse: ["I poured the tea, I pulled out your chair,", "I heard you say no like I'd time to spare."],
          rap: ["Thanks for the tip, I wrote it in ink,", "folded it up and it fell down the sink.", "I speak very soft, let the low end shout,", "I let myself in and I let the fear out."],
          pre: ["With all due respect, eyes over here:"],
          chorus: ["politely, politely, I walked right in,", "wiped my shoes and I lifted my chin,", "said “good evening” and let it begin."],
          bridge: ["Grandma taught me to say thank you,", "not to say sorry for wanting to."],
          killing: ["Pardon me. That's my stage. Thank you."],
        },
      },
    },
  },
  rebel: {
    ballad: {
      title: "Scuff Marks",
      pt: {
        mood: "Riscos pretos no chão da sala, um para cada vez que não deu certo.",
        lines: {
          opening: ["Olha pro chão. Fui eu que escrevi."],
          verse: ["Cada risco é uma noite em que eu fiquei,", "cada curva torta é onde eu tropecei."],
          rap: ["Passaram cera, eu risquei de novo,", "borracha na tábua, fósforo no fogo.", "Disseram “cuidado”, eu disse “me deixa”,", "a sola tem história e não tem queixa."],
          pre: ["Não passa pano, deixa a luz bater,"],
          chorus: ["scuff marks de quem não quis correr,", "scuff marks de quem caiu pra aprender,", "lê o chão e você vai me ver."],
          bridge: ["Um dia outra menina vai pisar,", "e vai saber que dá pra continuar."],
          killing: ["Pergunta pro chão quem eu sou."],
        },
      },
      en: {
        mood: "Black streaks on the practice room floor, one for each time it went wrong.",
        lines: {
          opening: ["Look down. That's my handwriting."],
          verse: ["Every black streak is a night I stayed,", "every crooked curve is a turn I made."],
          rap: ["They waxed it Monday, I was back by ten,", "rubber on the wood, and I signed it again.", "They said “careful”, I said “not today”,", "some things shine when you scrape away."],
          pre: ["Don't mop it up, let the light through,"],
          chorus: ["scuff marks, scuff marks, read the floor,", "one for each “no” I danced through before,", "count them up and I'll give you one more."],
          bridge: ["Some girl will stand here after me,", "and follow the lines to where she'll be."],
          killing: ["Ask the floor who I am."],
        },
      },
    },
    dance: {
      title: "Past Eleven",
      pt: {
        mood: "A luz do dormitório apaga às onze. O resto, não.",
        lines: {
          opening: ["Onze e um. Quem tá acordada?"],
          verse: ["Tênis na mão, meia no corredor,", "ninguém respira perto do elevador."],
          rap: ["Regra na porta, letra de forma,", "a gente lê e a gente transforma.", "Apaga a luz, que eu acendo o pé,", "quem dorme agora não sabe o que é."],
          pre: ["Shh. Escuta o grave no chão:"],
          chorus: ["past eleven, ninguém vai dormir,", "a sala chama e eu tenho que ir,", "past eleven, deixa a rua ouvir."],
          bridge: ["Amanhã às oito eu tô no lugar,", "cara de sono e pé pra dançar."],
          killing: ["Apaga a luz. Eu continuo acesa."],
        },
      },
      en: {
        mood: "Dorm lights go out at eleven. Nothing else does.",
        lines: {
          opening: ["Eleven-oh-one. Who's awake?"],
          verse: ["Shoes in our hands, socks down the hall,", "laughing so hard we hold on to the wall."],
          rap: ["Rule on the door in capital letters,", "we read it twice and we know it better.", "Lights go out, I switch on my feet,", "the floor's been waiting to feel the beat."],
          pre: ["Shh. Can you feel it under the floor?"],
          chorus: ["Past eleven, nobody sleeps,", "that's a promise the whole house keeps,", "past eleven, the bassline creeps."],
          bridge: ["Eight in the morning I'm back on my mark,", "half of me yawning, all of me spark."],
          killing: ["Lights out. I'm still on."],
        },
      },
    },
    hiphop: {
      title: "Fuse Box",
      pt: {
        mood: "O prédio é velho, a luz reclama, e a gente aumenta mais um pouco.",
        lines: {
          opening: ["Caiu a luz? Fui eu."],
          verse: ["Fio remendado, parede descascada,", "a casa inteira numa só tomada."],
          rap: ["Liguei a caixa, piscou o corredor,", "a vizinha gritou: “aumenta, por favor!”", "Sete na sala, um só disjuntor,", "quem não faz barulho não sente calor."],
          pre: ["Conta comigo, vai cair no três:"],
          chorus: ["fuse box, fuse box, liga outra vez,", "eu não sei pedir, eu não sei “talvez”,", "no escuro eu valho por vinte e três."],
          bridge: ["Se faltar luz, eu canto no breu,", "se faltar som, eu te empresto o meu."],
          killing: ["Eu não uso tomada. Eu sou a tomada."],
        },
      },
      en: {
        mood: "Old building, grumpy wiring, and a volume knob that only goes up.",
        lines: {
          opening: ["Did the power go out? That was me."],
          verse: ["Tape on the wires, paint off the wall,", "one little outlet running it all."],
          rap: ["Plugged in a speaker, the hallway blinked,", "the neighbor yelled “louder! ...I think!”", "Seven in a room and a single breaker,", "I don't need a spark, I'm a thunder maker."],
          pre: ["Count it with me: three, two, one,"],
          chorus: ["fuse box, fuse box, look what we've done,", "whole block's dark and we're having fun,", "fuse box, fuse box, who needs the sun?"],
          bridge: ["If the lights go, I'll sing in the dark,", "if my voice goes, you be the spark."],
          killing: ["Don't plug me in. I'm the outlet."],
        },
      },
    },
  },
  colorful: {
    ballad: {
      title: "Leftover Confetti",
      pt: {
        mood: "A festa acabou, e ainda tem papel colorido em todos os bolsos.",
        lines: {
          opening: ["Tem papel azul no meu sapato."],
          verse: ["A festa foi embora, a vassoura ficou,", "varri a sala e um brilho escapou."],
          rap: ["Rosa no bolso, amarelo no cabelo,", "um no travesseiro, outro no gelo.", "A gente limpa e ele aparece,", "alegria gruda e ninguém esquece."],
          pre: ["Guarda um pedaço pra quando chover,"],
          chorus: ["que sobra confete, sobra você,", "sobra canção pra gente aprender,", "a festa acaba e a cor vai viver."],
          bridge: ["Se um dia a casa ficar maior,", "eu levo o menor, que é o melhor."],
          killing: ["Acabou. Por que ainda tá brilhando?"],
        },
      },
      en: {
        mood: "The party's over, and there's still colored paper in every pocket.",
        lines: {
          opening: ["There's blue paper stuck to my shoe."],
          verse: ["The party went home, the broom is here,", "I swept up the glitter, it reappeared."],
          rap: ["Pink in my pocket and gold in my hair,", "one in the teacup and one on the stair.", "Clean it all up and it finds its way back,", "joy never leaves, it learns to unpack."],
          pre: ["Save me a piece for a rainy day,"],
          chorus: ["leftover confetti, it won't go away,", "it says what I never know how to say,", "leftover confetti, it's here to stay."],
          bridge: ["If ever we move to a bigger place,", "I'll carry the smallest one, just in case."],
          killing: ["It's over. So why is it still shining?"],
        },
      },
    },
    dance: {
      title: "Odd Socks",
      pt: {
        mood: "Uma meia de cada cor, e todo mundo no mesmo passo.",
        lines: {
          opening: ["Uma rosa, uma azul. Vambora!"],
          verse: ["Abri a gaveta, nenhuma igual,", "calcei mesmo assim, virou carnaval."],
          rap: ["Bolinha num pé e listra no outro,", "a gente não combina nem um pouco.", "Mas quando toca, ninguém sai do trilho,", "sete sem par e o mesmo brilho."],
          pre: ["Pula, desliza, diz que sim:"],
          chorus: ["odd socks, odd socks, eu gosto assim,", "um pé no começo e o outro no fim,", "odd socks, odd socks, vem atrás de mim."],
          bridge: ["Perdi o par, ganhei vocês,", "me empresta a verde, é a minha vez."],
          killing: ["Combinar é pra cortina."],
        },
      },
      en: {
        mood: "One sock of each color, and everybody on the same step.",
        lines: {
          opening: ["One pink, one blue. Let's go!"],
          verse: ["Opened the drawer, not a match in sight,", "put them on anyway, left and right."],
          rap: ["Dots on one foot and stripes on the other,", "stole the green one from under the covers.", "We don't match, but we land on the beat,", "fourteen colors on fourteen feet."],
          pre: ["Slide to the kitchen, jump to the door,"],
          chorus: ["odd socks, odd socks, slip on the floor,", "we lost a pair and found plenty more,", "odd socks, odd socks, what's matching for?"],
          bridge: ["I lost the twin and I found you guys,", "toes in a row like a box of fries."],
          killing: ["Matching is for curtains."],
        },
      },
    },
    hiphop: {
      title: "Extra Sprinkles",
      pt: {
        mood: "Um pedido simples na padaria, que não consegue continuar simples.",
        lines: {
          opening: ["Moça, põe só mais um pouquinho."],
          verse: ["Granulado em cima, granulado no chão,", "a padaria abre e a gente no balcão."],
          rap: ["Rima com recheio, sem miséria,", "eu conto piada e a batida é séria.", "Me pediram menos, eu trouxe a bandeja,", "põe cor no som até que a rua veja."],
          pre: ["Já deu ou quer mais? Eu quero mais!"],
          chorus: ["Extra sprinkles, nunca é demais,", "rosa na frente e amarelo atrás,", "extra sprinkles, e mais, e mais!"],
          bridge: ["Se o dia vier sem gosto de nada,", "abre o meu verso: tem cor na calçada."],
          killing: ["Simples? Não temos. Acabou."],
        },
      },
      en: {
        mood: "A very simple order at the bakery that can't manage to stay simple.",
        lines: {
          opening: ["Miss? Just a tiny bit more."],
          verse: ["Sprinkles on the icing, some up my sleeve,", "bakery's closing and we won't leave."],
          rap: ["Rhymes with a filling, baked on the spot,", "asked for a little, I brought the lot.", "You like it plain? That's perfectly fine,", "you keep your plate and I'll color mine."],
          pre: ["Is that enough? I don't think so!"],
          chorus: ["Extra sprinkles, head to toe,", "pink in the front and a blue back row,", "extra sprinkles, watch it snow."],
          bridge: ["If the day comes out of the oven gray,", "crack my verse open, throw some its way."],
          killing: ["Plain? Sorry. We're all out."],
        },
      },
    },
  },
  retro: {
    ballad: {
      title: "Kitchen Tape",
      pt: {
        mood: "Uma fita com o barulho de casa, gasta de tanto voltar.",
        lines: {
          opening: ["Aperta o botão. Ouve a cozinha."],
          verse: ["Tem barulho de chuva e de panela,", "tem a minha rua inteira na janela."],
          rap: ["Lado A, minha mãe cantando errado,", "lado B, o meu choro disfarçado.", "Roda a caneta dentro do furinho,", "eu volto a fita e encurto o caminho."],
          pre: ["Quando a saudade aperta o play,"],
          chorus: ["kitchen tape, e eu já cheguei", "na mesma mesa em que eu comecei,", "kitchen tape, eu nunca deixei."],
          bridge: ["Se a fita gastar de tanto voltar,", "eu sei de cor, eu posso cantar."],
          killing: ["Volta um pouco. Eu tô chegando."],
        },
      },
      en: {
        mood: "A tape with the sounds of home, worn out from all the rewinding.",
        lines: {
          opening: ["Press the button. Hear the kitchen."],
          verse: ["Rain on the window and lids on the pans,", "Mom keeping time, a spoon in her hands."],
          rap: ["Side A, she's singing it half out of tune,", "side B, it's me saying “see you soon.”", "Pencil in the reel, I'm winding it slow,", "the road gets shorter the further I go."],
          pre: ["When I miss it, it plays on its own,"],
          chorus: ["kitchen tape, kitchen tape, roll me home,", "back to the chair by the telephone,", "kitchen tape, and I'm never alone."],
          bridge: ["And if the tape wears thin one day,", "I know it by heart. I'll sing it that way."],
          killing: ["Go back a little. I'm almost there."],
        },
      },
    },
    dance: {
      title: "Roller Rink Rules",
      pt: {
        mood: "Cinco regras, sete pares de patins e nenhum freio.",
        lines: {
          opening: ["Regra número um: cair sorrindo."],
          verse: ["Globo de espelho, jaqueta laranja,", "patins alugado, cadarço de franja."],
          rap: ["Regra dois: dá a mão a quem vier,", "regra três: gira enquanto der,", "regra quatro: tombo vira show,", "a cinco eu esqueci, a pista chamou."],
          pre: ["Segura a curva, acende o neon,"],
          chorus: ["roller rink rules, desliza no tom,", "joelho ralado nunca foi tão bom,", "roller rink rules, aumenta esse som."],
          bridge: ["Meia-noite a pista vai fechar,", "mais uma volta, só pra não parar."],
          killing: ["Freio? Que freio?"],
        },
      },
      en: {
        mood: "Five rules, seven pairs of skates and no brakes whatsoever.",
        lines: {
          opening: ["Rule number one: fall down smiling."],
          verse: ["Mirror ball moon and a burgundy sleeve,", "rented skates and no plans to leave."],
          rap: ["Rule two: grab the next hand you see,", "rule three: spin and get dizzy with me,", "rule four: a fall is a part of the show,", "rule five, I forgot it. Go, go, go."],
          pre: ["Hold the corner, here comes the light,"],
          chorus: ["roller rink rules, we roll all night,", "a scrape on the knee and I feel all right,", "roller rink rules, now lean to the right."],
          bridge: ["They close at midnight, they always do,", "one last lap till the lap makes two."],
          killing: ["Brakes? What brakes?"],
        },
      },
    },
    hiphop: {
      title: "Boombox Breakfast",
      pt: {
        mood: "Seis da manhã, rádio no ombro e pão quente na outra mão.",
        lines: {
          opening: ["Bom dia, prédio. Desculpa, prédio."],
          verse: ["Caixa no ombro, chinelo no pé,", "a escada inteira com cheiro de café."],
          rap: ["Pão na chapa, rima na chapa também,", "um ovo pra mim e outro pra quem vem.", "Antena torta, pilha no final,", "mesmo chiando eu pego o sinal."],
          pre: ["Abre a janela, que eu tô chegando,"],
          chorus: ["boombox breakfast, o sol acordando,", "até a vizinha tá cantarolando,", "boombox breakfast, vai esquentando."],
          bridge: ["Quem ensaia cedo vê o céu se abrir,", "laranja e vinho, bom de vestir."],
          killing: ["Primeiro o pão. Depois o mundo."],
        },
      },
      en: {
        mood: "Six a.m., a radio on one shoulder and warm bread in the other hand.",
        lines: {
          opening: ["Good morning, building. Sorry, building."],
          verse: ["Box on my shoulder and slides on my feet,", "butter and bass coming up from the street."],
          rap: ["Toast on the griddle, rhymes on the side,", "one egg for me, one for who's outside.", "Antenna's bent and the batteries low,", "still picking up every station I know."],
          pre: ["Open your window, I'm on my way up,"],
          chorus: ["boombox breakfast, fill up my cup,", "even the neighbors are turning it up,", "boombox breakfast, get up, get up."],
          bridge: ["Practice at dawn and you catch the sky,", "orange and burgundy, hung out to dry."],
          killing: ["First the bread. Then the world."],
        },
      },
    },
  },
  dreamy: {
    ballad: {
      title: "Thirty-Two Stairs",
      pt: {
        mood: "A escada do prédio, de olhos quase fechados, até o último degrau.",
        lines: {
          opening: ["Um. Dois. Três. Falta tão pouco."],
          verse: ["No degrau dezesseis eu respiro,", "a janela guarda o meu suspiro."],
          rap: ["Subi chorando, desci correndo,", "cada degrau foi me conhecendo.", "Sei qual que range, sei qual é frio,", "sei qual responde quando eu desafio."],
          pre: ["Se eu me perder, eu conto outra vez:"],
          chorus: ["trinta e dois, sem pressa e sem certeza,", "trinta e dois, e o céu em cima da mesa,", "sobe comigo, a luz ficou acesa."],
          bridge: ["Se um dia eu morar num arranha-céu,", "vou desenhar esta escada no papel."],
          killing: ["Trinta e três. Eu tô voando."],
        },
      },
      en: {
        mood: "The building's staircase, eyes half closed, all the way to the top.",
        lines: {
          opening: ["One. Two. Three. Nearly there."],
          verse: ["On stair sixteen I stop for breath,", "the window still holds what light is left."],
          rap: ["Went up crying and came down loud,", "every stair knows me, every one's proud.", "I know which creaks, I know which is cold,", "I know which one has my secrets to hold."],
          pre: ["And if I get lost, I just count again:"],
          chorus: ["thirty-two stairs to the top of the night,", "thirty-two stars, every one my height,", "come up with me, they left on the light."],
          bridge: ["If I ever live where the towers are,", "I'll draw the stairs that got me this far."],
          killing: ["Thirty-three. I'm flying."],
        },
      },
    },
    dance: {
      title: "Sleepwalk Parade",
      pt: {
        mood: "A rua inteira de pijama, dançando sem acordar.",
        lines: {
          opening: ["Fecha o olho. Vem comigo."],
          verse: ["Saí de pijama, a lua saiu também,", "atrás de mim já tem mais de cem."],
          rap: ["Um pé na nuvem, outro na calçada,", "a cidade inteira desacordada.", "Coberta no ombro virou bandeira,", "a gente marcha a noite inteira."],
          pre: ["Não me acorda, que eu sei o lugar:"],
          chorus: ["sleepwalk parade, vem sonhar,", "sleepwalk parade, sem tropeçar,", "de olho fechado eu sei te achar."],
          bridge: ["Quando a manhã bater no meu pé,", "eu volto e te conto como é que é."],
          killing: ["Shh. Eu danço melhor dormindo."],
        },
      },
      en: {
        mood: "The whole street in pajamas, dancing, and nobody waking up.",
        lines: {
          opening: ["Close your eyes. Follow me."],
          verse: ["I left in my slippers, the moon came too,", "one became ten, and then came you."],
          rap: ["One foot on a cloud and one on the street,", "the city is snoring in time with the beat.", "Pillow for a drum and a sheet for a flag,", "a dream in my pocket, a star in my bag."],
          pre: ["Don't wake me up, I know where to go,"],
          chorus: ["sleepwalk parade, follow the glow,", "sleepwalk parade, on tippy-toe,", "eyes closed tight and I still know."],
          bridge: ["When morning lands on the tip of my nose,", "I'll tell you where everyone goes."],
          killing: ["Shh. I dance better asleep."],
        },
      },
    },
    hiphop: {
      title: "Cloud Rent",
      pt: {
        mood: "Morar num sonho sai caro. A gente paga em ensaio.",
        lines: {
          opening: ["Dia primeiro. Chegou a conta do céu."],
          verse: ["Aluguei uma nuvem sem elevador,", "vista pra lua, chuva no corredor."],
          rap: ["Pago em suor, pago em refrão,", "pago adiantado, com o pé no chão.", "Disseram “acorda”, eu disse “depois”,", "sonho dividido rende por dois."],
          pre: ["Quanto é que custa? Eu pago, eu vou,"],
          chorus: ["cloud rent, cloud rent, meu nome ficou", "escrito na porta que o vento soprou,", "cloud rent, cloud rent, ninguém acordou."],
          bridge: ["Se um dia a nuvem virar temporal,", "a gente dança descalça no quintal."],
          killing: ["Eu não caí do céu. Eu moro lá."],
        },
      },
      en: {
        mood: "Living in a dream isn't cheap. We pay in practice.",
        lines: {
          opening: ["It's the first. The sky sent a bill."],
          verse: ["Leasing a cloud with a leak in the wall,", "moon in the window, no doorbell at all."],
          rap: ["I pay it in sweat and I pay it in song,", "pay it up front and I pay all night long.", "They said “wake up”, I said “not yet”,", "I've got six roommates and zero regret."],
          pre: ["What does it cost? I'm counting it out:"],
          chorus: ["cloud rent, cloud rent, let me move in,", "boots full of stars and rain on my chin,", "cloud rent, cloud rent, roof made of tin."],
          bridge: ["And if my cloud turns into a storm,", "we'll dance in the yard until it's warm."],
          killing: ["I didn't fall from the sky. I live there."],
        },
      },
    },
  },
};

export function singleSheet(locale: Locale, concept: Concept, style: SongStyle): SingleSheet {
  const { title, pt, en } = SONGS[concept][style];
  return { title, ...(locale === "pt-BR" ? pt : en) };
}
