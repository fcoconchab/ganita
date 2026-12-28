// La boleta (hito B): sumar varios montos de cabeza, llevando el total.
// Boletas armadas al azar con precios de ejemplo, el total que llevas línea a línea, la ruta más corta y una pista
// cuando el total no cuadra. Es práctica: claves b:…, modo "boleta" en el registro, sin tocar el repaso.
import { fmt } from "./facts";
import { zerosOff } from "./generators";
import { median } from "./mastery";
import type { LogEntry } from "./storage";

/** v = toda la boleta a la vista · u = de a un monto, que aparece y se va. Cada una con su nivel. */
export type Via = "v" | "u";

/** Montos por boleta en cada nivel. */
export const LEVELS = [3, 4, 5, 6, 8, 10] as const;
export const BOLETA_ROUND = 5;
/** Con 4 de las últimas 5 bien, el nivel está pasado. */
export const BOLETA_PASS = 4;

export const boletaKey = (via: Via, n: number) => `b:${via}:${n}`;

export interface Item { name: string; amount: number }
export interface Boleta {
  scene: string;
  place: string;
  /** qué son los números: "" en pesos, "millones" en las ventas */
  unit: string;
  items: Item[];
  total: number;
}

interface SceneDef {
  id: string;
  place: string;
  unit: string;
  /** redondeo de los montos en cada dificultad, de fácil a difícil */
  grain: [number, number, number, number];
  /** qué parte de los precios termina en 90 (desde la tercera dificultad) */
  nines: number;
  items: [name: string, lo: number, hi: number][];
}

/** Precios de ejemplo, en rangos creíbles para Chile: no son precios reales de ningún lugar. */
export const BOLETA_SCENES: SceneDef[] = [
  {
    id: "resto", place: "Restaurante", unit: "", grain: [500, 100, 100, 50], nines: 0.35,
    items: [
      ["Cazuela", 6500, 9500], ["Pastel de choclo", 7500, 11000], ["Empanada de pino", 2800, 4500], ["Lomo a lo pobre", 11500, 16500],
      ["Ceviche", 8500, 13500], ["Ensalada chilena", 3000, 5500], ["Jugo natural", 2800, 4500], ["Bebida", 1500, 2800], ["Café", 1500, 3200],
      ["Mote con huesillo", 2500, 4000], ["Reineta", 9500, 14000], ["Papas fritas", 3500, 6500],
    ],
  },
  {
    id: "super", place: "Supermercado", unit: "", grain: [500, 100, 50, 10], nines: 0.65,
    items: [
      ["Pan", 1200, 2900], ["Leche", 1000, 2500], ["Arroz", 1300, 3000], ["Aceite", 2000, 4500], ["Detergente", 4000, 9500], ["Queso", 3500, 8500],
      ["Pollo", 3500, 7500], ["Paltas", 3000, 6500], ["Café", 4500, 9500], ["Yogur", 1500, 3500], ["Huevos", 3000, 5500], ["Papel higiénico", 3000, 8500],
    ],
  },
  {
    id: "ferre", place: "Ferretería", unit: "", grain: [500, 100, 50, 10], nines: 0.65,
    items: [
      ["Ampolletas", 2500, 7500], ["Pintura", 12000, 26000], ["Brocha", 1800, 5500], ["Tornillos", 1500, 4500], ["Martillo", 5500, 13000],
      ["Huincha", 3000, 8500], ["Candado", 4500, 12500], ["Alargador", 5000, 14500], ["Silicona", 2500, 6500], ["Lijas", 1200, 3500],
      ["Guantes", 2000, 6500], ["Taladro", 27000, 49000],
    ],
  },
  {
    id: "mes", place: "Gastos del mes", unit: "", grain: [5000, 1000, 500, 100], nines: 0.25,
    items: [
      ["Luz", 25000, 60000], ["Agua", 12000, 35000], ["Gas", 15000, 45000], ["Internet", 18000, 32000], ["Celular", 10000, 25000],
      ["Bencina", 40000, 120000], ["Metro y micro", 20000, 45000], ["Gimnasio", 20000, 45000], ["Farmacia", 10000, 40000],
      ["Streaming", 5000, 15000], ["Seguro del auto", 20000, 50000], ["Peluquería", 10000, 30000],
    ],
  },
  {
    id: "ventas", place: "Ventas por ciudad", unit: "millones", grain: [10, 5, 1, 1], nines: 0,
    items: [
      ["Santiago", 180, 480], ["Concepción", 60, 180], ["Antofagasta", 50, 160], ["Valparaíso", 50, 170], ["Temuco", 30, 120], ["Iquique", 20, 90],
      ["Rancagua", 20, 110], ["La Serena", 30, 120], ["Puerto Montt", 30, 110], ["Talca", 20, 90], ["Arica", 10, 70], ["Chillán", 20, 80],
    ],
  },
];

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const sum = (xs: readonly number[]) => xs.reduce((t, x) => t + x, 0);
function shuffled<T>(rand: () => number, xs: readonly T[]): T[] {
  const c = [...xs];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

/** Los miles en pesos; las decenas en las ventas en millones. */
const bigOf = (unit: string) => (unit ? 10 : 1000);

/** Cuántas parejas redondas hacen que convenga sumar por parejas: 1 con 3 o 4 montos, 2 con 5 o 6, 3 con 8 y 4 con 10. */
const pairsFor = (n: number) => Math.ceil(n / 2) - 1;

function buildOne(rand: () => number, def: SceneDef, n: number, via: Via): Boleta {
  const level = Math.max(0, LEVELS.findIndex((x) => x >= n));
  const g = def.grain[Math.min(level, 3)];
  const big = bigOf(def.unit);
  const anyEnd = def.unit !== "";
  const items: Item[] = [];
  const used = new Set<number>();
  const price = (lo: number, hi: number) => {
    if (level >= 2 && rand() < def.nines) return int(rand, Math.floor(lo / 1000), Math.floor(hi / 1000)) * 1000 + pick(rand, [9, 9, 9, 4, 4, 2, 5, 7, 8]) * 100 + 90;
    return Math.round(int(rand, lo, hi) / g) * g;
  };
  // con la boleta a la vista, la mitad de las veces trae parejas que cierran en redondo
  let pairs = via === "v" && level >= 1 && rand() < 0.5 ? pairsFor(n) : 0;
  const names = shuffled(rand, def.items);
  for (let k = 0; items.length < n; k++) {
    const [name, lo, hi] = names[k];
    const prev = items[items.length - 1]?.amount;
    let x = 0;
    // la pareja de un 6.990 sería 6.010, que no es precio de nada
    if (pairs > 0 && items.length % 2 === 1 && prev % big !== 0 && (anyEnd || prev % 100 !== 90)) {
      const base = big - (prev % big);
      const q = int(rand, Math.floor(lo / big), Math.floor(hi / big));
      x = q * big + base;
      if (!used.has(x)) pairs--;
    }
    // sin montos repetidos: así "te saltaste el pan" siempre apunta a una sola línea
    for (let t = 0; t < 200 && (x <= 0 || used.has(x)); t++) x = price(lo, hi);
    used.add(x);
    items.push({ name, amount: x });
  }
  const out = shuffled(rand, items);
  return { scene: def.id, place: def.place, unit: def.unit, items: out, total: sum(out.map((i) => i.amount)) };
}

/** Una ronda: 5 boletas de 5 lugares distintos, todas con `n` montos. */
export const boletaRound = (rand: () => number, n: number, via: Via): Boleta[] =>
  shuffled(rand, BOLETA_SCENES).slice(0, BOLETA_ROUND).map((s) => buildOne(rand, s, n, via));

/** Lo que llevas después de cada línea: 4.500, 7.000, 12.200… El último es el total. */
export function running(b: Boleta): number[] {
  let acc = 0;
  return b.items.map((i) => (acc += i.amount));
}

// ---------------------------------------------------------------- la ruta más corta

/** Lo que falta para el redondo de arriba, si está cerca: 3.990 → 10 · 3.900 → 100 · 48 (millones) → 2. 0 si no conviene subirlo. */
export function upBy(x: number, unit: string): number {
  if (unit) return x % 10 >= 8 ? 10 - (x % 10) : 0;
  return x % 100 === 90 ? 10 : x % 1000 === 900 ? 100 : 0;
}

/** Parejas de líneas que cierran en redondo, sin repetir líneas ni contar montos que ya son redondos. */
export function roundPairs(b: Boleta): [number, number][] {
  const big = bigOf(b.unit);
  const xs = b.items.map((i) => i.amount);
  const used = new Set<number>();
  const out: [number, number][] = [];
  for (let i = 0; i < xs.length; i++) {
    if (used.has(i) || xs[i] % big === 0) continue;
    const j = xs.findIndex((x, k) => k > i && !used.has(k) && x % big !== 0 && (xs[i] + x) % big === 0);
    if (j < 0) continue;
    used.add(i).add(j);
    out.push([i, j]);
  }
  return out;
}

export interface Shortcut {
  /** lección que la enseña */
  lesson: "comp" | "lista" | "izq";
  title: string;
  /** cada paso: qué es y la cuenta (siempre una igualdad verdadera) */
  steps: { label: string; expr: string }[];
}

const plus = (xs: readonly number[]) => xs.map(fmt).join(" + ");
const equals = (xs: readonly number[]) => (xs.length > 1 ? `${plus(xs)} = ${fmt(sum(xs))}` : fmt(sum(xs)));

/**
 * La ruta más corta para esta boleta: subir a redondo si la mitad o más está casi redonda; parejas si hay suficientes
 * (solo con la boleta a la vista); si no, lo grande primero. De a un monto y sin redondos cerca, la ruta es la columna
 * de lo que llevas: no hay pasos aparte.
 */
export function shortcut(b: Boleta, via: Via): Shortcut {
  const xs = b.items.map((i) => i.amount);
  const ups = xs.map((x) => upBy(x, b.unit));
  const near = ups.filter((u) => u > 0);
  if (near.length * 2 >= xs.length && near.length >= 2) {
    const high = xs.map((x, k) => x + ups[k]);
    return {
      lesson: "comp", title: "Sube a redondo y descuenta al final",
      steps: [
        { label: "Con redondos", expr: equals(high) },
        { label: "Te pasaste", expr: near.every((u) => u === near[0]) ? `${near.length} × ${fmt(near[0])} = ${fmt(sum(near))}` : equals(near) },
        { label: "Descuenta", expr: `${fmt(sum(high))} − ${fmt(sum(near))} = ${fmt(b.total)}` },
      ],
    };
  }
  const pairs = via === "v" ? roundPairs(b) : [];
  if (pairs.length >= pairsFor(xs.length)) {
    const taken = new Set(pairs.flat());
    const rest = xs.filter((_, k) => !taken.has(k));
    return {
      lesson: "lista", title: "Junta las parejas redondas",
      steps: [
        ...pairs.map(([i, j], k) => ({ label: pairs.length > 1 ? `Pareja ${k + 1}` : "La pareja", expr: `${fmt(xs[i])} + ${fmt(xs[j])} = ${fmt(xs[i] + xs[j])}` })),
        { label: "Y el total", expr: equals([...pairs.map(([i, j]) => xs[i] + xs[j]), ...rest]) },
      ],
    };
  }
  if (via === "u") return { lesson: "izq", title: "Lo grande primero, en cada monto", steps: [] };
  const big = bigOf(b.unit);
  const tops = xs.map((x) => Math.floor(x / big) * big).filter((x) => x > 0);
  const lows = xs.map((x) => x % big).filter((x) => x > 0);
  if (!lows.length) return { lesson: "izq", title: "Suma los miles y pega los ceros", steps: [{ label: b.unit ? "Decenas" : "Miles", expr: equals(tops) }] };
  return {
    lesson: "izq", title: "Lo grande primero",
    steps: [
      { label: b.unit ? "Decenas" : "Miles", expr: equals(tops) },
      { label: "Lo que sobra", expr: equals(lows) },
      { label: "Junta", expr: `${fmt(sum(tops))} + ${fmt(sum(lows))} = ${fmt(b.total)}` },
    ],
  };
}

// ---------------------------------------------------------------- por qué no cuadra

const digitsOf = (n: number) => String(n).split("").sort().join("");

/** La línea que explica la diferencia por sí sola (se saltó o entró dos veces); −1 si ninguna. */
export const clueLine = (b: Boleta, typed: number) => b.items.findIndex((i) => i.amount === Math.abs(typed - b.total));

/** Qué pudo pasar con un total que no cuadra. Es una pista por la diferencia, no una certeza: el texto lo dice así. */
export function clue(b: Boleta, typed: number): string {
  const d = typed - b.total;
  if (d === 0) return "";
  const gap = Math.abs(d);
  const line = b.items[clueLine(b, typed)];
  if (line) return d < 0 ? `Falta justo una línea: ${line.name}, ${fmt(gap)}.` : `Sobra justo una línea: ${line.name}, ${fmt(gap)}. Quizás entró dos veces.`;
  if (zerosOff(typed, b.total)) return "Dígitos bien, ceros mal.";
  const over = sum(b.items.map((i) => upBy(i.amount, b.unit)));
  if (d > 0 && d === over) return `Te pasaste por ${fmt(over)}: es lo que subiste al redondear y faltó descontar.`;
  if (digitsOf(typed) === digitsOf(b.total)) return "Son las mismas cifras en otro orden.";
  if (/^10*$/.test(String(gap)) && gap >= 10) return `${d < 0 ? "Faltan" : "Sobran"} ${fmt(gap)} justos: suele ser una reserva ${d < 0 ? "que se perdió" : "de más"}.`;
  const pct = gap / b.total;
  return `${d < 0 ? "Faltaron" : "Sobraron"} ${fmt(gap)}${pct < 0.01 ? ", menos del 1% del total" : ""}.`;
}

// ---------------------------------------------------------------- nivel y ritmo

const lastOf = (log: LogEntry[], via: Via, n: number) => log.filter((e) => e.mode === "boleta" && e.key === boletaKey(via, n)).slice(-BOLETA_ROUND);

/** Las últimas 5 boletas de un nivel. */
export function levelScore(log: LogEntry[], via: Via, n: number) {
  const last = lastOf(log, via, n);
  const ok = last.filter((e) => e.ok).length;
  return { played: last.length, ok, passed: ok >= BOLETA_PASS };
}

/** El nivel que toca: el que sigue al más alto que ya pasaste. */
export function boletaLevel(log: LogEntry[], via: Via): number {
  let k = 0;
  LEVELS.forEach((n, i) => { if (levelScore(log, via, n).passed) k = Math.min(i + 1, LEVELS.length - 1); });
  return LEVELS[k];
}

/** Segundos por monto (mediana de las últimas 10 bien): se compara entre niveles. null con menos de 3. */
export function pace(log: LogEntry[], via: Via): number | null {
  const ok = log.filter((e) => e.mode === "boleta" && e.ok && e.key.startsWith(`b:${via}:`)).slice(-10);
  return ok.length < 3 ? null : median(ok.map((e) => e.ms / e.a));
}

/** Para Hoy: la última forma que jugaste, con su nivel; null si todavía no juegas. */
export function boletaLast(log: LogEntry[]): { via: Via; n: number } | null {
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].mode !== "boleta") continue;
    const via: Via = log[i].key.startsWith("b:u:") ? "u" : "v";
    return { via, n: boletaLevel(log, via) };
  }
  return null;
}
