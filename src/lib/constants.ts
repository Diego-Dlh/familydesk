// Textos y opciones compartidos entre servidor y cliente.
// Lenguaje pensado para personas no técnicas: "pendientes", no "tickets".

export type PriorityKey = "URGENT" | "WEEK" | "LOW";
export type StatusKey = "TODO" | "DOING" | "DONE";

export const PRIORITIES: Record<
  PriorityKey,
  { label: string; short: string; dot: string; color: string; order: number }
> = {
  URGENT: { label: "Urgente, hoy", short: "Urgente", dot: "🔴", color: "#FF3B30", order: 0 },
  WEEK: { label: "Esta semana", short: "Esta semana", dot: "🟠", color: "#FF9500", order: 1 },
  LOW: { label: "Cuando se pueda", short: "Sin afán", dot: "🟢", color: "#34C759", order: 2 },
};
export const PRIORITY_KEYS: PriorityKey[] = ["URGENT", "WEEK", "LOW"];

export const STATUSES: Record<StatusKey, { label: string; emoji: string }> = {
  TODO: { label: "Por hacer", emoji: "📝" },
  DOING: { label: "Lo estoy haciendo", emoji: "💪" },
  DONE: { label: "¡Listo!", emoji: "✅" },
};
export const STATUS_KEYS: StatusKey[] = ["TODO", "DOING", "DONE"];

export const CATEGORIES = [
  { key: "casa", label: "Casa", emoji: "🏠" },
  { key: "compras", label: "Compras", emoji: "🛒" },
  { key: "carro", label: "Carro", emoji: "🚗" },
  { key: "mascotas", label: "Mascotas", emoji: "🐶" },
  { key: "salud", label: "Salud", emoji: "💊" },
  { key: "finanzas", label: "Pagos", emoji: "💰" },
  { key: "ninos", label: "Niños", emoji: "🧸" },
  { key: "otro", label: "Otro", emoji: "📌" },
] as const;

export function category(key: string) {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1];
}

export const MEMBER_COLORS: Record<string, string> = {
  blue: "#007AFF",
  green: "#34C759",
  orange: "#FF9500",
  pink: "#FF2D55",
  purple: "#AF52DE",
  teal: "#30B0C7",
  red: "#FF3B30",
  indigo: "#5856D6",
};

export const MEMBER_EMOJIS = [
  "👨", "👩", "🧔", "👱‍♀️", "👴", "👵", "👦", "👧", "🧒", "👶",
  "😎", "🤓", "🦸", "🧑‍🍳", "🐱", "🐶", "🦊", "🐼", "🌻", "⭐",
];

export function ticketCode(id: number) {
  return `CASA-${String(id).padStart(3, "0")}`;
}

export const MAX_PHOTOS = 4;
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
