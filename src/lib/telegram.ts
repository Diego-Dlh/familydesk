import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Cliente mínimo de la API de Telegram. La app llama a Telegram (nunca al revés),
// así que no hace falta HTTPS ni abrir puertos en la casa.

const token = () => process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
const base = () => process.env.TELEGRAM_API_URL || "https://api.telegram.org";

export function telegramConfigured() {
  return token() !== "";
}

export class TelegramError extends Error {
  constructor(
    public code: number,
    description: string,
  ) {
    super(`Telegram ${code}: ${description}`);
  }
}

/** Llama un método del bot. Nunca incluye la URL en los errores, porque lleva el token. */
export async function tg<T = unknown>(method: string, body: object = {}, timeoutMs = 10_000): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${base()}/bot${token()}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (e) {
    throw new TelegramError(0, e instanceof Error ? e.name : "sin conexión");
  }
  const json = (await res.json().catch(() => null)) as { ok: boolean; result: T; description?: string } | null;
  if (!json?.ok) throw new TelegramError(res.status, json?.description ?? "respuesta inválida");
  return json.result;
}

const cache = globalThis as unknown as { tgBotName?: string };

/** Nombre del bot (para armar el enlace t.me). null si no hay token o Telegram no responde. */
export async function botUsername(): Promise<string | null> {
  if (!telegramConfigured()) return null;
  if (cache.tgBotName) return cache.tgBotName;
  try {
    const me = await tg<{ username: string }>("getMe", {}, 5000);
    cache.tgBotName = me.username;
    return me.username;
  } catch {
    return null;
  }
}

export function escapeHtml(s: string) {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// ---------- Enlace para conectar a cada persona ----------
// El código va firmado y vence en 1 hora, así nadie puede hacerse pasar por otro.

function sign(data: string) {
  return createHmac("sha256", process.env.SESSION_PASSWORD!)
    .update(`telegram-link:${data}`)
    .digest("base64url")
    .slice(0, 24);
}

export function createLinkCode(userId: string, now = Date.now()) {
  const data = `${userId}_${Math.floor(now / 1000 + 3600).toString(36)}`;
  return `${data}_${sign(data)}`; // máx. 64 caracteres, límite de Telegram
}

export function readLinkCode(code: string, now = Date.now()): string | null {
  const m = /^([a-z0-9]+)_([a-z0-9]+)_([\w-]{24})$/.exec(code);
  if (!m) return null;
  const [, userId, exp, sig] = m;
  if (!timingSafeEqual(Buffer.from(sig), Buffer.from(sign(`${userId}_${exp}`)))) return null;
  return parseInt(exp, 36) * 1000 > now ? userId : null;
}
