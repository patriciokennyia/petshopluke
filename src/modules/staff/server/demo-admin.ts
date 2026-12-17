import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { DEMO_EMAIL } from "@/modules/staff/demo-credentials";

export const DEMO_AUTH_PASSWORD = "Luke1234";
const DEMO_FULL_NAME = "Luke (pruebas)";

export function isDemoLoginEnabled(): boolean {
  return process.env.DEMO_MODE !== "false";
}

export async function ensureDemoAdmin(): Promise<void> {
  if (!env.serviceRoleKey) return;

  const supabase = createClient(env.supabaseUrl, env.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await supabase.auth.admin.listUsers({ perPage: 200 });
  if (error) throw error;

  const existing = data.users.find(
    (user) => user.email?.toLowerCase() === DEMO_EMAIL.toLowerCase(),
  );

  let userId: string;

  if (existing) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(existing.id, {
      password: DEMO_AUTH_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: DEMO_FULL_NAME },
    });
    if (updateError) throw updateError;
    userId = existing.id;
  } else {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: DEMO_EMAIL,
      password: DEMO_AUTH_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: DEMO_FULL_NAME },
    });
    if (createError) throw createError;
    if (!created.user) throw new Error("No se pudo crear el usuario de prueba.");
    userId = created.user.id;
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert(
      { id: userId, full_name: DEMO_FULL_NAME, role: "admin", is_active: true },
      { onConflict: "id" },
    );
  if (profileError) throw profileError;
}
