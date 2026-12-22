// El cuadrado mágico 4 × 4 (show): el público da un número y todas las líneas suman ese número.
// La base es el cuadrado grabado en el templo de Parshvanatha, en Khajuraho (India; templo del siglo X): suma 34.
// Solo importa tipos de generators.ts (que suma este generador a GENERATORS). Todo se prueba en tests/magico.test.ts.
import type { Generator } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));

/** El cuadrado de Khajuraho, fila por fila. Cada número dice también en qué orden se llena su casilla. */
export const BASE: readonly number[] = [
  7, 12, 1, 14,
  2, 13, 8, 11,
  16, 3, 10, 5,
  9, 6, 15, 4,
];
export const BASE_SUM = 34;

/** El recorrido: PATH[0] es la casilla del 1, PATH[15] la del 16 (casillas de 0 a 15, fila por fila). */
export const PATH: readonly number[] = Array.from({ length: 16 }, (_, k) => BASE.indexOf(k + 1));

/** Grupo de un número de la base: 0 (1 a 4), 1 (5 a 8), 2 (9 a 12), 3 (13 a 16). Cada línea toca los cuatro. */
export const groupOf = (base: number) => Math.floor((base - 1) / 4);
/** Donde parte cada grupo. */
export const STARTS = [1, 5, 9, 13] as const;

/** Lo que se le puede pedir al público. Desde 34 ningún número se repite; hasta 999 caben en la casilla. */
export const MAGIC_MIN = BASE_SUM;
export const MAGIC_MAX = 999;
export const validMagic = (n: number) => Number.isInteger(n) && n >= MAGIC_MIN && n <= MAGIC_MAX;

export interface Plan {
  /** lo que falta para llegar: n − 34 */
  extra: number;
  /** lo que se suma a todas las casillas */
  each: number;
  /** lo que sobra de dividir por 4: va a las casillas 13 a 16 */
  rest: number;
  /** con qué número se parte (casilla 1) */
  start: number;
}

/** 87 → faltan 53, 13 a cada una, sobra 1, se parte en 14. */
export function planOf(n: number): Plan {
  const extra = n - BASE_SUM, each = Math.floor(extra / 4);
  return { extra, each, rest: extra - each * 4, start: each + 1 };
}

/** El número que va en la casilla `base` (1 a 16) del cuadrado repartido. */
export const valueAt = (n: number, base: number) => {
  const p = planOf(n);
  return base + p.each + (base > 12 ? p.rest : 0);
};

/** El cuadrado repartido (la regla completa), fila por fila. */
export const squareOf = (n: number) => BASE.map((b) => valueAt(n, b));
/** El cuadrado del truco: del 1 al 12 fijos y todo lo que falta en los cuatro últimos. */
export const quickSquareOf = (n: number) => BASE.map((b) => (b > 12 ? b + n - BASE_SUM : b));

// ---------------------------------------------------------------- las líneas

export interface Pattern {
  /** cómo se nombra: "Fila 2" */
  name: string;
  cells: number[];
}
export interface PatternGroup {
  id: string;
  label: string;
  patterns: Pattern[];
}

const at = (r: number, c: number) => (r % 4) * 4 + (c % 4);
const four = [0, 1, 2, 3];
const block = (r: number, c: number) => [at(r, c), at(r, c + 1), at(r + 1, c), at(r + 1, c + 1)];

/** Filas, columnas y diagonales: lo que hace que un cuadrado sea mágico. */
export const LINES: Pattern[] = [
  ...four.map((r) => ({ name: `Fila ${r + 1}`, cells: four.map((c) => at(r, c)) })),
  ...four.map((c) => ({ name: `Columna ${c + 1}`, cells: four.map((r) => at(r, c)) })),
  { name: "Diagonal que baja", cells: four.map((k) => at(k, k)) },
  { name: "Diagonal que sube", cells: four.map((k) => at(3 - k, k)) },
];

/** Todo lo que se enciende en la revelación. Suman siempre, sea cual sea el número. */
export const PATTERNS: PatternGroup[] = [
  { id: "filas", label: "Filas", patterns: LINES.slice(0, 4) },
  { id: "columnas", label: "Columnas", patterns: LINES.slice(4, 8) },
  { id: "diagonales", label: "Diagonales", patterns: LINES.slice(8) },
  { id: "bloques", label: "Bloques", patterns: [[0, 0], [0, 2], [2, 0], [2, 2]].map(([r, c], k) => ({ name: `Bloque ${k + 1}`, cells: block(r, c) })) },
  { id: "centro", label: "Centro y esquinas", patterns: [{ name: "Centro", cells: block(1, 1) }, { name: "Las 4 esquinas", cells: [at(0, 0), at(0, 3), at(3, 0), at(3, 3)] }] },
  { id: "saltadas", label: "Saltadas", patterns: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([r, c], k) => ({ name: `Saltando una, ${k + 1}`, cells: [at(r, c), at(r, c + 2), at(r + 2, c), at(r + 2, c + 2)] })) },
];

export const sumOf = (values: readonly number[], cells: readonly number[]) => cells.reduce((s, k) => s + values[k], 0);

/** De cuántas formas suman `n` cuatro casillas cualquiera (de las 1.820 posibles). */
export function countWays(values: readonly number[], n: number): number {
  let w = 0;
  for (let a = 0; a < 13; a++) for (let b = a + 1; b < 14; b++) for (let c = b + 1; c < 15; c++) for (let d = c + 1; d < 16; d++)
    if (values[a] + values[b] + values[c] + values[d] === n) w++;
  return w;
}

export interface Check {
  ok: boolean;
  /** líneas que no suman, con lo que suman */
  bad: { name: string; sum: number }[];
  /** casillas para revisar: las que están en más líneas malas, o las cuatro últimas si todas fallan por lo mismo */
  suspects: number[];
  /** todas las líneas suman lo mismo, pero no `n`: cuánto sobra (o falta). Casi siempre es el salto de la casilla 13 */
  off?: number;
}

/** Revisa solo las líneas: sirve cualquier cuadrado mágico, no solo el del recorrido. */
export function checkSquare(values: readonly number[], n: number): Check {
  const wrong = LINES.filter((l) => sumOf(values, l.cells) !== n);
  const hits = values.map((_, k) => wrong.filter((l) => l.cells.includes(k)).length);
  const top = Math.max(...hits);
  const bad = wrong.map((l) => ({ name: l.name, sum: sumOf(values, l.cells) }));
  if (wrong.length === LINES.length && bad.every((b) => b.sum === bad[0].sum)) return { ok: false, bad, suspects: PATH.slice(12), off: bad[0].sum - n };
  return {
    ok: wrong.length === 0,
    bad,
    suspects: top === 0 ? [] : hits.map((h, k) => (h === top ? k : -1)).filter((k) => k >= 0),
  };
}

/** Los grupos de la revelación que de verdad suman `n` (en un cuadrado de otro recorrido pueden faltar bloques). */
export const shownPatterns = (values: readonly number[], n: number): PatternGroup[] =>
  PATTERNS.map((g) => ({ ...g, patterns: g.patterns.filter((p) => sumOf(values, p.cells) === n) })).filter((g) => g.patterns.length);

// ---------------------------------------------------------------- el recorrido

export type Move = "parte" | "caballo" | "diagonal";
/** Cómo se llega a la casilla `base`: cada grupo es caballo, diagonal, caballo. */
export const moveTo = (base: number): Move => (["parte", "caballo", "diagonal", "caballo"] as const)[(base - 1) % 4];
/** Paso de `base − 1` a `base` en filas y columnas. `wrap`: la diagonal se sale por un borde y entra por el otro. */
export function stepTo(base: number): { dr: number; dc: number; wrap: boolean } {
  const a = PATH[base - 2], b = PATH[base - 1];
  const dr = Math.floor(b / 4) - Math.floor(a / 4), dc = (b % 4) - (a % 4);
  return Math.abs(dr) === 3 ? { dr: dr > 0 ? -1 : 1, dc, wrap: true } : { dr, dc, wrap: false };
}

// ---------------------------------------------------------------- cuentas y preguntas

const splitLine = (p: Plan) => (p.rest ? `${p.extra} ÷ 4: ${p.each} y sobra${p.rest > 1 ? "n" : ""} ${p.rest}` : `${p.extra} ÷ 4 = ${p.each}`);

/** Cómo se arma el cuadrado entero ("Cómo lo hice"). */
export function squareSteps(n: number): string[] {
  const p = planOf(n);
  return [
    `${n} − 34 = ${p.extra}`,
    splitLine(p),
    `parto en ${p.start} y sigo el recorrido`,
    p.rest ? `en la casilla 13 salto ${p.rest}: ${valueAt(n, 13)}` : "sin saltos, del primero al último",
  ];
}

/** Qué va en una casilla del cuadrado repartido. */
export function cellSteps(n: number, base: number): string[] {
  const p = planOf(n), v = valueAt(n, base);
  return [`${n} − 34 = ${p.extra}`, splitLine(p), base > 12 && p.rest ? `casilla ${base}: ${base} + ${p.each} + ${p.rest} = ${v}` : `casilla ${base}: ${base} + ${p.each} = ${v}`, `= ${v}`];
}

/** Qué va en una de las cuatro últimas, con el truco. */
export function quickSteps(n: number, base: number): string[] {
  const v = base + n - BASE_SUM;
  return [`${n} − 34 = ${n - BASE_SUM}`, `casilla ${base}: ${base} + ${n - BASE_SUM} = ${v}`, `= ${v}`];
}

/** La grilla de una pregunta: lo escrito, la casilla marcada y los números del recorrido que se ven en chico. */
export interface MagicBoard {
  values: (number | null)[];
  hole: number;
  ghosts: number[];
}

/**
 * hard = false: el truco, con los 12 fijos a la vista · hard = true: la regla con el recorrido en chico.
 * Sin `hard` (práctica, jefe y repaso): la regla, y del recorrido solo se ven las partidas (1, 5, 9 y 13).
 */
export const magico: Generator = (rand, opts = {}) => {
  const quick = opts.hard === false;
  const n = quick ? int(rand, 35, 60) : int(rand, 61, rand() < 0.75 ? 199 : 399);
  const base = quick || rand() < 0.4 ? int(rand, 13, 16) : int(rand, 1, 12);
  const board: MagicBoard = {
    values: quick ? BASE.map((b) => (b < 13 ? b : null)) : BASE.map(() => null),
    hole: PATH[base - 1],
    ghosts: quick ? [13, 14, 15, 16] : opts.hard ? [...BASE] : [...STARTS],
  };
  const p = planOf(n);
  return {
    a: n, b: base, op: "→", answer: quick ? base + n - BASE_SUM : valueAt(n, base),
    steps: quick ? quickSteps(n, base) : cellSteps(n, base),
    hint: quick ? [{ hl: `${n} − 34` }, "a los 4 últimos"] : [{ hl: `${n} − 34` }, "entre 4", ...(base > 12 && p.rest ? ["y lo que sobra"] : [])],
    display: { parts: [String(n), { br: true }, { board }], ask: "¿Qué va en la casilla marcada?" },
  };
};

/** Número al azar para quien no quiere elegir: 41 a 199, sin terminar en 0. */
export function randomMagic(rand: () => number): number {
  let n = 0;
  while (n % 10 === 0) n = int(rand, 41, 199);
  return n;
}

export const MAGICO_GENERATORS: Record<string, Generator> = { "mem.cuadrado-magico-4-x-4": magico };
/** No entra a De oído ni a Bajo presión: la grilla hay que verla. */
export const MAGICO_LESSONS = ["magico"];

/** Clave del recorrido en el registro; `ok` = la vuelta sin ayuda salió con 2 errores o menos. */
export const PATH_KEY = "x:recorrido:3";
export const PATH_MAX_MISS = 2;
