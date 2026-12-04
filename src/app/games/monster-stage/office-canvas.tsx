"use client";

import { useEffect, useRef } from "react";
import type { mountOffice } from "./office-scene";

export default function OfficeCanvas({ training, onError }: { training: boolean; onError: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const office = useRef<ReturnType<typeof mountOffice> | null>(null);
  const currentTraining = useRef(training);

  useEffect(() => {
    currentTraining.current = training;
    office.current?.setTraining(training);
  }, [training]);

  useEffect(() => {
    let mounted = true;
    import("./office-scene").then(({ mountOffice }) => {
      if (!mounted || !host.current) return;
      office.current = mountOffice(host.current);
      office.current.setTraining(currentTraining.current);
    }).catch(() => { if (mounted) onError(); });
    return () => {
      mounted = false;
      office.current?.destroy();
      office.current = null;
    };
  }, [onError]);

  return <div ref={host} className="absolute inset-0" aria-hidden="true" />;
}
