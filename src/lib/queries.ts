import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { dueLabel, timeAgo } from "./format";
import type { CardTicket } from "@/components/ticket-card";

const listSelect = {
  id: true,
  title: true,
  priority: true,
  status: true,
  category: true,
  waiting: true,
  dueDate: true,
  updatedAt: true,
  doneAt: true,
  assignee: { select: { id: true, name: true, emoji: true, color: true } },
  _count: { select: { attachments: true, activities: { where: { type: "COMMENT" } } } },
} satisfies Prisma.TicketSelect;

/** Lista de pendientes ya lista para pintar en tarjetas (fechas formateadas en el servidor). */
export async function listTickets(where: Prisma.TicketWhereInput, opts: { done?: boolean } = {}) {
  const rows = await db.ticket.findMany({
    where,
    select: listSelect,
    orderBy: opts.done
      ? [{ doneAt: "desc" }]
      : [{ priority: "asc" }, { dueDate: { sort: "asc", nulls: "last" } }, { createdAt: "asc" }],
    take: opts.done ? 50 : 200,
  });
  const now = new Date();
  return rows.map(
    (t): CardTicket => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      status: t.status,
      category: t.category,
      waiting: t.waiting,
      assignee: t.assignee,
      due: t.dueDate && t.status !== "DONE" ? dueLabel(t.dueDate, now) : null,
      when: timeAgo(t.status === "DONE" && t.doneAt ? t.doneAt : t.updatedAt, now),
      photos: t._count.attachments,
      comments: t._count.activities,
    }),
  );
}
