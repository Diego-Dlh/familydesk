import { readFile } from "node:fs/promises";
import { db } from "@/lib/db";
import { findCurrentUser } from "@/lib/session";
import { photoPath } from "@/lib/uploads";

/** Sirve una foto adjunta, solo a integrantes con sesión. */
export async function GET(_req: Request, ctx: RouteContext<"/api/files/[id]">) {
  if (!(await findCurrentUser())) return new Response("No autorizado", { status: 401 });

  const { id } = await ctx.params;
  const att = await db.attachment.findUnique({ where: { id } });
  if (!att) return new Response("No existe", { status: 404 });

  try {
    const data = await readFile(photoPath(att.id));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": att.mime,
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Archivo perdido", { status: 404 });
  }
}
