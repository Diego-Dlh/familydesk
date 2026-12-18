"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { notify } from "@/lib/notify";
import { changeAssignee, changeStatus, getTicket } from "@/lib/ticket-service";
import { parseDueDate } from "@/lib/format";
import { deletePhotoFiles, photosFrom, savePhotos } from "@/lib/uploads";
import {
  CATEGORIES,
  PRIORITIES,
  PRIORITY_KEYS,
  STATUS_KEYS,
  type PriorityKey,
  type StatusKey,
} from "@/lib/constants";

export type FormState = { error?: string };

const isPriority = (v: unknown): v is PriorityKey => PRIORITY_KEYS.includes(v as PriorityKey);
const isStatus = (v: unknown): v is StatusKey => STATUS_KEYS.includes(v as StatusKey);
const isCategory = (v: unknown) => CATEGORIES.some((c) => c.key === v);

async function activeMemberId(id: FormDataEntryValue | string | null) {
  if (typeof id !== "string" || !id) return null;
  const m = await db.user.findFirst({ where: { id, active: true }, select: { id: true } });
  return m?.id ?? null;
}

function refresh() {
  revalidatePath("/", "layout");
}

// ---------- Crear ----------

export async function createTicket(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();

  const title = String(form.get("title") ?? "").trim();
  if (!title) return { error: "Escribe qué hay que hacer" };

  const priority = isPriority(form.get("priority")) ? (form.get("priority") as PriorityKey) : "LOW";
  const category = isCategory(form.get("category")) ? String(form.get("category")) : "casa";
  const description = String(form.get("description") ?? "").trim() || null;
  const assigneeId = await activeMemberId(form.get("assignee"));
  const dueDate = parseDueDate(form.get("dueDate"));

  const ticket = await db.ticket.create({
    data: {
      title: title.slice(0, 140),
      description: description?.slice(0, 4000),
      priority,
      category,
      dueDate,
      assigneeId,
      createdById: me.id,
      activities: { create: { actorId: me.id, type: "CREATED", body: "creó el pendiente" } },
    },
  });
  await savePhotos(ticket.id, me.id, photosFrom(form));

  const p = PRIORITIES[priority];
  if (assigneeId && assigneeId !== me.id) {
    notify({
      to: [assigneeId],
      actorId: me.id,
      title: `${p.dot} ${me.name} te asignó un pendiente`,
      message: title,
      ticketId: ticket.id,
      priority,
      buttons: "doing",
    });
  } else if (!assigneeId && priority === "URGENT") {
    const everyone = await db.user.findMany({ where: { active: true }, select: { id: true } });
    notify({
      to: everyone.map((u) => u.id),
      actorId: me.id,
      title: "🔴 Urgente y sin dueño",
      message: `${title}\n¿Quién lo toma?`,
      ticketId: ticket.id,
      priority,
      buttons: "take",
    });
  }

  refresh();
  redirect(`/p/${ticket.id}?nuevo=1`);
}

// ---------- Cambios rápidos ----------

export async function setStatus(id: number, status: StatusKey) {
  const me = await requireUser();
  if (!isStatus(status)) return;
  await changeStatus(me, id, status);
  refresh();
}

export async function assignTicket(id: number, assigneeId: string | null) {
  const me = await requireUser();
  await changeAssignee(me, id, await activeMemberId(assigneeId));
  refresh();
}

export async function setPriority(id: number, priority: PriorityKey) {
  const me = await requireUser();
  if (!isPriority(priority)) return;
  const t = await getTicket(id);
  if (t.priority === priority) return;

  await db.ticket.update({
    where: { id },
    data: {
      priority,
      reminders: 0,
      remindedAt: null,
      activities: {
        create: {
          actorId: me.id,
          type: "PRIORITY",
          body: `cambió la urgencia a ${PRIORITIES[priority].dot} ${PRIORITIES[priority].label}`,
        },
      },
    },
  });

  if (priority === "URGENT" && t.status !== "DONE") {
    notify({
      to: [t.assigneeId],
      actorId: me.id,
      title: `🔴 ${me.name} lo marcó urgente`,
      message: t.title,
      ticketId: id,
      priority,
      buttons: t.status === "DOING" ? "done" : "doing",
    });
  }
  refresh();
}

export async function toggleWaiting(id: number) {
  const me = await requireUser();
  const t = await getTicket(id);
  await db.ticket.update({
    where: { id },
    data: {
      waiting: !t.waiting,
      activities: {
        create: {
          actorId: me.id,
          type: "EDIT",
          body: t.waiting ? "ya no está esperando" : "lo marcó como ⏳ esperando",
        },
      },
    },
  });
  refresh();
}

// ---------- Comentarios y fotos ----------

export async function addComment(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  const id = Number(form.get("ticketId"));
  const t = await getTicket(id);
  const body = String(form.get("body") ?? "").trim().slice(0, 2000);
  const photos = photosFrom(form);
  if (!body && photos.length === 0) return { error: "Escribe algo o agrega una foto" };

  const saved = await savePhotos(id, me.id, photos);
  await db.activity.create({
    data: {
      ticketId: id,
      actorId: me.id,
      type: "COMMENT",
      body: body || (saved === 1 ? "📷 agregó una foto" : `📷 agregó ${saved} fotos`),
    },
  });
  await db.ticket.update({ where: { id }, data: { updatedAt: new Date() } });

  notify({
    to: [t.assigneeId, t.createdById],
    actorId: me.id,
    title: `💬 ${me.name} comentó`,
    message: `${t.title}: ${body || "agregó una foto"}`,
    ticketId: id,
    priority: "LOW",
  });
  refresh();
  return {};
}

// ---------- Editar y borrar ----------

export async function updateTicket(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  const id = Number(form.get("ticketId"));
  await getTicket(id);

  const title = String(form.get("title") ?? "").trim();
  if (!title) return { error: "El pendiente necesita un título" };
  const description = String(form.get("description") ?? "").trim() || null;
  const category = isCategory(form.get("category")) ? String(form.get("category")) : "casa";

  await db.ticket.update({
    where: { id },
    data: {
      title: title.slice(0, 140),
      description: description?.slice(0, 4000),
      category,
      dueDate: parseDueDate(form.get("dueDate")),
      activities: { create: { actorId: me.id, type: "EDIT", body: "editó los detalles" } },
    },
  });
  refresh();
  redirect(`/p/${id}`);
}

export async function deleteTicket(id: number) {
  await requireUser();
  const atts = await db.attachment.findMany({ where: { ticketId: id }, select: { id: true } });
  await db.ticket.delete({ where: { id } });
  await deletePhotoFiles(atts.map((a) => a.id));
  refresh();
  redirect("/todos");
}
