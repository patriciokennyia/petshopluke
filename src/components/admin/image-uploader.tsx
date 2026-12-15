"use client";

import { useRef, useState } from "react";
import { ImageOff, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024;
const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

type Status = "idle" | "uploading" | "error" | "done";

export function ImageUploader({
  name = "imageUrl",
  defaultValue,
}: {
  name?: string;
  defaultValue?: string | null;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;

    const ext = EXT_BY_TYPE[file.type];
    if (!ext) {
      setStatus("error");
      setMessage("Formato no permitido. Usá JPG, PNG, WebP o AVIF.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus("error");
      setMessage("La imagen supera los 5 MB.");
      return;
    }

    setStatus("uploading");
    setMessage("");

    try {
      const supabase = createClient();
      const path = `products/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, {
        cacheControl: "31536000",
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;

      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setUrl(data.publicUrl);
      setStatus("done");
      setMessage("Imagen subida correctamente.");
    } catch (error) {
      console.error("ImageUploader:", error);
      setStatus("error");
      setMessage("No se pudo subir la imagen. Intentá de nuevo.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function clear() {
    setUrl("");
    setStatus("idle");
    setMessage("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <Label htmlFor="imageFile">Imagen del producto</Label>
      <div className="mt-1.5 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border border-neutral-line bg-brand-sand/40 bg-cover bg-center"
          style={url ? { backgroundImage: `url("${url}")` } : undefined}
          role={url ? "img" : undefined}
          aria-label={url ? "Vista previa de la imagen" : undefined}
        >
          {url ? null : <ImageOff className="h-8 w-8 text-neutral-muted/60" aria-hidden />}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={inputRef}
            id="imageFile"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={status === "uploading"}
            onChange={(event) => void handleFile(event.target.files?.[0])}
            className="block w-full text-sm text-neutral-muted file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand-sand file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-espresso hover:file:bg-brand-sand/80 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <p className="text-xs text-neutral-muted">JPG, PNG, WebP o AVIF. Tamaño máximo 5 MB.</p>

          {status === "uploading" ? (
            <p className="flex items-center gap-2 text-sm text-neutral-muted" aria-live="polite">
              <Upload className="h-4 w-4 animate-pulse" aria-hidden />
              Subiendo imagen…
            </p>
          ) : null}
          {message ? (
            <p
              className={status === "error" ? "text-sm text-danger" : "text-sm text-green-forest"}
              role={status === "error" ? "alert" : undefined}
              aria-live="polite"
            >
              {message}
            </p>
          ) : null}

          {url ? (
            <Button type="button" variant="ghost" size="sm" onClick={clear}>
              Quitar imagen
            </Button>
          ) : null}

          <input type="hidden" name={name} value={url} />
        </div>
      </div>
    </div>
  );
}
