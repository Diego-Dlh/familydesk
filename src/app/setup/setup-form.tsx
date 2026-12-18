"use client";

import { useActionState } from "react";
import { MemberFields } from "@/components/member-fields";
import { SubmitButton } from "@/components/submit-button";
import { setupFirstUser } from "../login/actions";

export function SetupForm() {
  const [state, action] = useActionState(setupFirstUser, {});
  return (
    <form action={action}>
      <MemberFields />
      {state.error && (
        <p className="mt-4 text-center font-medium text-danger" role="alert">
          {state.error}
        </p>
      )}
      <SubmitButton className="mt-6">Crear mi perfil</SubmitButton>
    </form>
  );
}
