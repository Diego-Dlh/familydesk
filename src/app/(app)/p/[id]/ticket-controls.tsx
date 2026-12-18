"use client";

import { useOptimistic, useTransition } from "react";
import { Avatar } from "@/components/avatar";
import {
  PRIORITIES,
  PRIORITY_KEYS,
  STATUSES,
  STATUS_KEYS,
  type PriorityKey,
  type StatusKey,
} from "@/lib/constants";
import { assignTicket, setPriority, setStatus, toggleWaiting } from "../../actions";

type Member = { id: string; name: string; emoji: string; color: string };
type T = { id: number; status: StatusKey; priority: PriorityKey; waiting: boolean; assigneeId: string | null };

/** Botones grandes para cambiar estado, responsable, urgencia y "esperando". */
export function TicketControls({ ticket, members, meId }: { ticket: T; members: Member[]; meId: string }) {
  const [pending, startTransition] = useTransition();
  const [t, setOptimistic] = useOptimistic(ticket, (cur: T, patch: Partial<T>) => ({ ...cur, ...patch }));

  function run(patch: Partial<T>, fn: () => Promise<unknown>) {
    startTransition(async () => {
      setOptimistic(patch);
      await fn();
    });
  }

  return (
    <div className={pending ? "opacity-80 transition-opacity" : ""}>
      <h2 className="section-title">Estado</h2>
      <div className="grid grid-cols-3 gap-2">
        {STATUS_KEYS.map((s) => {
          const active = t.status === s;
          const color = s === "DONE" ? "var(--success)" : s === "DOING" ? "var(--tint)" : "var(--secondary)";
          return (
            <button
              key={s}
              onClick={() => run({ status: s }, () => setStatus(t.id, s))}
              className="pressable flex flex-col items-center gap-1 rounded-2xl px-1 py-3 text-[14px] leading-tight font-semibold"
              style={{
                background: active ? color : "var(--card)",
                color: active ? "#fff" : "var(--label)",
              }}
              aria-pressed={active}
            >
              <span className={`text-[24px] ${active && s === "DONE" ? "animate-pop" : ""}`}>{STATUSES[s].emoji}</span>
              {STATUSES[s].label}
            </button>
          );
        })}
      </div>

      <h2 className="section-title">¿Quién se encarga?</h2>
      <div className="group-card p-3">
        <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {members.map((m) => {
            const active = t.assigneeId === m.id;
            return (
              <button
                key={m.id}
                onClick={() => run({ assigneeId: m.id }, () => assignTicket(t.id, m.id))}
                className={`pressable flex w-[72px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2 ${active ? "bg-tint/12" : ""}`}
                aria-pressed={active}
              >
                <Avatar user={m} size={48} ring={active} />
                <span className={`text-[13px] ${active ? "font-bold text-tint" : "font-medium"}`}>
                  {m.id === meId ? "Yo" : m.name}
                </span>
              </button>
            );
          })}
          <button
            onClick={() => run({ assigneeId: null }, () => assignTicket(t.id, null))}
            className={`pressable flex w-[72px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2 ${!t.assigneeId ? "bg-tint/12" : ""}`}
            aria-pressed={!t.assigneeId}
          >
            <Avatar user={null} size={48} />
            <span className={`text-[13px] ${!t.assigneeId ? "font-bold text-tint" : "font-medium"}`}>Nadie</span>
          </button>
        </div>
        {t.assigneeId !== meId && t.status !== "DONE" && (
          <button
            onClick={() => run({ assigneeId: meId }, () => assignTicket(t.id, meId))}
            className="pressable mt-3 w-full rounded-xl bg-tint py-3 text-[17px] font-semibold text-white"
          >
            🙋 Yo me encargo
          </button>
        )}
      </div>

      <h2 className="section-title">Urgencia</h2>
      <div className="grid grid-cols-3 gap-2">
        {PRIORITY_KEYS.map((k) => {
          const p = PRIORITIES[k];
          const active = t.priority === k;
          return (
            <button
              key={k}
              onClick={() => run({ priority: k }, () => setPriority(t.id, k))}
              className="pressable rounded-2xl bg-card px-1 py-2.5 text-[14px] font-semibold ring-2"
              style={{ ["--tw-ring-color" as string]: active ? p.color : "transparent" }}
              aria-pressed={active}
            >
              {p.dot} {p.short}
            </button>
          );
        })}
      </div>

      {t.status !== "DONE" && (
        <label className="group-card row mt-3 cursor-pointer">
          <span className="flex-1 text-[17px]">
            ⏳ Esperando algo
            <span className="block text-[13px] text-secondary">Una compra, una respuesta, a alguien…</span>
          </span>
          <input
            type="checkbox"
            checked={t.waiting}
            onChange={() => run({ waiting: !t.waiting }, () => toggleWaiting(t.id))}
            className="peer sr-only"
          />
          <span className="relative h-[31px] w-[51px] rounded-full bg-fill transition-colors peer-checked:bg-success after:absolute after:top-[2px] after:left-[2px] after:h-[27px] after:w-[27px] after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
        </label>
      )}
    </div>
  );
}
