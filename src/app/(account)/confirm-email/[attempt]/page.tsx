import ConfirmEmailView from "@/components/account/ConfirmEmailView";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSignupTokenHash, SIGNUP_CONFIRMATION_COOKIE, signupConfirmationPath } from "@/lib/auth/redirects";
import { createStatelessAuthClient } from "@/lib/supabase/server";

async function confirmEmail(path: string) {
  "use server";

  const cookieStore = await cookies();
  const token = cookieStore.get(SIGNUP_CONFIRMATION_COOKIE)?.value;
  if (!isSignupTokenHash(token)) redirect("/login?status=invalid-link");

  const supabase = createStatelessAuthClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: token, type: "signup" });
  cookieStore.set(SIGNUP_CONFIRMATION_COOKIE, "", { path, maxAge: 0 });
  if (error) redirect("/login?status=invalid-link");

  // This browser may already have a different account signed in.
  // Revoke the temporary verification session without changing the browser's session.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?status=email-confirmed");
}

export default async function ConfirmEmailPage({ params }: { params: Promise<{ attempt: string }> }) {
  const [cookieStore, { attempt }] = await Promise.all([cookies(), params]);
  if (!/^[0-9a-f-]{36}$/.test(attempt)) redirect("/login?status=invalid-link");
  const token = cookieStore.get(SIGNUP_CONFIRMATION_COOKIE)?.value;
  if (!isSignupTokenHash(token)) redirect("/login?status=invalid-link");

  const confirm = confirmEmail.bind(null, `${signupConfirmationPath}/${attempt}`);
  return <ConfirmEmailView confirm={confirm} />;
}
