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

// ---------- Mercado ----------

export type StockKey = "HAVE" | "LOW" | "OUT";

export const STOCK: Record<StockKey, { label: string; emoji: string; color: string }> = {
  HAVE: { label: "Hay", emoji: "✅", color: "var(--success)" },
  LOW: { label: "Queda poco", emoji: "🟡", color: "var(--warning)" },
  OUT: { label: "Se acabó", emoji: "🔴", color: "var(--danger)" },
};
export const STOCK_KEYS: StockKey[] = ["HAVE", "LOW", "OUT"];

/** Pasillos, en el orden en que se suelen recorrer en el supermercado. */
export const AISLES = [
  { key: "frutas", label: "Frutas y verduras", emoji: "🥦" },
  { key: "panaderia", label: "Panadería", emoji: "🍞" },
  { key: "carnes", label: "Carnes y pescado", emoji: "🍗" },
  { key: "lacteos", label: "Lácteos y huevos", emoji: "🧀" },
  { key: "despensa", label: "Despensa", emoji: "🥫" },
  { key: "bebidas", label: "Bebidas", emoji: "🧃" },
  { key: "congelados", label: "Congelados", emoji: "🧊" },
  { key: "aseo", label: "Aseo personal", emoji: "🧴" },
  { key: "limpieza", label: "Limpieza", emoji: "🧽" },
  { key: "mascotas", label: "Mascotas", emoji: "🐾" },
  { key: "otro", label: "Otros", emoji: "📦" },
] as const;

export function aisle(key: string) {
  return AISLES.find((a) => a.key === key) ?? AISLES[AISLES.length - 1];
}
export const aisleOrder = (key: string) => AISLES.findIndex((a) => a.key === key) >>> 0;

/** "Leche  Deslactosada" → "leche deslactosada" (sin tildes), para no repetir productos. */
export function productKey(name: string) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

const AISLE_WORDS: Record<string, string[]> = {
  frutas: ["papa", "cebolla", "tomate", "platano", "banano", "manzana", "naranja", "limon", "aguacate", "zanahoria", "lechuga", "ajo", "cilantro", "fruta", "verdura", "fresa", "mora", "pina", "papaya", "mango", "yuca", "pepino", "pimenton", "brocoli", "espinaca", "uva", "guayaba", "maracuya", "lulo", "ahuyama", "mazorca"],
  panaderia: ["pan", "arepa", "tostada", "galleta", "ponque", "croissant", "almojabana", "bunuelo"],
  carnes: ["pollo", "carne", "res", "cerdo", "pescado", "chorizo", "salchicha", "jamon", "tocineta", "mortadela", "atun fresco", "camaron", "tilapia", "salmon", "costilla", "molida"],
  lacteos: ["leche", "queso", "huevo", "yogur", "kumis", "mantequilla", "crema de leche", "arequipe", "cuajada", "kefir"],
  bebidas: ["gaseosa", "jugo", "agua", "cerveza", "vino", "refresco", "te helado", "malta", "pony"],
  congelados: ["helado", "congelad", "hielo", "nuggets", "papas a la francesa"],
  aseo: ["jabon de bano", "jabon de mano", "champu", "shampoo", "acondicionador", "crema dental", "pasta dental", "cepillo", "desodorante", "papel higienico", "toalla", "panal", "afeitar", "seda dental", "enjuague", "protector solar", "algodon", "copitos"],
  limpieza: ["detergente", "jabon de loza", "lavaloza", "cloro", "limpiador", "suavizante", "esponja", "bolsa", "trapero", "escoba", "desinfectante", "ambientador", "servilleta", "papel de cocina", "toallas de cocina", "lavaplatos", "fabuloso"],
  mascotas: ["concentrado", "perro", "gato", "arena", "dog", "cat"],
  despensa: ["arroz", "aceite", "azucar", "sal", "cafe", "pasta", "lenteja", "frijol", "garbanzo", "atun", "harina", "avena", "chocolate", "panela", "salsa", "mayonesa", "mostaza", "vinagre", "cereal", "granola", "maiz", "sopa", "especia", "comino", "canela", "miel", "mermelada", "enlatado", "sardina", "te", "aromatica", "galletas"],
};

/** Adivina el pasillo por el nombre (manda la primera palabra: "salsa de tomate" es despensa). */
export function guessAisle(name: string) {
  const k = ` ${productKey(name)} `;
  let best = { aisle: "otro", pos: Infinity, len: 0 };
  for (const [a, words] of Object.entries(AISLE_WORDS)) {
    for (const w of words) {
      const forms = [` ${w} `, ` ${w}s `, ` ${w}es `, ...(w.length > 4 ? [` ${w}`] : [])];
      const pos = Math.min(...forms.map((f) => k.indexOf(f)).filter((x) => x >= 0));
      if (pos === Infinity) continue;
      if (pos < best.pos || (pos === best.pos && w.length > best.len)) best = { aisle: a, pos, len: w.length };
    }
  }
  return best.aisle;
}

/** Para empezar rápido: productos comunes de una casa colombiana (todos quedan como "Hay"). */
export const BASIC_PRODUCTS = [
  "Arroz", "Aceite", "Azúcar", "Sal", "Café", "Panela", "Pasta", "Lentejas", "Fríjoles", "Atún",
  "Huevos", "Leche", "Queso", "Mantequilla", "Pan", "Arepas",
  "Papa", "Cebolla", "Tomate", "Plátano", "Banano", "Pollo", "Carne molida",
  "Papel higiénico", "Crema dental", "Jabón de baño", "Champú",
  "Jabón de loza", "Detergente", "Bolsas de basura",
];
