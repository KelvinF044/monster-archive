import { useState } from "react";

import Backdrop from "../backdrops";
import Portrait from "../portrait";
import type { Line } from "../story";
import type { Copy } from "../ui/shared";

/** Visual-novel style story scene: one line at a time over a painted background. */
export default function StoryScene({ lines, copy, onDone }: { lines: Line[]; copy: Copy; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const line = lines[index];
  const advance = () => (index + 1 >= lines.length ? onDone() : setIndex(index + 1));

  return (
    <div data-testid="story-scene" className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <div key={line.bg} className="ms-fade absolute inset-0"><Backdrop id={line.bg ?? "city"} /></div>

      {line.speaker === "news" ? (
        <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center p-4">
          <div className="ms-fade w-full max-w-[40rem] rounded-xl border-2 border-zinc-300 bg-[#f4efe4] p-5 text-zinc-900 shadow-2xl">
            <p className="border-b-2 border-zinc-900 pb-1 font-display text-xl tracking-wider">{copy.news}</p>
            <p className="mt-3 font-serif text-lg font-bold leading-snug lg:text-2xl">{line.text}</p>
          </div>
        </div>
      ) : <div className="flex-1" />}

      <div className="relative z-10 mx-auto w-full max-w-[64rem] px-3 pb-3 lg:px-6 lg:pb-6">
        {line.speaker === "rival" ? (
          <Portrait look="rival" crop="full" className="pointer-events-none mb-[-1px] ml-4 aspect-[448/608] h-[min(42dvh,24rem)] w-auto rounded-t-2xl drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_80%,transparent)]" title={copy.rival} />
        ) : null}
        {line.speaker === "mentor" ? (
          <Portrait look="mentor" crop="full" className="pointer-events-none mb-[-1px] ml-4 aspect-[448/608] h-[min(42dvh,24rem)] w-auto rounded-t-2xl drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_80%,transparent)]" title={copy.mentor} />
        ) : null}
        <button type="button" data-testid="scene-next" onClick={advance}
          className="relative block w-full rounded-2xl border border-white/15 bg-black/75 px-5 py-4 text-left shadow-xl backdrop-blur hover:border-violet-400/60 lg:px-7 lg:py-5">
          {line.speaker === "mentor" ? <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[#ff7ab8]">{copy.mentor}</p> : null}
          {line.speaker === "rival" ? <p className="mb-1 text-xs font-bold uppercase tracking-widest text-sky-300">{copy.rival} · Vanta Entertainment</p> : null}
          {line.speaker !== "news" ? (
            <p className={`text-base leading-relaxed lg:text-lg ${line.speaker === "narrator" ? "italic text-zinc-200" : "text-zinc-50"}`}>{line.text}</p>
          ) : null}
          <p className="mt-2 flex items-center justify-between text-xs text-zinc-400">
            <span>{index + 1}/{lines.length}</span>
            <span>{copy.next} ▸</span>
          </p>
        </button>
        <div className="mt-2 flex justify-end">
          <button type="button" data-testid="scene-skip" onClick={onDone} className="rounded bg-black/50 px-2 py-0.5 text-xs text-zinc-300 underline-offset-2 hover:underline">{copy.skip}</button>
        </div>
      </div>
    </div>
  );
}
