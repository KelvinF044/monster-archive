import { isBeta, type BetaLang, type Lang } from "../config";
import type { Table } from "../translate";

/** Each language is its own file, downloaded only by who uses it. */
const loaders: Record<BetaLang, () => Promise<Table>> = {
  ko: () => import("./ko").then((file) => file.default),
  ja: () => import("./ja").then((file) => file.default),
};

const loaded = new Map<BetaLang, Promise<Table>>();

export function loadTable(lang: BetaLang): Promise<Table> {
  const ready = loaded.get(lang) ?? loaders[lang]();
  if (!loaded.has(lang)) {
    loaded.set(lang, ready);
    // A failed download (offline) must be tried again next time.
    ready.catch(() => loaded.delete(lang));
  }
  return ready;
}

/** Brings the language file when the visitor is about to choose it. */
export function preloadLanguage(lang: Lang) {
  if (isBeta(lang)) loadTable(lang).catch(() => {});
}
