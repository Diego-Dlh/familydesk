import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = { title: "Bienvenida" };

export default async function SetupPage() {
  await connection(); // siempre consultar la base en cada visita, nunca prerenderizar
  if ((await db.user.count()) > 0) redirect("/login");

  return (
    <main className="safe-page mx-auto max-w-lg px-4 pb-10">
      <div className="py-8 text-center">
        <div className="text-5xl">🏠</div>
        <h1 className="mt-3 text-[28px] font-bold">¡Bienvenido!</h1>
        <p className="mt-1 text-secondary">
          Crea tu perfil. Después podrás agregar al resto de la familia.
        </p>
      </div>
      <SetupForm />
    </main>
  );
}
