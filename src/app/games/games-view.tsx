"use client";

import Icon, { type IconName } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import PageHeader, { PAGE_TOP } from "@/components/PageHeader";
import Link from "@/components/SiteLink";

const ART = "/games/monster-stage";
/** Who stands on the hill, from left to right. The middle ones are in front. */
const CAST = ["f04", "f13", "f22", "f30", "f15", "f09", "f19"];
/** Colors of a round of the Daily Archive: a few misses and the answer. */
const TILES = ["miss", "miss", "near", "miss", "miss", "near", "hit", "miss", "near", "hit", "hit", "near", "hit", "hit", "hit", "hit"] as const;
const TILE = { miss: "bg-white/12", near: "bg-amber-400/80", hit: "bg-emerald-400/85" };

const card = "group relative isolate block overflow-hidden rounded-3xl border border-white/10 bg-night-800 transition hover:border-fuchsia-300/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400";
const button = "inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 text-sm font-bold text-white shadow-lg shadow-violet-900/40 transition group-hover:brightness-115";

function Beta() {
  return <span lang="en" className="rounded-full bg-hot px-2.5 font-sans py-1 text-[11px] font-black leading-none tracking-widest text-white">BETA</span>;
}

function Picture({ src, className = "" }: { src: string; className?: string }) {
  // Drawings of the game, already small: served as they are.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${ART}/${src}.webp`} alt="" draggable={false} className={className} />;
}

/** The games of the site: Monster Stage in front, the two games of the day below. */
export default function GamesView() {
  const { t } = useLanguage();
  const notes: { icon: IconName; text: string }[] = [
    { icon: "bubble", text: t("Em português e inglês", "In Portuguese and English") },
    { icon: "heart", text: t("Grátis, sem cadastro", "Free, no account needed") },
    { icon: "check", text: t("Salva sozinho neste aparelho", "Saves by itself on this device") },
  ];

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className={`mx-auto max-w-7xl px-4 pb-16 sm:px-6 ${PAGE_TOP}`}>
        <PageHeader eyebrow={t("FEITOS POR FÃS", "MADE BY FANS")} title={t("Jogos", "Games")}
          intro={t("Grátis e direto no navegador, no computador ou no celular.", "Free and right in your browser, on a computer or a phone.")} />

        <Link href="/games/monster-stage" prefetch={false} data-testid="games-monster-stage" className={`${card} mt-6 md:mt-7`}>
          <div className="relative h-48 overflow-hidden sm:h-80 lg:absolute lg:inset-0 lg:h-auto">
            <Picture src="bg/sunrise" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] motion-reduce:transform-none" />
            <span aria-hidden="true" className="games-light absolute inset-0" />
            <div aria-hidden="true" className="games-cast absolute inset-x-0 bottom-0 flex items-end justify-center lg:left-[41%]">
              {CAST.map((face, i) => (
                <Picture key={face} src={`cutouts/${face}`}
                  className={`-mx-[3.4%] w-[21%] max-w-44 select-none drop-shadow-[0_6px_14px_rgb(20_6_40/0.55)] lg:max-w-56 ${i % 2 ? "relative z-10" : ""} ${i === 0 || i === CAST.length - 1 ? "hidden sm:block" : ""}`} />
              ))}
            </div>
            <span aria-hidden="true" className="absolute inset-0 z-20 bg-gradient-to-t from-night-800 to-transparent to-35% lg:bg-gradient-to-r lg:via-night-800/85 lg:via-36% lg:to-56%" />
          </div>
          <div className="relative z-20 p-5 pt-3 sm:p-7 sm:pt-4 lg:flex lg:min-h-[26rem] lg:w-[47%] lg:flex-col lg:justify-center lg:px-10 lg:py-8">
            <p className="flex items-center gap-3"><Beta /><span className="text-xs font-bold text-violet-200">{t("Jogo de agência de K-pop", "K-pop agency game")}</span></p>
            <h2 className="mt-3 text-5xl leading-none text-white md:text-6xl">Monster Stage</h2>
            <p className="mt-3 max-w-xl text-[15px] leading-6 text-zinc-200 md:text-base md:leading-7">
              {t("Abra uma agência em Seul, descubra trainees e forme um grupo de sete. Cuide da rotina, suba no palco e acompanhe a história mês a mês.", "Open an agency in Seoul, discover trainees and put together a group of seven. Plan their days, take the stage and follow the story month by month.")}
            </p>
            <p className="mt-5"><span className={button}>{t("Abrir a agência", "Open the agency")} →</span></p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {notes.map((note) => <li key={note.text} className="flex items-center gap-2 text-xs font-semibold text-zinc-300"><Icon name={note.icon} className="size-4 text-violet-300" />{note.text}</li>)}
            </ul>
            <p className="mt-3 max-w-xl text-xs leading-5 text-zinc-300">
              {t("O jogo está em teste. Jogou um pouco? Abra os ajustes do jogo, toque em “Contar o que achei” e ajude a melhorar.", "The game is being tested. Played for a while? Open the game settings, tap “Tell us what you think” and help make it better.")}
            </p>
          </div>
        </Link>

        <h2 className="mt-12 text-3xl text-white md:text-4xl">{t("Um novo todo dia", "A new one every day")}</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Link href="/games/daily-archive" prefetch={false} data-testid="games-daily-archive" className={card}>
            <div aria-hidden="true" className="relative grid h-44 place-items-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#6d28d9,transparent_60%),radial-gradient(circle_at_80%_90%,#be185d,transparent_55%)] sm:h-52">
              <span className="grid grid-cols-4 gap-2 transition duration-500 group-hover:scale-105 motion-reduce:transform-none">
                {TILES.map((tile, i) => <span key={i} style={{ animationDelay: `${i * 0.12}s` }} className={`games-tile h-7 w-12 rounded-lg sm:h-8 sm:w-16 ${TILE[tile]}`} />)}
              </span>
            </div>
            <div className="p-5 sm:p-6">
              <h3 className="font-display text-3xl leading-none text-white">{t("Arquivo Diário", "Daily Archive")}</h3>
              <p className="mt-2.5 text-[15px] leading-6 text-zinc-300">{t("Um vídeo misterioso por dia. Cada palpite revela pistas até você descobrir qual é.", "One mystery video a day. Each guess reveals clues until you find out which one it is.")}</p>
              <p className="mt-4 text-sm font-bold text-violet-200 group-hover:text-white">{t("Jogar o de hoje", "Play today's")} →</p>
            </div>
          </Link>

          <Link href="/games/monster-stage/daily" prefetch={false} data-testid="games-daily-audition" className={card}>
            <div aria-hidden="true" className="relative h-44 overflow-hidden sm:h-52">
              <Picture src="bg/hall" className="absolute inset-0 h-full w-full object-cover object-[50%_30%] transition duration-700 group-hover:scale-105 motion-reduce:transform-none" />
              <span className="absolute inset-0 bg-gradient-to-t from-night-800/80 to-transparent" />
              <div className="games-cast absolute inset-x-0 bottom-0 flex items-end justify-center gap-[3%]">
                <Picture src="cutouts/f27" className="w-[24%] max-w-36" />
                <Picture src="cutouts/f11" className="w-[27%] max-w-40" />
                <Picture src="cutouts/f25" className="w-[24%] max-w-36 brightness-0 drop-shadow-[0_0_8px_#c4b5fd]" />
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <h3 className="flex flex-wrap items-center gap-3 font-display text-3xl leading-none text-white">{t("Audição do dia", "Daily audition")}<Beta /></h3>
              <p className="mt-2.5 text-[15px] leading-6 text-zinc-300">{t("Seis candidatas, três vagas e cinco tentativas. Siga as pistas e monte o trio de hoje, igual para todo mundo.", "Six candidates, three spots and five tries. Follow the clues and find today's trio, the same for everyone.")}</p>
              <p className="mt-4 text-sm font-bold text-violet-200 group-hover:text-white">{t("Jogar a de hoje", "Play today's")} →</p>
            </div>
          </Link>
        </div>

        <Link href="/which-member" prefetch={false} data-testid="games-which-member" className={`${card} mt-5 bg-[radial-gradient(circle_at_90%_0%,#be185d,transparent_55%),radial-gradient(circle_at_0%_100%,#6d28d9,transparent_55%)] p-5 sm:p-7`}>
          <h2 className="text-3xl leading-tight text-white md:text-4xl">{t("Quem você seria no BABYMONSTER?", "Which BABYMONSTER member are you?")}</h2>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-6 text-zinc-200">{t("Responda ao teste e veja com qual integrante você mais se parece, quem chega perto e quem é o seu oposto.", "Take the quiz and see which member you are most like, who comes close and who is your opposite.")}</p>
          <p className="mt-4"><span className={button}>{t("Fazer o teste", "Take the quiz")} →</span></p>
        </Link>

        <p className="mt-8 text-xs leading-5 text-zinc-400">{t("As personagens de Monster Stage são fictícias. As integrantes do BABYMONSTER não são personagens jogáveis.", "The characters of Monster Stage are fictional. The members of BABYMONSTER are not playable characters.")}</p>
      </div>
    </main>
  );
}
