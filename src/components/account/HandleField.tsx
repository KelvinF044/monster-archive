"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { ProfileState } from "@/lib/profiles/actions";
import { handleProblem, tidyHandle } from "@/lib/profiles/handle";
import { profileMessages } from "@/lib/profiles/messages";

/**
 * The username accepts anything: it is arranged as the person types, and what still does not fit is explained
 * next to the field. No pattern or length attributes, which make the browser refuse the form with its own words.
 */
export function useHandleField(value: string, state: ProfileState) {
  const input = useRef<HTMLInputElement>(null);
  const [checked, setChecked] = useState(false);
  const handle = tidyHandle(value);
  const problem = handleProblem(handle);
  // The answer of the server is about the name that was sent, not about the one being typed now.
  const refused = state.handleError && state.handle === handle ? state.handleError : null;
  // While typing, only complain about what more typing does not solve.
  const early = problem === "handleSymbols" || problem === "handleLong" || problem === "handleStart";

  useEffect(() => {
    if (state.handleError) input.current?.focus();
  }, [state]);

  return {
    input, handle,
    error: refused ?? (problem && (checked || early) ? problem : null),
    onBlur: () => { if (value) setChecked(true); },
    onSubmit: (event: FormEvent) => {
      if (!problem) return;
      event.preventDefault();
      setChecked(true);
      input.current?.focus();
    },
  };
}

export default function HandleField({ field, value, change, className }: {
  field: ReturnType<typeof useHandleField>;
  value: string;
  change: (value: string) => void;
  className: string;
}) {
  const { t } = useLanguage();
  const copy = profileMessages(t);
  const { input, handle, error, onBlur } = field;

  return (
    <div className="min-w-0 text-sm">
      <label htmlFor="profile-handle" className="block font-semibold text-zinc-100">{copy.handle}</label>
      <input ref={input} id="profile-handle" name="handle" value={value} onChange={(event) => change(event.currentTarget.value)} onBlur={onBlur}
        autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
        aria-invalid={Boolean(error)} aria-describedby="profile-handle-error profile-handle-preview profile-handle-hint" className={className} />
      <p id="profile-handle-error" role="alert" className="text-sm text-red-200 not-empty:mt-2">{error && copy[error]}</p>
      <p id="profile-handle-preview" className="break-all text-zinc-200 not-empty:mt-2">
        {handle && handle !== value && <>{copy.handlePreview} <strong className="text-purple-200">@{handle}</strong></>}
      </p>
      <p id="profile-handle-hint" className="mt-2 text-xs text-zinc-400">{copy.handleHint}</p>
    </div>
  );
}
