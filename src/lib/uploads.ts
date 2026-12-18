import "server-only";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { db } from "./db";
import { MAX_PHOTOS, MAX_PHOTO_BYTES } from "./constants";

// Carpeta definida en tiempo de ejecución (volumen de Docker); no se empaqueta.
export const uploadDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "./.uploads");

export function photoPath(id: string) {
  // El id viene de la base (cuid); se valida igual para no salir de la carpeta.
  if (!/^[a-z0-9]+$/i.test(id)) throw new Error("id inválido");
  return path.join(uploadDir(), id);
}

/** Toma las fotos válidas de un formulario (campo "photos"). */
export function photosFrom(form: FormData) {
  return form
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0 && f.type.startsWith("image/"))
    .filter((f) => f.size <= MAX_PHOTO_BYTES)
    .slice(0, MAX_PHOTOS);
}

export async function savePhotos(ticketId: number, uploaderId: string, files: File[]) {
  if (files.length === 0) return 0;
  await mkdir(uploadDir(), { recursive: true });
  for (const file of files) {
    const att = await db.attachment.create({
      data: { ticketId, uploaderId, mime: file.type, size: file.size },
    });
    await writeFile(photoPath(att.id), Buffer.from(await file.arrayBuffer()));
  }
  return files.length;
}

export async function deletePhotoFiles(ids: string[]) {
  await Promise.allSettled(ids.map((id) => unlink(photoPath(id))));
}
