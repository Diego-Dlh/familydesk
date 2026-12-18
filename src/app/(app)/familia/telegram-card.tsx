"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useTransition } from "react";
import { disconnectTelegram, testTelegram, type MemberState } from "./actions";

/** Conectar mi Telegram: un botón si falta; prueba y desconexión si ya está. */
export function TelegramCard({ connected, link }: { connected: boolean; link: string | null }) {
  const router = useRouter();
  const [test, runTest, testing] = useActionState(async (): Promise<MemberState> => testTelegram(), {});
  const [leaving, startLeave] = useTransition();

  // Al volver desde Telegram, la pantalla se actualiza sola.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  if (!connected) {
    return (
      <div className="group-card p-4">
        <p className="text-[15px]">Recibe un mensaje cuando te asignen algo y respóndelo con un botón.</p>
        {link ? (
          <>
            <a
              href={link}
              className="pressable mt-3 block rounded-xl bg-tint py-3.5 text-center text-[17px] font-semibold text-white"
            >
              Conectar Telegram
            </a>
            <p className="mt-2 text-center text-[13px] text-secondary">
              Se abre Telegram: toca <b>Iniciar</b> y vuelve aquí.
            </p>
          </>
        ) : (
          <p className="mt-2 text-[15px] text-warning">Ahora no se puede conectar con Telegram. Intenta más tarde.</p>
        )}
      </div>
    );
  }

  return (
    <div className="group-card">
      <p className="px-4 py-3 text-[17px]">✅ Tu Telegram está conectado</p>
      <form action={runTest} className="row !p-0">
        <button disabled={testing} className="pressable w-full px-4 py-3 text-left text-[17px] text-tint">
          {testing ? "Enviando…" : "Enviar aviso de prueba"}
        </button>
      </form>
      {(test.ok || test.error) && (
        <p role="status" className={`px-4 pb-3 text-[15px] ${test.error ? "text-danger" : "text-success"}`}>
          {test.ok ?? test.error}
        </p>
      )}
      <div className="row !p-0">
        <button
          disabled={leaving}
          onClick={() => {
            if (confirm("¿Dejar de recibir avisos por Telegram?")) startLeave(() => disconnectTelegram());
          }}
          className="pressable w-full px-4 py-3 text-left text-[17px] text-danger"
        >
          Desconectar
        </button>
      </div>
    </div>
  );
}
