"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { localPath, readPath } from "./paths";

/** The page on the screen, without the language: "/members" on /pt/members too. */
export function useSitePath() {
  return readPath(usePathname()).path;
}

/** useRouter that opens the pages of the site in the visitor's language. */
export function useSiteRouter() {
  const router = useRouter();
  const { lang } = useLanguage();
  return useMemo<ReturnType<typeof useRouter>>(() => ({
    ...router,
    push: (href, options) => router.push(localPath(href, lang), options),
    replace: (href, options) => router.replace(localPath(href, lang), options),
    prefetch: (href, options) => router.prefetch(localPath(href, lang), options),
  }), [router, lang]);
}
