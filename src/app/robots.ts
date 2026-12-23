import type { MetadataRoute } from "next";

const SITE_URL = "https://www.themonsterarchive.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api/",
        "/auth/",
        "/login",
        "/account",
        "/library",
        // Filtered lists, in every language: endless addresses for content that is already in the sitemap (see lib/crawlers).
        "/*schedule?",
        "/*on-this-day?",
        "/*news?*category=",
        "/*news?*era=",
        "/*news?*member=",
        "/*news?*q=",
        // Data the open page asks for when a link comes into view.
        "/*_rsc=",
      ],
    },

    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
