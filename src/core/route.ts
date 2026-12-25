// Elige la ruta (hito 3b·2): antes de calcular, elegir la técnica. Idea de Nugmanov (un árbol por operación)
// sobre los árboles "¿Qué técnica uso?" de Aprender: se baja por las preguntas y la primera que calza es la ruta.
// Lógica pura: los árboles, la operación de cada lección y los generadores llegan como parámetros (desde src/content).
// Todo se prueba en tests/ruta.test.ts.
import { FACTOR_DIVISORS, roundOf, type Problem } from "./generators";
import { ANNUAL_MULTS } from "./finanzas";
import { isSuma10, upRound } from "./cuentas";
import { isNear } from "./estimar";
import { isTurn } from "./cortas";
import { isUp } from "./diarias";
import { baseOf, half, isFactors, isMisma, whole } from "./forma";
import type { LogEntry } from "./storage";

/** Una fila del árbol: la pregunta, la lección que responde (null = todavía no existe) y su nombre corto. */
export interface RouteRow {
  q: string;
  lesson: string | null;
  name?: string;
}

/** Operaciones con árbol que se entrenan en Elige la ruta (las raíces son shows y la plata se lee del enunciado). */
export const ROUTE_OPS = ["mult", "suma", "div", "pct", "fin", "dec", "est"] as const;
export type RouteOp = (typeof ROUTE_OPS)[number];

/** Lecciones que entran a Elige la ruta: las de los árboles de ROUTE_OPS (lo comprueba un test). */
export const ROUTED = ["a2", "x5", "x9", "x11", "sq5", "nik", "dsq", "sq2", "sq3", "sq4", "cruz", "soltar", "dist", "complemento", "comp", "frac", "div", "pct", "var", "r72", "cagr", "moic", "be", "tot", "meta", "mezcla", "elast", "ve", "payback", "presente", "evpat", "dos", "ajuste", "casi", "cotas",
  "x15", "suma10", "doblar", "casix", "izq", "lista", "base", "div5", "div35", "cancela",
  "vuelta", "puntos", "sucesivos", "volver", "markup", "pe", "gordon", "raizap", "lineal",
  "arriba", "pctpct", "pb", "velmed", "compara", "sentido", "fermi",
  "factores", "base50", "misma", "cua50", "cua100", "divi", "septimos",
  "ancla", "recip", "pot2", "dosdiez", "interp", "binom"];

const has = (p: Problem, ...xs: number[]) => xs.includes(p.a) || xs.includes(p.b);
const near100 = (x: number) => x >= 90 && x <= 110 && x !== 100;
/** Del 11 al 19 por una cifra (los hechos del Arsenal A2). */
const teenDigit = (x: number, y: number) => x >= 11 && x <= 19 && y >= 2 && y <= 9;
/** Un terminado en 5 y un par, los dos de 2 cifras (35 × 14). */
const fiveEven = (x: number, y: number) => x > 10 && x < 100 && x % 10 === 5 && y > 10 && y < 100 && y % 2 === 0;
/** `y` está casi redondo hacia arriba y `x` es chico para multiplicar lo que falta (37 × 89, 6 × 4.990). */
const almostUp = (x: number, y: number) => !!upRound(y) && x > 1 && (y < 100 ? x < 100 : x < 10);
/** Enunciados que no son "a op b": una lista de sumandos, o × y ÷ juntos. */
const LISTS = ["lista", "base"];

/**
 * ¿Calza la fila `row` (de la lección `lesson`) con este problema? `from` es la lección que lo generó:
 * en los de enunciado propio (%, variación, fracción, 72, equilibrio) la forma del enunciado ya dice cuál es.
 */
export function rowApplies(row: RouteRow, p: Problem, from: string): boolean {
  const l = row.lesson;
  switch (l) {
    case "a2": return p.op === "×" && (teenDigit(p.a, p.b) || teenDigit(p.b, p.a));
    case "x5": return p.op === "×" && has(p, 5, 25, 125);
    case "x9": return p.op === "×" && has(p, 9, 99, 999);
    case "x11": return p.op === "×" && has(p, 11);
    case "sq5": return p.op === "²" && p.a % 10 === 5;
    case "nik": return p.op === "×" && near100(p.a) && near100(p.b) && (p.a < 100) === (p.b < 100);
    case "dsq": {
      if (p.op !== "×" || p.a === p.b || (p.a + p.b) % 2 !== 0) return false;
      const mid = (p.a + p.b) / 2;
      return mid % 5 === 0 && Math.abs(p.a - p.b) <= 20;
    }
    case "sq2": return p.op === "²" && p.a >= 10 && p.a <= 99;
    case "sq3": return p.op === "²" && p.a >= 100 && p.a <= 999;
    case "sq4": return p.op === "²" && p.a >= 1000 && p.a <= 9999;
    case "cruz": return p.op === "×" && p.a >= 100 && p.a <= 999 && p.b >= 100 && p.b <= 999;
    case "x15": return p.op === "×" && has(p, 15, 1.5);
    case "suma10": return p.op === "×" && isSuma10(p.a, p.b);
    case "ancla": return p.op === "×" && has(p, 12, 75);
    case "doblar": return p.op === "×" && (fiveEven(p.a, p.b) || fiveEven(p.b, p.a));
    case "casix": return p.op === "×" && (almostUp(p.a, p.b) || almostUp(p.b, p.a));
    case "base50": return p.op === "×" && baseOf(p.a, p.b) !== null;
    case "misma": return p.op === "×" && isMisma(p.a, p.b);
    case "cua50": return p.op === "²" && half(p.a) !== null;
    case "cua100": return p.op === "²" && whole(p.a) !== null;
    case "factores": return p.op === "×" && isFactors(p.a, p.b);
    case "soltar": return p.op === "×" && ((p.a >= 100 && p.b < 10) || (p.b >= 100 && p.a < 10));
    case "dist": return p.op === "×";
    case "complemento": return p.op === "−" && [100, 1000, 10000].includes(p.a);
    case "izq": return p.op === "+" || p.op === "−" || LISTS.includes(from); // red de seguridad de la suma
    case "div5": return p.op === "÷" && from !== "cancela" && [5, 25, 125].includes(p.b);
    case "div35": return p.op === "÷" && from !== "cancela" && p.b > 10 && p.b < 100 && p.b % 10 === 5 && p.b !== 25;
    case "comp": {
      if (LISTS.includes(from)) return false;
      if (p.op !== "+" && p.op !== "−") return false;
      const d = Math.abs(roundOf(p.b).d);
      return p.b >= 80 && d > 0 && d < 20;
    }
    case "div":
      if (p.op !== "÷" || from === "cancela") return false;
      return row.name === "Por factores" ? p.b in FACTOR_DIVISORS : p.b >= 2 && p.b <= 9;
    case "cagr": return (from === "cagr" || from === "moic") && (ANNUAL_MULTS.includes(p.a) || ([1.5, 2, 3, 4].includes(p.a) && (p.a ** (1 / p.b) - 1) * 100 <= 15));
    case "moic": return (from === "cagr" || from === "moic") && p.b >= 3 && p.b <= 5 && p.a >= 1.5 && p.a <= 3;
    // 16% de 25 se da vuelta, venga de donde venga
    case "vuelta": return (from === "pct" || from === "vuelta") && isTurn(p.a, p.b);
    // de un % a otro %: puntos o relativo (la variación también trae de estos)
    case "puntos": return from === "puntos" || (from === "var" && String(p.display?.parts[0]).endsWith("%"));
    // una resta con reserva se cuenta hacia arriba; los vueltos y las horas, siempre
    case "arriba": return from === l || (p.op === "−" && isUp(p.a, p.b));
    // un séptimo es también una fracción: las dos rutas calzan
    case "septimos": return from === l || (p.op === "/" && p.b === 7);
    case "frac": return from === l || ((from === "septimos" || from === "recip") && p.op === "/");
    case "pct": case "var": case "r72": case "be":
    case "tot": case "meta": case "mezcla": case "elast": case "ve":
    case "payback": case "presente": case "evpat":
    case "cotas": case "lista": case "base": case "cancela":
    case "sucesivos": case "volver": case "markup": case "pe": case "gordon": case "raizap": case "lineal":
    case "pctpct": case "pb": case "velmed": case "compara": case "sentido": case "fermi": case "divi":
    case "recip": case "pot2": case "dosdiez": case "interp": case "binom":
      return from === l;
    // estimar (6·1): se pide un resultado aproximado; la forma de los números dice con qué
    case "casi": return p.op === "÷" && isNear(p.b);
    case "ajuste": return p.op === "×" && (isNear(p.a) || isNear(p.b));
    case "dos": return p.op === "×";
    default: return false;
  }
}

/** Índice de la ruta correcta en el árbol: la primera fila aprendida que calza. null si ninguna. */
export function correctRow(rows: RouteRow[], p: Problem, from: string, learned: (id: string) => boolean): number | null {
  for (let k = 0; k < rows.length; k++) {
    const r = rows[k];
    if (r.lesson && learned(r.lesson) && rowApplies(r, p, from)) return k;
  }
  return null;
}

export interface RouteOption {
  op: string;
  row: number;
  lesson: string;
  /** cómo se ve en el chip */
  label: string;
}

export interface RouteQuestion {
  /** lección que generó el problema */
  from: string;
  problem: Problem;
  options: RouteOption[];
  correct: number;
  /** la pregunta del árbol que dijo sí */
  why: string;
}

export interface RouteDeps {
  trees: Record<string, RouteRow[]>;
  opOf: (lessonId: string) => string;
  /** pares confundibles (para completar opciones cuando el árbol tiene pocas) */
  confuses: Record<string, string[]>;
  title: (lessonId: string) => string;
  generate: (lessonId: string, rand: () => number) => Problem;
}

const optionOf = (op: string, row: number, r: RouteRow, d: RouteDeps): RouteOption => ({ op, row, lesson: r.lesson!, label: r.name ?? d.title(r.lesson!) });

/** Lecciones aprendidas que entran a Elige la ruta. */
export const routePool = (learned: (id: string) => boolean) => ROUTED.filter(learned);

/** Con 4 técnicas aprendidas de los árboles ya hay de dónde elegir. */
export const ROUTE_MIN = 4;
export const routeReady = (learned: (id: string) => boolean) => routePool(learned).length >= ROUTE_MIN;

/**
 * Una pregunta: el problema de `from`, la ruta correcta y hasta 2 distractores. Los distractores son otras filas
 * aprendidas del mismo árbol que no calzan; si faltan, las técnicas con que se confunde. null si no hay con qué elegir.
 */
export function routeQuestion(from: string, p: Problem, learned: (id: string) => boolean, d: RouteDeps, rand: () => number): RouteQuestion | null {
  const op = d.opOf(from);
  const rows = d.trees[op];
  if (!rows) return null;
  const k = correctRow(rows, p, from, learned);
  if (k === null) return null;
  const right = optionOf(op, k, rows[k], d);
  const wrong: RouteOption[] = [];
  const seen = new Set([right.label]);
  const push = (o: RouteOption) => { if (!seen.has(o.label)) { seen.add(o.label); wrong.push(o); } };
  const sameTree = rows.map((r, j) => ({ r, j })).filter(({ r, j }) => j !== k && r.lesson && learned(r.lesson) && !rowApplies(r, p, from));
  for (const { r, j } of shuffle(rand, sameTree)) push(optionOf(op, j, r, d));
  if (wrong.length < 2) {
    for (const c of shuffle(rand, d.confuses[from] ?? [])) {
      if (!learned(c) || c === right.lesson) continue;
      const cop = d.opOf(c);
      const j = (d.trees[cop] ?? []).findIndex((r) => r.lesson === c);
      if (j >= 0 && !rowApplies(d.trees[cop][j], p, from)) push(optionOf(cop, j, d.trees[cop][j], d));
    }
  }
  const picked = wrong.slice(0, 2);
  if (!picked.length) return null;
  const all = shuffle(rand, [right, ...picked]);
  return { from, problem: p, options: all, correct: all.indexOf(right), why: rows[k].q };
}

function shuffle<T>(rand: () => number, xs: readonly T[]): T[] {
  return xs.map((x) => ({ x, r: rand() })).sort((a, b) => a.r - b.r).map((o) => o.x);
}

export const ROUTE_ROUND = 10;

/** Una vuelta de Elige la ruta: 10 problemas de lo aprendido, nunca dos seguidos de la misma técnica. */
export function routeRound(learned: (id: string) => boolean, d: RouteDeps, rand: () => number, n = ROUTE_ROUND): RouteQuestion[] {
  const pool = routePool(learned);
  if (pool.length < 2) return [];
  const out: RouteQuestion[] = [];
  const seen = new Set<string>();
  let prev = "";
  for (let tries = 0; out.length < n && tries < 600; tries++) {
    const from = pool[Math.floor(rand() * pool.length)];
    if (from === prev) continue;
    const p = d.generate(from, rand);
    const id = `${from}:${p.a}${p.op}${p.b}`;
    if (seen.has(id)) continue;
    const q = routeQuestion(from, p, learned, d, rand);
    if (!q) continue;
    seen.add(id);
    prev = from;
    out.push(q);
  }
  return out;
}

// ---------------------------------------------------------------- registro y Máquina

/** Clave de la elección en el registro, por la lección de la ruta correcta: "r:x5". */
export const routeKey = (lessonId: string) => `r:${lessonId}`;

/** Para Máquina: 3 rutas bien seguidas. */
export const ROUTE_STREAK = 3;

/**
 * undefined si la lección no entra a Elige la ruta (no se exige);
 * si no, true cuando sus últimas 3 elecciones fueron correctas.
 */
export function routeOkFor(log: LogEntry[], lessonId: string): boolean | undefined {
  if (!ROUTED.includes(lessonId)) return undefined;
  const mine = log.filter((e) => e.key === routeKey(lessonId) && e.mode === "ruta").slice(-ROUTE_STREAK);
  return mine.length === ROUTE_STREAK && mine.every((e) => e.ok);
}

/** Rutas bien de las últimas `n` elecciones (para la tarjeta de Hoy). */
export function routeScore(log: LogEntry[], n = ROUTE_ROUND): { ok: number; total: number } {
  const last = log.filter((e) => e.mode === "ruta" && e.key.startsWith("r:")).slice(-n);
  return { ok: last.filter((e) => e.ok).length, total: last.length };
}
