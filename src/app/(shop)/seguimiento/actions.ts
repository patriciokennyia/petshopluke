"use server";

import { z } from "zod";
import { isValidPhone } from "@/lib/phone";
import { trackOrder, type TrackedOrder } from "@/modules/orders/server/track";

const trackSchema = z.object({
  orderNumber: z.string().trim().min(1, "Ingresá el número de pedido."),
  phone: z
    .string()
    .trim()
    .min(1, "Ingresá tu teléfono.")
    .refine(isValidPhone, "Ingresá un teléfono válido (con código de área)."),
});

export type TrackState = {
  order?: TrackedOrder | null;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function trackOrderAction(
  _prevState: TrackState,
  formData: FormData,
): Promise<TrackState> {
  const parsed = trackSchema.safeParse({
    orderNumber: formData.get("orderNumber") ?? "",
    phone: formData.get("phone") ?? "",
  });

  if (!parsed.success) {
    return {
      error: "Revisá los datos ingresados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const order = await trackOrder(parsed.data.orderNumber, parsed.data.phone);
  if (!order) {
    return {
      order: null,
      error: "No encontramos un pedido con ese número y teléfono. Revisá los datos e intentá de nuevo.",
    };
  }

  return { order };
}
