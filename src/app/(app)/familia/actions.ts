"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { hashPin, isValidPin } from "@/lib/pin";
import { tg } from "@/lib/telegram";
import { MEMBER_COLORS, MEMBER_EMOJIS } from "@/lib/constants";

export type MemberState = { error?: string; ok?: string };

function readMember(form: FormData) {
  const emoji = String(form.get("emoji") ?? "");
  const color = String(form.get("color") ?? "");
  return {
    name: String(form.get("name") ?? "").trim().slice(0, 30),
    emoji: MEMBER_EMOJIS.includes(emoji) ? emoji : "🙂",
    color: color in MEMBER_COLORS ? color : "blue",
    pin: String(form.get("pin") ?? ""),
    pin2: String(form.get("pin2") ?? ""),
  };
}

export async function createMember(_prev: MemberState, form: FormData): Promise<MemberState> {
  await requireUser();
  const m = readMember(form);
  if (!m.name) return { error: "Escribe el nombre" };
  if (!isValidPin(m.pin)) return { error: "El PIN debe tener 4 números" };
  if (m.pin !== m.pin2) return { error: "Los PIN no coinciden" };

  await db.user.create({
    data: {
      name: m.name,
      emoji: m.emoji,
      color: m.color,
      pinHash: await hashPin(m.pin),
    },
  });
  revalidatePath("/", "layout");
  redirect("/familia");
}

export async function updateMember(_prev: MemberState, form: FormData): Promise<MemberState> {
  await requireUser();
  const id = String(form.get("id") ?? "");
  const m = readMember(form);
  if (!m.name) return { error: "Escribe el nombre" };

  let pinHash: string | undefined;
  if (m.pin || m.pin2) {
    if (!isValidPin(m.pin)) return { error: "El PIN debe tener 4 números" };
    if (m.pin !== m.pin2) return { error: "Los PIN no coinciden" };
    pinHash = await hashPin(m.pin);
  }

  await db.user.update({
    where: { id },
    data: {
      name: m.name,
      emoji: m.emoji,
      color: m.color,
      ...(pinHash ? { pinHash } : {}),
    },
  });
  revalidatePath("/", "layout");
  redirect("/familia");
}

/** Quita a alguien de la familia (no se borra: su historial queda). Sus pendientes quedan sin dueño. */
export async function deactivateMember(id: string) {
  const me = await requireUser();
  if (id === me.id) return;
  const others = await db.user.count({ where: { active: true, id: { not: id } } });
  if (others === 0) return;
  await db.$transaction([
    db.ticket.updateMany({ where: { assigneeId: id, status: { not: "DONE" } }, data: { assigneeId: null } }),
    db.user.update({ where: { id }, data: { active: false, telegramChatId: null } }),
  ]);
  revalidatePath("/", "layout");
  redirect("/familia");
}

/** Aviso de prueba a mi propio Telegram. */
export async function testTelegram(): Promise<MemberState> {
  const me = await requireUser();
  const user = await db.user.findUnique({ where: { id: me.id }, select: { telegramChatId: true } });
  if (!user?.telegramChatId) return { error: "Primero conecta tu Telegram." };
  try {
    await tg("sendMessage", {
      chat_id: user.telegramChatId,
      text: `👋 ¡Funciona, ${me.name}! Aquí te llegarán los avisos de la casa.`,
    });
    return { ok: "Enviado. Revisa Telegram 📱" };
  } catch {
    return { error: "No se pudo enviar. Desconecta y vuelve a conectar." };
  }
}

export async function disconnectTelegram() {
  const me = await requireUser();
  await db.user.update({ where: { id: me.id }, data: { telegramChatId: null } });
  revalidatePath("/familia");
}
