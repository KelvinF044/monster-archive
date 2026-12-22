/**
 * Shortest text worth searching: two letters, or a single Korean, Japanese or Chinese
 * character, because one of them can be a whole title ("춤").
 */
export function isSearchable(term: string): boolean {
  return term.length >= 2 || /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7a3]/.test(term);
}
