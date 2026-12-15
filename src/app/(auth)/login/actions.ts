"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";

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
    return { error: "Completá email y contraseña." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error("[login] signInWithPassword:", error.code, error.message, { email });
    if (error.code === "email_not_confirmed") {
      return { error: "Tu email todavía no está confirmado." };
    }
    return { error: "Email o contraseña incorrectos." };
  }

  const safeRedirect = redirectTo.startsWith("/admin") ? redirectTo : "/admin";
  redirect(safeRedirect);
}
