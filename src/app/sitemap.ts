import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { env, hasSupabaseEnv } from "@/lib/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/catalogo`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/perros`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/gatos`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/contacto`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  let productEntries: MetadataRoute.Sitemap = [];

  if (hasSupabaseEnv) {
    try {
      const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
        auth: { persistSession: false },
      });
      const { data } = await supabase
        .from("products")
        .select("slug,updated_at")
        .eq("is_active", true)
        .order("updated_at", { ascending: false })
        .limit(2000);

      productEntries = (data ?? []).map((product) => ({
        url: `${base}/producto/${product.slug}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : now,
        changeFrequency: "weekly",
        priority: 0.7,
      }));
    } catch (error) {
      console.error("sitemap:", error);
    }
  }

  return [...staticEntries, ...productEntries];
}
