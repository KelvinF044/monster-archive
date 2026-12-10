import type { ReactNode } from "react";

export default function StageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh flex-1 bg-[#100e18] bg-[radial-gradient(ellipse_at_top_left,#28192d_0%,transparent_55%)] text-[#f3e9f5]">
      {children}
    </div>
  );
}
