import type { Metadata } from "next";
import { connection } from "next/server";

import InstallPage from "@/components/app/InstallPage";
import { getTranslate } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const t = await getTranslate();
  const { locale } = t;
  return pageMetadata({
    title: t("Instale o app", "Install the app"),
    description: t("Instale o MONSTER ARCHIVE no celular: tela cheia, funciona sem internet, grátis e sem loja de apps.", "Install MONSTER ARCHIVE on your phone: full screen, works offline, free and without an app store."),
    path: "/app",
    locale,
  });
}

/** themonsterarchive.com/app: how to install the archive on any phone (easy link to share). */
export default function AppPage() {
  return <InstallPage />;
}
