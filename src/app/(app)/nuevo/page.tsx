import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { NewTicketForm } from "./new-ticket-form";

export const metadata: Metadata = { title: "Nuevo" };

export default async function NewPage() {
  const me = await requireUser();
  const members = await db.user.findMany({
    where: { active: true },
    select: { id: true, name: true, emoji: true, color: true },
    orderBy: { createdAt: "asc" },
  });
  // "Yo" primero.
  members.sort((a, b) => (a.id === me.id ? -1 : b.id === me.id ? 1 : 0));

  return <NewTicketForm members={members} meId={me.id} />;
}
