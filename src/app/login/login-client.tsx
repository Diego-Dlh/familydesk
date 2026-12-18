"use client";

import { useState, useTransition } from "react";
import { Avatar } from "@/components/avatar";
import { login } from "./actions";

type Member = { id: string; name: string; emoji: string; color: string };

export function LoginClient({ members }: { members: Member[] }) {
  const [selected, setSelected] = useState<Member | null>(members.length === 1 ? members[0] : null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [pending, startTransition] = useTransition();

  function press(digit: string) {
    if (pending || !selected) return;
    setError("");
    const next = (pin + digit).slice(0, 4);
    setPin(next);
    if (next.length === 4) {
      startTransition(async () => {
        const res = await login(selected.id, next);
        // Si llega aquí es porque hubo error (si no, redirige).
        if (res?.error) {
          setError(res.error);
          setShake(true);
          setTimeout(() => setShake(false), 450);
          setPin("");
        }
      });
    }
  }

  if (!selected) {
    return (
      <main className="safe-page flex min-h-dvh flex-col items-center justify-center gap-10 px-6">
        <div className="text-center">
          <div className="text-5xl">🏠</div>
          <h1 className="mt-3 text-[28px] font-bold">¿Quién eres?</h1>
          <p className="mt-1 text-secondary">Toca tu foto para entrar</p>
        </div>
        <div className="grid w-full max-w-sm grid-cols-2 gap-6">
          {members.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelected(m)}
              className="pressable flex flex-col items-center gap-2 rounded-3xl p-3"
            >
              <Avatar user={m} size={88} />
              <span className="text-[17px] font-semibold">{m.name}</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="safe-page flex min-h-dvh flex-col items-center justify-center gap-8 px-6">
      <div className="flex flex-col items-center gap-2">
        <Avatar user={selected} size={80} />
        <h1 className="text-[22px] font-bold">Hola, {selected.name}</h1>
        <p className="text-secondary">Escribe tu PIN</p>
      </div>

      <div className={`flex gap-5 ${shake ? "animate-shake" : ""}`} aria-label={`${pin.length} de 4 dígitos`}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-4 w-4 rounded-full border-2 border-label transition-colors"
            style={{ background: i < pin.length ? "var(--label)" : "transparent" }}
          />
        ))}
      </div>
      <p className="h-5 text-[15px] font-medium text-danger" role="alert">
        {error}
      </p>

      <div className="grid grid-cols-3 gap-5">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <PinKey key={d} onClick={() => press(d)} disabled={pending}>
            {d}
          </PinKey>
        ))}
        {members.length > 1 ? (
          <button
            onClick={() => {
              setSelected(null);
              setPin("");
              setError("");
            }}
            className="pressable h-20 w-20 text-[15px] text-tint"
          >
            Cambiar
          </button>
        ) : (
          <span />
        )}
        <PinKey onClick={() => press("0")} disabled={pending}>
          0
        </PinKey>
        <button
          onClick={() => setPin((p) => p.slice(0, -1))}
          className="pressable h-20 w-20 text-[15px] text-tint"
          aria-label="Borrar"
        >
          Borrar
        </button>
      </div>
    </main>
  );
}

function PinKey({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="pressable h-20 w-20 rounded-full bg-fill text-[32px] font-normal disabled:opacity-50"
    >
      {children}
    </button>
  );
}
