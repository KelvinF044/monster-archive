"use client";

import { createClient } from "@/lib/supabase/client";
import { PUSH_TOPICS, type PushTopic } from "@/lib/push/topics";

export type PushSupport =
  | "supported"
  | "needs-install" // iPhone/iPad: Apple only allows notifications in the installed app
  | "unsupported"; // old browser, or in-app browsers (Instagram, X...)

export function pushSupport(): PushSupport {
  if (typeof window === "undefined") return "unsupported";
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (ios && !standalone) return "needs-install";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  return "supported";
}

function vapidKey() {
  const base64 = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

async function registration() {
  const existing = await navigator.serviceWorker.getRegistration("/");
  return existing ?? navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

export async function currentSubscription() {
  if (pushSupport() !== "supported") return null;
  const reg = await registration();
  return reg.pushManager.getSubscription();
}

/** Topics saved for this phone, or null when it is not subscribed. */
export async function savedTopics(): Promise<PushTopic[] | null> {
  const subscription = await currentSubscription();
  if (!subscription) return null;
  const { data } = await createClient().rpc("push_subscription_topics", { p_endpoint: subscription.endpoint });
  return data ? (data as PushTopic[]) : null;
}

async function save(subscription: PushSubscription, topics: PushTopic[], locale: string) {
  const json = subscription.toJSON();
  const { data, error } = await createClient().rpc("push_subscribe", {
    p_endpoint: json.endpoint,
    p_p256dh: json.keys?.p256dh,
    p_auth: json.keys?.auth,
    p_topics: topics,
    p_locale: locale === "en" ? "en" : "pt-BR",
  });
  if (error) throw new Error(error.message);
  return data as PushTopic[];
}

/** Asks permission (must run from a tap) and subscribes this phone to the chosen topics. */
export async function enablePush(locale: string, topics: PushTopic[] = [...PUSH_TOPICS]) {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return { ok: false as const, permission };
  const reg = await registration();
  await navigator.serviceWorker.ready;
  const subscription =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKey() }));
  const saved = await save(subscription, topics, locale);
  window.dispatchEvent(new Event("ma-push-changed")); // shows the bell in the header
  return { ok: true as const, topics: saved };
}

export async function updateTopics(topics: PushTopic[], locale: string) {
  const subscription = await currentSubscription();
  if (!subscription) throw new Error("not subscribed");
  return save(subscription, topics, locale);
}

export async function disablePush() {
  const subscription = await currentSubscription();
  if (!subscription) return;
  await createClient().rpc("push_unsubscribe", { p_endpoint: subscription.endpoint });
  await subscription.unsubscribe();
}

export async function sendTestPush(locale: string) {
  const subscription = await currentSubscription();
  if (!subscription) return false;
  const response = await fetch("/api/push/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...subscription.toJSON(), locale: locale === "en" ? "en" : "pt-BR" }),
  });
  return response.ok;
}
