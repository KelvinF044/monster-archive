import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { IconClose, IconCopy, IconDownload, IconFolder, IconSave } from "../icons";
import ModalFrame from "../ui/ModalFrame";
import { exportCode, importSave, saveFileName, toSaveFile, type SaveError } from "../save";
import { getSystemCopy } from "../system-copy";

/**
 * Save and load: copy a code or download a .json file, and import either one back.
 * Minimal on purpose; the visual pass styles it later.
 */
export default function SaveModal({ game, locale, cancel, onImport, onClose }: {
  game: GameState; locale: Locale; cancel: string; onImport: (game: GameState) => void; onClose: () => void;
}) {
  const t = getSystemCopy(locale).save;
  const [code, setCode] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<SaveError | null>(null);
  const [pasted, setPasted] = useState("");
  const [pending, setPending] = useState<GameState | null>(null);
  const codeRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // The code is made once, from the game as it was when the window opened (the clock is paused).
  const [snapshot] = useState(game);
  useEffect(() => {
    let alive = true;
    void exportCode(snapshot).then((c) => { if (alive) setCode(c); });
    return () => { alive = false; };
  }, [snapshot]);

  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setStatus(t.copied);
    } catch {
      codeRef.current?.select();
      setStatus(t.copyFailed);
    }
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(toSaveFile(snapshot))], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = saveFileName(snapshot);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const tryImport = async (text: string) => {
    setStatus(null);
    const result = await importSave(text);
    if (result.ok) {
      setError(null);
      setPending(result.game);
    } else {
      setPending(null);
      setError(result.error);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    await tryImport(await file.text());
    if (fileRef.current) fileRef.current.value = "";
  };

  const button = "flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10 disabled:opacity-40";

  return (
    <ModalFrame label={t.title} testId="save-modal" z="z-[110]" onClose={onClose} cardClass="flex max-h-full w-full max-w-[34rem]">
      {(close) => (
      <div className="flex max-h-full w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#15101f] shadow-2xl">
        <header className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-2">
          <h2 className="flex items-center gap-2 font-display text-lg tracking-wide text-violet-100"><IconSave size={20} duo={false} />{t.title}</h2>
          <button type="button" data-testid="save-close" onClick={close} aria-label={t.close} title={t.close} className="grid h-9 w-9 place-items-center rounded-full text-zinc-300 hover:bg-white/10"><IconClose size={18} duo={false} /></button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm">
          <section data-testid="save-export">
            <h3 className="font-semibold text-violet-200">{t.exportTitle}</h3>
            <p className="mt-1 text-xs text-zinc-400">{t.exportHint}</p>
            <textarea ref={codeRef} data-testid="save-code" readOnly value={code ?? "…"} rows={3} onFocus={(e) => e.currentTarget.select()}
              className="mt-2 w-full resize-none break-all rounded-xl border border-white/15 bg-black/40 px-3 py-2 font-mono text-[0.65rem] text-zinc-300 outline-none" />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" data-testid="save-copy" disabled={!code} onClick={() => void copy()} className={button}><IconCopy size={14} duo={false} />{t.copyCode}</button>
              <button type="button" data-testid="save-download" onClick={download} className={button}><IconDownload size={14} duo={false} />{t.download}</button>
            </div>
            {status ? <p data-testid="save-status" className="mt-1 text-xs text-emerald-300" aria-live="polite">{status}</p> : null}
          </section>

          <section data-testid="save-import" className="border-t border-white/10 pt-4">
            <h3 className="font-semibold text-violet-200">{t.importTitle}</h3>
            <p className="mt-1 text-xs text-zinc-400">{t.importHint}</p>
            <textarea data-testid="save-import-text" value={pasted} onChange={(e) => setPasted(e.target.value)} rows={3} placeholder={t.pastePlaceholder}
              className="mt-2 w-full resize-none rounded-xl border border-white/15 bg-black/40 px-3 py-2 font-mono text-[0.65rem] outline-none focus:border-violet-400" />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" data-testid="save-import-apply" onClick={() => void tryImport(pasted)} className={button}>{t.importCode}</button>
              <button type="button" data-testid="save-import-file-button" onClick={() => fileRef.current?.click()} className={button}><IconFolder size={14} duo={false} />{t.importFile}</button>
              <input ref={fileRef} data-testid="save-import-file" type="file" accept=".json,application/json" className="hidden"
                onChange={(e) => void onFile(e.target.files?.[0])} />
            </div>
            {error ? <p data-testid="save-error" className="mt-2 text-xs text-red-300" role="alert">{t.errors[error]}</p> : null}
            {pending ? (
              <div data-testid="save-confirm" className="mt-3 rounded-xl border border-amber-300/40 bg-amber-950/30 p-3">
                <p className="font-semibold text-amber-200">{t.confirmTitle}</p>
                <p className="mt-1 text-xs text-zinc-300">{t.confirmText(pending.agencyName, pending.day)}</p>
                <div className="mt-2 flex justify-end gap-2">
                  <button type="button" data-testid="save-confirm-no" onClick={() => setPending(null)} className={button}>{cancel}</button>
                  <button type="button" data-testid="save-confirm-yes" onClick={() => onImport(pending)}
                    className="rounded-full bg-violet-600 px-4 py-1.5 text-xs font-semibold hover:bg-violet-500">{t.confirmYes}</button>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </div>
      )}
    </ModalFrame>
  );
}
