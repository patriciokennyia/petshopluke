import { z } from "zod";

/**
 * Variables de entorno del proyecto.
 *
 * - Las `NEXT_PUBLIC_*` pueden usarse en cliente y servidor.
 * - La `SUPABASE_SERVICE_ROLE_KEY` es EXCLUSIVA del servidor. Nunca importar
 *   este módulo desde un Client Component para leerla.
 *
 * No lanzamos en el import para permitir `next build` sin un .env configurado;
 * la validación estricta se hace en el punto de uso (getters/require*).
 */
function readEnv<T>(raw: string | undefined, schema: z.ZodType<T>): T | undefined {
  if (!raw || raw.trim() === "") return undefined;
  const parsed = schema.safeParse(raw.trim());
  return parsed.success ? parsed.data : undefined;
}

export const env = {
  supabaseUrl:
    readEnv(process.env.NEXT_PUBLIC_SUPABASE_URL, z.string().url()) ?? "",
  supabaseAnonKey:
    readEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, z.string().min(1)) ?? "",
  siteUrl:
    readEnv(process.env.NEXT_PUBLIC_SITE_URL, z.string().url()) ??
    "http://localhost:3000",
  whatsappNumber:
    readEnv(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, z.string().min(1)) ?? "",
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "",
  revalidateSecret: process.env.REVALIDATE_SECRET?.trim() ?? "",
};

/** True si las variables públicas de Supabase están configuradas. */
export const hasSupabaseEnv = Boolean(env.supabaseUrl && env.supabaseAnonKey);

export function requireSupabaseEnv() {
  if (!hasSupabaseEnv) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY. Copiá .env.example a .env.local.",
    );
  }
  return { url: env.supabaseUrl, anonKey: env.supabaseAnonKey };
}

export function requireServiceRoleKey() {
  if (!env.serviceRoleKey) {
    throw new Error(
      "Falta SUPABASE_SERVICE_ROLE_KEY (solo servidor). No debe prefijarse con NEXT_PUBLIC_.",
    );
  }
  return env.serviceRoleKey;
}
