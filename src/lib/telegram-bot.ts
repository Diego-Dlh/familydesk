import "server-only";
import { db } from "./db";
import { keyboard, sendNotice, type NoticeButtons } from "./notify";
import { changeStatus, claimTicket } from "./ticket-service";
import { escapeHtml, readLinkCode, tg, TelegramError } from "./telegram";

// Escucha los mensajes y botones del bot (long polling) y repite los avisos urgentes.

type Chat = { id: number; type: string };
type Message = { message_id: number; chat: Chat; text?: string };
type Update = {
  update_id: number;
  message?: Message;
  callback_query?: { id: string; from: { id: number }; data?: string; message?: Message };
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

const say = (chatId: number, text: string) =>
  tg("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
  });

async function onMessage(m: Message) {
  if (m.chat.type !== "private") return; // los avisos son personales, no de grupos
  const chatId = String(m.chat.id);
  const code = /^\/start\s+(\S+)$/.exec(m.text?.trim() ?? "")?.[1];

  if (code) {
    const userId = readLinkCode(code);
    const user = userId ? await db.user.findFirst({ where: { id: userId, active: true } }) : null;
    if (!user) {
      await say(m.chat.id, "⌛ Ese enlace ya venció. Abre la app → <b>Familia</b> → <b>Conectar Telegram</b>.");
      return;
    }
    await db.$transaction([
      db.user.updateMany({ where: { telegramChatId: chatId }, data: { telegramChatId: null } }),
      db.user.update({ where: { id: user.id }, data: { telegramChatId: chatId } }),
    ]);
    await say(
      m.chat.id,
      `✅ ¡Listo, ${escapeHtml(user.name)}! Aquí te llegarán los avisos de los pendientes de la casa. 🏠`,
    );
    return;
  }

  const known = await db.user.findFirst({ where: { telegramChatId: chatId, active: true } });
  await say(
    m.chat.id,
    known
      ? `👋 Hola, ${escapeHtml(known.name)}. Por aquí te aviso cuando haya algo. Para anotar un pendiente, abre la app:\n${process.env.APP_URL ?? ""}`
      : "👋 Para recibir avisos, abre la app de la casa → <b>Familia</b> → <b>Conectar Telegram</b>.",
  );
}

async function onButton(q: NonNullable<Update["callback_query"]>) {
  const answer = (text: string) => tg("answerCallbackQuery", { callback_query_id: q.id, text });
  const me = await db.user.findFirst({ where: { telegramChatId: String(q.from.id), active: true } });
  if (!me) return answer("Primero conecta tu Telegram desde la app");

  const m = /^(take|doing|done):(\d{1,9})$/.exec(q.data ?? "");
  if (!m) return answer("No entendí ese botón");
  const id = Number(m[2]);

  const t = await db.ticket.findUnique({ where: { id } });
  let text: string;
  let next: NoticeButtons = "none";

  if (!t) text = "Ese pendiente ya no existe";
  else if (t.status === "DONE") text = "Ya estaba listo ✅";
  else if (m[1] === "take") {
    const r = await claimTicket(me, id);
    text = r.text;
    if (r.ok) next = "doing";
  } else if (m[1] === "doing") {
    if (t.assigneeId && t.assigneeId !== me.id) text = "Ahora lo tiene otra persona";
    else {
      await changeStatus(me, id, "DOING");
      text = "¡Dale! 💪";
      next = "done";
    }
  } else {
    await changeStatus(me, id, "DONE");
    text = "¡Listo! 🎉";
  }

  await answer(text);
  if (q.message) {
    await tg("editMessageReplyMarkup", {
      chat_id: q.message.chat.id,
      message_id: q.message.message_id,
      reply_markup: keyboard(next, id),
    }).catch(() => {}); // Telegram da error si los botones no cambiaron
  }
}

async function poll() {
  let offset = 0;
  for (;;) {
    let updates: Update[];
    try {
      updates = await tg<Update[]>(
        "getUpdates",
        { offset, timeout: 30, allowed_updates: ["message", "callback_query"] },
        40_000,
      );
    } catch (e) {
      console.warn("[telegram] sin conexión con el bot:", errText(e));
      // 401/404 = token inválido: no tiene sentido insistir rápido.
      const badToken = e instanceof TelegramError && (e.code === 401 || e.code === 404);
      await sleep(badToken ? 300_000 : 10_000);
      continue;
    }
    for (const u of updates) {
      offset = u.update_id + 1;
      try {
        if (u.message) await onMessage(u.message);
        else if (u.callback_query) await onButton(u.callback_query);
      } catch (e) {
        console.warn("[telegram] error procesando un mensaje:", errText(e));
      }
    }
  }
}

// ---------- Recordatorios de urgentes ----------

const EVERY_MS = 30 * 60_000;
const MAX_REMINDERS = 3;

function isQuietHour(now: Date) {
  const h = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: process.env.TZ_APP || "America/Bogota",
    }).format(now),
  );
  return h >= 21 || h < 7;
}

/** Repite los 🔴 que nadie ha empezado: cada 30 min, máximo 3 veces, nunca de noche. */
export async function remindUrgent(now = new Date()) {
  if (isQuietHour(now)) return;
  const before = new Date(now.getTime() - EVERY_MS);
  const due = await db.ticket.findMany({
    where: {
      priority: "URGENT",
      status: "TODO",
      waiting: false,
      reminders: { lt: MAX_REMINDERS },
      OR: [{ remindedAt: { lt: before } }, { remindedAt: null, updatedAt: { lt: before } }],
    },
    take: 20,
  });
  for (const t of due) {
    const to = t.assigneeId
      ? [t.assigneeId]
      : (await db.user.findMany({ where: { active: true }, select: { id: true } })).map((u) => u.id);
    const sent = await sendNotice(to, {
      title: t.assigneeId ? "⏰ Urgente: sigue pendiente" : "⏰ Urgente: nadie lo ha tomado",
      message: t.title,
      ticketId: t.id,
      priority: "URGENT",
      buttons: t.assigneeId ? "doing" : "take",
    });
    if (sent > 0) {
      await db.ticket.updateMany({
        // Si alguien lo cambió mientras se enviaba, no se toca.
        where: { id: t.id, updatedAt: t.updatedAt },
        data: { reminders: { increment: 1 }, remindedAt: now, updatedAt: t.updatedAt },
      });
    }
  }
}

const started = globalThis as unknown as { tgBotStarted?: boolean };

export function startTelegramBot() {
  if (started.tgBotStarted) return;
  started.tgBotStarted = true;
  console.log("[telegram] bot iniciado");
  void poll();
  setInterval(() => {
    remindUrgent().catch((e) => console.warn("[telegram] error en recordatorios:", errText(e)));
  }, 60_000);
}
