// Generadores de Grandes ligas (hito 5·1): cuadrados de 2, 3 y 4 cifras por arriba-abajo
// y la multiplicación cruzada (Urdhva Tiryagbhyam) de 2 × 2 y 3 × 3.
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/grandes.test.ts.
import { fmt } from "./facts";
import type { Generator, HintPart, Part } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
/** Repite hasta cumplir `ok` (máximo 500 intentos; siempre hay casos válidos). */
function draw(make: () => number, ok: (n: number) => boolean): number {
  let n = make();
  for (let i = 0; i < 500 && !ok(n); i++) n = make();
  return n;
}
/** Termina en 0 o en 5: esos cuadrados tienen su propio atajo (o son triviales). */
const endsIn05 = (n: number) => n % 5 === 0;
const noZeros = (n: number) => !String(n).includes("0");

// ---------------------------------------------------------------- arriba-abajo

/**
 * n² = (n − d)(n + d) + d²: uno de los dos factores es redondo (múltiplo de `base`, el más cercano a n)
 * y el otro está a la misma distancia del otro lado. 47 → 50 y 44 · 314 → 300 y 328 · 2.347 → 2.000 y 2.694.
 */
export function upDown(n: number, base: number) {
  const round = Math.round(n / base) * base;
  const d = Math.abs(n - round);
  const other = 2 * n - round;
  return { round, other, d, up: round > n, prod: round * other, d2: d * d, answer: n * n };
}

/** ["47 + 3 = 50", "47 − 3 = 44"]: a dónde se sube (o baja) y el otro factor, a la misma distancia. Dos líneas cortas. */
function moveSteps(n: number, base: number): string[] {
  const { round, other, d, up } = upDown(n, base);
  return up ? [`${fmt(n)} + ${d} = ${fmt(round)}`, `${fmt(n)} − ${d} = ${fmt(other)}`] : [`${fmt(n)} − ${d} = ${fmt(round)}`, `${fmt(n)} + ${d} = ${fmt(other)}`];
}

/** Cómo se saca d² de cabeza, en una línea: tabla, terminado en 5 o arriba-abajo a la decena. */
export function smallSquareLine(d: number): string {
  if (d < 20 || d % 10 === 0) return `${d}² = ${fmt(d * d)}`;
  if (d % 10 === 5) { const t = (d - 5) / 10; return `${d}² = ${fmt(d * d)} · ${t} × ${t + 1} = ${t * (t + 1)}, pega 25`; }
  const u = upDown(d, 10);
  return `${d}²: ${u.round} × ${u.other} + ${u.d * u.d} = ${fmt(d * d)}`;
}

// ---------------------------------------------------------------- cuadrados de 2 cifras

/** 47² → 47 + 3 = 50 y 47 − 3 = 44 · 50 × 44 = 2.200 · 3² = 9 · 2.200 + 9 · = 2.209 */
export function sq2Steps(n: number): string[] {
  const u = upDown(n, 10);
  return [...moveSteps(n, 10), `${u.round} × ${u.other} = ${fmt(u.prod)}`, `${u.d}² = ${u.d2}`, `${fmt(u.prod)} + ${u.d2}`, `= ${fmt(n * n)}`];
}

/** hard = false: terminados en 1, 2, 8 o 9 (distancia 1 o 2) · hard = true: en 3, 4, 6 o 7 (distancia 3 o 4). Del 11 al 99. */
export const sq2: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const units = hard ? [3, 4, 6, 7] : [1, 2, 8, 9];
  const n = 10 * int(rand, 1, 9) + units[int(rand, 0, 3)];
  const u = upDown(n, 10);
  return { a: n, b: n, op: "²", answer: n * n, steps: sq2Steps(n), hint: [{ hl: `${u.round} × ${u.other}` }, "+", `${u.d}²`] };
};

// ---------------------------------------------------------------- cuadrados de 3 cifras

/** 314² → 314 − 14 = 300 y 314 + 14 = 328 · 300 × 328 = 98.400 · 14² = 196 · 98.400 + 196 · = 98.596 */
export function sq3Steps(n: number): string[] {
  const u = upDown(n, 100);
  return [...moveSteps(n, 100), `${fmt(u.round)} × ${fmt(u.other)} = ${fmt(u.prod)}`, smallSquareLine(u.d), `${fmt(u.prod)} + ${fmt(u.d2)}`, `= ${fmt(n * n)}`];
}

/** Parciales de la Pizarra: el producto redondo y la sobra al cuadrado. */
export const sq3Parts = (n: number): Part[] => {
  const u = upDown(n, 100);
  return [{ label: `${fmt(u.round)} × ${fmt(u.other)}`, value: u.prod }, { label: `${u.d}²`, value: u.d2 }];
};

/**
 * hard = false: a 1 a 19 de la centena (la sobra al cuadrado es una tabla) · hard = true: a 21 a 49 (sale con la lección
 * de 2 cifras). Del 101 al 999, sin terminar en 0 ni en 5.
 */
export const sq3: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const n = draw(() => int(rand, 101, 999), (k) => {
    const d = upDown(k, 100).d;
    return !endsIn05(k) && (hard ? d >= 21 && d <= 49 : d <= 19);
  });
  const u = upDown(n, 100);
  return {
    a: n, b: n, op: "²", answer: n * n, steps: sq3Steps(n), parts: sq3Parts(n),
    hint: [{ hl: `${fmt(u.round)} × ${fmt(u.other)}` }, "+", `${u.d}²`],
  };
};

// ---------------------------------------------------------------- cuadrados de 4 cifras

/**
 * Al mil más cercano: 2.347² = 2.000 × 2.694 + 347². Si la sobra tiene 3 cifras, su cuadrado sale como en la lección
 * de 3 cifras (300 × 394 + 47²).
 */
export function sq4Steps(n: number): string[] {
  const u = upDown(n, 1000);
  const out = [...moveSteps(n, 1000), `${fmt(u.round)} × ${fmt(u.other)} = ${fmt(u.prod)}`];
  if (u.d < 100) out.push(smallSquareLine(u.d));
  else {
    const v = upDown(u.d, 100);
    out.push(`${u.d}²: ${fmt(v.round)} × ${fmt(v.other)} = ${fmt(v.prod)}`, smallSquareLine(v.d), `${fmt(v.prod)} + ${fmt(v.d2)} = ${fmt(u.d2)}`);
  }
  out.push(`${fmt(u.prod)} + ${fmt(u.d2)}`, `= ${fmt(n * n)}`);
  return out;
}

/** Parciales: el producto redondo y, si la sobra tiene 3 cifras, sus dos piezas antes de su cuadrado. */
export const sq4Parts = (n: number): Part[] => {
  const u = upDown(n, 1000);
  const first: Part = { label: `${fmt(u.round)} × ${fmt(u.other)}`, value: u.prod };
  if (u.d < 100) return [first, { label: `${u.d}²`, value: u.d2 }];
  const v = upDown(u.d, 100);
  return [first, { label: `${fmt(v.round)} × ${fmt(v.other)}`, value: v.prod }, { label: `${v.d}²`, value: v.d2 }, { label: `${u.d}²`, value: u.d2 }];
};

/**
 * hard = false: a 1 a 99 del mil (la sobra es de 2 cifras) · hard = true: a 101 a 499 (la sobra es un cuadrado de 3 cifras).
 * Del 1.001 al 9.999, sin terminar en 0 ni en 5.
 */
export const sq4: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const n = draw(() => int(rand, 1001, 9999), (k) => {
    const d = upDown(k, 1000).d;
    return !endsIn05(k) && (hard ? d >= 101 && d <= 499 : d <= 99);
  });
  const u = upDown(n, 1000);
  return {
    a: n, b: n, op: "²", answer: n * n, steps: sq4Steps(n), parts: sq4Parts(n),
    hint: [{ hl: `${fmt(u.round)} × ${fmt(u.other)}` }, "+", `${u.d}²`],
  };
};

// ---------------------------------------------------------------- multiplicación cruzada

const digits = (n: number) => String(n).split("").map(Number);

/**
 * Columnas de la cruzada, de izquierda a derecha: cada una suma los productos de cifras cuyo lugar suma lo mismo.
 * 2 × 2 (63 × 86): 6×8 | 6×6 + 3×8 | 3×6. 3 × 3 (847 × 326): 8×3 | 8×2 + 4×3 | 8×6 + 4×2 + 7×3 | 4×6 + 7×2 | 7×6.
 * `total` es lo que se lleva en la cabeza: el total anterior × 10 + la columna.
 */
export function crossColumns(a: number, b: number) {
  const x = digits(a), y = digits(b), n = x.length;
  const cols: { label: string; value: number; total: number }[] = [];
  let total = 0;
  for (let k = 0; k <= 2 * (n - 1); k++) {
    const terms: string[] = [];
    let v = 0;
    for (let i = 0; i < n; i++) {
      const j = k - i;
      if (j < 0 || j >= n) continue;
      terms.push(`${x[i]} × ${y[j]}`);
      v += x[i] * y[j];
    }
    total = total * 10 + v;
    cols.push({ label: terms.join(" + "), value: v, total });
  }
  return cols;
}

/** 63 × 86 → 6 × 8 = 48 · 6 × 6 + 3 × 8 = 60 → 540 · 3 × 6 = 18 → 5.418 · = 5.418 */
export function crossSteps(a: number, b: number): string[] {
  const cols = crossColumns(a, b);
  return [...cols.map((c, k) => (k === 0 ? `${c.label} = ${c.value}` : `${c.label} = ${c.value} → ${fmt(c.total)}`)), `= ${fmt(a * b)}`];
}

/** Parciales de la Pizarra: cada columna menos la última (la última va con el total). */
export const crossParts = (a: number, b: number): Part[] =>
  crossColumns(a, b).slice(0, -1).map((c) => ({ label: c.label.replace(/ × /g, "×"), value: c.value }));

/** Lo que muestra la guía: la primera columna y el patrón de cruces. */
function crossHint(a: number, b: number): HintPart[] {
  const c = crossColumns(a, b);
  return [{ hl: `${c[0].label} = ${c[0].value}` }, "·", c.length === 3 ? "en cruz · abajo" : "columnas 1 · 2 · 3 · 2 · 1"];
}

/** 3 × 3 que no tiene un atajo antes en el árbol de × (×5/25/125, ×9/99/999, base cercana, diferencia de cuadrados). */
export const plainThree = (a: number, b: number) =>
  noZeros(a) && noZeros(b) && a !== b && Math.abs(a - b) > 20 && ![125, 999].includes(a) && ![125, 999].includes(b) && a % 111 !== 0 && b % 111 !== 0;

/**
 * Sin `hard`: siempre 3 × 3 (el jefe y el repaso son de 3 cifras). hard = false: 2 × 2, solo en la guiada (el truco).
 * Sin ceros, para que cada columna tenga todos sus productos.
 */
export const cross: Generator = (rand, opts = {}) => {
  if (opts.hard === false) {
    const ok2 = (k: number) => noZeros(k) && k !== 11 && k !== 25 && k !== 99;
    const a = draw(() => int(rand, 12, 98), ok2);
    const b = draw(() => int(rand, 12, 98), (k) => ok2(k) && k !== a);
    return { a, b, op: "×", answer: a * b, steps: crossSteps(a, b), hint: crossHint(a, b) };
  }
  let a = 0, b = 0;
  for (let i = 0; i < 500 && !plainThree(a, b); i++) { a = int(rand, 112, 998); b = int(rand, 112, 998); }
  return { a, b, op: "×", answer: a * b, steps: crossSteps(a, b), parts: crossParts(a, b), hint: crossHint(a, b) };
};

export const GRANDES_GENERATORS: Record<string, Generator> = {
  "pot.arriba-abajo-n-d-n-d-d": sq2,
  "pot.cuadrados-de-3-y-4-digitos": sq3,
  "pot.cuadrados-de-4-digitos": sq4,
  "mul.multiplicacion-cruzada-urdhva-tiryagbhyam": cross,
};
