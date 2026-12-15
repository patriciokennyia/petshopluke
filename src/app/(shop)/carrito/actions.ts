"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import { whatsappLink } from "@/lib/whatsapp";
import { env } from "@/lib/env";

const itemSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().trim().min(1),
  presentation: z.string().trim().nullish(),
  quantity: z.number().int().positive().max(99),
});

const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, "Ingresá tu nombre y apellido."),
    phone: z
      .string()
      .trim()
      .min(1, "Ingresá tu teléfono.")
      .refine(isValidPhone, "Ingresá un teléfono válido (con código de área)."),
    email: z.string().trim().email("Email inválido.").optional().or(z.literal("")),
    deliveryMethod: z.enum(["pickup", "delivery"]),
    deliveryAddress: z.string().trim().optional(),
    deliveryZone: z.string().trim().optional(),
    deliveryNotes: z.string().trim().optional(),
    customerNotes: z.string().trim().optional(),
    items: z.array(itemSchema).min(1, "Tu carrito está vacío."),
  })
  .refine(
    (data) =>
      data.deliveryMethod !== "delivery" ||
      (Boolean(data.deliveryAddress) && Boolean(data.deliveryZone)),
    { message: "Completá dirección y zona para el envío.", path: ["deliveryAddress"] },
  );

export type CheckoutState = {
  ok?: boolean;
  orderNumber?: string;
  whatsappUrl?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function checkoutAction(
  _prevState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  let rawItems: unknown = [];
  try {
    rawItems = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "No pudimos leer el carrito. Recargá la página e intentá de nuevo." };
  }

  const parsed = checkoutSchema.safeParse({
    fullName: formData.get("fullName") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    deliveryMethod: formData.get("deliveryMethod") ?? "pickup",
    deliveryAddress: formData.get("deliveryAddress") ?? "",
    deliveryZone: formData.get("deliveryZone") ?? "",
    deliveryNotes: formData.get("deliveryNotes") ?? "",
    customerNotes: formData.get("customerNotes") ?? "",
    items: rawItems,
  });

  if (!parsed.success) {
    return {
      error: "Revisá los datos del formulario.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const phoneNormalized = normalizePhone(data.phone);

  try {
    const supabase = createAdminClient();
    const { data: orderNumber, error } = await supabase.rpc("create_order", {
      payload: {
        phone_normalized: phoneNormalized,
        phone_raw: data.phone,
        full_name: data.fullName,
        email: data.email || null,
        whatsapp_opt_in: true,
        delivery_method: data.deliveryMethod,
        delivery_address: data.deliveryMethod === "delivery" ? data.deliveryAddress || null : null,
        delivery_zone: data.deliveryMethod === "delivery" ? data.deliveryZone || null : null,
        delivery_notes: data.deliveryNotes || null,
        customer_notes: data.customerNotes || null,
        items: data.items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      },
    });

    if (error) throw error;

    const lines = data.items.map(
      (item) =>
        `• ${item.quantity} x ${item.name}${item.presentation ? ` (${item.presentation})` : ""}`,
    );
    const message = [
      `¡Hola PetShop Luke! Quiero confirmar el pedido ${orderNumber}.`,
      "",
      ...lines,
      "",
      `Nombre: ${data.fullName}`,
      `Teléfono: ${data.phone}`,
      data.deliveryMethod === "delivery"
        ? `Envío: ${data.deliveryAddress} (${data.deliveryZone})`
        : "Entrega: retiro / a coordinar",
    ].join("\n");

    return {
      ok: true,
      orderNumber,
      whatsappUrl: whatsappLink(env.whatsappNumber, message),
    };
  } catch (error) {
    console.error("[checkout] create_order:", error);
    return { error: "No pudimos registrar el pedido. Intentá de nuevo o escribinos por WhatsApp." };
  }
}
