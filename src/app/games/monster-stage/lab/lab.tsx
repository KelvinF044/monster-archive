"use client";

import { useMemo, useState, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { formatWon, getCopy } from "../copy";
import { newGame, type GameState } from "../engine";
import { ACTIVITY_ICONS, ALL_ICONS, IconMoney, IconTrainees, IconVocal, TAB_ICONS, type TabIconKey } from "../icons";
import { CURRENT_TAB_ICON, CurrentResources, CurrentTabBar, CurrentTraineeCard } from "./current";
import { FrameLabel, PhoneMock } from "./phone-mock";
import { ResourceBar, type ResourceItem } from "./resource-bar";
import { LAB_DAY, LAB_RESOURCES, LAB_TRAINEES } from "./sample";
import { getLabWords } from "./strings";
import { TabBar, TabRail } from "./tab-bar";
import { TraineeCard } from "./trainee-card";

/**
 * Visual lab for Etapa R: today's pieces next to the proposals, with fixed example data.
 * Not linked anywhere; the page returns 404 on the production site.
 */

const ACT_EMOJI = { rest: "💤", vocal: "🎤", dance: "💃", rap: "🎧", visual: "📸", charisma: "✨", variety: "😂" } as const;

export default function Lab() {
  const { locale, setLocale } = useLanguage();
  const copy = getCopy(locale);
  const words = getLabWords(locale);
  const [gain, setGain] = useState(0);
  const [tab, setTab] = useState<TabIconKey>("jobs");
  const game = useMemo<GameState>(() => ({ ...newGame(), step: "hub", agencyName: "Estrela Lunar", managerName: "Kelvin", day: LAB_DAY, trainees: LAB_TRAINEES }), []);

  const r = LAB_RESOURCES;
  const won = (n: number) => formatWon(n, locale).replace(/^₩/, "");
  const [chaewon, sumin, eunbi, mariana] = LAB_TRAINEES;
  const names: Record<string, string> = {
    ...copy.tabs, ...copy.attrs, rest: copy.rest, money: copy.money, fame: copy.fame, fans: copy.fans,
    energy: copy.energy, mood: copy.mood, soundOn: words.soundOn, soundOff: words.soundOff,
  };

  const resources = (opts: { money?: number; deltas?: boolean } = {}): ResourceItem[] => {
    const money = opts.money ?? r.money + gain * 2_000_000;
    return [
      { id: "money", label: copy.money, value: won(money), warn: money < 0, delta: opts.deltas ? `+${won(2_000_000)}` : undefined },
      { id: "fame", label: copy.fame, value: String(r.fame + (opts.deltas ? gain : 0)), delta: opts.deltas ? "+1" : undefined },
      { id: "fans", label: copy.fans, value: (r.fans + (opts.deltas ? gain * 40 : 0)).toLocaleString(locale), delta: opts.deltas ? "+40" : undefined },
      { id: "members", label: words.members, value: `${r.members}/${r.maxMembers}`, steps: { filled: r.members, total: r.maxMembers } },
    ];
  };
  const currentResources = (money = r.money) => [
    { icon: "₩", label: copy.money, value: formatWon(money, locale), warn: money < 0 },
    { icon: "★", label: copy.fame, value: String(r.fame) },
    { icon: "♥", label: copy.fans, value: r.fans.toLocaleString(locale) },
    { icon: "👥", label: "Trainees", value: `${r.members}/7` },
  ];

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(255,46,136,0.10),transparent_55%)]" />

      <header data-lab-header className="sticky top-0 z-20 border-b border-white/10 bg-[#0b0814]/95">
        <div className="mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <p className="font-display text-xl tracking-wide text-violet-200">Monster Stage · Laboratório visual</p>
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[0.65rem] text-zinc-300">Etapa R · Parte 1</span>
          <nav className="hidden gap-3 text-xs text-zinc-400 md:flex">
            <a href="#icones" className="hover:text-zinc-100">Ícones</a>
            <a href="#recursos" className="hover:text-zinc-100">Recursos</a>
            <a href="#cartao" className="hover:text-zinc-100">Cartão</a>
            <a href="#abas" className="hover:text-zinc-100">Abas</a>
            <a href="#tela" className="hover:text-zinc-100">Tela do celular</a>
          </nav>
          <div className="ml-auto flex rounded-full border border-white/15 p-0.5 text-xs" role="group" aria-label="Idioma / Language">
            {(["pt-BR", "en"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setLocale(l)} aria-pressed={locale === l}
                className={`rounded-full px-2 py-0.5 font-semibold ${locale === l ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-zinc-100"}`}>
                {l === "pt-BR" ? "PT" : "EN"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-[84rem] space-y-12 py-6 sm:px-4">
        <p className="max-w-3xl px-3 text-sm text-zinc-400 sm:px-0">
          Página interna de comparação (não aparece no site oficial). Dados de exemplo fixos. Em cada parte: à esquerda como está hoje no jogo, à direita a proposta.
          Nesta parte tudo é só CSS e SVG; as animações de verdade entram na Parte 2 (Motion e GSAP).
        </p>

        {/* 1. Icons ------------------------------------------------------ */}
        <Section id="icones" title="1. Ícones próprios" note="SVG desenhados para o jogo: grade 24 × 24, traço 1,75 arredondado, cor pelo texto (currentColor) e um preenchimento suave opcional (duo). Sem texto dentro do desenho.">
          <ul className="grid grid-cols-3 gap-2 px-3 sm:grid-cols-5 sm:px-0 lg:grid-cols-10">
            {ALL_ICONS.map(({ id, Icon }) => (
              <li key={id} className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-1 py-3 text-center">
                <Icon size={32} className="text-zinc-100" />
                <span className="text-xs font-semibold text-zinc-200">{names[id] ?? id}</span>
                <span className="font-mono text-[0.6rem] text-zinc-500">{id}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 grid gap-3 px-3 sm:px-0 lg:grid-cols-3">
            <Card title="Tamanhos (16 · 20 · 24 · 32 · 48)">
              {[IconTrainees, IconVocal, IconMoney].map((Icon, i) => (
                <div key={i} className="flex items-end gap-4 py-1 text-zinc-100">
                  {[16, 20, 24, 32, 48].map((s) => <Icon key={s} size={s} duo={s >= 20} />)}
                </div>
              ))}
              <p className="mt-2 text-xs text-zinc-500">Abaixo de 20 px o preenchimento suave sai (duo={"{false}"}).</p>
            </Card>
            <Card title="Cores da paleta">
              <div className="flex flex-wrap gap-3">
                {["text-zinc-100", "text-violet-300", "text-[#ff7ab8]", "text-amber-300", "text-emerald-300", "text-sky-300", "text-zinc-500"].map((c) => (
                  <span key={c} className={`flex gap-1 ${c}`}>
                    {(["rest", "vocal", "dance"] as const).map((a) => { const Icon = ACTIVITY_ICONS[a]; return <Icon key={a} size={24} />; })}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                {(["rest", "vocal", "dance", "rap", "visual", "charisma", "variety"] as const).map((a, i) => {
                  const Icon = ACTIVITY_ICONS[a];
                  return <span key={a} className={`grid h-11 w-11 place-items-center rounded-xl ${i === 2 ? "bg-violet-600 text-white" : "bg-white/[0.06] text-zinc-300"}`}><Icon size={22} duo={i === 2} /></span>;
                })}
              </div>
            </Card>
            <Card title="Emoji de hoje → ícone novo">
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                {(Object.keys(CURRENT_TAB_ICON) as TabIconKey[]).map((t) => {
                  const Icon = TAB_ICONS[t];
                  return <li key={t} className="flex items-center gap-2"><span className="w-6 text-center text-lg">{CURRENT_TAB_ICON[t]}</span><span className="text-zinc-500">→</span><Icon size={22} className="text-zinc-100" /><span className="truncate text-xs text-zinc-400">{copy.tabs[t]}</span></li>;
                })}
                {(Object.keys(ACT_EMOJI) as (keyof typeof ACT_EMOJI)[]).map((a) => {
                  const Icon = ACTIVITY_ICONS[a];
                  return <li key={a} className="flex items-center gap-2"><span className="w-6 text-center text-lg">{ACT_EMOJI[a]}</span><span className="text-zinc-500">→</span><Icon size={22} className="text-zinc-100" /><span className="truncate text-xs text-zinc-400">{names[a]}</span></li>;
                })}
              </ul>
            </Card>
          </div>
        </Section>

        {/* 2. Resources -------------------------------------------------- */}
        <Section id="recursos" title="2. Barra de recursos" note="Hoje: símbolo de texto na mesma cor para tudo, o ₩ aparece duas vezes (ícone e valor) e, com valores reais, o celular de 390 px corta os números (₩18…, ★ 4…). Proposta: ícone desenhado com cor própria por recurso, valor em negrito com números alinhados, integrantes com trilha de 7 passos, ganho em bolha verde e alerta vermelho quando o caixa fica negativo. Para caber no celular sem cortar, o PT/EN sai do topo (vai para a aba Agência ou um menu; decisão do Kelvin).">
          <div className="grid gap-4 lg:grid-cols-2">
            <Compare tone="current" title="Atual">
              <Bar label="Celular (390 px)"><div className="w-[390px] max-w-full"><HeaderShell><CurrentResources items={currentResources()} /></HeaderShell></div></Bar>
              <Bar label="Caixa negativo"><div className="w-[390px] max-w-full"><HeaderShell><CurrentResources items={currentResources(-12_500_000)} /></HeaderShell></div></Bar>
              <Bar wide label="Computador"><HeaderShell><CurrentResources items={currentResources()} /></HeaderShell></Bar>
            </Compare>
            <Compare tone="proposal" title="Proposta">
              <Bar label="Celular (390 px, PT/EN sai do topo)"><div className="w-[390px] max-w-full"><HeaderShell compact><ResourceBar className="flex-1" items={resources()} /></HeaderShell></div></Bar>
              <Bar label="Caixa negativo"><div className="w-[390px] max-w-full"><HeaderShell compact><ResourceBar className="flex-1" items={resources({ money: -12_500_000 })} /></HeaderShell></div></Bar>
              <Bar wide label="Computador (com nome do recurso)"><HeaderShell><ResourceBar className="flex-1" labels items={resources()} /></HeaderShell></Bar>
              <Bar label="Ganho (toque para simular)">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-[390px] max-w-full pt-3"><HeaderShell compact><ResourceBar className="flex-1" items={resources({ deltas: gain > 0 })} /></HeaderShell></div>
                  <button type="button" onClick={() => setGain(gain + 1)} className="mx-3 rounded-full sm:mx-0 bg-violet-600 px-4 py-1.5 text-xs font-semibold hover:bg-violet-500">+ ganho</button>
                </div>
              </Bar>
            </Compare>
          </div>
        </Section>

        {/* 3. Trainee card ----------------------------------------------- */}
        <Section id="cartao" title="3. Cartão de trainee" note="Hoje: 8 números e 6 barras sempre à mostra, letras de 10 a 11 px e botões de atividade de 28 px. Proposta: fechado mostra só o que decide a próxima ação (o que ela está fazendo, energia, humor e o melhor atributo: 1 número); botões de 44 px; os detalhes abrem num toque, com números de 16 px. Duas opções de detalhe: blocos (A) ou radar (B).">
          <div className="grid gap-4 lg:grid-cols-3">
            <Compare tone="current" title="Atual (aberto)">
              <CurrentTraineeCard trainee={chaewon} copy={copy} day={LAB_DAY} />
            </Compare>
            <Compare tone="proposal" title="Proposta A · blocos (aberto)">
              <TraineeCard trainee={chaewon} copy={copy} words={words} day={LAB_DAY} variant="blocks" defaultOpen />
            </Compare>
            <Compare tone="proposal" title="Proposta B · radar (aberto)">
              <TraineeCard trainee={chaewon} copy={copy} words={words} day={LAB_DAY} variant="radar" defaultOpen />
            </Compare>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Compare tone="current" title="Atual (fechados: cansada, descansando, em trabalho)">
              <div className="space-y-2">
                {[sumin, eunbi, mariana].map((t) => <CurrentTraineeCard key={t.id} trainee={t} copy={copy} day={LAB_DAY} open={false} />)}
              </div>
            </Compare>
            <Compare tone="proposal" title="Proposta (fechados; toque para abrir)">
              <div className="space-y-2">
                {[sumin, eunbi, mariana].map((t) => <TraineeCard key={t.id} trainee={t} copy={copy} words={words} day={LAB_DAY} />)}
              </div>
            </Compare>
          </div>
        </Section>

        {/* 4. Tabs ------------------------------------------------------- */}
        <Section id="abas" title="4. Barra de abas" note="Proposta para o celular: fixa embaixo, 64 px de altura mais a área segura do iPhone, ícone dentro de uma pílula violeta na aba ativa (na Parte 2 a pílula desliza), nome sempre visível, número de propostas em âmbar e ponto rosa em Objetivos. Fundo sólido, sem desfoque (mais leve em celular simples). No computador, o mesmo desenho no trilho da esquerda.">
          <div className="grid items-start gap-4 lg:grid-cols-[1fr_1fr_auto]">
            <Compare tone="current" title="Atual (celular)">
              <div className="w-[390px] max-w-full overflow-hidden border-y border-white/10 sm:rounded-xl sm:border"><CurrentTabBar copy={copy} active="jobs" jobs={3} /></div>
            </Compare>
            <Compare tone="proposal" title="Proposta (celular, toque nas abas)">
              <div className="w-[390px] max-w-full overflow-hidden border-y border-white/10 sm:rounded-xl sm:border"><TabBar copy={copy} active={tab} onChange={setTab} jobs={3} goalsDot /></div>
            </Compare>
            <Compare tone="proposal" title="Computador">
              <div className="ml-3 w-fit overflow-hidden rounded-xl border border-white/10 sm:ml-0"><TabRail copy={copy} active={tab} onChange={setTab} jobs={3} goalsDot /></div>
            </Compare>
          </div>
        </Section>

        {/* 5. Whole phone screen ----------------------------------------- */}
        <Section id="tela" title="5. Tela do celular montada" note="As três propostas juntas no painel da agência (390 × 844). O prédio e a faixa de data ficam iguais. Na proposta, a dica longa do topo sai da lista (sugestão: vira um botão ? ou fica só no tutorial; decisão do Kelvin).">
          <div className="grid justify-center gap-6 md:grid-cols-2">
            <div><FrameLabel tone="current">Atual</FrameLabel><PhoneMock kind="current" game={game} copy={copy} words={words} locale={locale} /></div>
            <div><FrameLabel tone="proposal">Proposta</FrameLabel><PhoneMock kind="proposal" game={game} copy={copy} words={words} locale={locale} /></div>
          </div>
        </Section>
      </main>
    </div>
  );
}

function Section({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section id={id} data-lab={id} className="scroll-mt-16">
      <h2 className="px-3 font-display text-2xl tracking-wide text-violet-100 sm:px-0">{title}</h2>
      <p className="mb-4 mt-1 max-w-4xl px-3 text-sm text-zinc-400 sm:px-0">{note}</p>
      {children}
    </section>
  );
}

function Compare({ tone, title, children }: { tone: "current" | "proposal"; title: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 border-y py-3 sm:rounded-2xl sm:border sm:p-3 ${tone === "current" ? "border-white/10 bg-black/30" : "border-[#ff7ab8]/30 bg-[#ff2e88]/[0.03]"}`}>
      <p className={`mb-3 px-3 sm:px-0 text-xs font-bold uppercase tracking-widest ${tone === "current" ? "text-zinc-400" : "text-[#ff7ab8]"}`}>{title}</p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
      <p className="mb-2 text-xs font-bold uppercase tracking-widest text-zinc-400">{title}</p>
      {children}
    </div>
  );
}

function Bar({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "hidden md:block" : ""}>
      <p className="mb-1 px-3 text-[0.7rem] text-zinc-500 sm:px-0">{label}</p>
      {children}
    </div>
  );
}

/** The top bar around the resources, as in the game (back button and language switch). */
function HeaderShell({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  return (
    <div className="flex h-11 items-center gap-2 border-y border-white/10 bg-black/40 px-2 text-xs sm:rounded-xl sm:border">
      {compact
        ? <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-zinc-300">←</span>
        : <span className="rounded-full border border-white/15 px-2.5 py-1 text-zinc-300">←</span>}
      {children}
      {compact ? null : (
        <span className="flex shrink-0 rounded-full border border-white/15 p-0.5">
          <span className="rounded-full bg-violet-600 px-2 py-0.5 font-semibold text-white">PT</span>
          <span className="rounded-full px-2 py-0.5 font-semibold text-zinc-400">EN</span>
        </span>
      )}
    </div>
  );
}
