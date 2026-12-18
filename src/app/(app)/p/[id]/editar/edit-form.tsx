"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { CATEGORIES } from "@/lib/constants";
import { updateTicket } from "../../../actions";

type T = { id: number; title: string; description: string; category: string; dueDate: string };

export function EditForm({ ticket }: { ticket: T }) {
  const [state, action] = useActionState(updateTicket, {});

  return (
    <form action={action} className="pb-8">
      <input type="hidden" name="ticketId" value={ticket.id} />
      <header className="flex items-center justify-between py-3">
        <Link href={`/p/${ticket.id}`} className="pressable py-2 text-[17px] text-tint">
          Cancelar
        </Link>
        <h1 className="text-[17px] font-semibold">Editar</h1>
        <span className="w-[70px]" />
      </header>

      <h2 className="section-title">¿Qué hay que hacer?</h2>
      <div className="group-card p-4">
        <textarea
          name="title"
          required
          maxLength={140}
          rows={2}
          defaultValue={ticket.title}
          className="row-input w-full resize-none text-[20px] font-medium"
        />
      </div>

      <h2 className="section-title">Tipo</h2>
      <div className="grid grid-cols-4 gap-2">
        {CATEGORIES.map((c) => (
          <label
            key={c.key}
            className="pressable flex flex-col items-center gap-0.5 rounded-2xl bg-card py-2.5 ring-2 ring-transparent has-[:checked]:ring-tint"
          >
            <input
              type="radio"
              name="category"
              value={c.key}
              defaultChecked={c.key === ticket.category}
              className="sr-only"
            />
            <span className="text-[24px]">{c.emoji}</span>
            <span className="text-[12px] font-medium">{c.label}</span>
          </label>
        ))}
      </div>

      <h2 className="section-title">Detalles</h2>
      <div className="group-card">
        <label className="row">
          <span className="row-label">¿Para cuándo?</span>
          <input type="date" name="dueDate" defaultValue={ticket.dueDate} className="row-input text-right" />
        </label>
        <div className="row">
          <textarea
            name="description"
            rows={4}
            maxLength={4000}
            defaultValue={ticket.description}
            placeholder="Notas, medidas, dónde comprarlo…"
            className="row-input w-full resize-none py-1"
          />
        </div>
      </div>

      {state.error && (
        <p className="mt-4 text-center font-medium text-danger" role="alert">
          {state.error}
        </p>
      )}
      <SubmitButton className="mt-6">Guardar cambios</SubmitButton>
    </form>
  );
}
