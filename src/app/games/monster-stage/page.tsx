import type { Metadata } from "next";

import "./game.css";
import MonsterStageGame from "./game";

/**
 * Monster Stage test version. Live on the official site only through a hidden link: it has no
 * entry in the menu, the Games tab or the sitemap, and search engines are told not to index it.
 */
export const metadata: Metadata = {
  title: "Monster Stage (beta)",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStagePage() {
  return <MonsterStageGame />;
}
