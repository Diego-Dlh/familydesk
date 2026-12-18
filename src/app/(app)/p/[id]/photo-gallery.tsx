"use client";

import { useState } from "react";

/** Miniaturas; al tocar una se abre en pantalla completa. */
export function PhotoGallery({ ids }: { ids: string[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {ids.map((id) => (
          <button key={id} onClick={() => setOpen(id)} className="pressable aspect-square overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/files/${id}`} alt="Foto del pendiente" className="h-full w-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-label="Foto"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/files/${open}`} alt="Foto del pendiente" className="max-h-full max-w-full object-contain" />
          <button
            className="absolute right-4 rounded-full bg-white/20 px-4 py-2 text-[17px] font-semibold text-white"
            style={{ top: "max(env(safe-area-inset-top), 16px)" }}
          >
            Cerrar
          </button>
        </div>
      )}
    </>
  );
}
