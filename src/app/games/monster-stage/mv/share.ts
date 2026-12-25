/** What to do with the saved video: the share sheet of the phone, or a download. Both need a tap of the player: the recording takes longer than the one that started it lasts. */

export const canShareFile = (file: File) => typeof navigator !== "undefined" && typeof navigator.share === "function" && Boolean(navigator.canShare?.({ files: [file] }));

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file), a = document.createElement("a");
  a.href = url; a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export async function shareFile(file: File, text?: string): Promise<"shared" | "downloaded" | "cancelled"> {
  if (canShareFile(file)) {
    try { await navigator.share({ files: [file], title: "Monster Stage", ...(text ? { text } : {}) }); return "shared"; } catch (e) {
      // Closed without sending is an answer; anything else, and the file still has to reach the player.
      if ((e as Error)?.name === "AbortError") return "cancelled";
    }
  }
  downloadFile(file);
  return "downloaded";
}
