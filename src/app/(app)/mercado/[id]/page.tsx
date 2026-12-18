import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductForm } from "./product-form";

export const metadata: Metadata = { title: "Producto" };

export default async function ProductPage({ params, searchParams }: PageProps<"/mercado/[id]">) {
  const [{ id }, { v }] = await Promise.all([params, searchParams]);
  const p = await db.product.findUnique({ where: { id } });
  if (!p) notFound();
  return (
    <ProductForm
      product={{ id: p.id, name: p.name, note: p.note ?? "", aisle: p.aisle, stock: p.stock }}
      back={v === "casa" ? "casa" : "lista"}
    />
  );
}
