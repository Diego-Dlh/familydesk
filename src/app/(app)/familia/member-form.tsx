"use client";

import Link from "next/link";
import { useActionState, useTransition } from "react";
import { MemberFields } from "@/components/member-fields";
import { SubmitButton } from "@/components/submit-button";
import {
  createMember,
  deactivateMember,
  updateMember,
} from "./actions";

type Member = { id: string; name: string; emoji: string; color: string };

/** Formulario de integrante (nuevo o editar). */
export function MemberForm({
  member,
  canRemove = false,
}: {
  member?: Member;
  canRemove?: boolean;
}) {
  const [state, action] = useActionState(member ? updateMember : createMember, {});
  const [removing, startRemove] = useTransition();

  return (
    <div className="pb-8">
      <form action={action}>
        {member && <input type="hidden" name="id" value={member.id} />}
        <header className="flex items-center justify-between py-3">
          <Link href="/familia" className="pressable py-2 text-[17px] text-tint">
            Cancelar
          </Link>
          <h1 className="text-[17px] font-semibold">{member ? member.name : "Nuevo integrante"}</h1>
          <span className="w-[70px]" />
        </header>

        <MemberFields defaults={member} pinOptional={!!member} />

        {state.error && (
          <p className="mt-4 text-center font-medium text-danger" role="alert">
            {state.error}
          </p>
        )}
        <SubmitButton className="mt-6">{member ? "Guardar" : "Agregar a la familia"}</SubmitButton>
      </form>

      {member && canRemove && (
        <button
          disabled={removing}
          onClick={() => {
            if (confirm(`¿Quitar a ${member.name} de la familia? Sus pendientes quedarán sin dueño. Su historial se conserva.`)) {
              startRemove(() => deactivateMember(member.id));
            }
          }}
          className="pressable group-card mt-8 w-full py-3.5 text-[17px] text-danger disabled:opacity-60"
        >
          Quitar de la familia
        </button>
      )}
    </div>
  );
}
