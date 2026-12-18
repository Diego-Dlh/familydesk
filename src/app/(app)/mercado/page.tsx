import type { Metadata } from "next";
import { db } from "@/lib/db";
import { aisleOrder } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import { MarketView, type MarketItem } from "./market-view";

export const metadata: Metadata = { title: "Mercado" };

/** Mercado: lo que falta comprar y lo que hay en casa. */
export default async function MarketPage({ searchParams }: PageProps<"/mercado">) {
  const { v } = await searchParams;
  const view = v === "casa" ? "casa" : "lista";

  const rows = await db.product.findMany({
    include: { changedBy: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
  const now = new Date();
  const items = rows
    .sort((a, b) => aisleOrder(a.aisle) - aisleOrder(b.aisle))
    .map(
      (p): MarketItem => ({
        id: p.id,
        name: p.name,
        note: p.note,
        aisle: p.aisle,
        stock: p.stock,
        inCart: p.inCart,
        who: p.changedBy?.name ?? null,
        when: timeAgo(p.updatedAt, now),
      }),
    );

  return <MarketView items={items} view={view} />;
}
