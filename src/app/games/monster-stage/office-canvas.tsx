"use client";

import { useEffect, useRef } from "react";
import type { mountOffice } from "./office-scene";

type OfficeCanvasProps = {
  atRehearsal: boolean;
  training: boolean;
  onError: () => void;
};

export default function OfficeCanvas({ atRehearsal, training, onError }: OfficeCanvasProps) {
  const host = useRef<HTMLDivElement>(null);
  const office = useRef<ReturnType<typeof mountOffice> | null>(null);
  const activity = useRef({ atRehearsal, training });

  useEffect(() => {
    activity.current = { atRehearsal, training };
    office.current?.setActivity(atRehearsal, training);
  }, [atRehearsal, training]);

  useEffect(() => {
    let mounted = true;
    import("./office-scene").then(({ mountOffice }) => {
      if (!mounted || !host.current) return;
      office.current = mountOffice(host.current);
      office.current.setActivity(activity.current.atRehearsal, activity.current.training);
    }).catch(() => { if (mounted) onError(); });
    return () => {
      mounted = false;
      office.current?.destroy();
      office.current = null;
    };
  }, [onError]);

  return <div ref={host} className="pointer-events-none absolute inset-0 [&>canvas]:block [&>canvas]:size-full" aria-hidden="true" />;
}
