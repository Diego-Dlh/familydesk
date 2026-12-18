"use client";

import { useTransition } from "react";
import { deleteTicket } from "../../actions";

export function DeleteButton({ ticketId }: { ticketId: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      onClick={() => {
        if (confirm("¿Borrar este pendiente? Se borran también sus fotos y comentarios. No se puede deshacer.")) {
          startTransition(() => deleteTicket(ticketId));
        }
      }}
      disabled={pending}
      className="pressable mt-8 w-full rounded-2xl bg-card py-3.5 text-[17px] text-danger disabled:opacity-60"
    >
      {pending ? "Borrando…" : "Borrar pendiente"}
    </button>
  );
}
