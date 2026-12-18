import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getIronSession } from "iron-session";
import { db } from "./db";

type SessionData = { userId?: string };

const ONE_YEAR = 60 * 60 * 24 * 365;

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), {
    password: process.env.SESSION_PASSWORD!,
    cookieName: "familydesk",
    ttl: ONE_YEAR,
    cookieOptions: {
      // La app corre por HTTP dentro de la casa / Tailscale, así que la cookie no puede ser "secure".
      secure: process.env.COOKIE_SECURE === "true",
      sameSite: "lax",
      httpOnly: true,
    },
  });
}

export type CurrentUser = {
  id: string;
  name: string;
  emoji: string;
  color: string;
};

/** Usuario actual o null. No redirige. */
export async function findCurrentUser(): Promise<CurrentUser | null> {
  const { userId } = await getSession();
  if (!userId) return null;
  return db.user.findFirst({
    where: { id: userId, active: true },
    select: { id: true, name: true, emoji: true, color: true },
  });
}

/** Usuario actual; si no hay sesión manda a /login. Usar en páginas y acciones. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await findCurrentUser();
  if (!user) redirect("/login");
  return user;
}
