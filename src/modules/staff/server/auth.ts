import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import type { ProfileRow } from "@/database/types";

export async function getCurrentStaff(): Promise<ProfileRow | null> {
  if (!hasSupabaseEnv) return null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) return null;
    return data;
  } catch (error) {
    console.error("getCurrentStaff:", error);
    return null;
  }
}

export async function requireStaff(): Promise<ProfileRow> {
  const staff = await getCurrentStaff();
  if (!staff || !staff.is_active) {
    redirect("/login?redirectTo=/admin");
  }
  return staff;
}

export async function requireAdmin(): Promise<ProfileRow> {
  const staff = await requireStaff();
  if (staff.role !== "admin") {
    redirect("/admin");
  }
  return staff;
}
