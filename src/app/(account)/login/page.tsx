import { redirect } from "next/navigation";

import AccountForm from "@/components/AccountForm";
import { afterLogin } from "@/lib/auth/redirects";
import { getSessionClaims } from "@/lib/auth/session";
import { redirectPath } from "@/lib/i18n/server";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; status?: string }>;
}) {
  const { next, status } = await searchParams;
  const invalidLink = status === "invalid-link";
  const emailConfirmed = status === "email-confirmed";
  if (!invalidLink && !emailConfirmed && await getSessionClaims()) redirect(await redirectPath(afterLogin(next)));

  const destination = afterLogin(next);
  return <AccountForm variant="login" next={destination === "/account" ? undefined : next} invalidLink={invalidLink} emailConfirmed={emailConfirmed} />;
}
