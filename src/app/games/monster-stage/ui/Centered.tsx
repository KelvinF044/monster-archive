import type { ReactNode } from "react";

import Backdrop from "../backdrops";

export default function Centered({ children, bg }: { children: ReactNode; bg?: boolean }) {
  return (
    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4">
      {bg ? <Backdrop id="agency" /> : null}
      <div className="relative z-10 flex w-full justify-center">{children}</div>
    </div>
  );
}
