import { useState } from "react";

import Centered from "../ui/Centered";
import type { Copy } from "../ui/shared";

/** Name the agency and the manager. */
export default function SetupScreen({ copy, onDone }: { copy: Copy; onDone: (agency: string, manager: string) => void }) {
  const [agency, setAgency] = useState("");
  const [manager, setManager] = useState("");
  const ready = agency.trim().length >= 2 && manager.trim().length >= 2;

  return (
    <Centered bg>
      <form
        data-testid="setup-form"
        className="w-full max-w-md rounded-3xl border border-white/15 bg-black/70 p-6 backdrop-blur"
        onSubmit={(e) => { e.preventDefault(); if (ready) onDone(agency.trim().slice(0, 40), manager.trim().slice(0, 30)); }}
      >
        <h1 className="font-display text-3xl text-violet-200">{copy.setupTitle}</h1>
        <label className="mt-5 block text-sm text-zinc-300">
          {copy.agencyLabel}
          <input data-testid="setup-agency" value={agency} onChange={(e) => setAgency(e.target.value)} maxLength={40} placeholder={copy.agencyPlaceholder}
            className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-base outline-none focus:border-violet-400" />
        </label>
        <label className="mt-4 block text-sm text-zinc-300">
          {copy.managerLabel}
          <input data-testid="setup-manager" value={manager} onChange={(e) => setManager(e.target.value)} maxLength={30} placeholder={copy.managerPlaceholder}
            className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-base outline-none focus:border-violet-400" />
        </label>
        <button type="submit" data-testid="setup-start" disabled={!ready} className="mt-6 w-full rounded-full bg-violet-600 py-3 font-semibold enabled:hover:bg-violet-500 disabled:opacity-40">
          {copy.start}
        </button>
      </form>
    </Centered>
  );
}
