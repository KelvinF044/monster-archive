"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import AdminLogoutButton from "@/components/AdminLogoutButton";
import { adminButton, adminPanel } from "@/components/admin-ui";
import { useAdminText } from "@/components/useAdminText";
import { createClient } from "@/lib/supabase/client";

type Step =
  | { kind: "loading" }
  | { kind: "enroll"; factorId: string; qrCode: string; secret: string }
  | { kind: "verify"; factorId: string }
  | { kind: "error" };

const FRIENDLY_NAME = "Monster Archive Admin";

/**
 * Two-step verification for the Admin (TOTP authenticator app).
 * First visit: shows a QR code to add the account to the app, then asks for a code.
 * Later visits: only asks for the 6-digit code.
 */
export default function AdminTwoStepVerification({ next }: { next: string }) {
  const t = useAdminText();
  const router = useRouter();
  const [step, setStep] = useState<Step>({ kind: "loading" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function prepare() {
      const supabase = createClient();
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (cancelled) return;
      if (error || !data) return setStep({ kind: "error" });

      const verified = data.totp[0];
      if (verified) return setStep({ kind: "verify", factorId: verified.id });

      // Abandoned setup attempts leave unverified factors behind: remove them first.
      for (const factor of data.all) {
        if (factor.factor_type === "totp" && factor.status !== "verified") {
          await supabase.auth.mfa.unenroll({ factorId: factor.id });
        }
      }
      const enrolled = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: FRIENDLY_NAME,
        issuer: "Monster Archive",
      });
      if (cancelled) return;
      if (enrolled.error || !enrolled.data) return setStep({ kind: "error" });
      setStep({
        kind: "enroll",
        factorId: enrolled.data.id,
        qrCode: enrolled.data.totp.qr_code,
        secret: enrolled.data.totp.secret,
      });
    }
    prepare().catch(() => !cancelled && setStep({ kind: "error" }));
    return () => { cancelled = true; };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (step.kind !== "enroll" && step.kind !== "verify") return;
    const clean = code.replace(/\D/g, "");
    if (clean.length !== 6) return setMessage("Enter the 6-digit code from the app.");

    setBusy(true);
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: step.factorId, code: clean });
    if (error) {
      setBusy(false);
      setCode("");
      return setMessage("That code did not work. Wait for a new code in the app and try again.");
    }
    router.replace(next);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#08090d] px-4 py-10 text-white">
      <section className={`${adminPanel} w-full max-w-md p-6 sm:p-8`}>
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-purple-300">{t("Admin security")}</p>
        <h1 className="mt-2 text-2xl font-black">{t("Two-step verification")}</h1>

        {step.kind === "loading" && <p className="mt-4 text-sm text-zinc-400">{t("Loading...")}</p>}

        {step.kind === "error" && (
          <p role="alert" className="mt-4 text-sm text-red-300">
            {t("Could not start the verification. Reload the page and try again.")}
          </p>
        )}

        {step.kind === "enroll" && (
          <div className="mt-4 space-y-4 text-sm text-zinc-300">
            <p>{t("The Admin now asks for a code from an authenticator app (for example Google Authenticator or Microsoft Authenticator), in addition to your password.")}</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>{t("Open the authenticator app on your phone and add a new account.")}</li>
              <li>{t("Scan the QR code below.")}</li>
              <li>{t("Type the 6-digit code that the app shows.")}</li>
            </ol>
            {/* eslint-disable-next-line @next/next/no-img-element -- QR code is an inline SVG data URL */}
            <img src={step.qrCode} alt={t("QR code for the authenticator app")} width={192} height={192} className="mx-auto rounded-lg bg-white p-2" />
            <details className="text-xs text-zinc-400">
              <summary className="cursor-pointer font-bold text-zinc-300">{t("Can't scan? Type this key in the app")}</summary>
              <code className="mt-2 block break-all rounded bg-black/40 p-2 font-mono text-zinc-200">{step.secret}</code>
            </details>
          </div>
        )}

        {step.kind === "verify" && (
          <p className="mt-4 text-sm text-zinc-300">{t("Open your authenticator app and type the 6-digit code for Monster Archive.")}</p>
        )}

        {(step.kind === "enroll" || step.kind === "verify") && (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <label className="block text-xs font-bold text-zinc-300" htmlFor="admin-mfa-code">{t("Code from the app")}</label>
            <input
              id="admin-mfa-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]*"
              maxLength={7}
              autoFocus
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 text-center font-mono text-2xl tracking-[0.4em] text-white outline-none focus:border-purple-400"
            />
            {message && <p role="alert" className="text-xs text-red-300">{t(message)}</p>}
            <button type="submit" disabled={busy} className={`${adminButton.primary} w-full`}>
              {busy ? t("Checking...") : t("Confirm")}
            </button>
          </form>
        )}

        <div className="mt-6 flex justify-end">
          <AdminLogoutButton />
        </div>
      </section>
    </main>
  );
}
