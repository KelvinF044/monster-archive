import type { Locale } from "@/lib/i18n/config";

import type { Teaser } from "../teasers.ts";

/** Fase 2, package 2: words of the countdown. PROVISIONAL: Enredo writes them. Labels up to 24 characters, the rest 90. */
export type TeaserCopy = {
  title: string; hint: string; open: string; place: (days: number) => string; empty: string; suggest: string; clear: string; back: string; today: string; posted: string; plan: string;
  reveal: string; revealOf: Record<1 | 2 | 3 | 4, string>; rises: string; flat: string; cold: string; hype: (n: number) => string; fans: (n: number) => string;
  needs: Record<"single" | "video" | "rehearsal" | "concept", string>; notYet: (days: number) => string; over: string;
  list: Record<Teaser, { name: string; line: string; /** The post itself, as the agency writes it. */ caption: string[]; /** What the fans answer, 5 or 6, no real people. */ comments: string[] }>;
  mentor: Record<"empty" | "planned" | "running" | "over", string[]>;
};
const one = (name: string, line: string) => ({ name, line, caption: [line], comments: ["!!!"] });
const pt: TeaserCopy = {
  title: "Contagem para o debut", hint: "Sete lugares no calendário, sete teasers. Mostre um pouco mais a cada vez.", open: "Abrir calendário", place: (d) => `Faltam ${d} dias`, empty: "Livre", suggest: "Sugestão da casa", clear: "Tirar", back: "Sala do debut", today: "Hoje", posted: "No ar", plan: "Teasers",
  reveal: "Quanto mostra", revealOf: { 1: "Quase nada", 2: "Um pouco", 3: "Bastante", 4: "Tudo" }, rises: "A curiosidade subiu", flat: "Já tinham visto mais", cold: "Um lugar vazio esfria", hype: (n) => `${n > 0 ? "+" : ""}${n} de Expectativa`, fans: (n) => `+${n} fãs`,
  needs: { single: "Precisa do single gravado", video: "Precisa do MV filmado", rehearsal: "Precisa de um ensaio geral", concept: "Precisa do conceito" }, notYet: (d) => `A contagem começa em ${d} dias`, over: "Todos os teasers já saíram",
  list: { silhouette: one("Silhueta", "Sete sombras."), letter: one("Recado", "Uma carta à mão."), backstage: one("Bastidor", "Atrás da câmera."), snippet: one("Trecho", "Alguns segundos."), portrait: one("Retratos", "Os sete rostos."), dance: one("Dança", "Um passo do refrão."), cover: one("Capa", "A capa do single.") },
  mentor: { empty: ["Por onde começamos?"], planned: ["Agora é esperar."], running: ["Estão falando de nós."], over: ["Agora só falta a noite."] },
};
export const getTeaserCopy = (locale: Locale): TeaserCopy => (void locale, pt);
