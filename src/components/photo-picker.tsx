"use client";

import { useEffect, useRef } from "react";
import { MAX_PHOTOS } from "@/lib/constants";

/** Reduce la foto del iPhone (3–5 MB) a un JPEG de máx. 1600 px antes de subirla. */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<File> {
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (!blob) return file;
    return new File([blob], "foto.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/** Agrega al FormData las fotos comprimidas, en el campo "photos". */
export async function appendPhotos(form: FormData, files: File[]) {
  form.delete("photos");
  for (const f of await Promise.all(files.map((f) => compressImage(f)))) form.append("photos", f);
  return form;
}

// Clave estable por archivo para las miniaturas.
const fileKeys = new WeakMap<File, number>();
let nextKey = 0;
function keyOf(f: File) {
  if (!fileKeys.has(f)) fileKeys.set(f, nextKey++);
  return fileKeys.get(f)!;
}

/** Botón "📷 Foto" con miniaturas. Las fotos viven en el estado del padre. */
export function PhotoPicker({
  files,
  onChange,
  compact = false,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {files.map((f, i) => (
        <div key={keyOf(f)} className="relative">
          <Thumb file={f} />
          <button
            type="button"
            onClick={() => onChange(files.filter((_, j) => j !== i))}
            className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-label text-[14px] text-bg"
            aria-label="Quitar foto"
          >
            ×
          </button>
        </div>
      ))}
      {files.length < MAX_PHOTOS && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={`pressable flex items-center justify-center gap-1.5 rounded-xl bg-fill font-medium ${
            compact ? "h-11 w-11 text-[20px]" : "h-16 px-4 text-[15px]"
          }`}
          aria-label="Agregar foto"
        >
          📷{!compact && <span>{files.length ? "Otra" : "Foto"}</span>}
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          onChange([...files, ...picked].slice(0, MAX_PHOTOS));
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** Miniatura: crea y libera la URL temporal de la foto. */
function Thumb({ file }: { file: File }) {
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (img.current) img.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={img} alt="" className="h-16 w-16 rounded-xl bg-fill object-cover" />;
}
