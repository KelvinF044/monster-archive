"use client";

import { useId, useRef, useState } from "react";
import { useSitePath } from "@/lib/i18n/navigation";

import { useLanguage } from "@/components/LanguageProvider";
import { isBeta } from "@/lib/i18n/config";

const field = "mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-base text-white placeholder:text-zinc-400 focus:border-violet-400 focus:outline-none sm:text-sm";

/** "Report translation" button with its small form. Only in the languages in beta. */
export default function ReportTranslation({ className }: { className?: string }) {
  const { t, lang } = useLanguage();
  const pathname = useSitePath();
  const dialog = useRef<HTMLDialogElement>(null);
  const [excerpt, setExcerpt] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"writing" | "sending" | "sent" | "failed">("writing");
  const title = useId();
  if (!isBeta(lang)) return null;

  function open() {
    // The text the visitor selected before tapping is most likely the one with the problem.
    setExcerpt(window.getSelection()?.toString().trim().slice(0, 500) ?? "");
    setNote("");
    setState("writing");
    dialog.current?.showModal();
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    const response = await fetch("/api/translation-report", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, page: pathname, excerpt, note }),
    }).catch(() => null);
    setState(response?.ok ? "sent" : "failed");
  }

  return (
    <>
      <button type="button" onClick={open} className={className ?? "tap-target text-xs font-bold text-violet-300 underline underline-offset-4 hover:text-white"}>
        {t("Reportar tradução", "Report translation")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={title}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="m-0 mt-auto w-full max-w-none rounded-t-3xl border-t border-white/10 bg-night-800 p-0 text-left text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:m-auto sm:max-w-md sm:rounded-3xl sm:border"
      >
        <div className="px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 sm:pt-5">
          <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
          <h2 id={title} className="text-2xl">{t("Reportar tradução", "Report translation")}</h2>
          {state === "sent" ? (
            <div role="status">
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t("Obrigado! Vamos conferir essa tradução.", "Thank you! We will check this translation.")}</p>
              <button type="button" onClick={() => dialog.current?.close()} className="mt-5 w-full rounded-full bg-white/10 px-4 py-3 text-sm font-bold">{t("Fechar", "Close")}</button>
            </div>
          ) : (
            <form onSubmit={send} className="mt-3 space-y-4">
              <label className="block text-sm font-bold text-zinc-200">
                {t("Qual texto está errado?", "Which text is wrong?")}
                <textarea className={field} rows={3} maxLength={500} required value={excerpt} onChange={(event) => setExcerpt(event.target.value)} />
              </label>
              <label className="block text-sm font-bold text-zinc-200">
                {t("Como deveria ficar? (opcional)", "How should it be? (optional)")}
                <textarea className={field} rows={3} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
              </label>
              <p className="text-xs leading-5 text-zinc-400">{t("Não precisa de conta. Guardamos só o que você escrever e o endereço desta página.", "No account needed. We only keep what you write and the address of this page.")}</p>
              {state === "failed" ? <p role="alert" className="text-sm text-red-300">{t("Não foi possível enviar. Tente de novo em alguns minutos.", "It could not be sent. Try again in a few minutes.")}</p> : null}
              <div className="flex gap-2">
                <button type="button" onClick={() => dialog.current?.close()} className="flex-1 rounded-full border border-white/15 px-4 py-3 text-sm font-bold text-zinc-300">{t("Cancelar", "Cancel")}</button>
                <button type="submit" disabled={state === "sending" || !excerpt.trim()} className="flex-[1.4] rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
                  {state === "sending" ? t("Enviando...", "Sending...") : t("Enviar", "Send")}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
