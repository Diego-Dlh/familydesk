"use client";

import Link from "next/link";
import { useActionState, useTransition } from "react";
import { SubmitButton } from "@/components/submit-button";
import { AISLES, STOCK, STOCK_KEYS, type StockKey } from "@/lib/constants";
import { deleteProduct, updateProduct } from "../actions";

type P = { id: string; name: string; note: string; aisle: string; stock: StockKey };

export function ProductForm({ product, back }: { product: P; back: "lista" | "casa" }) {
  const [state, action] = useActionState(updateProduct, {});
  const [removing, startRemove] = useTransition();
  const backHref = back === "casa" ? "/mercado?v=casa" : "/mercado";

  return (
    <div className="pb-8">
      <form action={action}>
        <input type="hidden" name="id" value={product.id} />
        <input type="hidden" name="back" value={back} />
        <header className="flex items-center justify-between py-3">
          <Link href={backHref} className="pressable py-2 text-[17px] text-tint">
            Cancelar
          </Link>
          <h1 className="text-[17px] font-semibold">Producto</h1>
          <span className="w-[70px]" />
        </header>

        <div className="group-card">
          <label className="row">
            <span className="row-label">Nombre</span>
            <input name="name" defaultValue={product.name} required maxLength={60} className="row-input" />
          </label>
          <label className="row">
            <span className="row-label">Detalle</span>
            <input
              name="note"
              defaultValue={product.note}
              maxLength={60}
              placeholder="Cantidad o marca (opcional)"
              className="row-input"
            />
          </label>
        </div>

        <h2 className="section-title">¿Cuánto hay?</h2>
        <div className="grid grid-cols-3 gap-2">
          {STOCK_KEYS.map((s) => (
            <label key={s} className="pressable">
              <input type="radio" name="stock" value={s} defaultChecked={product.stock === s} className="peer sr-only" />
              <span className="flex flex-col items-center gap-1 rounded-2xl bg-card py-3 text-[14px] font-semibold ring-2 ring-transparent peer-checked:ring-tint">
                <span className="text-[22px]">{STOCK[s].emoji}</span>
                {STOCK[s].label}
              </span>
            </label>
          ))}
        </div>

        <h2 className="section-title">Pasillo</h2>
        <div className="flex flex-wrap gap-2">
          {AISLES.map((a) => (
            <label key={a.key} className="pressable">
              <input type="radio" name="aisle" value={a.key} defaultChecked={product.aisle === a.key} className="peer sr-only" />
              <span className="chip ring-2 ring-transparent peer-checked:ring-tint">
                {a.emoji} {a.label}
              </span>
            </label>
          ))}
        </div>

        {state.error && (
          <p className="mt-4 text-center font-medium text-danger" role="alert">
            {state.error}
          </p>
        )}
        <SubmitButton className="mt-6">Guardar</SubmitButton>
      </form>

      <button
        disabled={removing}
        onClick={() => {
          if (confirm(`¿Borrar «${product.name}» del mercado?`)) startRemove(() => deleteProduct(product.id));
        }}
        className="pressable mt-3 w-full rounded-2xl bg-card py-4 text-[17px] font-semibold text-danger"
      >
        Borrar producto
      </button>
    </div>
  );
}
