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
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
