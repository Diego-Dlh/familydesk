import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { findCurrentUser } from "@/lib/session";
import { LoginClient } from "./login-client";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage() {
  if (await findCurrentUser()) redirect("/");

  const members = await db.user.findMany({
    where: { active: true },
    select: { id: true, name: true, emoji: true, color: true },
    orderBy: { createdAt: "asc" },
  });
  if (members.length === 0) redirect("/setup");

  return <LoginClient members={members} />;
}
