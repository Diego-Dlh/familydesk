"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Avatar } from "./avatar";
import { PRIORITIES, category, ticketCode, type PriorityKey, type StatusKey } from "@/lib/constants";
import { setStatus } from "@/app/(app)/actions";

export type CardTicket = {
  id: number;
  title: string;
  priority: PriorityKey;
  status: StatusKey;
  category: string;
  waiting: boolean;
  assignee: { id: string; name: string; emoji: string; color: string } | null;
  due: { text: string; overdue: boolean } | null;
  when: string;
  photos: number;
  comments: number;
};

/** Tarjeta de un pendiente. El círculo de la izquierda lo marca como listo (como en Recordatorios). */
export function TicketCard({ t, showAssignee = true }: { t: CardTicket; showAssignee?: boolean }) {
  const [done, setDone] = useState(t.status === "DONE");
  const [, startTransition] = useTransition();
  const p = PRIORITIES[t.priority];
  const cat = category(t.category);

  function toggle() {
    const next = !done;
    setDone(next);
    startTransition(() => setStatus(t.id, next ? "DONE" : "TODO"));
  }

  return (
    <div
      className={`group-card flex items-stretch transition-opacity duration-300 ${done && t.status !== "DONE" ? "opacity-50" : ""}`}
      style={{ borderLeft: `5px solid ${done ? "var(--success)" : p.color}` }}
    >
      <button
        onClick={toggle}
        className="pressable flex w-14 shrink-0 items-center justify-center"
        aria-label={done ? "Marcar como pendiente" : "Marcar como listo"}
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${
            done ? "animate-pop border-success bg-success text-white" : "border-separator"
          }`}
        >
          {done && (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={3.5}>
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      </button>

      <Link href={`/p/${t.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-3">
        <div className="min-w-0 flex-1">
          <p className={`text-[17px] leading-snug font-semibold ${done ? "text-secondary line-through" : ""}`}>
            {t.title}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-secondary">
            <span>
              {cat.emoji} {cat.label}
            </span>
            {t.status === "DOING" && !done && <span className="font-medium text-tint">💪 Haciendo</span>}
            {t.waiting && <span className="font-medium text-warning">⏳ Esperando</span>}
            {t.due && (
              <span className={t.due.overdue ? "font-semibold text-danger" : "font-medium"}>📅 {t.due.text}</span>
            )}
            {t.photos > 0 && <span>📷 {t.photos}</span>}
            {t.comments > 0 && <span>💬 {t.comments}</span>}
            <span className="opacity-70">
              {ticketCode(t.id)} · {t.when}
            </span>
          </div>
        </div>
        {showAssignee && <Avatar user={t.assignee} size={34} />}
      </Link>
    </div>
  );
}

export function TicketList({ tickets, showAssignee = true }: { tickets: CardTicket[]; showAssignee?: boolean }) {
  return (
    <div className="flex flex-col gap-2.5">
      {tickets.map((t) => (
        <TicketCard key={`${t.id}-${t.status}`} t={t} showAssignee={showAssignee} />
      ))}
    </div>
  );
}
