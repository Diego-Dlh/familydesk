/** Al arrancar el servidor, enciende el bot de Telegram (si hay token). */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.TELEGRAM_BOT_TOKEN) {
    const { startTelegramBot } = await import("./lib/telegram-bot");
    startTelegramBot();
  }
}
