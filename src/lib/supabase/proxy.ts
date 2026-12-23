
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export const ADMIN_MFA_PATH = "/admin/verify";

/** `page` is the page to open when it is not the one of the address (/pt/members opens /members). */
export async function updateSession(request: NextRequest, page?: URL) {
  const proceed = () => (page ? NextResponse.rewrite(page, { request }) : NextResponse.next({ request }));
  let supabaseResponse = proceed();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase environment variables are missing.");
  }

  // Visitors who are not signed in (and robots) have no session to refresh.
  if (!request.cookies.getAll().some(({ name }) => name.startsWith("sb-"))) return supabaseResponse;

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = proceed();

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });

          for (const [name, value] of Object.entries(headers)) {
            supabaseResponse.headers.set(name, value);
          }
        },
      },
    }
  );

  // Refresh and validate the current session.
  const { data } = await supabase.auth.getClaims();

  // The Admin requires two-step verification. An admin signed in with only the
  // password is sent to the verification screen. The database enforces the
  // same rule, so this redirect is about guidance, not the only protection.
  const path = request.nextUrl.pathname;
  const claims = data?.claims;
  if (
    claims?.sub &&
    claims.aal !== "aal2" &&
    (path === "/admin" || path.startsWith("/admin/")) &&
    !path.startsWith(ADMIN_MFA_PATH)
  ) {
    const { data: pending } = await supabase.rpc("admin_mfa_pending");
    if (pending === true) {
      const target = request.nextUrl.clone();
      target.pathname = ADMIN_MFA_PATH;
      target.search = "";
      target.searchParams.set("next", `${path}${request.nextUrl.search}`);
      const redirect = NextResponse.redirect(target);
      supabaseResponse.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
      return redirect;
    }
  }

  return supabaseResponse;
}
