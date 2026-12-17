// Papel rápido (hito 3b·2): el papel no es trampa, es otra destreza con su protocolo.
// Cuentas largas que en una entrevista se hacen en la hoja: 4 cifras × 2 cifras, una columna de 5 sumandos
// y división de 5 cifras. Metas propias y registro aparte (modo "papel", clave "p:<tipo>"), para no mezclar
// estos tiempos con los mentales. Todo se prueba en tests/papel.test.ts.
import { fmt } from "./facts";
import { FACTOR_DIVISORS, factorDivSteps, shortDivSteps, type Problem } from "./generators";
import type { LogEntry } from "./storage";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];

export type PaperKind = "mult" | "col" | "div";

export const PAPER_KINDS: { id: PaperKind; title: string; goalMs: number }[] = [
  { id: "mult", title: "4 cifras × 2 cifras", goalMs: 40_000 },
  { id: "col", title: "Columna de 5 sumandos", goalMs: 30_000 },
  { id: "div", title: "División de 5 cifras", goalMs: 35_000 },
];
export const PAPER_GOAL: Record<PaperKind, number> = Object.fromEntries(PAPER_KINDS.map((k) => [k.id, k.goalMs])) as Record<PaperKind, number>;

export const paperKey = (k: PaperKind) => `p:${k}`;

/** 4.736 × 58 → 4.736 × 50 = 236.800 · 4.736 × 8 = 37.888 · 236.800 + 37.888 · = 274.688 */
export function paperMultSteps(a: number, b: number): string[] {
  const t = Math.floor(b / 10) * 10, u = b % 10;
  return [`${fmt(a)} × ${t} = ${fmt(a * t)}`, `${fmt(a)} × ${u} = ${fmt(a * u)}`, `${fmt(a * t)} + ${fmt(a * u)}`, `= ${fmt(a * b)}`];
}

/** Suma acumulada, una línea por sumando: lo que se escribe a la derecha de la hoja. */
export function paperColSteps(xs: number[]): string[] {
  const out: string[] = [];
  let acc = xs[0];
  for (let k = 1; k < xs.length; k++) {
    out.push(`${fmt(acc)} + ${fmt(xs[k])} = ${fmt(acc + xs[k])}`);
    acc += xs[k];
  }
  out.push(`= ${fmt(acc)}`);
  return out;
}

export function paperProblem(kind: PaperKind, rand: () => number): Problem {
  if (kind === "mult") {
    let a = 0;
    do a = int(rand, 1200, 9800); while (a % 10 === 0);
    let b = 0;
    do b = int(rand, 23, 98); while (b % 10 === 0 || b === 25 || b === 50 || b === 75);
    return { a, b, op: "×", answer: a * b, steps: paperMultSteps(a, b), hint: [], display: { parts: [fmt(a), { op: "×" }, String(b)], lead: "Con papel" } };
  }
  if (kind === "col") {
    const xs = Array.from({ length: 5 }, () => { let x = 0; do x = int(rand, 1050, 9950); while (x % 10 === 0); return x; });
    const total = xs.reduce((t, x) => t + x, 0);
    const parts = xs.flatMap((x, k) => (k === 0 ? [fmt(x)] : [{ br: true as const }, { op: "+" }, fmt(x)]));
    return { a: xs[0], b: total - xs[0], op: "+", answer: total, steps: paperColSteps(xs), hint: [], display: { parts, lead: "Con papel · columna" } };
  }
  if (rand() < 0.5) {
    const d = int(rand, 3, 9);
    let q = 0;
    do q = int(rand, 1112, 9999); while (q % 10 === 0 || q * d < 10_000 || q * d > 99_999);
    const n = q * d;
    return { a: n, b: d, op: "÷", answer: q, steps: shortDivSteps(n, d), hint: [], display: { parts: [fmt(n), { op: "÷" }, String(d)], lead: "Con papel" } };
  }
  const ds = Object.keys(FACTOR_DIVISORS).map(Number);
  const d = pick(rand, ds);
  let q = 0;
  do q = int(rand, 160, 999); while (q % 10 === 0 || q * d < 10_000 || q * d > 99_999);
  const n = q * d;
  return { a: n, b: d, op: "÷", answer: q, steps: factorDivSteps(n, d), hint: [], display: { parts: [fmt(n), { op: "÷" }, String(d)], lead: "Con papel" } };
}

export const PAPER_ROUND = 8;
/** 3 multiplicaciones, 3 columnas y 2 divisiones, mezcladas sin repetir tipo seguido cuando se puede. */
const ROUND_KINDS: PaperKind[] = ["mult", "col", "mult", "div", "col", "mult", "div", "col"];

export function paperRound(rand: () => number): { kind: PaperKind; problem: Problem }[] {
  return ROUND_KINDS.map((kind) => ({ kind, problem: paperProblem(kind, rand) }));
}

/** Mediana de los últimos 10 aciertos de un tipo, o null. */
export function paperMedian(log: LogEntry[], kind: PaperKind, n = 10): number | null {
  const ms = log.filter((e) => e.key === paperKey(kind) && e.mode === "papel" && e.ok && !e.skip).slice(-n).map((e) => e.ms).sort((a, b) => a - b);
  if (!ms.length) return null;
  const m = Math.floor(ms.length / 2);
  return ms.length % 2 ? ms[m] : (ms[m - 1] + ms[m]) / 2;
}

/** El protocolo de la hoja, en 5 pasos (CaseCoach y Benjamin). */
export const PAPER_PROTOCOL = [
  { title: "La ecuación en palabras", body: "Antes de los números: ventas = locales × clientes × ticket." },
  { title: "Dos columnas", body: "Estructura a la izquierda, cuentas a la derecha." },
  { title: "Unidades arriba, ceros al margen", body: "Cada columna con su unidad; los ceros se apartan y vuelven al final." },
  { title: "Una operación por línea", body: "Encierra cada subtotal: es lo que vas a reusar." },
  { title: "Magnitud y conclusión", body: "¿Tiene sentido el tamaño? Dilo: «y eso significa que…»." },
];

/** Cuándo conviene el papel. */
export const PAPER_WHEN = [
  "La cadena tiene más de 3 pasos",
  "Hay más de 4 cifras que importan",
  "Los datos vienen de una tabla",
  "Hay que guardar un resultado para después",
];
