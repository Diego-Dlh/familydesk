import "server-only";
import { db } from "./db";
import { notify } from "./notify";
import { PRIORITIES, STATUSES, type StatusKey } from "./constants";

// Cambios de un pendiente, compartidos por la app y los botones de Telegram.

type Actor = { id: string; name: string };

export async function getTicket(id: number) {
  const t = await db.ticket.findUnique({ where: { id } });
  if (!t) throw new Error("Ese pendiente ya no existe");
  return t;
}

export async function changeStatus(me: Actor, id: number, status: StatusKey) {
  const t = await getTicket(id);
  if (t.status === status) return false;

  await db.ticket.update({
    where: { id },
    data: {
      status,
      doneAt: status === "DONE" ? new Date() : null,
      waiting: status === "DONE" ? false : t.waiting,
      reminders: 0,
      remindedAt: null,
      // Si alguien empieza algo sin dueño, se lo queda.
      assigneeId: status === "DOING" && !t.assigneeId ? me.id : t.assigneeId,
      activities: {
        create: {
          actorId: me.id,
          type: "STATUS",
          body:
            status === "DONE"
              ? "lo marcó como ¡Listo! ✅"
              : status === "TODO" && t.status === "DONE"
                ? "lo volvió a abrir"
                : `lo pasó a ${STATUSES[status].emoji} ${STATUSES[status].label}`,
        },
      },
    },
  });

  if (status === "DONE") {
    notify({
      to: [t.createdById],
      actorId: me.id,
      title: `✅ ${me.name} terminó un pendiente`,
      message: t.title,
      ticketId: id,
      priority: "LOW",
    });
  }
  return true;
}

export async function changeAssignee(me: Actor, id: number, newId: string | null) {
  const t = await getTicket(id);
  if (t.assigneeId === newId) return;

  const who = newId ? await db.user.findUnique({ where: { id: newId }, select: { name: true } }) : null;
  const body = !newId ? "lo dejó sin asignar" : newId === me.id ? "se lo asignó 🙋" : `se lo asignó a ${who?.name}`;

  await db.ticket.update({
    where: { id },
    data: {
      assigneeId: newId,
      reminders: 0,
      remindedAt: null,
      activities: { create: { actorId: me.id, type: "ASSIGN", body } },
    },
  });

  if (newId && t.status !== "DONE") {
    notify({
      to: [newId],
      actorId: me.id,
      title: `${PRIORITIES[t.priority].dot} ${me.name} te asignó un pendiente`,
      message: t.title,
      ticketId: id,
      priority: t.priority,
      buttons: t.status === "DOING" ? "done" : "doing",
    });
  }
}

/** "Yo me encargo" desde Telegram: solo si sigue sin dueño (el primero que toca se lo queda). */
export async function claimTicket(me: Actor, id: number): Promise<{ ok: boolean; text: string }> {
  const { count } = await db.ticket.updateMany({
    where: { id, assigneeId: null, status: { not: "DONE" } },
    data: { assigneeId: me.id, reminders: 0, remindedAt: null },
  });
  if (count === 1) {
    await db.activity.create({
      data: { ticketId: id, actorId: me.id, type: "ASSIGN", body: "se lo asignó 🙋 desde Telegram" },
    });
    return { ok: true, text: "¡Gracias! Quedó a tu nombre 🙌" };
  }
  const t = await db.ticket.findUnique({ where: { id }, include: { assignee: { select: { id: true, name: true } } } });
  if (!t) return { ok: false, text: "Ese pendiente ya no existe" };
  if (t.status === "DONE") return { ok: false, text: "Ya está listo ✅" };
  if (t.assignee?.id === me.id) return { ok: true, text: "Ya estaba a tu nombre 👍" };
  return { ok: false, text: `Ya lo tomó ${t.assignee?.name ?? "alguien"}` };
}
