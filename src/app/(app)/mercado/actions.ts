"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { AISLES, productKey, STOCK_KEYS, type StockKey } from "@/lib/constants";
import { addToList, finishShopping, loadBasics, setInCart, setStock, splitNames } from "@/lib/market";

export type AddState = { msg?: string; error?: string; n?: number };

const refresh = () => revalidatePath("/", "layout"); // también el contador de la pestaña

export async function addProducts(_prev: AddState, form: FormData): Promise<AddState> {
  const me = await requireUser();
  const names = splitNames(String(form.get("names") ?? ""));
  if (names.length === 0) return { error: "Escribe qué hace falta" };
  const added = await addToList(me, names);
  refresh();
  return { msg: `🛒 Anotado: ${added.join(", ")}`, n: Date.now() };
}

export async function changeStock(id: string, stock: StockKey) {
  const me = await requireUser();
  if (!STOCK_KEYS.includes(stock)) return;
  await setStock(me, id, stock);
  refresh();
}

export async function toggleCart(id: string, inCart: boolean) {
  await requireUser();
  await setInCart(id, inCart);
  refresh();
}

export async function doneShopping() {
  const me = await requireUser();
  await finishShopping(me);
  refresh();
}

export async function addBasics() {
  const me = await requireUser();
  await loadBasics(me);
  refresh();
}

export async function updateProduct(_prev: AddState, form: FormData): Promise<AddState> {
  const me = await requireUser();
  const id = String(form.get("id") ?? "");
  const name = String(form.get("name") ?? "").trim().slice(0, 60);
  if (!name) return { error: "Escribe el nombre" };
  const aisle = String(form.get("aisle") ?? "");
  const stock = String(form.get("stock") ?? "") as StockKey;
  const key = productKey(name);

  const other = await db.product.findUnique({ where: { key }, select: { id: true } });
  if (other && other.id !== id) return { error: "Ya hay otro producto con ese nombre" };

  await db.product.update({
    where: { id },
    data: {
      name,
      key,
      aisle: AISLES.some((a) => a.key === aisle) ? aisle : "otro",
      note: String(form.get("note") ?? "").trim().slice(0, 60) || null,
      ...(STOCK_KEYS.includes(stock) ? { stock, ...(stock === "HAVE" ? { inCart: false } : {}) } : {}),
      changedById: me.id,
    },
  });
  refresh();
  redirect(form.get("back") === "casa" ? "/mercado?v=casa" : "/mercado");
}

export async function deleteProduct(id: string) {
  await requireUser();
  await db.product.deleteMany({ where: { id } });
  refresh();
  redirect("/mercado?v=casa");
}
