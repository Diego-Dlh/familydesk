"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { PhotoPicker, appendPhotos } from "@/components/photo-picker";
import { SubmitButton } from "@/components/submit-button";
import { CATEGORIES, PRIORITIES, PRIORITY_KEYS } from "@/lib/constants";
import { createTicket, type FormState } from "../actions";

type Member = { id: string; name: string; emoji: string; color: string };

/**
 * Crear un pendiente en menos de 10 segundos:
 * ¿Qué pasa? → urgencia → ¿quién? → Crear. Lo demás va en "Más opciones".
 */
export function NewTicketForm({ members, meId }: { members: Member[]; meId: string }) {
  const [photos, setPhotos] = useState<File[]>([]);
  // Ref para que la acción siempre lea las fotos actuales.
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  const [state, action] = useActionState(
    async (prev: FormState, form: FormData) => createTicket(prev, await appendPhotos(form, photosRef.current)),
    {},
  );

  return (
    <form action={action} className="pb-8">
      <header className="flex items-center justify-between py-3">
        <Link href="/" className="pressable py-2 text-[17px] text-tint">
          Cancelar
        </Link>
        <h1 className="text-[17px] font-semibold">Nuevo pendiente</h1>
        <span className="w-[70px]" />
      </header>

      <h2 className="section-title">¿Qué hay que hacer?</h2>
      <div className="group-card p-4">
        <textarea
          name="title"
          required
          maxLength={140}
          rows={2}
          placeholder="Ej: Se dañó la ducha del baño de arriba"
          className="row-input w-full resize-none text-[20px] leading-snug font-medium"
          autoFocus
        />
        <p className="mt-1 text-[13px] text-secondary">🎤 Puedes dictarlo con el micrófono del teclado</p>
        <div className="mt-3">
          <PhotoPicker files={photos} onChange={setPhotos} />
        </div>
      </div>

      <h2 className="section-title">¿Qué tan urgente?</h2>
      <div className="grid grid-cols-3 gap-2">
        {PRIORITY_KEYS.map((key) => {
          const p = PRIORITIES[key];
          return (
            <label
              key={key}
              className="pressable flex flex-col items-center gap-1 rounded-2xl bg-card px-2 py-3 text-center ring-2 ring-transparent has-[:checked]:ring-[var(--c)]"
              style={{ ["--c" as string]: p.color }}
            >
              <input type="radio" name="priority" value={key} defaultChecked={key === "WEEK"} className="sr-only" aria-label={p.label} />
              <span className="text-[26px]">{p.dot}</span>
              <span className="text-[15px] leading-tight font-semibold">{p.label}</span>
            </label>
          );
        })}
      </div>

      <h2 className="section-title">¿Quién se encarga?</h2>
      <div className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
        {members.map((m) => (
          <label
            key={m.id}
            className="pressable flex w-20 shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2 has-[:checked]:bg-card"
          >
            <input type="radio" name="assignee" value={m.id} defaultChecked={m.id === meId} className="peer sr-only" aria-label={m.id === meId ? "Yo" : m.name} />
            <span className="rounded-full ring-tint ring-offset-2 ring-offset-bg peer-checked:ring-[3px]">
              <Avatar user={m} size={52} />
            </span>
            <span className="text-[13px] font-medium">{m.id === meId ? "Yo" : m.name}</span>
          </label>
        ))}
        <label className="pressable flex w-20 shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2 has-[:checked]:bg-card">
          <input type="radio" name="assignee" value="" className="peer sr-only" aria-label="Nadie aún" />
          <span className="rounded-full ring-tint ring-offset-2 ring-offset-bg peer-checked:ring-[3px]">
            <Avatar user={null} size={52} />
          </span>
          <span className="text-[13px] font-medium">Nadie aún</span>
        </label>
      </div>

      <details className="group mt-6">
        <summary className="pressable flex list-none items-center justify-center gap-1 py-2 text-[15px] font-medium text-tint">
          Más opciones <span className="transition-transform group-open:rotate-180">⌄</span>
        </summary>

        <h2 className="section-title">Tipo</h2>
        <div className="grid grid-cols-4 gap-2">
          {CATEGORIES.map((c) => (
            <label
              key={c.key}
              className="pressable flex flex-col items-center gap-0.5 rounded-2xl bg-card py-2.5 ring-2 ring-transparent has-[:checked]:ring-tint"
            >
              <input type="radio" name="category" value={c.key} defaultChecked={c.key === "casa"} className="sr-only" aria-label={c.label} />
              <span className="text-[24px]">{c.emoji}</span>
              <span className="text-[12px] font-medium">{c.label}</span>
            </label>
          ))}
        </div>

        <h2 className="section-title">Detalles</h2>
        <div className="group-card">
          <label className="row">
            <span className="row-label">¿Para cuándo?</span>
            <input type="date" name="dueDate" className="row-input text-right" />
          </label>
          <div className="row">
            <textarea
              name="description"
              rows={3}
              maxLength={4000}
              placeholder="Notas, medidas, dónde comprarlo…"
              className="row-input w-full resize-none py-1"
            />
          </div>
        </div>
      </details>

      {state.error && (
        <p className="mt-4 text-center font-medium text-danger" role="alert">
          {state.error}
        </p>
      )}
      <SubmitButton className="mt-6">Crear pendiente</SubmitButton>
    </form>
  );
}
