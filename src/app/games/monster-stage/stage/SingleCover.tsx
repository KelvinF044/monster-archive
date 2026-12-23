import type { SongTheme } from "../content/road-copy";
import type { SongStyle } from "./contract";
import SongCover from "./SongCover";

/** Placeholder with the agreed API: the cover of the Visual team wins at the merge. */
export default function SingleCover({ genre, title, group, className = "" }: { genre: SongStyle; theme: SongTheme; title: string; group?: string; faces: number[]; className?: string }) {
  return (
    <span data-testid="single-cover" role="img" aria-label={group ? `${title}. ${group}` : title} className={`relative block aspect-square overflow-hidden ${className}`}>
      <SongCover style={genre} seed={0} className="absolute inset-0 h-full w-full" />
    </span>
  );
}
