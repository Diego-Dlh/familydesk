import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { listTickets } from "@/lib/queries";
import { TicketList } from "@/components/ticket-card";

export const metadata: Metadata = { title: "Todos" };

/** Todos los pendientes de la casa, con filtros simples en "chips". */
export default async function AllPage({ searchParams }: PageProps<"/todos">) {
  const { f = "abiertos" } = await searchParams;
  const filter = Array.isArray(f) ? f[0] : f;

  const members = await db.user.findMany({
    where: { active: true },
    select: { id: true, name: true, emoji: true },
    orderBy: { createdAt: "asc" },
  });

  let where: Prisma.TicketWhereInput = { status: { not: "DONE" } };
  let done = false;
  let title = "Pendientes de la casa";
  if (filter === "libres") {
    where = { status: { not: "DONE" }, assigneeId: null };
    title = "Sin dueño";
  } else if (filter === "esperando") {
    where = { status: { not: "DONE" }, waiting: true };
    title = "Esperando";
  } else if (filter === "listos") {
    where = { status: "DONE" };
    done = true;
    title = "Ya están listos";
  } else {
    const member = members.find((m) => m.id === filter);
    if (member) {
      where = { status: { not: "DONE" }, assigneeId: member.id };
      title = `Le tocan a ${member.name}`;
    }
  }

  const tickets = await listTickets(where, { done });

  const chips = [
    { key: "abiertos", label: "Abiertos" },
    { key: "libres", label: "🙋 Sin dueño" },
    ...members.map((m) => ({ key: m.id, label: `${m.emoji} ${m.name}` })),
    { key: "esperando", label: "⏳ Esperando" },
    { key: "listos", label: "✅ Listos" },
  ];

  return (
    <>
      <h1 className="pt-4 pb-3 text-[34px] font-bold">Todos</h1>

      <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {chips.map((c) => (
          <Link
            key={c.key}
            href={c.key === "abiertos" ? "/todos" : `/todos?f=${c.key}`}
            className="chip pressable"
            aria-current={filter === c.key ? "true" : undefined}
            replace
          >
            {c.label}
          </Link>
        ))}
      </nav>

      <h2 className="section-title">
        {title} · {tickets.length}
      </h2>
      {tickets.length > 0 ? (
        <TicketList tickets={tickets} />
      ) : (
        <div className="mt-10 text-center text-secondary">
          <p className="text-6xl">{done ? "📭" : "🎉"}</p>
          <p className="mt-3">{done ? "Todavía no hay nada terminado." : "Nada por aquí."}</p>
        </div>
      )}
    </>
  );
}
