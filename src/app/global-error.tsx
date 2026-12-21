"use client";

import { useEffect } from "react";

/**
 * Last resort, when even the page frame (header, language) fails. It replaces
 * the whole document, so it brings its own style and speaks both languages.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#07060b", color: "#fff", fontFamily: "system-ui, sans-serif", textAlign: "center" }}>
        <title>MONSTER ARCHIVE</title>
        <main style={{ padding: 24, maxWidth: 420 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" width={88} height={88} style={{ borderRadius: 22 }} />
          <h1 style={{ fontSize: 28, margin: "24px 0 8px" }}>Algo deu errado</h1>
          <p style={{ color: "#a1a1aa", margin: 0 }}>O site não carregou. Tente de novo em alguns segundos.</p>
          <p lang="en" style={{ color: "#a1a1aa", margin: "12px 0 0", fontSize: 14 }}>Something went wrong. Please try again in a few seconds.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 28, padding: "12px 24px", border: 0, borderRadius: 999, background: "#8b5cf6", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            Tentar de novo · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
