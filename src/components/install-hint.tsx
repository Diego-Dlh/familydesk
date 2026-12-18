"use client";

import { useSyncExternalStore, useState } from "react";

// Muestra cómo agregar la app a la pantalla de inicio cuando se abre en Safari del iPhone.

function shouldShow() {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const isIOS = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
  const standalone = nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  return isIOS && !standalone && localStorage.getItem("install-hint-closed") !== "1";
}

export function InstallHint() {
  const visible = useSyncExternalStore(
    () => () => {},
    shouldShow,
    () => false,
  );
  const [closed, setClosed] = useState(false);
  if (!visible || closed) return null;

  return (
    <div className="animate-slide-up fixed inset-x-3 bottom-28 z-50 rounded-2xl bg-card p-4 shadow-2xl ring-1 ring-separator/50">
      <button
        onClick={() => {
          localStorage.setItem("install-hint-closed", "1");
          setClosed(true);
        }}
        className="pressable absolute top-2 right-3 p-2 text-[20px] text-secondary"
        aria-label="Cerrar"
      >
        ×
      </button>
      <p className="pr-6 text-[17px] font-semibold">📲 Ponla en tu pantalla de inicio</p>
      <ol className="mt-2 flex flex-col gap-1.5 text-[15px]">
        <li>
          1. Toca{" "}
          <span className="inline-flex items-center rounded-md bg-fill px-1.5 py-0.5 align-middle">
            <ShareIcon /> Compartir
          </span>{" "}
          abajo en Safari
        </li>
        <li>
          2. Elige <b>“Agregar a inicio”</b>
        </li>
        <li>
          3. Toca <b>Agregar</b>. ¡Listo! Ábrela desde su ícono 🏠
        </li>
      </ol>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mr-1 h-4 w-4 text-tint" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M12 3v12M8 7l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" strokeLinecap="round" />
    </svg>
  );
}
