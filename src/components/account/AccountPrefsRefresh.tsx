"use client";

import { useEffect } from "react";
import { ACCOUNT_SYNC_EVENT } from "@/lib/design/accountPrefs";

/** After the profile is saved, the site color follows the new bias right away. */
export default function AccountPrefsRefresh({ status }: { status?: string }) {
  useEffect(() => {
    if (status === "profile-saved") window.dispatchEvent(new Event(ACCOUNT_SYNC_EVENT));
  }, [status]);
  return null;
}
