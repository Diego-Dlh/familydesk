import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { botUsername, createLinkCode, telegramConfigured } from "@/lib/telegram";
import { daysAgo } from "@/lib/format";
import { Avatar } from "@/components/avatar";
import { logout } from "@/app/login/actions";
import { TelegramCard } from "./telegram-card";

export const metadata: Metadata = { title: "Familia" };

export default async function FamilyPage({ searchParams }: PageProps<"/familia">) {
  const me = await requireUser();
  const { bienvenida } = await searchParams;
  const [members, bot] = await Promise.all([
    db.user.findMany({
      where: { active: true },
      orderBy: { createdAt: "asc" },
      include: {
        _count: { select: { assigned: { where: { status: { not: "DONE" } } } } },
      },
    }),
    botUsername(),
  ]);
  const doneThisWeek = await db.ticket.groupBy({
    by: ["assigneeId"],
    where: { status: "DONE", doneAt: { gte: daysAgo(7) } },
    _count: true,
  });
  const doneBy = new Map(doneThisWeek.map((d) => [d.assigneeId, d._count]));

  return (
    <>
      <h1 className="pt-4 pb-1 text-[34px] font-bold">Familia</h1>

      {bienvenida && (
        <p className="animate-slide-up mt-2 rounded-[14px] bg-tint/12 p-4 text-[15px]">
          👋 ¡Listo, {me.name}! Ahora agrega a los demás integrantes con <b>Agregar integrante</b>. Cada uno
          tendrá su propio PIN.
        </p>
      )}

      <h2 className="section-title">Integrantes</h2>
      <ul className="group-card">
        {members.map((m) => (
          <li key={m.id} className="row !p-0">
            <Link href={`/familia/${m.id}`} className="pressable flex flex-1 items-center gap-3 px-4 py-3">
              <Avatar user={m} size={44} />
              <span className="flex-1">
                <span className="block text-[17px] font-semibold">
                  {m.name} {m.id === me.id && <span className="font-normal text-secondary">(tú)</span>}
                </span>
                <span className="block text-[13px] text-secondary">
                  {m._count.assigned} por hacer · {doneBy.get(m.id) ?? 0} listos esta semana
                  {telegramConfigured() && (m.telegramChatId ? " · 🔔" : " · 🔕")}
                </span>
              </span>
              <span className="text-[20px] text-secondary">›</span>
            </Link>
          </li>
        ))}
        <li className="row !p-0">
          <Link href="/familia/nuevo" className="pressable flex flex-1 items-center gap-3 px-4 py-3 text-tint">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-tint/12 text-[24px]">+</span>
            <span className="text-[17px] font-medium">Agregar integrante</span>
          </Link>
        </li>
      </ul>

      <h2 className="section-title">Mis avisos</h2>
      {telegramConfigured() ? (
        <TelegramCard
          connected={members.some((m) => m.id === me.id && m.telegramChatId)}
          link={bot && `https://t.me/${bot}?start=${createLinkCode(me.id)}`}
        />
      ) : (
        <p className="group-card p-4 text-[15px]">🔕 Los avisos por Telegram todavía no están activados.</p>
      )}

      <h2 className="section-title">Instalar en el iPhone</h2>
      <ol className="group-card flex flex-col gap-1.5 p-4 text-[15px]">
        <li>1. Abre esta página en <b>Safari</b>.</li>
        <li>2. Toca el botón <b>Compartir</b> (cuadro con flecha ↑).</li>
        <li>3. Elige <b>“Agregar a inicio”</b> y luego <b>Agregar</b>.</li>
        <li>4. Fuera de casa, deja <b>Tailscale</b> encendido.</li>
      </ol>

      <form action={logout}>
        <button className="pressable group-card mt-8 w-full py-3.5 text-[17px] text-danger">
          Cerrar sesión en este teléfono
        </button>
      </form>
    </>
  );
}
