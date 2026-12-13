import type { MetadataRoute } from "next";

/** Lets phones install the site as an app with its own name, icon and dark splash screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Monster Archive · BABYMONSTER fan archive",
    short_name: "M. Archive", // fits under the home-screen icon (iPhone shows ~12 characters)
    description: "An independent, fan-made archive dedicated to BABYMONSTER. Arquivo feito por fãs do BABYMONSTER.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#07060b",
    theme_color: "#07060b",
    categories: ["entertainment", "music"],
    lang: "pt-BR",
    // Opening the app from a shortcut or a notification reuses the open window instead of stacking new ones.
    launch_handler: { client_mode: ["navigate-existing", "auto"] },
    // Android: the app shows up in the phone's "Share" menu (YouTube links open in the archive / admin import).
    share_target: { action: "/share", method: "GET", params: { title: "title", text: "text", url: "url" } },
    // Long-press the app icon: quick ways in (names in both languages, the manifest has only one).
    shortcuts: [
      { name: "Agenda · Schedule", short_name: "Agenda", url: "/schedule", icons: [{ src: "/icons/shortcut-schedule.png", sizes: "96x96", type: "image/png" }] },
      { name: "Novidades · What's new", short_name: "Novidades", url: "/whats-new", icons: [{ src: "/icons/shortcut-news.png", sizes: "96x96", type: "image/png" }] },
      { name: "Arquivo Diário · Daily Archive", short_name: "Arquivo Diário", url: "/games/daily-archive", icons: [{ src: "/icons/shortcut-daily.png", sizes: "96x96", type: "image/png" }] },
      { name: "Buscar · Search", short_name: "Buscar", url: "/?search=1", icons: [{ src: "/icons/shortcut-search.png", sizes: "96x96", type: "image/png" }] },
    ],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
