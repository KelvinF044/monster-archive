"use client";

import { useEffect, useState } from "react";

let cache: Record<string, string> | null = null;
let pending: Promise<Record<string, string>> | null = null;

function load() {
  pending ??= fetch("/api/member-images")
    .then((response) => (response.ok ? response.json() : { images: {} }))
    .then((body: { images?: Record<string, string> }) => (cache = body.images ?? {}))
    .catch(() => (cache = {}));
  return pending;
}

/** Member photos for small avatars, loaded once per visit and shared by every component. */
export function useMemberImages() {
  const [images, setImages] = useState<Record<string, string>>(cache ?? {});
  useEffect(() => {
    if (cache) return;
    let alive = true;
    load().then((result) => { if (alive) setImages(result); });
    return () => { alive = false; };
  }, []);
  return images;
}
