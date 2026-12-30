"use client";

import Link from "@/components/SiteLink";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { localPath } from "@/lib/i18n/paths";

type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

/**
 * Link of the menus. The page only loads on the click: the menus are on every page, and loading all their pages
 * ahead cost the server 10 extra pages per visit on phones and 48 on computers.
 */
export default function NavigationLink({ href, ...props }: Props) {
  const router = useRouter();
  const { lang } = useLanguage();

  return (
    <Link
      prefetch={false}
      {...props}
      href={href}
      onNavigate={(event) => {
        const current = new URL(window.location.href);
        const destination = new URL(localPath(href, lang), current);
        if (destination.hash) return;

        // Next preserves the scroll when the destination page is already visible.
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        if (destination.href === current.href) {
          event.preventDefault();
          router.refresh();
        }
      }}
    />
  );
}
