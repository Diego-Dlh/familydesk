"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import {
  clearFailures,
  hashPin,
  isValidPin,
  lockedSeconds,
  registerFailure,
  verifyPin,
} from "@/lib/pin";
import { MEMBER_COLORS, MEMBER_EMOJIS } from "@/lib/constants";

export async function login(userId: string, pin: string): Promise<{ error: string }> {
  const wait = lockedSeconds(userId);
  if (wait > 0) return { error: `Muchos intentos. Espera ${wait} segundos.` };

  const user = await db.user.findFirst({ where: { id: userId, active: true } });
  if (!user || !isValidPin(pin) || !(await verifyPin(pin, user.pinHash))) {
    registerFailure(userId);
    return { error: "PIN incorrecto" };
  }

  clearFailures(userId);
  const session = await getSession();
  session.userId = user.id;
  await session.save();
  redirect("/");
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}

export type SetupState = { error?: string };

/** Crea el primer integrante. Solo funciona mientras no exista nadie. */
export async function setupFirstUser(_prev: SetupState, form: FormData): Promise<SetupState> {
  if ((await db.user.count()) > 0) redirect("/login");

  const name = String(form.get("name") ?? "").trim();
  const pin = String(form.get("pin") ?? "");
  const pin2 = String(form.get("pin2") ?? "");
  const emoji = String(form.get("emoji") ?? "");
  const color = String(form.get("color") ?? "");

  if (!name) return { error: "Escribe tu nombre" };
  if (!isValidPin(pin)) return { error: "El PIN debe tener 4 números" };
  if (pin !== pin2) return { error: "Los PIN no coinciden" };

  const user = await db.user.create({
    data: {
      name: name.slice(0, 30),
      pinHash: await hashPin(pin),
      emoji: MEMBER_EMOJIS.includes(emoji) ? emoji : "🙂",
      color: color in MEMBER_COLORS ? color : "blue",
    },
  });

  const session = await getSession();
  session.userId = user.id;
  await session.save();
  redirect("/familia?bienvenida=1");
}
