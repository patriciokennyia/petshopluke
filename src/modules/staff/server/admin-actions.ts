"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/modules/staff/server/auth";

function checkbox(formData: FormData, name: string): boolean {
  return formData.getAll(name).includes("on");
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function authErrorMessage(error: { message: string }): string {
  if (/already|registered|exists|duplicate/i.test(error.message)) {
    return "Ya existe un usuario con ese email.";
  }
  if (/password/i.test(error.message)) {
    return "La contraseña no cumple los requisitos.";
  }
  return "No se pudo completar la operación con el usuario.";
}

const createUserSchema = z.object({
  fullName: z.string().trim().min(2, "El nombre es obligatorio."),
  email: z.string().trim().email("El email no es válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
  phone: z.string().trim().optional(),
  role: z.enum(["admin", "seller"]),
});

export async function createStaffUserAction(formData: FormData) {
  await requireAdmin();
  const parsed = createUserSchema.safeParse({
    fullName: formData.get("fullName") ?? "",
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
    phone: formData.get("phone") ?? "",
    role: formData.get("role") ?? "seller",
  });
  if (!parsed.success) {
    fail("/admin/usuarios/nuevo", parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const d = parsed.data;
  const email = d.email.toLowerCase();
  const isActive = checkbox(formData, "isActive");

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: d.password,
    email_confirm: true,
    user_metadata: { full_name: d.fullName },
  });
  if (error || !data.user) {
    fail("/admin/usuarios/nuevo", error ? authErrorMessage(error) : "No se pudo crear el usuario.");
  }

  const userId = data.user.id;
  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: userId,
      full_name: d.fullName,
      phone: d.phone || null,
      role: d.role,
      is_active: isActive,
    },
    { onConflict: "id" },
  );

  if (profileError) {
    console.error("createStaffUserAction profile:", profileError);
    await admin.auth.admin.deleteUser(userId);
    fail("/admin/usuarios/nuevo", "No se pudo crear el perfil del usuario.");
  }

  revalidatePath("/admin/usuarios");
  redirect(`/admin/usuarios/${userId}?ok=1`);
}

const updateUserSchema = z.object({
  id: z.string().uuid("Usuario inválido."),
  fullName: z.string().trim().min(2, "El nombre es obligatorio."),
  phone: z.string().trim().optional(),
  role: z.enum(["admin", "seller"]),
  password: z
    .string()
    .optional()
    .refine((value) => !value || value.length >= 8, "La contraseña debe tener al menos 8 caracteres."),
});

export async function updateStaffUserAction(formData: FormData) {
  const current = await requireAdmin();
  const parsed = updateUserSchema.safeParse({
    id: formData.get("id") ?? "",
    fullName: formData.get("fullName") ?? "",
    phone: formData.get("phone") ?? "",
    role: formData.get("role") ?? "seller",
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    const id = String(formData.get("id") ?? "");
    fail(id ? `/admin/usuarios/${id}` : "/admin/usuarios", parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const d = parsed.data;
  const isActive = checkbox(formData, "isActive");
  const admin = createAdminClient();

  const { data: target, error: targetError } = await admin
    .from("profiles")
    .select("id,role,is_active")
    .eq("id", d.id)
    .maybeSingle();
  if (targetError) {
    console.error("updateStaffUserAction target:", targetError);
    fail(`/admin/usuarios/${d.id}`, "No se pudo leer el usuario.");
  }
  if (!target) fail("/admin/usuarios", "Usuario no encontrado.");

  if (target.id === current.id && (d.role !== "admin" || !isActive)) {
    fail(`/admin/usuarios/${d.id}`, "No podés quitarte el rol de administrador ni desactivar tu propio usuario.");
  }

  if (target.role === "admin" && target.is_active && (d.role !== "admin" || !isActive)) {
    const { count, error: countError } = await admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);
    if (countError) {
      console.error("updateStaffUserAction count:", countError);
      fail(`/admin/usuarios/${d.id}`, "No se pudo validar el último administrador.");
    }
    if ((count ?? 0) <= 1) {
      fail(`/admin/usuarios/${d.id}`, "Debe quedar al menos un administrador activo.");
    }
  }

  if (d.password) {
    const { error: passwordError } = await admin.auth.admin.updateUserById(d.id, {
      password: d.password,
    });
    if (passwordError) {
      fail(`/admin/usuarios/${d.id}`, authErrorMessage(passwordError));
    }
  }

  const { error: updateError } = await admin
    .from("profiles")
    .update({
      full_name: d.fullName,
      phone: d.phone || null,
      role: d.role,
      is_active: isActive,
    })
    .eq("id", d.id);
  if (updateError) {
    console.error("updateStaffUserAction update:", updateError);
    fail(`/admin/usuarios/${d.id}`, "No se pudo actualizar el usuario.");
  }

  revalidatePath("/admin/usuarios");
  revalidatePath(`/admin/usuarios/${d.id}`);
  redirect(`/admin/usuarios/${d.id}?ok=1`);
}

export async function toggleStaffUserAction(formData: FormData) {
  const current = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const next = formData.get("next") === "true";
  if (!id) return;
  if (id === current.id) {
    fail("/admin/usuarios", "No podés desactivar tu propio usuario.");
  }

  const admin = createAdminClient();
  const { data: target, error: targetError } = await admin
    .from("profiles")
    .select("id,role,is_active")
    .eq("id", id)
    .maybeSingle();
  if (targetError || !target) {
    fail("/admin/usuarios", "No se pudo leer el usuario.");
  }

  if (!next && target.role === "admin" && target.is_active) {
    const { count, error: countError } = await admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);
    if (countError || (count ?? 0) <= 1) {
      fail("/admin/usuarios", "Debe quedar al menos un administrador activo.");
    }
  }

  const { error } = await admin.from("profiles").update({ is_active: next }).eq("id", id);
  if (error) {
    console.error("toggleStaffUserAction:", error);
    fail("/admin/usuarios", "No se pudo actualizar el usuario.");
  }

  revalidatePath("/admin/usuarios");
  revalidatePath(`/admin/usuarios/${id}`);
}
