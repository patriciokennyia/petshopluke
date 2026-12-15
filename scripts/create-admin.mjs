// Crea (o actualiza) el usuario administrador en Supabase Auth + profiles.
// Uso: node --env-file=.env.local scripts/create-admin.mjs
// Requiere en el entorno: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// ADMIN_EMAIL, ADMIN_PASSWORD y opcional ADMIN_NAME.

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const fullName = process.env.ADMIN_NAME ?? "Administrador Luke";

if (!url || !serviceKey) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
if (!email || !password) {
  console.error("Definí ADMIN_EMAIL y ADMIN_PASSWORD en el entorno.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findUserByEmail(targetEmail) {
  const { data, error } = await supabase.auth.admin.listUsers({ perPage: 200 });
  if (error) throw error;
  return data.users.find((u) => u.email?.toLowerCase() === targetEmail.toLowerCase());
}

async function main() {
  let user = await findUserByEmail(email);

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (error) throw error;
    user = data.user;
    console.log(`Usuario creado: ${user.id}`);
  } else {
    const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (updateError) throw updateError;
    console.log(`Usuario existente actualizado: ${user.id}`);
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: user.id, full_name: fullName, role: "admin" }, { onConflict: "id" });
  if (profileError) throw profileError;

  console.log(`Administrador listo: ${email}`);
}

main().catch((err) => {
  console.error("Error creando administrador:", err.message ?? err);
  process.exit(1);
});
