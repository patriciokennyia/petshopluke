import "server-only";
import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseEnv } from "@/lib/env";
import type { ProfileRow } from "@/database/types";

export type StaffUserItem = Pick<
  ProfileRow,
  "id" | "full_name" | "phone" | "role" | "is_active" | "created_at" | "updated_at"
> & {
  email: string | null;
  lastSignInAt: string | null;
};

async function listAuthUsers() {
  const admin = createAdminClient();
  const users: User[] = [];

  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 200) break;
  }

  return users;
}

export async function getStaffUsers(q?: string): Promise<StaffUserItem[]> {
  if (!hasSupabaseEnv) return [];
  try {
    const admin = createAdminClient();
    const [profilesRes, authUsers] = await Promise.all([
      admin
        .from("profiles")
        .select("id,full_name,phone,role,is_active,created_at,updated_at")
        .order("created_at", { ascending: true }),
      listAuthUsers(),
    ]);
    if (profilesRes.error) throw profilesRes.error;

    const authMap = new Map(
      authUsers.map((user) => [
        user.id,
        { email: user.email ?? null, lastSignInAt: user.last_sign_in_at ?? null },
      ]),
    );

    const term = (q ?? "").trim().toLowerCase();
    return (profilesRes.data ?? [])
      .map((profile) => ({
        ...profile,
        email: authMap.get(profile.id)?.email ?? null,
        lastSignInAt: authMap.get(profile.id)?.lastSignInAt ?? null,
      }))
      .filter((profile) => {
        if (!term) return true;
        return (
          profile.full_name.toLowerCase().includes(term) ||
          (profile.email ?? "").toLowerCase().includes(term)
        );
      });
  } catch (error) {
    console.error("getStaffUsers:", error);
    return [];
  }
}

export async function getStaffUserById(id: string): Promise<StaffUserItem | null> {
  if (!hasSupabaseEnv) return null;
  try {
    const admin = createAdminClient();
    const [profileRes, authRes] = await Promise.all([
      admin
        .from("profiles")
        .select("id,full_name,phone,role,is_active,created_at,updated_at")
        .eq("id", id)
        .maybeSingle(),
      admin.auth.admin.getUserById(id),
    ]);
    if (profileRes.error) throw profileRes.error;
    if (!profileRes.data) return null;

    return {
      ...profileRes.data,
      email: authRes.data.user?.email ?? null,
      lastSignInAt: authRes.data.user?.last_sign_in_at ?? null,
    };
  } catch (error) {
    console.error("getStaffUserById:", error);
    return null;
  }
}
