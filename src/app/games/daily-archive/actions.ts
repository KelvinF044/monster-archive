"use server";

import { archivePreviewEnabled, evaluateGuess } from "./round";

export async function submitGuess(slug: string) {
  if (!archivePreviewEnabled || typeof slug !== "string") return null;

  return evaluateGuess(slug);
}
