import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { category, ticketCode } from "@/lib/constants";
import { dueLabel, fullDateTime, timeAgo } from "@/lib/format";
import { Avatar } from "@/components/avatar";
import { TicketControls } from "./ticket-controls";
import { CommentBox } from "./comment-box";
import { PhotoGallery } from "./photo-gallery";
import { DeleteButton } from "./delete-button";
import { Flash } from "@/components/flash";

async function load(idParam: string) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) return null;
  return db.ticket.findUnique({
    where: { id },
    include: {
      assignee: { select: { id: true, name: true, emoji: true, color: true } },
      createdBy: { select: { id: true, name: true, emoji: true, color: true } },
      attachments: { select: { id: true }, orderBy: { createdAt: "asc" } },
      activities: {
        include: { actor: { select: { id: true, name: true, emoji: true, color: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function generateMetadata({ params }: PageProps<"/p/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: ticketCode(Number(id) || 0) };
}

export default async function TicketPage({ params, searchParams }: PageProps<"/p/[id]">) {
  const me = await requireUser();
  const { id } = await params;
  const { nuevo } = await searchParams;
  const t = await load(id);
  if (!t) notFound();

  const members = await db.user.findMany({
    where: { active: true },
    select: { id: true, name: true, emoji: true, color: true },
    orderBy: { createdAt: "asc" },
  });
  const cat = category(t.category);
  const now = new Date();
  const due = t.dueDate ? dueLabel(t.dueDate, now) : null;

  return (
    <>
      <header className="flex items-center justify-between py-3">
        <Link href="/" className="pressable -ml-1 flex items-center py-2 text-[17px] text-tint">
          <span className="text-[26px] leading-none">‹</span> Inicio
        </Link>
        <span className="text-[13px] font-medium text-secondary">{ticketCode(t.id)}</span>
        <Link href={`/p/${t.id}/editar`} className="pressable py-2 text-[17px] text-tint">
          Editar
        </Link>
      </header>

      {nuevo && <Flash>✅ ¡Pendiente creado!</Flash>}

      <h1 className={`text-[26px] leading-tight font-bold ${t.status === "DONE" ? "text-secondary line-through" : ""}`}>
        {t.title}
      </h1>
      <div className="mt-2 flex flex-wrap gap-2 text-[13px]">
        <span className="chip !py-1 !text-[13px]">
          {cat.emoji} {cat.label}
        </span>
        {due && t.status !== "DONE" && (
          <span className={`chip !py-1 !text-[13px] ${due.overdue ? "!bg-danger/15 text-danger" : ""}`}>
            📅 {due.text}
          </span>
        )}
        <span className="chip !py-1 !text-[13px] text-secondary">
          <Avatar user={t.createdBy} size={18} /> {t.createdBy.name} · {timeAgo(t.createdAt, now)}
        </span>
      </div>

      {t.description && (
        <p className="group-card mt-4 p-4 text-[17px] leading-relaxed whitespace-pre-wrap">{t.description}</p>
      )}

      <TicketControls
        ticket={{
          id: t.id,
          status: t.status,
          priority: t.priority,
          waiting: t.waiting,
          assigneeId: t.assigneeId,
        }}
        members={members}
        meId={me.id}
      />

      {t.attachments.length > 0 && (
        <>
          <h2 className="section-title">Fotos · {t.attachments.length}</h2>
          <PhotoGallery ids={t.attachments.map((a) => a.id)} />
        </>
      )}

      <h2 className="section-title">Conversación e historial</h2>
      <ol className="group-card flex flex-col p-1">
        {t.activities.map((a) =>
          a.type === "COMMENT" ? (
            <li key={a.id} className="flex gap-3 p-3">
              <Avatar user={a.actor} size={32} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] text-secondary">
                  <b className="text-label">{a.actor.id === me.id ? "Tú" : a.actor.name}</b> ·{" "}
                  <time title={fullDateTime(a.createdAt)}>{timeAgo(a.createdAt, now)}</time>
                </p>
                <p className="mt-0.5 rounded-2xl rounded-tl-sm bg-fill px-3 py-2 text-[16px] whitespace-pre-wrap">
                  {a.body}
                </p>
              </div>
            </li>
          ) : (
            <li key={a.id} className="flex items-center gap-2 px-3 py-2 text-[13px] text-secondary">
              <span className="w-8 text-center">•</span>
              <span>
                <b>{a.actor.name}</b> {a.body} ·{" "}
                <time title={fullDateTime(a.createdAt)}>{timeAgo(a.createdAt, now)}</time>
              </span>
            </li>
          ),
        )}
      </ol>

      <CommentBox ticketId={t.id} />

      <DeleteButton ticketId={t.id} />
    </>
  );
}
