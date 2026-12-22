import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getArchiveCopy } from "./copy";
import type { Guess } from "./round";
import { languageOf } from "@/lib/i18n/config";

const tiles = {
  match: "🟩",
  different: "🟥",
  unknown: "⬜",
  earlier: "⬇️",
  later: "⬆️",
} as const;

type ShareGuess = Pick<Guess, "format" | "era" | "release" | "year">;

export default function ShareResult({
  day,
  guesses,
  path,
}: {
  day: string;
  guesses: ShareGuess[];
  path: string;
}) {
  const { lang, locale, t } = useLanguage();
  const copy = getArchiveCopy(t);
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(day));
  const attempts = guesses.length === 1 ? copy.oneAttempt : copy.attempts(guesses.length);
  const rows = [...guesses].reverse().map(({ format, era, release, year }) =>
    [format, era, release, year].map((comparison) => tiles[comparison]).join("")
  );
  const text = [`${copy.name} · ${date}`, attempts, "", ...rows].join("\n");
  const [link, setLink] = useState("");

  async function shareResult() {
    setStatus("idle");
    const link = new URL(path, window.location.origin);
    link.searchParams.set("lang", languageOf(lang).query); // preview in the sharer's language
    const url = link.href;

    if (navigator.share) {
      try {
        await navigator.share({ text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setStatus("copied");
    } catch {
      setLink(url);
      setStatus("manual");
    }
  }

  return (
    <>
      <button type="button" className="daily-archive-watch-link daily-archive-share-button" onClick={shareResult}>
        {copy.share}
      </button>
      {status !== "idle" && (
        <div className="daily-archive-share-feedback">
          <p role="status">{status === "copied" ? copy.shareCopied : copy.shareManual}</p>
          {status === "manual" && (
            <textarea
              aria-label={copy.share}
              value={`${text}\n${link}`}
              readOnly
              onFocus={(event) => event.currentTarget.select()}
            />
          )}
        </div>
      )}
    </>
  );
}
