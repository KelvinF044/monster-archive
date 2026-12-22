"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { localPath } from "@/lib/i18n/paths";

type Props = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

/** Link of the public site: write the path without language ("/members") and it opens in the visitor's language ("/pt/members"). */
export default function SiteLink({ href, ...props }: Props) {
  const { lang } = useLanguage();
  return <NextLink {...props} href={localPath(href, lang)} />;
}
