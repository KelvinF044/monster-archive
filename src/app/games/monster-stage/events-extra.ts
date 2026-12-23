import type { Beat } from "./events-copy";
import type { Phase0EventId } from "./phase0";

/**
 * Extra follow-up scenes, so repeated events don't always end with the same lines.
 * Each choice has 4 extra versions here (the 5th is the original in events-copy.ts).
 * "{n}" is the trainee in the event and "{o}" the second one.
 */
type V = Beat[];
type Extra = Partial<Record<Phase0EventId, [V[], V[]]>>;

export const EXTRA_PT: Extra = {
  homesick: [
    [
      [["narrator", "{n} faz uma chamada de vídeo com a avó, que mostra o cachorro da família para a câmera."], ["t", "Ele ainda lembra de mim! Tá bom, agora eu consigo continuar."]],
      [["t", "Minha irmã mandou um vídeo da escola dela. Ela disse pra todo mundo que eu vou ser idol."], ["mentor", "Então vamos fazer ela ter razão. Descansa hoje."]],
      [["narrator", "{n} passa a tarde cozinhando a receita de sopa da mãe na copa da agência."], ["t", "Ficou quase igual. Quase. Mas o cheiro já é de casa."]],
      [["t", "Meu pai chorou mais do que eu no telefone. Acho que ele sente mais saudade que eu."], ["narrator", "{n} volta para o quarto mais leve, abraçada numa foto da família."], ["mentor", "Às vezes quem precisa de colo é a família."]],
    ],
    [
      [["mentor", "Saudade passa mais rápido com a cabeça ocupada. Vamos repassar a coreografia."], ["narrator", "{n} concorda, mas olha para o celular entre uma música e outra."]],
      [["t", "Eu prometi pra minha mãe que ia aguentar firme. Então eu aguento."], ["narrator", "Ela treina em silêncio. O professor percebe e pega leve na correção."]],
      [["narrator", "{n} escreve uma carta para casa no intervalo e volta para a sala de olhos vermelhos."], ["t", "Pronto. Agora é treino."]],
      [["t", "Se eu parar agora, vou ficar pensando nisso o dia todo."], ["mentor", "Tudo bem. Mas no domingo você liga para casa, combinado?"], ["t", "Combinado."]],
    ],
  ],
  solo: [
    [
      [["t", "Eu ensaiei essa parte a semana inteira. Obrigada por confiar em mim!"], ["o", "Parabéns... de verdade. Mas a próxima é minha."]],
      [["narrator", "{o} sai da sala sem dizer nada. Meia hora depois, ouve-se ela cantando sozinha no corredor."], ["mentor", "Rivalidade saudável. Mas não deixe a {o} se sentir esquecida."]],
      [["o", "Tá bom. Ela canta melhor essa parte mesmo."], ["t", "Ei, você me ajuda com o agudo? Você é melhor nisso que eu."], ["narrator", "{o} dá um meio sorriso. Talvez nem tudo esteja perdido."]],
      [["t", "Eu vou fazer essa parte ficar inesquecível!"], ["o", "Só não esquece a letra no meio."], ["narrator", "As outras riem. O clima melhora um pouco, mas {o} ainda está chateada."]],
    ],
    [
      [["narrator", "O teste vira um mini show. As outras trainees fazem torcida dos dois lados."], ["t", "Eu tô morta... mas foi divertido."], ["o", "Empate técnico. Aceito revanche."]],
      [["mentor", "Cada uma canta a parte do seu jeito. Quero ver quem entende a música."], ["narrator", "{n} e {o} ensaiam até a garganta arranhar."]],
      [["o", "Sabe o que é engraçado? Treinando contra você eu aprendi um jeito novo de respirar."], ["t", "Eu também! Você vai ter que me ensinar o seu."]],
      [["narrator", "O resultado fica tão apertado que o professor decide dividir a parte entre as duas."], ["t", "Metade cada uma? ...Justo."], ["o", "Mas a minha metade é a do agudo!"]],
    ],
  ],
  cover: [
    [
      [["narrator", "A gravação leva a tarde toda. {n} refaz a mesma nota quinze vezes."], ["t", "Ficou do jeito que eu imaginei! Valeu a pena cada tentativa."]],
      [["narrator", "No dia seguinte, uma conta de fãs de K-pop compartilha o vídeo de {n}."], ["t", "Gente, uma conta grande repostou! Eu tô tremendo!"], ["mentor", "Bom. Agora as pessoas vão querer saber quem ela é."]],
      [["t", "Eu chamei as outras para fazer o coro no final. Ficou tão fofo!"], ["narrator", "O vídeo termina com todas rindo de um erro na última nota. Os comentários adoram."]],
      [["narrator", "O estúdio alugado é minúsculo, mas o som fica bonito."], ["t", "Um dia eu vou gravar aqui uma música nossa. Escreve o que eu tô falando."]],
    ],
    [
      [["mentor", "Quando você estiver pronta, a gente grava direito, com estúdio bom."], ["t", "...Tá bom. Vou guardar a ideia."], ["narrator", "{n} aproveita a tarde livre para dormir, mas acorda emburrada."]],
      [["t", "Eu já tinha até escolhido a roupa..."], ["narrator", "{n} pendura a roupa de volta no armário e deita no sofá da sala de descanso."]],
      [["narrator", "{n} canta a música no chuveiro mesmo, alto o bastante para o prédio todo ouvir."], ["mentor", "Bom, de graça ela gravou. Só não teve câmera."]],
      [["t", "Tudo bem, eu entendo que o dinheiro tá curto."], ["narrator", "Ela não reclama, mas passa o jantar calada."]],
    ],
  ],
  cold: [
    [
      [["narrator", "A Han Seol prepara um chá de mel com limão e deixa na porta do quarto de {n}."], ["t", "Eu vou ficar boa rapidinho, prometo!"]],
      [["narrator", "Na sala de espera, {n} cochila com a cabeça no ombro da Han Seol."], ["mentor", "Às vezes eu esqueço que elas ainda são tão novas."]],
      [["t", "O médico disse que foi cansaço. Acho que eu exagerei essa semana."], ["mentor", "Então a lição de hoje é essa: corpo também precisa de treino de descanso."]],
      [["narrator", "As outras trainees deixam bilhetinhos de 'melhoras' grudados na porta do quarto."], ["t", "Gente... vocês são demais."]],
    ],
    [
      [["narrator", "{n} treina de máscara e com um cachecol enrolado no pescoço."], ["t", "Viu? Nem atrapalhou! *atchim*"], ["mentor", "Atrapalhou sim. Mas eu admiro a teimosia."]],
      [["t", "Se eu faltar, vou ficar atrás das outras."], ["narrator", "No fim do dia ela está com febre baixa, mas acertou a coreografia nova."]],
      [["narrator", "O professor manda {n} só marcar os passos, sem cantar."], ["t", "Pelo menos eu não perdi a aula."]],
      [["t", "Eu tô bem, eu tô bem..."], ["narrator", "Ela repete isso até cair sentada no chão da sala no último ensaio."], ["mentor", "Amanhã ela descansa, nem que eu tranque a porta."]],
    ],
  ],
  birthday: [
    [
      [["narrator", "As trainees fazem um cartaz gigante com fotos de {n} desde o primeiro dia na agência."], ["t", "Quem tirou essa foto minha dormindo?!"], ["narrator", "A festa vai até tarde, com muita risada."]],
      [["narrator", "A Han Seol aparece com um bolo de três andares e uma coroa de papel."], ["t", "Eu tô me sentindo uma princesa! Uma princesa muito cansada amanhã."]],
      [["narrator", "Karaokê, pizza e uma coreografia surpresa ensaiada escondido pelas outras."], ["t", "Vocês ensaiaram isso sem eu saber?! Quando?!"]],
      [["t", "No ano passado eu passei o aniversário sozinha num quarto de pensão. Esse ano tenho vocês."], ["narrator", "Alguém começa a chorar, e logo todas estão chorando e rindo."], ["mentor", "Amanhã o treino começa mais tarde. Só amanhã."]],
    ],
    [
      [["narrator", "Um cupcake com uma vela só, entregue pela Han Seol no fim do treino."], ["t", "É o melhor cupcake da minha vida. Sério."]],
      [["narrator", "{n} ganha um bolinho e um cartão assinado pela equipe toda."], ["t", "Vou guardar esse cartão pra sempre."], ["narrator", "No corredor, as outras comentam baixinho que queriam uma festa."]],
      [["t", "Não precisava de festa. Eu só queria que alguém lembrasse."], ["mentor", "Aqui ninguém esquece de ninguém."]],
      [["narrator", "O bolinho é dividido em oito pedacinhos minúsculos para todo mundo provar."], ["t", "Cada uma ganhou uma mordida! Mas é a intenção que conta, né?"]],
    ],
  ],
  scout: [
    [
      [["narrator", "O fotógrafo pede para {n} pular, girar e rir ao mesmo tempo. Ela acerta na terceira tentativa."], ["t", "Eu nunca pulei tanto na vida. Nem no treino de dança!"]],
      [["t", "Eles me deram um café gelado e me chamaram de 'modelo'. MODELO!"], ["mentor", "Aproveita, mas não esquece de alongar. Amanhã tem aula."]],
      [["narrator", "As fotos saem numa revista pequena de moda jovem. {n} compra cinco exemplares."], ["t", "Um pra mim, um pra minha mãe e três pra emoldurar."]],
      [["narrator", "O produtor deixa um cartão: 'Me liga quando ela estrear.'"], ["mentor", "Guarda bem esse cartão. Contato bom vale ouro."]],
    ],
    [
      [["t", "Tá, foco. Foco. Mas foi legal alguém me notar."], ["narrator", "{n} volta para a sala de treino e dá o melhor ensaio da semana."]],
      [["mentor", "Quando você estrear, vai ter fotógrafo fazendo fila. Pode confiar."], ["t", "Vou cobrar essa promessa!"]],
      [["narrator", "{n} conta para as outras no almoço. Todas ficam empolgadas, menos ela, que só suspira."]],
      [["t", "Pelo menos eu dormi a noite inteira hoje."], ["narrator", "Descansada, ela rende bem no treino. Mas olha o cartão do produtor mais de uma vez."]],
    ],
  ],
  lateNight: [
    [
      [["mentor", "Você está melhorando muito. Mas me promete que amanhã dorme cedo?"], ["t", "Prometo! ...Depois de mais uma vez."]],
      [["narrator", "Você se senta num canto para assistir. {n} acerta o passo e dá um gritinho de felicidade."], ["t", "Você viu? VIU?!"]],
      [["t", "Eu tava com vergonha de errar na frente das outras. Aqui sozinha eu posso errar à vontade."], ["mentor", "Errar faz parte. Mas você não precisa se esconder para isso."]],
      [["narrator", "Às três da manhã, as luzes da sala de dança ainda estão acesas."], ["t", "Só mais uma música! A última, juro!"]],
    ],
    [
      [["t", "Mas eu tô sem sono!"], ["mentor", "Deita, fecha o olho e repassa a coreografia na cabeça. Funciona."], ["narrator", "Dez minutos depois, {n} está dormindo."]],
      [["narrator", "{n} sobe a escada devagar, contando os passos da coreografia baixinho."], ["t", "Tá bom, tá bom... boa noite."]],
      [["mentor", "Treino bom é treino descansado. Amanhã eu fico com você depois da aula."], ["t", "Sério? Então eu vou dormir agora mesmo!"]],
      [["t", "Eu só queria alcançar as outras..."], ["mentor", "Você vai alcançar. Mas não às duas da manhã."], ["narrator", "{n} apaga a luz, meio contrariada."]],
    ],
  ],
  chicken: [
    [
      [["narrator", "Você pede mais uma caixa de frango com molho apimentado. As trainees comemoram baixinho."], ["t", "Essa é a melhor agência do mundo!"]],
      [["t", "Só hoje, tá? Amanhã a gente volta pro horário da casa."], ["narrator", "Ninguém acredita nela. Nem ela mesma."]],
      [["narrator", "A noite vira uma conversa sobre sonhos, palcos e qual idol cada uma admira."], ["mentor", "Às vezes uma caixa de frango une mais que um mês de treino."]],
      [["narrator", "{n} ensina todas a comer frango com hashis sem sujar os dedos."], ["t", "Viu? Técnica de profissional!"]],
    ],
    [
      [["mentor", "Vocês sabem que a regra é pra vocês dormirem direito, não é castigo, né?"], ["t", "A gente sabe... mas tava tão cheiroso."]],
      [["narrator", "Na manhã seguinte, a Han Seol traz frutas cortadas para o café de todas."], ["t", "Tá, isso aqui é gostoso também. Um pouco."]],
      [["t", "Quem teve a ideia foi... todo mundo, na verdade."], ["narrator", "O frango vai para os seguranças do prédio, que agradecem muito."]],
      [["narrator", "As trainees vão dormir mais cedo e acordam cheias de energia."], ["mentor", "Amanhã eu deixo um lanche da noite na geladeira. Ninguém treina bem com fome."]],
    ],
  ],
  fanLetter: [
    [
      [["narrator", "A carta fala de como o vídeo de {n} ajudou alguém numa semana difícil."], ["t", "Eu ajudei alguém? Eu?"], ["mentor", "É para isso que a gente faz tudo isso."]],
      [["t", "A fã desenhou eu de idol, com roupa de palco e tudo!"], ["narrator", "O desenho ganha um lugar de honra ao lado do espelho."]],
      [["narrator", "{n} lê a carta em voz alta para as outras. Todas ficam com os olhos brilhando."], ["t", "Um dia todas vocês vão ter um mural cheio de cartas."]],
      [["t", "Ela escreveu 'você vai conseguir'. Vou ler isso antes de toda avaliação."], ["narrator", "{n} guarda a carta dentro da capa do caderno de letras."]],
    ],
    [
      [["narrator", "{n} posta uma foto segurando a carta com um coração desenhado na mão."], ["t", "Já tem gente comentando que quer mandar carta também!"]],
      [["t", "Eu respondi com um vídeo cantando um trecho da música favorita dela."], ["narrator", "O vídeo é compartilhado pela fã e alcança muita gente. {n} dorme tarde respondendo comentários."]],
      [["narrator", "{n} escreve uma resposta à mão, tira foto e publica nas redes da agência."], ["mentor", "Carinho chama carinho. Mas não esquece que amanhã tem aula cedo."]],
      [["t", "Eu fiquei até as duas respondendo... valeu cada minuto."], ["narrator", "Na manhã seguinte, ela boceja o treino todo, mas não para de sorrir."]],
    ],
  ],
};

export const EXTRA_EN: Extra = {
  homesick: [
    [
      [["narrator", "{n} video-calls her grandma, who holds the family dog up to the camera."], ["t", "He still remembers me! Okay, now I can keep going."]],
      [["t", "My sister sent a video from school. She told everyone I'm going to be an idol."], ["mentor", "Then let's prove her right. Rest today."]],
      [["narrator", "{n} spends the afternoon cooking her mom's soup recipe in the agency kitchen."], ["t", "It's almost the same. Almost. But it already smells like home."]],
      [["t", "My dad cried more than me on the phone. I think he misses me more than I miss him."], ["narrator", "{n} goes back to her room lighter, hugging a family photo."], ["mentor", "Sometimes it's the family who needs the hug."]],
    ],
    [
      [["mentor", "Missing home passes faster with a busy head. Let's run the choreography."], ["narrator", "{n} nods, but checks her phone between songs."]],
      [["t", "I promised my mom I'd hang in there. So I will."], ["narrator", "She trains in silence. The teacher notices and goes easy on the corrections."]],
      [["narrator", "{n} writes a letter home during the break and comes back with red eyes."], ["t", "Done. Now it's practice time."]],
      [["t", "If I stop now, I'll think about it all day."], ["mentor", "Fine. But on Sunday you call home, deal?"], ["t", "Deal."]],
    ],
  ],
  solo: [
    [
      [["t", "I practiced this part all week. Thank you for trusting me!"], ["o", "Congrats... really. But the next one is mine."]],
      [["narrator", "{o} leaves the room without a word. Half an hour later, she can be heard singing alone in the hallway."], ["mentor", "Healthy rivalry. But don't let {o} feel forgotten."]],
      [["o", "Fine. She does sing that part better."], ["t", "Hey, will you help me with the high note? You're better at it than me."], ["narrator", "{o} half-smiles. Maybe not everything is lost."]],
      [["t", "I'm going to make this part unforgettable!"], ["o", "Just don't forget the lyrics halfway."], ["narrator", "The others laugh. The mood gets a little better, but {o} is still upset."]],
    ],
    [
      [["narrator", "The test turns into a mini show. The other trainees cheer for both sides."], ["t", "I'm dead... but that was fun."], ["o", "Technical tie. I want a rematch."]],
      [["mentor", "Each of you sings it your own way. I want to see who understands the song."], ["narrator", "{n} and {o} rehearse until their throats are scratchy."]],
      [["o", "Funny thing: training against you, I learned a new way to breathe."], ["t", "Me too! You'll have to teach me yours."]],
      [["narrator", "It's so close that the teacher splits the part between the two."], ["t", "Half each? ...Fair."], ["o", "But my half has the high note!"]],
    ],
  ],
  cover: [
    [
      [["narrator", "Recording takes all afternoon. {n} redoes the same note fifteen times."], ["t", "It came out just like I imagined! Every take was worth it."]],
      [["narrator", "The next day, a K-pop fan account shares {n}'s video."], ["t", "A big account reposted it! I'm shaking!"], ["mentor", "Good. Now people will want to know who she is."]],
      [["t", "I asked the others to sing backup at the end. It's so cute!"], ["narrator", "The video ends with everyone laughing at a mistake on the last note. The comments love it."]],
      [["narrator", "The rented studio is tiny, but the sound is beautiful."], ["t", "One day I'll record our own song here. Mark my words."]],
    ],
    [
      [["mentor", "When you're ready, we'll record it properly, in a good studio."], ["t", "...Okay. I'll save the idea."], ["narrator", "{n} naps through her free afternoon but wakes up sulking."]],
      [["t", "I had even picked my outfit..."], ["narrator", "{n} hangs the outfit back in the closet and lies down on the lounge couch."]],
      [["narrator", "{n} sings the song in the shower anyway, loud enough for the whole building to hear."], ["mentor", "Well, she recorded it for free. Just without a camera."]],
      [["t", "It's okay, I get that money is tight."], ["narrator", "She doesn't complain, but she's quiet all through dinner."]],
    ],
  ],
  cold: [
    [
      [["narrator", "Han Seol makes honey-lemon tea and leaves it at {n}'s door."], ["t", "I'll get better super fast, I promise!"]],
      [["narrator", "In the waiting room, {n} dozes off on Han Seol's shoulder."], ["mentor", "Sometimes I forget how young they still are."]],
      [["t", "The doctor said it's exhaustion. I think I overdid it this week."], ["mentor", "Then that's today's lesson: the body needs rest practice too."]],
      [["narrator", "The other trainees stick little 'get well' notes on her door."], ["t", "You guys... you're the best."]],
    ],
    [
      [["narrator", "{n} trains in a mask with a scarf wrapped around her neck."], ["t", "See? Didn't slow me down! *achoo*"], ["mentor", "It did. But I admire the stubbornness."]],
      [["t", "If I skip, I'll fall behind the others."], ["narrator", "By the end of the day she has a mild fever, but she nailed the new choreography."]],
      [["narrator", "The teacher tells {n} to just mark the steps, no singing."], ["t", "At least I didn't miss the class."]],
      [["t", "I'm fine, I'm fine..."], ["narrator", "She keeps saying it until she sits down on the floor during the last run."], ["mentor", "Tomorrow she rests, even if I have to lock the door."]],
    ],
  ],
  birthday: [
    [
      [["narrator", "The trainees make a giant poster with photos of {n} since her first day at the agency."], ["t", "Who took this picture of me sleeping?!"], ["narrator", "The party goes on late, full of laughter."]],
      [["narrator", "Han Seol shows up with a three-tier cake and a paper crown."], ["t", "I feel like a princess! A very tired princess tomorrow."]],
      [["narrator", "Karaoke, pizza and a surprise dance the others rehearsed in secret."], ["t", "You rehearsed this without me knowing?! When?!"]],
      [["t", "Last year I spent my birthday alone in a boarding room. This year I have you."], ["narrator", "Someone starts crying, and soon they're all crying and laughing."], ["mentor", "Practice starts later tomorrow. Just tomorrow."]],
    ],
    [
      [["narrator", "A cupcake with a single candle, handed over by Han Seol after practice."], ["t", "Best cupcake of my life. Seriously."]],
      [["narrator", "{n} gets a little cake and a card signed by the whole staff."], ["t", "I'll keep this card forever."], ["narrator", "In the hallway, the others whisper that they wanted a party."]],
      [["t", "I didn't need a party. I just wanted someone to remember."], ["mentor", "Nobody here forgets anybody."]],
      [["narrator", "The little cake is cut into tiny pieces so everyone gets a taste."], ["t", "One bite each! But it's the thought that counts, right?"]],
    ],
  ],
  scout: [
    [
      [["narrator", "The photographer asks {n} to jump, spin and laugh at the same time. She nails it on the third try."], ["t", "I've never jumped so much in my life. Not even in dance class!"]],
      [["t", "They gave me an iced coffee and called me 'model'. MODEL!"], ["mentor", "Enjoy it, but stretch. Class tomorrow."]],
      [["narrator", "The photos run in a small youth fashion magazine. {n} buys five copies."], ["t", "One for me, one for my mom and three to frame."]],
      [["narrator", "The producer leaves a card: 'Call me when she debuts.'"], ["mentor", "Keep that card safe. A good contact is worth gold."]],
    ],
    [
      [["t", "Okay, focus. Focus. But it was nice to be noticed."], ["narrator", "{n} goes back to the practice room and has her best session of the week."]],
      [["mentor", "When you debut, photographers will line up. Trust me."], ["t", "I'll hold you to that!"]],
      [["narrator", "{n} tells the others at lunch. They all get excited, except her. She just sighs."]],
      [["t", "At least I slept the whole night."], ["narrator", "Rested, she trains well. But she looks at the producer's card more than once."]],
    ],
  ],
  lateNight: [
    [
      [["mentor", "You're improving a lot. But promise me you'll sleep early tomorrow?"], ["t", "Promise! ...After one more time."]],
      [["narrator", "You sit in the corner and watch. {n} lands the move and squeals with joy."], ["t", "Did you see? DID YOU?!"]],
      [["t", "I was embarrassed to mess up in front of the others. Alone here I can mess up all I want."], ["mentor", "Mistakes are part of it. But you don't have to hide to make them."]],
      [["narrator", "At three in the morning, the dance room lights are still on."], ["t", "Just one more song! The last one, I swear!"]],
    ],
    [
      [["t", "But I'm not sleepy!"], ["mentor", "Lie down, close your eyes and run the choreography in your head. It works."], ["narrator", "Ten minutes later, {n} is asleep."]],
      [["narrator", "{n} walks upstairs slowly, quietly counting the choreography steps."], ["t", "Okay, okay... good night."]],
      [["mentor", "Good practice is rested practice. Tomorrow I'll stay with you after class."], ["t", "Really? Then I'm going to sleep right now!"]],
      [["t", "I just wanted to catch up with the others..."], ["mentor", "You will. But not at two in the morning."], ["narrator", "{n} turns off the light, a little grumpy."]],
    ],
  ],
  chicken: [
    [
      [["narrator", "You order another box of spicy chicken. The trainees cheer quietly."], ["t", "This is the best agency in the world!"]],
      [["t", "Just tonight, okay? Tomorrow we're back on the house schedule."], ["narrator", "Nobody believes her. Not even herself."]],
      [["narrator", "The night turns into a talk about dreams, stages and which idol each one looks up to."], ["mentor", "Sometimes a box of chicken bonds them more than a month of training."]],
      [["narrator", "{n} teaches everyone to eat chicken with chopsticks without getting greasy fingers."], ["t", "See? Pro technique!"]],
    ],
    [
      [["mentor", "You know the rule is so you sleep properly, not a punishment, right?"], ["t", "We know... but it smelled so good."]],
      [["narrator", "The next morning, Han Seol brings cut fruit for everyone's breakfast."], ["t", "Okay, this is tasty too. A little."]],
      [["t", "Whose idea was it? ...Everyone's, actually."], ["narrator", "The chicken goes to the building's security guards, who are very grateful."]],
      [["narrator", "The trainees go to bed early and wake up full of energy."], ["mentor", "Tomorrow I'll leave a late snack in the fridge. Nobody trains well hungry."]],
    ],
  ],
  fanLetter: [
    [
      [["narrator", "The letter says {n}'s video helped someone through a hard week."], ["t", "I helped someone? Me?"], ["mentor", "That's why we do all this."]],
      [["t", "The fan drew me as an idol, stage outfit and everything!"], ["narrator", "The drawing gets a place of honor next to the mirror."]],
      [["narrator", "{n} reads the letter aloud to the others. Everyone's eyes sparkle."], ["t", "One day all of you will have a wall full of letters."]],
      [["t", "She wrote 'you'll make it'. I'll read that before every evaluation."], ["narrator", "{n} tucks the letter inside the cover of her lyrics notebook."]],
    ],
    [
      [["narrator", "{n} posts a photo holding the letter with a heart drawn on her hand."], ["t", "People are already saying they want to send letters too!"]],
      [["t", "I replied with a video singing a bit of her favorite song."], ["narrator", "The fan shares it and it reaches lots of people. {n} stays up late answering comments."]],
      [["narrator", "{n} writes a reply by hand, takes a photo and posts it on the agency's account."], ["mentor", "Kindness brings kindness. But don't forget class is early tomorrow."]],
      [["t", "I stayed up until two answering... worth every minute."], ["narrator", "Next morning she yawns through practice, but never stops smiling."]],
    ],
  ],
};
