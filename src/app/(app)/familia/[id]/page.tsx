import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { MemberForm } from "../member-form";

export const metadata: Metadata = { title: "Integrante" };

export default async function MemberPage({ params }: PageProps<"/familia/[id]">) {
  const me = await requireUser();
  const { id } = await params;
  const [member, activeCount] = await Promise.all([
    db.user.findFirst({ where: { id, active: true } }),
    db.user.count({ where: { active: true } }),
  ]);
  if (!member) notFound();

  return (
    <MemberForm
      member={{
        id: member.id,
        name: member.name,
        emoji: member.emoji,
        color: member.color,
      }}
      canRemove={member.id !== me.id && activeCount > 1}
    />
  );
}
