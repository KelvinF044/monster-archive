export const avatarImportBatchSize = 6;

export type AvatarImportCounts = { added: number; duplicates: number; failed: number };

export type AvatarImportOutcome = "saved" | "existing" | "duplicate" | "invalid" | "unavailable" | "imageUnavailable";

export function countAvatarImports(results: PromiseSettledResult<AvatarImportOutcome>[]): AvatarImportCounts {
  const counts: AvatarImportCounts = { added: 0, duplicates: 0, failed: 0 };
  for (const result of results) {
    if (result.status === "fulfilled" && result.value === "saved") counts.added++;
    else if (result.status === "fulfilled" && (result.value === "existing" || result.value === "duplicate")) counts.duplicates++;
    else counts.failed++;
  }
  return counts;
}
