"use client";

import { useImperativeHandle, type Ref } from "react";

import Backdrop from "../../backdrops";
import Portrait from "../../portrait";
import type { StageSceneHandle, StageSceneProps } from "../contract";

/** STUB (Visual is building it): backdrop and performers standing still. */
export default function StageScene({ performers, ref }: StageSceneProps & { ref?: Ref<StageSceneHandle> }) {
  useImperativeHandle(ref, () => ({ hit: () => {}, setHype: () => {}, setSection: () => {}, finale: () => {} }), []);
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <Backdrop id="showcase" />
      <div className="absolute inset-x-0 bottom-1/3 flex justify-center">
        {performers.map((p) => <Portrait key={p.id} look={p.look} crop="full" cutout className="w-[28vw] max-w-52 !object-contain" />)}
      </div>
    </div>
  );
}
