import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/format";
import { EditForm } from "./edit-form";

export const metadata: Metadata = { title: "Editar" };

export default async function EditPage({ params }: PageProps<"/p/[id]/editar">) {
  const { id } = await params;
  const t = await db.ticket.findUnique({ where: { id: Number(id) || 0 } });
  if (!t) notFound();

  return (
    <EditForm
      ticket={{
        id: t.id,
        title: t.title,
        description: t.description ?? "",
        category: t.category,
        dueDate: t.dueDate ? dayKey(t.dueDate) : "",
      }}
    />
  );
}
