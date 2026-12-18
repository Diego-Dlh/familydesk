import "server-only";
import { db } from "./db";
import { aisleOrder, guessAisle, productKey, BASIC_PRODUCTS, type StockKey } from "./constants";

// Lógica del mercado, compartida por la app y el bot de Telegram.

type Actor = { id: string };

/** "leche, pan y huevos" → ["leche", "pan", "huevos"] */
export function splitNames(text: string) {
  return text
    .split(/,|;|\n| y (?=\S)/i)
    .map((s) =>
      s
        .replace(/^[\s\-•*+]+/, "")
        .replace(/^(faltan?|se acab(?:[oó]|aron)|hace falta|comprar|anota)\s*:?\s*/i, "") // "…, se acabó el café"
        .replace(/^(el|la|los|las|un|una|unos|unas|m[aá]s)\s+/i, "") // "se acabó el arroz"
        .trim()
        .slice(0, 60),
    )
    .filter((s) => s.length > 0)
    .slice(0, 30);
}

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase("es") + s.slice(1);

/** Anota productos que hacen falta. Si ya existían y había, pasan a "se acabó". */
export async function addToList(me: Actor, names: string[]) {
  const added: string[] = [];
  for (const raw of names) {
    const key = productKey(raw);
    if (!key) continue;
    // "tomates" y "tomate" son el mismo producto.
    const p =
      (await db.product.findFirst({
        where: { key: { in: [key, key.replace(/es$/, ""), key.replace(/s$/, ""), `${key}s`, `${key}es`] } },
        orderBy: { createdAt: "asc" },
      })) ??
      (await db.product.upsert({
        where: { key },
        create: { name: capitalize(raw.trim()), key, aisle: guessAisle(raw), stock: "OUT", changedById: me.id },
        update: {},
      }));
    if (p.stock === "HAVE") {
      await db.product.update({ where: { id: p.id }, data: { stock: "OUT", inCart: false, changedById: me.id } });
    }
    added.push(p.name);
  }
  return added;
}

export async function setStock(me: Actor, id: string, stock: StockKey) {
  await db.product.update({
    where: { id },
    data: {
      stock,
      changedById: me.id,
      ...(stock === "HAVE" ? { inCart: false } : {}),
    },
  });
}

export async function setInCart(id: string, inCart: boolean) {
  await db.product.updateMany({ where: { id, stock: { not: "HAVE" } }, data: { inCart } });
}

/** Lo que está en el carrito pasa a "Hay". Devuelve cuántos. */
export async function finishShopping(me: Actor) {
  const { count } = await db.product.updateMany({
    where: { inCart: true },
    data: { inCart: false, stock: "HAVE", boughtAt: new Date(), changedById: me.id },
  });
  return count;
}

/** Comprado directamente (desde Telegram). null si ya estaba comprado o no existe. */
export async function markBought(me: Actor, id: string) {
  const p = await db.product.findUnique({ where: { id } });
  if (!p || p.stock === "HAVE") return null;
  await db.product.update({
    where: { id },
    data: { stock: "HAVE", inCart: false, boughtAt: new Date(), changedById: me.id },
  });
  return p.name;
}

/** Lo que falta comprar, ordenado por pasillo. */
export async function shoppingList() {
  const rows = await db.product.findMany({ where: { stock: { not: "HAVE" } }, orderBy: { name: "asc" } });
  return rows.sort((a, b) => aisleOrder(a.aisle) - aisleOrder(b.aisle));
}

export async function loadBasics(me: Actor) {
  const { count } = await db.product.createMany({
    data: BASIC_PRODUCTS.map((name) => ({
      name,
      key: productKey(name),
      aisle: guessAisle(name),
      stock: "HAVE" as const,
      changedById: me.id,
    })),
    skipDuplicates: true,
  });
  return count;
}
