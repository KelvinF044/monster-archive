import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { hasLanguageAddress, languageUrls, localPath, pageUrl, readPath } from "../src/lib/i18n/paths.ts";

const root = new URL("../src/", import.meta.url);

test("the language is read from the address", () => {
  assert.deepEqual(readPath("/pt/members/asa"), { lang: "pt-BR", path: "/members/asa" });
  assert.deepEqual(readPath("/ko"), { lang: "ko", path: "/" });
  assert.deepEqual(readPath("/ja/news"), { lang: "ja", path: "/news" });
  assert.deepEqual(readPath("/members"), { lang: null, path: "/members" });
  assert.deepEqual(readPath("/"), { lang: null, path: "/" });
  // A section that only begins with the letters of a language.
  assert.deepEqual(readPath("/japan"), { lang: null, path: "/japan" });
});

test("a link opens in the visitor's language", () => {
  assert.equal(localPath("/members", "en"), "/members");
  assert.equal(localPath("/members", "pt-BR"), "/pt/members");
  assert.equal(localPath("/", "ko"), "/ko");
  assert.equal(localPath("/#about", "ko"), "/ko#about");
  assert.equal(localPath("/on-this-day?dia=12-22#x", "ja"), "/ja/on-this-day?dia=12-22#x");
  // From one language to another, and back to English.
  assert.equal(localPath("/pt/members?x=1", "ko"), "/ko/members?x=1");
  assert.equal(localPath("/pt", "en"), "/");
});

test("account, admin, games, files and other sites have one address only", () => {
  for (const href of [
    "/games", "/account", "/login?next=/members", "/library", "/u/fan", "/admin/news", "/api/feed", "/games/daily-archive", "/offline",
    "/watch/mv/sheesh/og", "/schedule/calendar.ics", "/schedule/show/ics", "/og.jpg", "https://youtube.com/members", "//example.com/members", "#top",
  ]) assert.equal(localPath(href, "ko"), href);
  assert.equal(hasLanguageAddress("//example.com"), false);
});

test("search engines get the same page in each language", () => {
  assert.equal(pageUrl("/", "en"), "https://www.themonsterarchive.com");
  assert.equal(pageUrl("/", "pt-BR"), "https://www.themonsterarchive.com/pt");
  assert.deepEqual(languageUrls("/members"), {
    en: "https://www.themonsterarchive.com/members", pt: "https://www.themonsterarchive.com/pt/members",
    ko: "https://www.themonsterarchive.com/ko/members", ja: "https://www.themonsterarchive.com/ja/members",
    "x-default": "https://www.themonsterarchive.com/members",
  });
  assert.deepEqual(Object.keys(languageUrls("/shows/sp", ["en", "pt-BR"])), ["en", "pt", "x-default"]);
});

test("every section of the site says if it has one address per language", () => {
  // A new folder in src/app? Add it to SECTIONS in src/lib/i18n/paths.ts, or here when it has a single address.
  const single = new Set(["(account)", "admin", "api", "auth", "games", "library", "lists", "offline", "photo", "ready", "share", "u"]);
  const unknown = readdirSync(new URL("app/", root), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_") && !single.has(entry.name) && !hasLanguageAddress(`/${entry.name}`))
    .map((entry) => entry.name);
  assert.deepEqual(unknown, []);
  for (const lang of ["pt", "ko", "ja"]) assert.equal(existsSync(new URL(`app/${lang}`, root)), false);
});

test("public pages link and navigate in the visitor's language", () => {
  // Use SiteLink, useSitePath and useSiteRouter. ChartsView changes only the filters of the address it is on.
  const allowed = new Set(["components/SiteLink.tsx", "components/NavigationLink.tsx", "components/LanguageProvider.tsx", "lib/i18n/navigation.ts", "components/charts/ChartsView.tsx"]);
  const found = readdirSync(root, { recursive: true }).map((file) => String(file).replaceAll("\\", "/"))
    .filter((file) => /\.tsx?$/.test(file) && !/(^|\/)(admin|Admin|monster-stage)/.test(file) && !allowed.has(file))
    .filter((file) => {
      const text = readFileSync(new URL(file, root), "utf8");
      return /<form[^>]* action=(\{?["`])\//.test(text) || /from "next\/link"/.test(text) || /\busePathname\(/.test(text)
        || (/\buseRouter\(/.test(text) && /\brouter\.(push|replace|prefetch)\(/.test(text));
    });
  assert.deepEqual(found, []);
});
