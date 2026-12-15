// Generadores de problemas por habilidad. Cada uno devuelve un problema nuevo
// con su respuesta, usando un generador aleatorio inyectable (para tests).
import { fmt } from "./facts";

/** Parte de la ayuda de la práctica guiada: texto normal o destacado. */
export type HintPart = string | { hl: string };

/**
 * Operación del problema. "²" se muestra a²; las demás, a op b.
 * Un problema con `display` se muestra con ese enunciado (porcentajes, fracciones, magnitudes).
 */
export type Op = "×" | "²" | "+" | "−" | "÷";

/** Pieza del enunciado: número (string), operador, palabra o fracción apilada. */
export type PromptPart = string | { op: string } | { w: string } | { frac: [string, string] };

export interface Display {
  parts: PromptPart[];
  /** pregunta corta bajo el enunciado: "¿Cuántos millones?" */
  ask?: string;
  /** unidad que acompaña la respuesta: "%", "millones" */
  unit?: string;
}

export interface Problem {
  a: number;
  /** segundo número; en un cuadrado es igual a `a` */
  b: number;
  op: Op;
  /** puede tener decimales (12,5); se escribe con coma */
  answer: number;
  /** muestra la tecla de coma (todas las preguntas de la técnica, para no delatar cuáles llevan decimales) */
  comma?: boolean;
  display?: Display;
  /** Cómo se resuelve con la técnica, paso a paso. El último es "= resultado". */
  steps: string[];
  /** Ayuda visible antes de responder en la práctica guiada. */
  hint: HintPart[];
}

/** Lo que hay que teclear: sin puntos de miles, con coma decimal. 12.5 → "12,5". */
export const answerText = (n: number) => String(n).replace(".", ",");

/** Id estable de un problema (para no repetirlo y para el registro). ×: "72×11", como antes. */
export const problemId = (p: Pick<Problem, "a" | "b" | "op">) => (p.op === "²" ? `${p.a}²` : `${p.a}${p.op}${p.b}`);

/**
 * `hard` elige el caso: false = el del truco, true = el de la regla completa.
 * Sin `hard`, el generador mezcla ambos.
 */
export type Generator = (rand: () => number, opts?: { hard?: boolean }) => Problem;

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const pad2 = (n: number) => String(n).padStart(2, "0");

/** Repite hasta cumplir `ok` (máximo 200 intentos; siempre hay casos válidos). */
function draw(make: () => number, ok: (n: number) => boolean): number {
  let n = make();
  for (let i = 0; i < 200 && !ok(n); i++) n = make();
  return n;
}

// ---------------------------------------------------------------- ×11

/** ×11 de 2 cifras: d1 | d1+d2 | d2, llevando si la suma pasa de 9. */
export function x11Steps(n: number): string[] {
  const t = Math.floor(n / 10), u = n % 10, s = t + u;
  if (s < 10) return [`${t} | ${t} + ${u} | ${u}`, `${t} | ${s} | ${u}`, `= ${n * 11}`];
  return [`${t} | ${t} + ${u} | ${u}`, `${t} | ${s} | ${u}`, `se lleva 1: ${t + 1} | ${s - 10} | ${u}`, `= ${n * 11}`];
}

export const hasCarry11 = (n: number) => Math.floor(n / 10) + (n % 10) >= 10;

export const x11: Generator = (rand, opts = {}) => {
  const n = draw(() => int(rand, 12, 99), (k) => k % 10 !== 0 && (opts.hard === undefined || hasCarry11(k) === opts.hard));
  const t = Math.floor(n / 10), u = n % 10;
  return {
    a: n, b: 11, op: "×", answer: n * 11, steps: x11Steps(n),
    hint: [{ hl: String(t) }, "·", `${t} + ${u} = ${t + u}`, "·", { hl: String(u) }],
  };
};

// ---------------------------------------------------------------- ×5, ×25, ×125

/** ×5 = ×10 ÷ 2 · ×25 = ×100 ÷ 4 · ×125 = ×1000 ÷ 8 */
export const QUARTERS = [
  { m: 5, zeros: 1, div: 2, halves: 1 },
  { m: 25, zeros: 2, div: 4, halves: 2 },
  { m: 125, zeros: 3, div: 8, halves: 3 },
] as const;

const quarterOf = (m: number) => QUARTERS.find((q) => q.m === m)!;

/** Caso del truco: el número se divide justo y después se agregan los ceros. */
export const x5Exact = (n: number, m: number) => n % quarterOf(m).div === 0;

/** Rangos: ×5 de 12 a 198 · ×25 de 12 a 99 · ×125 pares de 8 a 96. Nunca múltiplos de 10. */
export function x5Valid(n: number, m: number): boolean {
  if (n % 10 === 0) return false;
  if (m === 5) return n >= 12 && n <= 198;
  if (m === 25) return n >= 12 && n <= 99;
  return n >= 8 && n <= 96 && n % 2 === 0;
}

export function x5Steps(n: number, m: number): string[] {
  const q = quarterOf(m);
  const ans = n * m;
  const zeros = "0".repeat(q.zeros);
  if (x5Exact(n, m)) {
    const k = n / q.div;
    return [`${n} ÷ ${q.div} = ${k}`, `agrega ${zeros}`, `= ${fmt(ans)}`];
  }
  const out = [`${n} con ${zeros}: ${fmt(n * 10 ** q.zeros)}`];
  let v = n * 10 ** q.zeros;
  for (let h = 0; h < q.halves; h++) {
    v /= 2;
    out.push(`mitad: ${fmt(v)}`);
  }
  out.push(`= ${fmt(ans)}`);
  return out;
}

export const x5: Generator = (rand, opts = {}) => {
  const q = pick(rand, QUARTERS);
  const n = draw(() => (q.m === 5 ? int(rand, 12, 198) : q.m === 25 ? int(rand, 12, 99) : 2 * int(rand, 4, 48)),
    (k) => x5Valid(k, q.m) && (opts.hard === undefined || x5Exact(k, q.m) !== opts.hard));
  const zeros = "0".repeat(q.zeros);
  const hint: HintPart[] = x5Exact(n, q.m)
    ? [{ hl: `${n} ÷ ${q.div} = ${n / q.div}` }, "·", `agrega ${zeros}`]
    : [`${fmt(n * 10 ** q.zeros)}`, "·", { hl: Array(q.halves).fill("mitad").join(", ") }];
  return { a: n, b: q.m, op: "×", answer: n * q.m, steps: x5Steps(n, q.m), hint };
};

// ---------------------------------------------------------------- ×9, ×99

/** ×99 de 2 cifras: (n − 1) | (100 − n), siempre con 2 cifras a la derecha. */
export function x99Steps(n: number): string[] {
  return [`${n} − 1 = ${n - 1}`, `100 − ${n} = ${pad2(100 - n)}`, `pega: ${n - 1} | ${pad2(100 - n)}`, `= ${fmt(n * 99)}`];
}

/** ×9: por 10 y restar el número. */
export function x9Steps(n: number): string[] {
  return [`${n} × 10 = ${fmt(n * 10)}`, `${fmt(n * 10)} − ${n}`, `= ${fmt(n * 9)}`];
}

/** hard = false: ×99 (el truco) · hard = true: ×9 (la regla completa). */
export const x9: Generator = (rand, opts = {}) => {
  const nine = opts.hard ?? rand() < 0.5;
  if (nine) {
    const n = draw(() => int(rand, 12, 99), (k) => k % 10 !== 0);
    return { a: n, b: 9, op: "×", answer: n * 9, steps: x9Steps(n), hint: [{ hl: `${fmt(n * 10)} − ${n}` }] };
  }
  const n = int(rand, 12, 99);
  return { a: n, b: 99, op: "×", answer: n * 99, steps: x99Steps(n), hint: [{ hl: String(n - 1) }, "|", `100 − ${n}`] };
};

// ---------------------------------------------------------------- cuadrados terminados en 5

/** (10a + 5)² = a × (a + 1) | 25 */
export function sq5Steps(n: number): string[] {
  const a = (n - 5) / 10;
  return [`${a} × ${a + 1} = ${a * (a + 1)}`, "pega 25", `= ${fmt(n * n)}`];
}

/** hard = false: 15 a 95 · hard = true: 105 a 195. */
export const sq5: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const a = hard ? int(rand, 10, 19) : int(rand, 1, 9);
  const n = 10 * a + 5;
  return { a: n, b: n, op: "²", answer: n * n, steps: sq5Steps(n), hint: [{ hl: `${a} × ${a + 1}` }, "·", "pega 25"] };
};

// ---------------------------------------------------------------- compensación (suma y resta)

/** El número redondo más cercano (centena) y cuánto le falta o sobra: 386 → 400 − 14 · 309 → 300 + 9. */
export function roundOf(b: number): { r: number; d: number } {
  const r = Math.round(b / 100) * 100;
  return { r, d: b - r };
}

/** 543 + 386 → 386 = 400 − 14 · 543 + 400 = 943 · 943 − 14 · = 929. Igual para restar. */
export function compSteps(a: number, op: "+" | "−", b: number): string[] {
  const { r, d } = roundOf(b);
  const split = d < 0 ? `${fmt(b)} = ${fmt(r)} − ${-d}` : `${fmt(b)} = ${fmt(r)} + ${d}`;
  const first = op === "+" ? a + r : a - r;
  // sumar b = sumar r y ajustar d · restar b = restar r y ajustar −d
  const adj = op === "+" ? d : -d;
  const fix = adj < 0 ? `${fmt(first)} − ${-adj}` : `${fmt(first)} + ${adj}`;
  const ans = op === "+" ? a + b : a - b;
  return [split, `${fmt(a)} ${op} ${fmt(r)} = ${fmt(first)}`, fix, `= ${fmt(ans)}`];
}

/** hard = false: suma con un número que queda bajo una centena (386) · hard = true: resta, bajo o sobre (297, 309). */
export const comp: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const r = 100 * int(rand, 2, 8);
    const d = draw(() => int(rand, 2, 19), (k) => k % 10 !== 0);
    const b = r - d;
    const a = draw(() => int(rand, 121, 899), (k) => k % 10 !== 0 && (k % 10) + (b % 10) >= 10);
    const { r: rr, d: dd } = roundOf(b);
    return { a, b, op: "+", answer: a + b, steps: compSteps(a, "+", b), hint: [{ hl: `${fmt(b)} = ${fmt(rr)} − ${-dd}` }] };
  }
  const r = 100 * int(rand, 1, 6);
  const over = rand() < 0.5;
  const d = over ? int(rand, 1, 9) : draw(() => int(rand, 2, 19), (k) => k % 10 !== 0);
  const b = over ? r + d : r - d;
  const a = draw(() => int(rand, r + 120, 989), (k) => k % 10 !== 0 && k - b >= 100);
  const { r: rr, d: dd } = roundOf(b);
  const split = dd < 0 ? `${fmt(b)} = ${fmt(rr)} − ${-dd}` : `${fmt(b)} = ${fmt(rr)} + ${dd}`;
  return { a, b, op: "−", answer: a - b, steps: compSteps(a, "−", b), hint: [{ hl: split }] };
};

// ---------------------------------------------------------------- complemento (todos de 9, el último de 10)

/** Cifras de n con el ancho de la potencia: 1.000 − 84 → [0, 8, 4]. */
const digitsOf = (n: number, width: number) => String(n).padStart(width, "0").split("").map(Number);

/** 1.000 − 384 → 9 − 3 = 6 · 9 − 8 = 1 · 10 − 4 = 6 · = 616. Los ceros finales quedan como ceros. */
export function complementSteps(power: number, n: number): string[] {
  const ds = digitsOf(n, String(power).length - 1);
  let last = ds.length - 1;
  while (last > 0 && ds[last] === 0) last--;
  const out = ds.slice(0, last + 1).map((d, i) => (i < last ? `9 − ${d} = ${9 - d}` : `10 − ${d} = ${10 - d}`));
  const zeros = ds.length - 1 - last;
  if (zeros > 0) out.push(zeros === 1 ? "el 0 final queda" : `los ${zeros} ceros finales quedan`);
  out.push(`= ${fmt(power - n)}`);
  return out;
}

/** hard = false: 1.000 − 3 cifras sin cero final · hard = true: termina en 0, o el vuelto de 10.000. */
export const complement: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let power = 1000, n: number;
  if (!hard) n = draw(() => int(rand, 101, 899), (k) => k % 10 !== 0);
  else if (rand() < 0.4) n = draw(() => 10 * int(rand, 11, 89), (k) => k % 100 !== 0);
  else { power = 10000; n = draw(() => int(rand, 1001, 8999), (k) => k % 100 !== 0); }
  const ds = digitsOf(n, String(power).length - 1);
  let last = ds.length - 1;
  while (last > 0 && ds[last] === 0) last--;
  const hint: HintPart[] = [];
  ds.slice(0, last + 1).forEach((d, i) => {
    if (i) hint.push("·");
    hint.push(i < last ? `9 − ${d}` : { hl: `10 − ${d}` });
  });
  return { a: power, b: n, op: "−", answer: power - n, steps: complementSteps(power, n), hint };
};

// ---------------------------------------------------------------- distributiva de izquierda a derecha

/** 86 × 7 → 80 × 7 = 560 · 6 × 7 = 42 · 560 + 42 · = 602 · 64 × 42 → 64 × 40 = 2.560 · 64 × 2 = 128 · … */
export function distSteps(a: number, b: number): string[] {
  if (b < 10) {
    const t = a - (a % 10), u = a % 10;
    return [`${t} × ${b} = ${fmt(t * b)}`, `${u} × ${b} = ${u * b}`, `${fmt(t * b)} + ${u * b}`, `= ${fmt(a * b)}`];
  }
  const t = b - (b % 10), u = b % 10;
  return [`${a} × ${t} = ${fmt(a * t)}`, `${a} × ${u} = ${a * u}`, `${fmt(a * t)} + ${a * u}`, `= ${fmt(a * b)}`];
}

/** hard = false: 2 cifras × 1 cifra (86 × 7) · hard = true: 2 × 2, partiendo el segundo (64 × 42). */
export const dist: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const a = draw(() => int(rand, 13, 98), (k) => k % 10 !== 0);
    const b = int(rand, 3, 9);
    const t = a - (a % 10);
    return { a, b, op: "×", answer: a * b, steps: distSteps(a, b), hint: [{ hl: `${t} × ${b}` }, "+", `${a % 10} × ${b}`] };
  }
  const a = draw(() => int(rand, 13, 89), (k) => k % 10 !== 0 && k % 11 !== 0);
  const b = 10 * int(rand, 2, 5) + int(rand, 1, 3);
  const t = b - (b % 10);
  return { a, b, op: "×", answer: a * b, steps: distSteps(a, b), hint: [{ hl: `${a} × ${t}` }, "+", `${a} × ${b % 10}`] };
};

export const GENERATORS: Record<string, Generator> = {
  "sum.compensacion": comp,
  "sum.complemento-todos-de-9-el-ultimo-de-10": complement,
  "mul.distributiva-de-izquierda-a-derecha": dist,
  "mul.x11-y-x101": x11,
  "mul.x5-x25-x125": x5,
  "mul.x9-x99-x999": x9,
  "pot.cuadrados-terminados-en-5": sq5,
};
