"use client";

import { useEffect, useRef } from "react";
import { characterHeight, characterWidth, paintCharacter } from "./character-art";
import type { CharacterId } from "./character-art";

export default function Portrait({ id, className }: { id: CharacterId; className: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, characterWidth, characterHeight);
    paintCharacter(context, id);
  }, [id]);

  return <canvas ref={canvas} width={characterWidth} height={characterHeight} className={className + " w-auto [image-rendering:pixelated]"} aria-hidden="true" />;
}
