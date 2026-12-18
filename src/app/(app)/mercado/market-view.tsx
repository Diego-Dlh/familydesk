"use client";

import Link from "next/link";
import { useActionState, useEffect, useOptimistic, useRef, useTransition } from "react";
import { AISLES, STOCK, STOCK_KEYS, aisle, type StockKey } from "@/lib/constants";
import { addBasics, addProducts, changeStock, doneShopping, toggleCart } from "./actions";

export type MarketItem = {
  id: string;
  name: string;
  note: string | null;
  aisle: string;
  stock: StockKey;
  inCart: boolean;
  who: string | null;
  when: string;
};

type Patch = { id: string; patch: Partial<MarketItem> } | { all: Partial<MarketItem>; onlyCart: true };

function groupByAisle(items: MarketItem[]) {
  return AISLES.map((a) => ({ ...a, items: items.filter((i) => aisle(i.aisle).key === a.key) })).filter(
    (g) => g.items.length > 0,
  );
}

export function MarketView({ items, view }: { items: MarketItem[]; view: "lista" | "casa" }) {
  const [list, apply] = useOptimistic(items, (cur: MarketItem[], p: Patch) =>
    "all" in p ? cur.map((i) => (i.inCart ? { ...i, ...p.all } : i)) : cur.map((i) => (i.id === p.id ? { ...i, ...p.patch } : i)),
  );
  const [, start] = useTransition();
  const run = (p: Patch, fn: () => Promise<unknown>) =>
    start(async () => {
      apply(p);
      await fn();
    });

  const toBuy = list.filter((i) => i.stock !== "HAVE");
  const inCart = toBuy.filter((i) => i.inCart).length;

  return (
    <>
      <header className="flex items-end justify-between pt-4 pb-3">
        <h1 className="text-[34px] font-bold">Mercado</h1>
        {view === "lista" && toBuy.length > 0 && <ShareButton items={toBuy} />}
      </header>

      <AddBar names={items.map((i) => i.name)} />

      <nav className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-fill p-1 text-[15px] font-semibold">
        {(
          [
            ["lista", `🛒 Por comprar · ${toBuy.length}`],
            ["casa", "🏠 En casa"],
          ] as const
        ).map(([k, label]) => (
          <Link
            key={k}
            href={k === "lista" ? "/mercado" : "/mercado?v=casa"}
            replace
            className={`pressable rounded-lg py-2 text-center ${view === k ? "bg-card shadow-sm" : "text-secondary"}`}
            aria-current={view === k ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>

      {view === "lista" ? (
        toBuy.length === 0 ? (
          <Empty
            emoji="🎉"
            text="No falta nada. Cuando algo se acabe, escríbelo arriba o márcalo en «En casa»."
          />
        ) : (
          <>
            {groupByAisle(toBuy).map((g) => (
              <section key={g.key}>
                <h2 className="section-title">
                  {g.emoji} {g.label}
                </h2>
                <div className="group-card">
                  {g.items.map((i) => (
                    <div key={i.id} className={`row !pl-0 transition-opacity ${i.inCart ? "opacity-55" : ""}`}>
                      <button
                        onClick={() => run({ id: i.id, patch: { inCart: !i.inCart } }, () => toggleCart(i.id, !i.inCart))}
                        className="pressable flex h-12 w-14 shrink-0 items-center justify-center"
                        aria-label={i.inCart ? `Sacar ${i.name} del carrito` : `Ya tengo ${i.name} en el carrito`}
                        aria-pressed={i.inCart}
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${
                            i.inCart ? "animate-pop border-success bg-success text-white" : "border-separator"
                          }`}
                        >
                          {i.inCart && (
                            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={3.5}>
                              <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                      </button>
                      <Link href={`/mercado/${i.id}`} className="min-w-0 flex-1 py-1">
                        <p className={`text-[17px] leading-snug ${i.inCart ? "line-through" : ""}`}>
                          {i.name}
                          {i.note && <span className="text-secondary"> · {i.note}</span>}
                        </p>
                        <p className="text-[13px] text-secondary">
                          <span style={{ color: STOCK[i.stock].color }} className="font-medium">
                            {STOCK[i.stock].label}
                          </span>
                          {i.who && ` · ${i.who}, ${i.when}`}
                        </p>
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            ))}
            <p className="mt-4 px-4 text-center text-[13px] text-secondary">
              En la tienda, toca el círculo de lo que vas echando al carrito.
            </p>
            {inCart > 0 && <div className="h-20" aria-hidden />}
            {inCart > 0 && (
              <div
                className="animate-slide-up fixed inset-x-0 z-30 mx-auto max-w-lg px-4"
                style={{ bottom: "calc(env(safe-area-inset-bottom) + 84px)" }}
              >
                <button
                  onClick={() => run({ all: { stock: "HAVE", inCart: false }, onlyCart: true }, () => doneShopping())}
                  className="pressable w-full rounded-2xl bg-success py-4 text-[17px] font-semibold text-white shadow-lg"
                >
                  ✅ Ya compré {inCart === 1 ? "1 cosa" : `${inCart} cosas`}
                </button>
              </div>
            )}
          </>
        )
      ) : list.length === 0 ? (
        <div className="mt-10 text-center">
          <p className="text-6xl">🧺</p>
          <p className="mx-auto mt-3 max-w-xs text-secondary">
            Aquí va lo que se compra seguido. Escríbelo arriba o empieza con una lista típica.
          </p>
          <button
            onClick={() => start(() => addBasics())}
            className="pressable mt-5 rounded-2xl bg-tint px-6 py-3.5 text-[17px] font-semibold text-white"
          >
            Cargar productos comunes
          </button>
        </div>
      ) : (
        groupByAisle(list).map((g) => (
          <section key={g.key}>
            <h2 className="section-title">
              {g.emoji} {g.label}
            </h2>
            <div className="group-card">
              {g.items.map((i) => (
                <div key={i.id} className="row">
                  <Link href={`/mercado/${i.id}?v=casa`} className="min-w-0 flex-1 truncate text-[17px]">
                    {i.name}
                  </Link>
                  <div className="flex shrink-0 gap-1" role="group" aria-label={`¿Cuánto ${i.name} hay?`}>
                    {STOCK_KEYS.map((s) => {
                      const on = i.stock === s;
                      return (
                        <button
                          key={s}
                          onClick={() => run({ id: i.id, patch: { stock: s, inCart: false } }, () => changeStock(i.id, s))}
                          className="pressable rounded-full px-2.5 py-1.5 text-[13px] font-semibold"
                          style={{ background: on ? STOCK[s].color : "var(--fill)", color: on ? "#fff" : "var(--secondary)" }}
                          aria-pressed={on}
                        >
                          {s === "LOW" ? "Poco" : STOCK[s].label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}

function AddBar({ names }: { names: string[] }) {
  const [state, action, pending] = useActionState(addProducts, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.n) form.current?.reset();
  }, [state.n]);

  return (
    <>
      <form ref={form} action={action} className="group-card flex items-center gap-2 py-1 pr-1.5 pl-4">
        <input
          name="names"
          list="productos"
          placeholder="¿Qué hace falta?"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={300}
          className="row-input py-2.5"
        />
        <datalist id="productos">
          {names.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <button
          disabled={pending}
          className="pressable shrink-0 rounded-xl bg-tint px-4 py-2 text-[15px] font-semibold text-white disabled:opacity-60"
        >
          Agregar
        </button>
      </form>
      {(state.msg || state.error) && (
        <p key={state.n} role="status" className={`animate-slide-up mt-2 px-2 text-[14px] ${state.error ? "text-danger" : "text-success"}`}>
          {state.error ?? state.msg}
        </p>
      )}
    </>
  );
}

/** Envía la lista por WhatsApp (funciona sin HTTPS, a diferencia del menú Compartir). */
function ShareButton({ items }: { items: MarketItem[] }) {
  const text =
    "🛒 *Lista del mercado*\n" +
    groupByAisle(items)
      .map((g) => `\n${g.emoji} ${g.label}\n` + g.items.map((i) => `• ${i.name}${i.note ? ` (${i.note})` : ""}`).join("\n"))
      .join("\n");
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noreferrer"
      className="pressable mb-1.5 rounded-full bg-card px-3.5 py-2 text-[15px] font-semibold text-tint"
    >
      Enviar lista
    </a>
  );
}

function Empty({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="mt-10 text-center text-secondary">
      <p className="text-6xl">{emoji}</p>
      <p className="mx-auto mt-3 max-w-xs">{text}</p>
    </div>
  );
}
