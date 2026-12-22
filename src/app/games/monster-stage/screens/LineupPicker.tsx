import type { Trainee } from "../engine";
import { SONG_ATTRS, stageScore, type Song } from "../phase0";
import Portrait from "../portrait";
import type { Copy } from "../ui/shared";

export const SONGS: Song[] = ["ballad", "dance", "hiphop"];

/** Song style and who goes on stage: shared by the showcase and the street stage. */
export default function LineupPicker({ prefix, copy, song, onSong, trainees, picked, onToggle }: {
  /** Start of the test ids: "showcase" or "street". */
  prefix: string; copy: Copy; song: Song; onSong: (s: Song) => void; trainees: Trainee[]; picked: string[]; onToggle: (id: string) => void;
}) {
  const [a, b] = SONG_ATTRS[song];
  return (
    <>
      <div className="grid shrink-0 grid-cols-3 gap-2 sm:flex sm:flex-wrap" role="group">
        {SONGS.map((sg) => (
          <button key={sg} type="button" data-fx="song" data-testid={`${prefix}-song-${sg}`} onClick={() => onSong(sg)} aria-pressed={song === sg}
            className={`rounded-xl border px-2.5 py-2 text-left sm:px-4 ${song === sg ? "border-[#ff2e88] bg-[#ff2e88]/25" : "border-white/15 bg-black/60 hover:border-violet-400"}`}>
            <span className="block font-semibold">{copy.songs[sg]}</span>
            <span className="block text-xs text-zinc-300">{copy.songAttrs[sg]}</span>
          </button>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-5">
        {trainees.map((t) => {
          const on = picked.includes(t.id);
          return (
            <button key={t.id} type="button" data-fx="trainee" data-testid={`${prefix}-trainee`} data-trainee-id={t.id} onClick={() => onToggle(t.id)} aria-pressed={on}
              className={`flex gap-2 rounded-xl border p-2 text-left ${on ? "border-[#ff2e88] bg-[#2a0f22]/85" : "border-white/15 bg-black/65 hover:border-violet-400"}`}>
              <Portrait look={t.look} className="h-16 w-16 shrink-0 rounded-lg" title={t.name} />
              <span className="min-w-0 text-xs">
                <span className="block truncate text-sm font-semibold">{t.name}</span>
                <span className="block text-zinc-300">{copy.attrs[a]} {Math.floor(t.attrs[a])} · {copy.attrs[b]} {Math.floor(t.attrs[b])}</span>
                <span className="block text-zinc-400">{copy.energy} {Math.round(t.energy)} · {copy.mood} {Math.round(t.mood)}</span>
                <span className="block font-semibold text-amber-200">{copy.stagePower}: {Math.round(stageScore(t, song))}</span>
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Average strength of the chosen ones, as shown next to the start button. */
export function lineupPower(trainees: Trainee[], picked: string[], song: Song) {
  const members = trainees.filter((t) => picked.includes(t.id));
  return members.length ? Math.round(members.reduce((sum, t) => sum + stageScore(t, song), 0) / members.length) : 0;
}
