import type { Concept } from "../../debut.ts";
import { clearShelf, shelve, type Shelf } from "../../stage/scene/sprites.ts";
import { FILM_LOOK, SET_LIGHT } from "./look.ts";
import { compose, dress, loadRaw } from "./people.ts";

/** One member seen from behind, in the dark of the cinema: her hair, her clothes and the light of the screen on the edges. */
export async function paintBack(view: HTMLCanvasElement, face: number, concept: Concept, gone: () => boolean) {
  const raw = await loadRaw(face, concept, []);
  if (!raw || gone()) return;
  const shelf: Shelf = new Set(), done = shelve(shelf);
  try {
    const f = dress(raw, SET_LIGHT.platform, FILM_LOOK[concept], 0.5), x = view.getContext("2d")!;
    compose(f, "normal", "normal", 1, false, true);
    view.width = f.work.width; view.height = f.work.height;
    x.drawImage(f.work, 0, 0);
    // Darker the closer it is to the seat; what faces the screen keeps some light.
    x.globalCompositeOperation = "source-atop"; const g = x.createLinearGradient(0, 0, 0, view.height); g.addColorStop(0, "rgba(10,4,26,0.18)"); g.addColorStop(0.5, "rgba(10,4,26,0.5)"); g.addColorStop(1, "rgba(10,4,26,0.8)"); x.fillStyle = g; x.fillRect(0, 0, view.width, view.height);
    x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.7; x.drawImage(f.rim, 0, 0);
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  } finally { done(); clearShelf(shelf); }
}
