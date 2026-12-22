"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { InstallPlatform } from "@/lib/app/install";
import type { Translate } from "@/lib/i18n/translate";

type Step = { icon: React.ReactNode; text: string };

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

const CHIP_ICONS: Record<string, React.ReactNode> = { share: <ShareIcon />, add: <AddIcon />, dots: <DotsIcon />, menu: <DotsIcon vertical /> };

/** Text with buttons in brackets: "Tap [share:Share] first" draws the icon and the name inside a chip. */
function WithChips({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\])/).map((part, index) => {
    const chip = /^\[(?:(share|add|dots|menu):)?([^\]]*)\]$/.exec(part);
    return chip ? <Ui key={index}>{chip[1] ? CHIP_ICONS[chip[1]] : null}{chip[2] ? <> {chip[2]}</> : null}</Ui> : part;
  });
}

function steps(platform: InstallPlatform, t: Translate): Step[] {
  switch (platform) {
    case "ios-safari":
      return [
        { icon: <ShareIcon />, text: t("Toque em [share:Compartilhar] na barra do Safari. Se não aparecer, toque antes em [dots:].", "Tap [share:Share] in Safari's bar. If you can't see it, tap [dots:] first.") },
        { icon: <AddIcon />, text: t("Role a lista e toque em [add:Adicionar à Tela de Início].", "Scroll the list and tap [add:Add to Home Screen].") },
        { icon: <CheckIcon />, text: t("Deixe [Abrir como App Web] ligado, se aparecer, e toque em [Adicionar]. Pronto: o M. Archive fica na sua tela inicial.", "Keep [Open as Web App] on, if shown, and tap [Add]. Done: M. Archive is on your home screen.") },
      ];
    case "ios-other":
      return [
        { icon: <ShareIcon />, text: t("Toque em [share:Compartilhar], ao lado do endereço do site.", "Tap [share:Share], next to the site address.") },
        { icon: <AddIcon />, text: t("Toque em [add:Adicionar à Tela de Início].", "Tap [add:Add to Home Screen].") },
        { icon: <CheckIcon />, text: t("Confirme em [Adicionar].", "Confirm with [Add].") },
      ];
    case "android":
    case "android-manual":
      return [
        { icon: <DotsIcon vertical />, text: t("Toque no menu [menu:] do navegador.", "Tap the browser menu [menu:].") },
        { icon: <AddIcon />, text: t("Escolha [Instalar app] ou [Adicionar à tela inicial].", "Choose [Install app] or [Add to Home screen].") },
        { icon: <CheckIcon />, text: t("Confirme em [Instalar].", "Confirm with [Install].") },
      ];
    case "in-app":
      return [
        { icon: <DotsIcon />, text: t("Você está no navegador de outro app (Instagram, X, TikTok...). Toque em [dots:] no canto da tela.", "You're inside another app's browser (Instagram, X, TikTok...). Tap [dots:] in the corner.") },
        { icon: <BrowserIcon />, text: t("Escolha [Abrir no navegador] (Safari ou Chrome). Se não tiver essa opção, copie o link abaixo e cole no navegador.", "Choose [Open in browser] (Safari or Chrome). If there's no such option, copy the link below and paste it there.") },
        { icon: <AddIcon />, text: t("No navegador, volte aqui e siga o passo a passo de instalação.", "In the browser, come back here and follow the install steps.") },
      ];
    default:
      return [
        { icon: <AddIcon />, text: t("No Chrome ou Edge, clique no ícone [add:Instalar] no fim da barra de endereço.", "In Chrome or Edge, click the [add:Install] icon at the end of the address bar.") },
        { icon: <BrowserIcon />, text: t("No Safari do Mac, use [Arquivo] → [Adicionar ao Dock].", "In Safari on a Mac, use [File] → [Add to Dock].") },
        { icon: <CheckIcon />, text: t("No celular é ainda melhor: abra themonsterarchive.com e instale por lá.", "It's even better on your phone: open themonsterarchive.com and install it there.") },
      ];
  }
}

/** Numbered, illustrated install steps for the fan's own phone and browser. */
export default function InstallGuide({ platform }: { platform: InstallPlatform }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  return (
    <div>
      <ol className="grid gap-3">
        {steps(platform, t).map((step, index) => (
          <li key={index} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm leading-relaxed text-zinc-200">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/20 text-white">
              {step.icon}
              <span className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-night">{index + 1}</span>
            </span>
            <span className="pt-1"><WithChips text={step.text} /></span>
          </li>
        ))}
      </ol>
      {platform === "in-app" && (
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText("https://www.themonsterarchive.com/app").then(() => setCopied(true)).catch(() => undefined)}
          className="mt-4 w-full rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold text-white"
        >
          {copied ? t("Link copiado!", "Link copied!") : t("Copiar link do site", "Copy site link")}
        </button>
      )}
    </div>
  );
}
