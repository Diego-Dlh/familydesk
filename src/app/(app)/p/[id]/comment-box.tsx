"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PhotoPicker, appendPhotos } from "@/components/photo-picker";
import { addComment, type FormState } from "../../actions";

export function CommentBox({ ticketId }: { ticketId: number }) {
  const [photos, setPhotos] = useState<File[]>([]);
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  const formRef = useRef<HTMLFormElement>(null);

  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const res = await addComment(prev, await appendPhotos(form, photosRef.current));
    if (!res.error) {
      formRef.current?.reset();
      setPhotos([]);
    }
    return res;
  }, {});

  return (
    <form ref={formRef} action={action} className="group-card mt-3 p-3">
      <input type="hidden" name="ticketId" value={ticketId} />
      <textarea
        name="body"
        rows={2}
        maxLength={2000}
        placeholder="Escribe un comentario…"
        className="row-input w-full resize-none rounded-xl bg-fill px-3 py-2"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <PhotoPicker files={photos} onChange={setPhotos} compact />
        <button
          type="submit"
          disabled={pending}
          className="pressable rounded-full bg-tint px-5 py-2.5 text-[15px] font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Enviando…" : "Enviar"}
        </button>
      </div>
      {state.error && <p className="mt-2 text-[14px] text-danger">{state.error}</p>}
    </form>
  );
}
