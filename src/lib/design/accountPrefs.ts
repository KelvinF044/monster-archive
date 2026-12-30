"use client";

/** Event that asks BiasTheme to re-read the account's bias/marathon (e.g. right after the profile form is saved). */
export const ACCOUNT_SYNC_EVENT = "ma-account-sync";

export type AccountPrefs = { signedIn: boolean; hasProfile: boolean; bias: string | null; marathon: boolean | null };

/** The browser keeps the session in cookies that start with "sb-". Without them there is no account to ask about. */
const maybeSignedIn = () => /(?:^|; )sb-/.test(document.cookie);

/** Saves a choice on the account too (no-op when signed out; failures are ignored, the device keeps it). */
export function saveAccountPref(body: { bias?: string; marathon?: boolean }): Promise<boolean> {
  if (!maybeSignedIn()) return Promise.resolve(false);
  return fetch("/api/preferences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then((response) => response.ok)
    .catch(() => false);
}

export function loadAccountPrefs(): Promise<AccountPrefs | null> {
  if (!maybeSignedIn()) return Promise.resolve(null);
  return fetch("/api/preferences", { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null);
}
