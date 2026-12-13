"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { InstallPlatform } from "@/lib/app/install";

type Step = { icon: React.ReactNode; text: React.ReactNode };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" {...stroke}><path d="M12 3v12" /><path d="m7.5 7.5 4.5-4.5 4.5 4.5" /><path d="M8 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2" /></svg>
);
const AddIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" {...stroke}><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></svg>
);
const DotsIcon = ({ vertical = false }: { vertical?: boolean }) => (
  <svg viewBox="0 0 24 24" className={`h-5 w-5 ${vertical ? "rotate-90" : ""}`} aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" {...stroke}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
const BrowserIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" {...stroke}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></svg>
);

/** Chip that looks like the button the fan has to find on screen. */
const Ui = ({ children }: { children: React.ReactNode }) => (
  <span className="mx-0.5 inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 align-middle text-[0.8em] font-semibold text-white">{children}</span>
);

function steps(platform: InstallPlatform, pt: boolean): Step[] {
  switch (platform) {
    case "ios-safari":
      return [
        { icon: <ShareIcon />, text: pt
          ? <>Toque em <Ui><ShareIcon /> Compartilhar</Ui> na barra do Safari. Se não aparecer, toque antes em <Ui><DotsIcon /></Ui>.</>
          : <>Tap <Ui><ShareIcon /> Share</Ui> in Safari&apos;s bar. If you can&apos;t see it, tap <Ui><DotsIcon /></Ui> first.</> },
        { icon: <AddIcon />, text: pt
          ? <>Role a lista e toque em <Ui><AddIcon /> Adicionar à Tela de Início</Ui>.</>
          : <>Scroll the list and tap <Ui><AddIcon /> Add to Home Screen</Ui>.</> },
        { icon: <CheckIcon />, text: pt
          ? <>Deixe <Ui>Abrir como App Web</Ui> ligado, se aparecer, e toque em <Ui>Adicionar</Ui>. Pronto: o M. Archive fica na sua tela inicial.</>
          : <>Keep <Ui>Open as Web App</Ui> on, if shown, and tap <Ui>Add</Ui>. Done: M. Archive is on your home screen.</> },
      ];
    case "ios-other":
      return [
        { icon: <ShareIcon />, text: pt
          ? <>Toque em <Ui><ShareIcon /> Compartilhar</Ui>, ao lado do endereço do site.</>
          : <>Tap <Ui><ShareIcon /> Share</Ui>, next to the site address.</> },
        { icon: <AddIcon />, text: pt
          ? <>Toque em <Ui><AddIcon /> Adicionar à Tela de Início</Ui>.</>
          : <>Tap <Ui><AddIcon /> Add to Home Screen</Ui>.</> },
        { icon: <CheckIcon />, text: pt ? <>Confirme em <Ui>Adicionar</Ui>.</> : <>Confirm with <Ui>Add</Ui>.</> },
      ];
    case "android":
    case "android-manual":
      return [
        { icon: <DotsIcon vertical />, text: pt
          ? <>Toque no menu <Ui><DotsIcon vertical /></Ui> do navegador.</>
          : <>Tap the browser menu <Ui><DotsIcon vertical /></Ui>.</> },
        { icon: <AddIcon />, text: pt
          ? <>Escolha <Ui>Instalar app</Ui> ou <Ui>Adicionar à tela inicial</Ui>.</>
          : <>Choose <Ui>Install app</Ui> or <Ui>Add to Home screen</Ui>.</> },
        { icon: <CheckIcon />, text: pt ? <>Confirme em <Ui>Instalar</Ui>.</> : <>Confirm with <Ui>Install</Ui>.</> },
      ];
    case "in-app":
      return [
        { icon: <DotsIcon />, text: pt
          ? <>Você está no navegador de outro app (Instagram, X, TikTok...). Toque em <Ui><DotsIcon /></Ui> no canto da tela.</>
          : <>You&apos;re inside another app&apos;s browser (Instagram, X, TikTok...). Tap <Ui><DotsIcon /></Ui> in the corner.</> },
        { icon: <BrowserIcon />, text: pt
          ? <>Escolha <Ui>Abrir no navegador</Ui> (Safari ou Chrome). Se não tiver essa opção, copie o link abaixo e cole no navegador.</>
          : <>Choose <Ui>Open in browser</Ui> (Safari or Chrome). If there&apos;s no such option, copy the link below and paste it there.</> },
        { icon: <AddIcon />, text: pt
          ? <>No navegador, volte aqui e siga o passo a passo de instalação.</>
          : <>In the browser, come back here and follow the install steps.</> },
      ];
    default:
      return [
        { icon: <AddIcon />, text: pt
          ? <>No Chrome ou Edge, clique no ícone <Ui><AddIcon /> Instalar</Ui> no fim da barra de endereço.</>
          : <>In Chrome or Edge, click the <Ui><AddIcon /> Install</Ui> icon at the end of the address bar.</> },
        { icon: <BrowserIcon />, text: pt
          ? <>No Safari do Mac, use <Ui>Arquivo</Ui> → <Ui>Adicionar ao Dock</Ui>.</>
          : <>In Safari on a Mac, use <Ui>File</Ui> → <Ui>Add to Dock</Ui>.</> },
        { icon: <CheckIcon />, text: pt
          ? <>No celular é ainda melhor: abra themonsterarchive.com e instale por lá.</>
          : <>It&apos;s even better on your phone: open themonsterarchive.com and install it there.</> },
      ];
  }
}

/** Numbered, illustrated install steps for the fan's own phone and browser. */
export default function InstallGuide({ platform }: { platform: InstallPlatform }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [copied, setCopied] = useState(false);

  return (
    <div>
      <ol className="grid gap-3">
        {steps(platform, pt).map((step, index) => (
          <li key={index} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm leading-relaxed text-zinc-200">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/20 text-white">
              {step.icon}
              <span className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-night">{index + 1}</span>
            </span>
            <span className="pt-1">{step.text}</span>
          </li>
        ))}
      </ol>
      {platform === "in-app" && (
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText("https://www.themonsterarchive.com/app").then(() => setCopied(true)).catch(() => undefined)}
          className="mt-4 w-full rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold text-white"
        >
          {copied ? (pt ? "Link copiado!" : "Link copied!") : (pt ? "Copiar link do site" : "Copy site link")}
        </button>
      )}
    </div>
  );
}
