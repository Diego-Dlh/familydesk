import "server-only";
import { db } from "./db";
import type { PriorityKey } from "./constants";
import { escapeHtml, telegramConfigured, tg, TelegramError } from "./telegram";

// Avisos por Telegram. Los botones permiten responder sin abrir la app.

export type NoticeButtons = "take" | "doing" | "done" | "none";

const DONE = (id: number) => ({ text: "✅ ¡Listo!", callback_data: `done:${id}` });

/** Botones según el momento: sin dueño → tomarlo; mío → empezarlo; en curso → terminarlo. */
export function keyboard(kind: NoticeButtons, id: number) {
  const row =
    kind === "take"
      ? [{ text: "🙋 Yo me encargo", callback_data: `take:${id}` }, DONE(id)]
      : kind === "doing"
        ? [{ text: "💪 Ya estoy en eso", callback_data: `doing:${id}` }, DONE(id)]
        : kind === "done"
          ? [DONE(id)]
          : [];
  return { inline_keyboard: row.length ? [row] : [] };
}

export type Notice = {
  title: string;
  message: string;
  ticketId: number;
  priority: PriorityKey;
  buttons?: NoticeButtons;
};

/** Envía a estas personas (las que tengan Telegram conectado). Devuelve cuántos llegaron. */
export async function sendNotice(userIds: string[], n: Notice): Promise<number> {
  if (!telegramConfigured() || userIds.length === 0) return 0;
  const users = await db.user.findMany({
    where: { id: { in: userIds }, active: true, telegramChatId: { not: null } },
    select: { id: true, name: true, telegramChatId: true },
  });
  const link = `${process.env.APP_URL ?? ""}/p/${n.ticketId}`;
  const text = `<b>${escapeHtml(n.title)}</b>\n${escapeHtml(n.message.slice(0, 1000))}\n\n${escapeHtml(link)}`;

  const results = await Promise.all(
    users.map(async (u) => {
      try {
        await tg("sendMessage", {
          chat_id: u.telegramChatId,
          text,
          parse_mode: "HTML",
          link_preview_options: { is_disabled: true },
          disable_notification: n.priority === "LOW",
          reply_markup: keyboard(n.buttons ?? "none", n.ticketId),
        });
        return true;
      } catch (e) {
        // 403 = bloqueó el bot: se desconecta para que la pantalla Familia lo muestre.
        if (e instanceof TelegramError && e.code === 403) {
          await db.user.updateMany({
            where: { id: u.id, telegramChatId: u.telegramChatId },
            data: { telegramChatId: null },
          });
        }
        console.warn(`[telegram] no se pudo avisar a ${u.name}:`, e instanceof Error ? e.message : e);
        return false;
      }
    }),
  );
  return results.filter(Boolean).length;
}

/** Avisa sin bloquear ni hacer fallar la acción. Nunca se avisa a quien hizo la acción. */
export function notify(n: Notice & { to: (string | null | undefined)[]; actorId: string }) {
  const ids = [...new Set(n.to.filter((id): id is string => !!id && id !== n.actorId))];
  void sendNotice(ids, n).catch((e) =>
    console.warn("[telegram] error al avisar:", e instanceof Error ? e.message : e),
  );
}
