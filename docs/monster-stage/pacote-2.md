# Pacote 2 · Rotina e prédio

Regras aprovadas pelo Kelvin no GDD da Fase 1. Aqui está o combinado entre as três equipes.
Começo do código: `routine.ts`, `facilities.ts`, `sheets/Sheets.tsx`, `HubScreen.tsx` (já ligado).

## O que o jogador ganha

1. **Agenda da semana.** Sete dias, do grupo todo ou de uma trainee. Repete até mudar. O que ele muda à mão vale só no dia.
   Abre depois da primeira semana de treino (`plannerOpen`), ainda na Fase 0: tira o trabalho repetido e deixa o jogador pensar.
2. **Treino em grupo.** Na mesma sala, 4 lugares antes da reforma e 8 depois. Um pouco menos de atributo, mais harmonia.
3. **Harmonia (0 a 100) e química.** Sobe com treino em grupo, dupla que combina e evento bom. Cai sem treino em grupo por 7 dias, com humor baixo e quando alguém sai. Vale pontos nas avaliações e um bônus no Palco. Duplas só aparecem depois que as duas personalidades foram reveladas. Nada de briga pesada nem bullying.
4. **Reformas.** Uma por vez. Café a partir do dia 30 (primeira meta, ainda na Fase 0). O resto na Fase 1.

   | Obra | Custo | Dias | Efeito |
   | --- | --- | --- | --- |
   | Café | ₩30 mi | 10 | Humor todo dia, encontro do grupo uma vez por semana (harmonia) |
   | Sala de dança, vocal ou rap | ₩40 mi cada | 10 | 8 lugares, treino 10% melhor nos dois atributos da sala |
   | Dormitório | ₩60 mi | 15 | Descanso rende 50% mais, acaba a ajuda de moradia |
   | Estúdio | ₩80 mi | 20 | Libera a música de pré-debut (pacote 4), músicas do Palco com nota um pouco maior |

5. **Equipe.** Coreografia, produção, estilo e redes. Nível D a SS, salário por mês, quem fica 90 dias sobe um nível. A Vanta tenta levar alguém (uma ou duas vezes na Fase 1, nunca antes de 45 dias de casa).

## Aula e trabalho na agenda

- **Aula** (`class`): só vocal, dança e rap, com professor da área que não esteja dando aulas abertas. Treino 25% melhor, gasta um pouco mais de energia. Sem professor, vira treino comum e a agenda avisa.
- **Trabalho** (`job`): pega a melhor oferta que ela aguenta sem ficar exausta. Sem oferta, descansa.

## Avisos do dia (`DayEvent`)

`eventWorkDone {work}`, `eventHarmonyUp {level}`, `eventHarmonyDown {level}`, `eventStaffUp {name, level}`, `eventNoSeat {name, room}`, `eventSocialNight {n, o}`.
No diário: `logWorkStart {work}`, `logWorkDone {work}`, `logStaffHired {name}`, `logStaffLeft {name}`, `logSession {n, o, attr}`.
Textos em `content/p2-copy.ts`: `p2Text(locale, evento, money)` devolve o texto pronto ou null.

## Quem mexe em quê

- **Programação:** todos os `.ts` de regra, `screens/HubScreen.tsx`, `save.ts`, `scripts/`, `tests/`.
- **Visual:** `sheets/`, `building.tsx`, `agency/`, `panels/TraineePanel.tsx`, `panels/AgencyPanel.tsx`, `hud/`, `game.css`, `lab/pacote-2/`.
- **Enredo:** `content/`, `tutorial-copy.ts`.

## Decisões da junção (22/12/2026)

- A escolha no convite da Vanta só é salva no fim da cena. Recarregar no meio pergunta de novo, e a conversa dá o mesmo resultado (sorteio salvo no jogo).
- A chance da conversa aparece na tela: tempo de casa e harmonia viram um número que o jogador entende.
- Dicas da Han Seol: `planner` e `cafe` aparecem na agência; `group`, `harmony`, `works` e `staff` aparecem na primeira vez em que a janela abre.
- Meta de fãs da Fase 0: 1700 virou 1750, porque a agenda e a harmonia rendem um pouco mais de fãs.
- Teste automático: `node scripts/monster-stage-playtest.mjs --p2-only` (agenda, treino em grupo, harmonia, obra, equipe e Vanta, conferindo o save).
