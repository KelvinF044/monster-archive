
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { Anton, Geist, Noto_Sans_KR } from "next/font/google";
import { Suspense } from "react";

import "./globals.css";
import LocaleShell from "@/components/LocaleShell";
import BiasTheme from "@/components/BiasTheme";
import { biasBootScript } from "@/lib/design/biasBoot";
import ScrollToTopOnReload from "@/components/ScrollToTopOnReload";
import PageViewTracker from "@/components/PageViewTracker";
import JsonLd from "@/components/JsonLd";
import { SPLASH_SCREENS } from "@/lib/app/splash";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Poster-style display face for page and section titles.
const display = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

// Korean video titles (Hangul) render with a matching sans instead of the system fallback.
const korean = Noto_Sans_KR({
  variable: "--font-korean",
  subsets: ["latin"],
  preload: false,
});

const siteName = "MONSTER ARCHIVE";

const siteDescription =
  "An independent, fan-made archive dedicated to BABYMONSTER. Explore member profiles, performances, music videos, and memorable moments from every era.";

const socialImage = "/og.jpg";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.themonsterarchive.com"),

  title: {
    default: "MONSTER ARCHIVE | BABYMONSTER Fan Archive",
    template: "%s | MONSTER ARCHIVE",
  },

  description: siteDescription,

  applicationName: siteName,
  creator: siteName,
  publisher: siteName,
  category: "Entertainment",

  // Name and status bar of the app when added to an iPhone home screen.
  appleWebApp: {
    capable: true,
    title: "M. Archive", // short so the iPhone does not cut it
    // The app draws under the iPhone status bar (the header pads itself with the safe area).
    statusBarStyle: "black-translucent",
    // Opening screen while the installed app starts on an iPhone.
    startupImage: SPLASH_SCREENS.map(({ w, h, r }) => ({
      url: `/splash/iphone-${w * r}x${h * r}.png`,
      media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`,
    })),
  },

  openGraph: {
    type: "website",
    url: "https://www.themonsterarchive.com",
    siteName,
    title: "MONSTER ARCHIVE | BABYMONSTER Fan Archive",
    description: siteDescription,
    locale: "en_US",
    alternateLocale: ["pt_BR"],
    images: [
      {
        url: socialImage,
        width: 1200,
        height: 630,
        alt: "MONSTER ARCHIVE — Every Era. Every Stage. Every Memory.",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "MONSTER ARCHIVE | BABYMONSTER Fan Archive",
    description: siteDescription,
    images: [socialImage],
  },
};

// Draw under the phone's home indicator (the bottom bar pads itself with the safe area)
// and tint the browser chrome with the site's night color.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#07060b",
};

function LayoutFallback() {
  return (
    <div className="min-h-screen bg-[#07060b]">
      <div className="h-20 border-b border-white/10" />

      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="h-10 w-64 animate-pulse rounded bg-white/5" />
        <div className="mt-6 h-5 w-96 max-w-full animate-pulse rounded bg-white/5" />
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html suppressHydrationWarning
      lang="en"
      className={`${geistSans.variable} ${display.variable} ${korean.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <link rel="preconnect" href="https://i.ytimg.com" />
        <script dangerouslySetInnerHTML={{ __html: biasBootScript() }} />
        <Suspense fallback={null}><BiasTheme /></Suspense>
        <JsonLd data={{ "@type": "WebSite", name: siteName, alternateName: "The Monster Archive", url: "https://www.themonsterarchive.com", description: siteDescription, inLanguage: ["en", "pt-BR", "ko", "ja"] }} />
        <ScrollToTopOnReload />
        <Suspense fallback={null}><PageViewTracker /></Suspense>
        <Suspense fallback={<LayoutFallback />}>
          <LocaleShell>{children}</LocaleShell>
        </Suspense>
      </body>
    </html>
  );
}
