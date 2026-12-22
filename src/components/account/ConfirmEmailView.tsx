"use client";

import Link from "@/components/SiteLink";
import { authMessages } from "@/lib/auth/messages";

import { useLanguage } from "@/components/LanguageProvider";

export default function ConfirmEmailView({ confirm }: { confirm: () => Promise<void> }) {
  const { t } = useLanguage();
  const copy = authMessages(t);
  return (
    <main className="auth-screen flex min-h-[calc(100svh-5rem)] justify-center px-4 py-12 text-white sm:py-16">
      <div className="w-full max-w-md">
        <h1 className="mb-8 text-center text-3xl font-black">{copy.confirmEmail}</h1>
        <div className="auth-card space-y-5 rounded-2xl border p-5 sm:p-7">
          <p className="text-sm text-zinc-300">{copy.confirmEmailHelp}</p>
          <form action={confirm}>
            <button type="submit" className="w-full rounded-full bg-white px-5 py-3.5 text-sm font-bold text-black transition hover:bg-purple-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400">{copy.confirmEmail}</button>
          </form>
          <Link href="/login" className="block text-center text-sm font-semibold text-purple-300 hover:underline">{copy.backToLogin}</Link>
        </div>
      </div>
    </main>
  );
}
