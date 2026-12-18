"use client";

import { useFormStatus } from "react-dom";

/** Botón grande de enviar, con estado "Guardando…" mientras trabaja. */
export function SubmitButton({
  children,
  className = "",
  variant = "primary",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "danger";
}) {
  const { pending } = useFormStatus();
  const bg = variant === "danger" ? "bg-danger" : "bg-tint";
  return (
    <button
      type="submit"
      disabled={pending}
      className={`pressable w-full rounded-2xl ${bg} py-4 text-[17px] font-semibold text-white disabled:opacity-60 ${className}`}
    >
      {pending ? "Guardando…" : children}
    </button>
  );
}
