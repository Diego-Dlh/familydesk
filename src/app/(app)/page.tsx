import Link from "next/link";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { listTickets } from "@/lib/queries";
import { TicketList } from "@/components/ticket-card";
import { Avatar } from "@/components/avatar";
import { PRIORITIES, PRIORITY_KEYS } from "@/lib/constants";

function greeting() {
  const h = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: process.env.TZ_APP || "America/Bogota" }).format(
      new Date(),
    ),
  );
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

/** "Lo mío": lo que me toca, ordenado por urgencia. Es la pantalla de inicio. */
export default async function MinePage() {
  const me = await requireUser();
  const [mine, unassigned] = await Promise.all([
    listTickets({ assigneeId: me.id, status: { not: "DONE" } }),
    db.ticket.count({ where: { assigneeId: null, status: { not: "DONE" } } }),
  ]);

  return (
    <>
      <header className="flex items-center justify-between pt-4 pb-2">
        <div>
          <p className="text-[15px] text-secondary">{greeting()},</p>
          <h1 className="text-[34px] leading-tight font-bold">{me.name}</h1>
        </div>
        <Link href="/familia" aria-label="Familia">
          <Avatar user={me} size={48} />
        </Link>
      </header>

      <div className="group-card mt-3 flex items-center gap-4 p-4">
        <span className="text-[44px] leading-none font-bold tabular-nums">{mine.length}</span>
        <p className="text-[17px] leading-snug">
          {mine.length === 0
            ? "No tienes pendientes. ¡Bien hecho! 🎉"
            : mine.length === 1
              ? "pendiente te toca a ti"
              : "pendientes te tocan a ti"}
        </p>
      </div>

      {unassigned > 0 && (
        <Link
          href="/todos?f=libres"
          className="pressable mt-3 flex items-center gap-3 rounded-[14px] bg-warning/15 p-4 text-[15px]"
        >
          <span className="text-2xl">🙋</span>
          <span className="flex-1">
            <b>
              {unassigned} {unassigned === 1 ? "pendiente no tiene" : "pendientes no tienen"} dueño.
            </b>{" "}
            ¿Alguien los toma?
          </span>
          <span className="text-secondary">›</span>
        </Link>
      )}

      {PRIORITY_KEYS.map((key) => {
        const group = mine.filter((t) => t.priority === key);
        if (group.length === 0) return null;
        return (
          <section key={key}>
            <h2 className="section-title">
              {PRIORITIES[key].dot} {PRIORITIES[key].label} · {group.length}
            </h2>
            <TicketList tickets={group} showAssignee={false} />
          </section>
        );
      })}

      {mine.length === 0 && (
        <div className="mt-10 text-center text-secondary">
          <p className="text-6xl">☕</p>
          <p className="mt-3">Toca el botón azul <b className="text-tint">+</b> para anotar algo que haya que hacer.</p>
        </div>
      )}
    </>
  );
}
