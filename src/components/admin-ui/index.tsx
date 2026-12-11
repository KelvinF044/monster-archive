import type { ReactNode } from "react";

import AdminText from "@/components/AdminText";

/**
 * Shared building blocks for admin screens. New and redesigned pages use
 * these so headings, buttons and panels look the same everywhere.
 */
export const adminButton = {
  primary: "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-black text-black transition hover:bg-purple-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400",
  secondary: "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-bold text-zinc-200 transition hover:border-purple-400/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400",
  danger: "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-400/30 px-4 py-2 text-xs font-bold text-red-200 transition hover:border-red-400/70 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400",
  link: "text-xs font-bold text-purple-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-purple-400",
};

export const adminPanel = "rounded-xl border border-white/10 bg-white/[0.03]";

export function AdminPage({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#08090d] px-4 py-10 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">{children}</div>
    </main>
  );
}

/** Page title block. Text props are English keys translated with AdminText. */
export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5 border-b border-white/10 pb-8">
      <div className="min-w-0">
        <p className="text-xs font-bold tracking-[0.3em] text-purple-400"><AdminText>{eyebrow}</AdminText></p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl"><AdminText>{title}</AdminText></h1>
        {description && <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-400"><AdminText>{description}</AdminText></p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

export function AdminSectionTitle({ id, children }: { id?: string; children: string }) {
  return (
    <h2 id={id} className="mb-4 text-sm font-bold tracking-widest text-zinc-400">
      <AdminText>{children}</AdminText>
    </h2>
  );
}
