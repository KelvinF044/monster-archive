"use client";

import { useActionState, useState } from "react";
import HandleField, { useHandleField } from "@/components/account/HandleField";
import { useLanguage } from "@/components/LanguageProvider";
import { useBias } from "@/lib/design/bias";
import { createProfile } from "@/lib/profiles/actions";
import { suggestHandle } from "@/lib/profiles/handle";
import { profileMessages } from "@/lib/profiles/messages";

/** First visit after creating the account: only the username. Everything else waits in "Edit profile". */
export default function FirstProfileForm({ name }: { name: string }) {
  const { t } = useLanguage();
  const copy = profileMessages(t);
  const [state, submit, pending] = useActionState(createProfile, {});
  const [value, setValue] = useState(() => suggestHandle(name));
  const field = useHandleField(value, state);
  // The bias already picked on this device goes along; without it the new profile would erase it.
  const [bias] = useBias();

  return (
    <section aria-labelledby="first-profile" className="mx-auto w-full max-w-xl rounded-3xl border border-purple-400/30 bg-[#100e19]/85 p-5 shadow-xl shadow-black/25 sm:p-8">
      <h2 id="first-profile" className="text-2xl font-black sm:text-3xl">{copy.firstTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-300">{copy.firstText}</p>
      <form action={submit} onSubmit={field.onSubmit} className="mt-5">
        <input type="hidden" name="bias" value={bias} />
        <fieldset disabled={pending} className="space-y-5 disabled:opacity-65">
          <HandleField field={field} value={value} change={setValue}
            className="mt-2 w-full min-w-0 rounded-lg border border-white/20 bg-[#121019] px-4 py-3 text-base text-white focus-visible:border-purple-400 focus-visible:outline-1 focus-visible:outline-purple-400" />
          <button type="submit" className="w-full rounded-full bg-purple-700 px-5 py-3.5 text-sm font-bold text-white hover:bg-purple-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400">
            {pending ? copy.saving : copy.firstSave}
          </button>
          {state.result && <p role="alert" className="text-sm text-red-200">{copy[state.result]}</p>}
        </fieldset>
      </form>
    </section>
  );
}
