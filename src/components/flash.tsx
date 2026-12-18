"use client";

import { useEffect, useState } from "react";

/** Aviso breve ("¡Pendiente creado!") que se va solo y limpia el ?nuevo=1 de la dirección. */
export function Flash({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.search = "";
    window.history.replaceState(window.history.state, "", url);
    const t = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return null;
  return (
    <p
      role="status"
      className="animate-slide-up mb-3 rounded-[14px] bg-success/15 p-3 text-center text-[15px] font-medium"
    >
      {children}
    </p>
  );
}
