import type { Metadata } from "next";

import { getSessionClaims } from "@/lib/auth/session";
import MonsterStage from "./monster-stage";

export const metadata: Metadata = { title: "Monster Stage" };

export default async function MonsterStagePage() {
  const session = await getSessionClaims();
  return <MonsterStage signedIn={Boolean(session)} />;
}
