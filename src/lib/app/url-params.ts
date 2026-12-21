/**
 * Writes the filters of a page to its address without reloading it, so a
 * shared link, a refresh and the back button open the same selection.
 * An empty or null value removes the parameter.
 */
export function setUrlParams(changes: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}
