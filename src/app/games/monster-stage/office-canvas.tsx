"use client";

import { useEffect, useRef } from "react";
import type { mountOffice, OfficeActivity } from "./office-scene";
import type { StageRoom } from "./rooms";

export default function OfficeCanvas({ activity, room, onError }: { activity: OfficeActivity; room: StageRoom; onError: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const office = useRef<ReturnType<typeof mountOffice> | null>(null);
  const currentActivity = useRef(activity);

  useEffect(() => {
    currentActivity.current = activity;
    office.current?.setActivity(activity);
  }, [activity]);

  useEffect(() => {
    let mounted = true;
    import("./office-scene").then(({ mountOffice }) => {
      if (!mounted || !host.current) return;
      office.current = mountOffice(host.current, room);
      office.current.setActivity(currentActivity.current);
    }).catch(() => { if (mounted) onError(); });
    return () => {
      mounted = false;
      office.current?.destroy();
      office.current = null;
    };
  }, [onError, room]);

  return <div ref={host} className="pointer-events-none absolute inset-0 [&>canvas]:block [&>canvas]:size-full" aria-hidden="true" />;
}
