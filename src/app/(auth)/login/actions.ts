"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_USERNAME } from "@/modules/staff/demo-credentials";
import {
  DEMO_AUTH_PASSWORD,
  ensureDemoAdmin,
  isDemoLoginEnabled,
} from "@/modules/staff/server/demo-admin";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!hasSupabaseEnv) {
    return { error: "Supabase no está configurado. Revisá las variables de entorno." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "/admin");

  if (!email || !password) {
    return { error: "Completá usuario y contraseña." };
  }

  const isDemo =
    isDemoLoginEnabled() &&
    email.toLowerCase() === DEMO_USERNAME &&
    password === DEMO_PASSWORD;

  let authEmail = email;
  let authPassword = password;

  if (isDemo) {
    authEmail = DEMO_EMAIL;
    authPassword = DEMO_AUTH_PASSWORD;
    try {
      await ensureDemoAdmin();
    } catch (error) {
      console.error("[login] ensureDemoAdmin:", error);
      return { error: "No se pudo preparar el usuario de prueba. Revisá SUPABASE_SERVICE_ROLE_KEY." };
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });

  if (error) {
    console.error("[login] signInWithPassword:", error.code, error.message, { email });
    if (error.code === "email_not_confirmed") {
      return { error: "Tu email todavía no está confirmado." };
    }
    return { error: "Usuario o contraseña incorrectos." };
  }

  const safeRedirect = redirectTo.startsWith("/admin") ? redirectTo : "/admin";
  redirect(safeRedirect);
}
