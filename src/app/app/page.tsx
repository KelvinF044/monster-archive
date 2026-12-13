import type { Metadata } from "next";
import { connection } from "next/server";

import InstallPage from "@/components/app/InstallPage";
import { getLocale } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const pt = locale === "pt-BR";
  return pageMetadata({
    title: pt ? "Instale o app" : "Install the app",
    description: pt
      ? "Instale o MONSTER ARCHIVE no celular: tela cheia, funciona sem internet, grátis e sem loja de apps."
      : "Install MONSTER ARCHIVE on your phone: full screen, works offline, free and without an app store.",
    path: "/app",
    locale,
  });
}

/** themonsterarchive.com/app: how to install the archive on any phone (easy link to share). */
export default function AppPage() {
  return <InstallPage />;
}
