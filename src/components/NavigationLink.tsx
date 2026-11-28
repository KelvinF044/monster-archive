"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

export default function NavigationLink({ href, ...props }: Props) {
  const router = useRouter();

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        const current = new URL(window.location.href);
        const destination = new URL(href, current);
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
