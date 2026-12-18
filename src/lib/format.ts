const TZ = process.env.TZ_APP || "America/Bogota";

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

/** "hace 5 min", "ayer", "hace 3 días" */
export function timeAgo(date: Date, now = new Date()) {
  const sec = Math.round((date.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(sec);
  if (abs < 60) return "justo ahora";
  if (abs < 3600) return rtf.format(Math.round(sec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(sec / 3600), "hour");
  if (abs < 86400 * 7) return rtf.format(Math.round(sec / 86400), "day");
  return shortDate(date);
}

export function shortDate(date: Date) {
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: TZ }).format(date);
}

export function fullDateTime(date: Date) {
  return new Intl.DateTimeFormat("es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  }).format(date);
}

/** YYYY-MM-DD en la zona horaria de la casa. */
export function dayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);
}

/** Texto amable para la fecha límite: "Hoy", "Mañana", "Vencido (3 dic)", "vie 19 dic". */
export function dueLabel(due: Date, now = new Date()) {
  const d = dayKey(due);
  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getTime() + 86400000));
  if (d < today) return { text: `Vencido · ${shortDate(due)}`, overdue: true };
  if (d === today) return { text: "Hoy", overdue: false };
  if (d === tomorrow) return { text: "Mañana", overdue: false };
  const text = new Intl.DateTimeFormat("es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(due);
  return { text, overdue: false };
}

/** La fecha del formulario (YYYY-MM-DD) se guarda al mediodía UTC para no correrse de día. */
export function parseDueDate(value: FormDataEntryValue | null) {
  const s = typeof value === "string" ? value.trim() : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  return new Date(`${s}T12:00:00Z`);
}

export function daysAgo(days: number) {
  return new Date(Date.now() - days * 86400000);
}
