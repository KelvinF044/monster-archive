import type { Expression } from "../../expressions";
import Portrait from "../../portrait";
import { lookOf } from "./data";

/** A round face in a chat, with the colour of the person around it. */
export function ChatFace({ face, expression, colour, title, size = "h-12 w-12", gone = false }: { face: number; expression: Expression; colour: string; title?: string; size?: string; gone?: boolean }) {
  return (
    <span className={`relative block shrink-0 rounded-full p-[0.15rem] ${size}`} style={{ background: `linear-gradient(140deg, ${colour}, #fff 55%, ${colour})` }}>
      <Portrait look={lookOf(face)} title={title} expression={expression} className={`h-full w-full rounded-full border-2 border-white bg-[#e9dcff] ${gone ? "opacity-60 grayscale" : ""}`} />
    </span>
  );
}

/** The group: three faces that overlap. */
export function GroupFaces({ faces, size = "h-12 w-12" }: { faces: { face: number; expression: Expression }[]; size?: string }) {
  const AT = ["left-0 top-0 h-[62%] w-[62%] z-10", "right-0 top-[8%] h-[52%] w-[52%]", "bottom-0 left-[24%] h-[54%] w-[54%] z-20"];
  return (
    <span className={`relative block shrink-0 ${size}`}>
      {faces.slice(0, 3).map((f, i) => <Portrait key={`${f.face}-${i}`} look={lookOf(f.face)} expression={f.expression} className={`absolute rounded-full border-2 border-white bg-[#e9dcff] ${AT[i]}`} />)}
    </span>
  );
}
