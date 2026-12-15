import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/database/types";
import { requireServiceRoleKey, requireSupabaseEnv } from "@/lib/env";

/**
 * Cliente con Service Role (omite RLS). EXCLUSIVO del servidor.
 * Usar solo en Server Actions / Route Handlers de confianza.
 * NUNCA importar desde un Client Component.
 */
export function createAdminClient() {
  const { url } = requireSupabaseEnv();
  const serviceRoleKey = requireServiceRoleKey();

  return createSupabaseClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
