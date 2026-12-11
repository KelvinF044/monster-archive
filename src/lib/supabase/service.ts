import "server-only";

import { createClient } from "@supabase/supabase-js";

/** Service-role client for scheduled jobs. Never import it in client code. */
export function createServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error("Supabase service configuration is missing.");
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type ServiceDatabase = ReturnType<typeof createServiceClient>;
