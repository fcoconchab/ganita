// Cuentas de todos los días (hito C·1): sumar listas, dividir por terminados en 5, cancelar y atajos de multiplicar.
// Cada técnica trae sus pasos y su generador. Todo se prueba en tests/cuentas.test.ts.
import { fmt } from "./facts";
import type { Generator, HintPart, Part, Problem, PromptPart } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const sum = (xs: readonly number[]) => xs.reduce((t, x) => t + x, 0);
const pad2 = (n: number) => String(n).padStart(2, "0");
/** Tres decimales alcanzan para ÷125 y borran el ruido del punto flotante. */
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** +4, −3 */
const signed = (d: number) => (d < 0 ? `−${fmt(-d)}` : `+${fmt(d)}`);

/** Repite hasta que `ok` (máximo 300 intentos; siempre hay casos válidos). */
function until<T>(make: () => T, ok: (x: T) => boolean): T {
  let x = make();
  for (let i = 0; i < 300 && !ok(x); i++) x = make();
  return x;
}

function shuffled<T>(rand: () => number, xs: readonly T[]): T[] {
  const c = [...xs];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

/** Enunciado de una lista: hasta 4 números en una línea; desde 5, en dos. Una suma lleva el + al empezar la segunda. */
export function listParts(xs: readonly number[], op: "+" | "·" = "+"): PromptPart[] {
  const cut = xs.length > 4 ? Math.ceil(xs.length / 2) : xs.length;
  const sign: PromptPart[] = op === "+" ? [{ op }] : [{ w: "·" }];
  return xs.flatMap((x, k): PromptPart[] => [
    ...(k === cut ? [{ br: true as const }] : []),
    ...(k === 0 || (k === cut && op === "·") ? [] : sign),
    fmt(x),
  ]);
}

// ---------------------------------------------------------------- de izquierda a derecha (+ y −)

/** Las piezas de b, de la más grande a la más chica: 283 → 200, 80, 3. */
export const placeParts = (b: number) =>
  String(b).split("").map((c, k, s) => Number(c) * 10 ** (s.length - 1 - k)).filter((v) => v > 0);

/** 564 + 283 → 564 + 200 = 764 · 764 + 80 = 844 · 844 + 3 = 847 · = 847. Igual para restar. */
export function izqSteps(a: number, op: "+" | "−", b: number): string[] {
  let acc = a;
  const out = placeParts(b).map((v) => {
    const next = op === "+" ? acc + v : acc - v;
    const line = `${fmt(acc)} ${op} ${fmt(v)} = ${fmt(next)}`;
    acc = next;
    return line;
  });
  return [...out, `= ${fmt(acc)}`];
}

/** Lo que llevas después de cada pieza, menos la última (que es el total). */
export function izqParts(a: number, op: "+" | "−", b: number): Part[] {
  let acc = a;
  return placeParts(b).slice(0, -1).map((v, k) => {
    acc = op === "+" ? acc + v : acc - v;
    return { label: k === 0 ? `${fmt(a)} ${op} ${fmt(v)}` : `${op} ${fmt(v)}`, value: acc };
  });
}

/** Lejos de una centena (si no, conviene Compensación) y sin ceros adentro. */
const plain3 = (b: number) => b % 100 > 20 && b % 100 < 80 && b % 10 !== 0;

/** hard = false: suma de 3 cifras llevando · hard = true: resta de 3 cifras pidiendo prestado. */
export const izq: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const [a, b] = hard
    ? until(() => [int(rand, 311, 989), int(rand, 121, 679)], ([x, y]) => plain3(y) && x % 10 !== 0 && x - y >= 60 && (x % 100 < y % 100 || x % 10 < y % 10))
    : until(() => [int(rand, 121, 899), int(rand, 121, 679)], ([x, y]) => plain3(y) && x % 10 !== 0 && (x % 100) + (y % 100) >= 100);
  const op = hard ? "−" : "+";
  const first = placeParts(b)[0];
  return {
    a, b, op, answer: hard ? a - b : a + b, steps: izqSteps(a, op, b), parts: izqParts(a, op, b),
    hint: [{ hl: `${a} ${op} ${first}` }, "·", ...placeParts(b).slice(1).flatMap((v, k): HintPart[] => (k ? ["·", `${op} ${v}`] : [`${op} ${v}`]))],
  };
};

// ---------------------------------------------------------------- parejas redondas

/** Una pareja que cierra en `total` redondo. */
export type Pair = [number, number];

/** 37 + 63 = 100 · 18 + 82 = 100 · 100 + 100 · = 200. Con un suelto al final: + 8. */
export function listaSteps(pairs: readonly Pair[], loner?: number): string[] {
  const ts = pairs.map((p) => p[0] + p[1]);
  const all = loner === undefined ? ts : [...ts, loner];
  return [...pairs.map((p, k) => `${p[0]} + ${p[1]} = ${fmt(ts[k])}`), all.map(fmt).join(" + "), `= ${fmt(sum(all))}`];
}

/** ¿Hay otra pareja que cierre en 10 además de las armadas? Con una sola forma de agrupar, la pista y los pasos son los tuyos. */
const onlyPairs = (xs: readonly number[], pairs: number) => {
  let n = 0;
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if ((xs[i] + xs[j]) % 10 === 0) n++;
  return n === pairs;
};

/** hard = false: 4 números, dos parejas que cierran en redondo · hard = true: 5 números, dos parejas que cierran en redondo y uno suelto. */
export const lista: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const pair = (): Pair => {
    const total = rand() < 0.4 ? 100 : 10 * int(rand, 5, 12);
    const x = until(() => int(rand, 12, total - 12), (v) => v % 10 !== 0 && v % 10 !== 5 && v < 90 && total - v < 90);
    return [x, total - x];
  };
  const { pairs, loner, xs } = until(() => {
    const ps: Pair[] = [pair(), pair()];
    const lone = hard ? int(rand, 6, 48) : undefined;
    const all = [...ps.flat(), ...(lone === undefined ? [] : [lone])];
    return { pairs: ps, loner: lone, xs: shuffled(rand, all) };
  }, (o) => new Set(o.xs).size === o.xs.length && onlyPairs(o.xs, 2) && (o.loner === undefined || o.loner % 10 !== 0)
    // que las parejas no vengan ya juntas las dos
    && !(o.pairs.every((p) => Math.abs(o.xs.indexOf(p[0]) - o.xs.indexOf(p[1])) === 1)));
  const total = sum(xs);
  return {
    a: xs[0], b: total - xs[0], op: "+", answer: total, steps: listaSteps(pairs, loner),
    hint: [{ hl: `${pairs[0][0]} + ${pairs[0][1]}` }, "·", { hl: `${pairs[1][0]} + ${pairs[1][1]}` }],
    display: { parts: listParts(xs) },
  };
};

// ---------------------------------------------------------------- base de referencia

const devText = (xs: readonly number[], base: number) => xs.map((x) => signed(x - base).replace("+0", "0")).join(", ");

/** 48 + 52 + 47 + 53 + 54, base 50 → 5 × 50 = 250 · diferencias −2, +2, −3, +3, +4 → +4 · 250 + 4 · = 254 */
export function baseSumSteps(xs: readonly number[], base: number): string[] {
  const n = xs.length, d = sum(xs) - n * base;
  return [
    `${n} × ${fmt(base)} = ${fmt(n * base)}`,
    `diferencias: ${devText(xs, base)} → ${signed(d)}`,
    `${fmt(n * base)} ${d < 0 ? "−" : "+"} ${fmt(Math.abs(d))}`,
    `= ${fmt(sum(xs))}`,
  ];
}

/** Promedio de 62, 58, 66, 66, base 60 → diferencias +2, −2, +6, +6 → +12 · 12 ÷ 4 = 3 · 60 + 3 · = 63 */
export function baseAvgSteps(xs: readonly number[], base: number): string[] {
  const n = xs.length, d = sum(xs) - n * base, k = d / n;
  return [
    `base ${fmt(base)}: ${devText(xs, base)} → ${signed(d)}`,
    `${fmt(Math.abs(d))} ÷ ${n} = ${fmt(Math.abs(k))}`,
    `${fmt(base)} ${d < 0 ? "−" : "+"} ${fmt(Math.abs(k))}`,
    `= ${fmt(base + k)}`,
  ];
}

export const BASES = [30, 40, 50, 60, 70, 80, 90, 200, 300, 400, 500];

/** hard = false: sumar 5 números parecidos · hard = true: el promedio de 4 o 5, siempre entero. */
export const base: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const b = pick(rand, BASES);
  const n = hard ? int(rand, 4, 5) : 5;
  const ds = until(() => Array.from({ length: n }, () => int(rand, -7, 7)), (v) => {
    const t = sum(v);
    return t !== 0 && Math.abs(t) <= 15 && v.some((x) => x > 0) && v.some((x) => x < 0) && v.filter((x) => x === 0).length <= 1 && (!hard || t % n === 0);
  });
  const xs = ds.map((d) => b + d);
  const t = sum(xs);
  const hint: HintPart[] = hard
    ? [{ hl: `base ${fmt(b)}` }, "·", "reparte el resto"]
    : [{ hl: `${n} × ${fmt(b)}` }, "·", "y las diferencias"];
  if (!hard) return { a: xs[0], b: t - xs[0], op: "+", answer: t, steps: baseSumSteps(xs, b), hint, display: { parts: listParts(xs) } };
  return { a: t, b: n, op: "÷", answer: t / n, steps: baseAvgSteps(xs, b), hint, display: { parts: listParts(xs, "·"), ask: "¿Cuál es el promedio?" } };
};

// ---------------------------------------------------------------- ÷5, ÷25, ÷125

/** ÷5 = ×2 y un lugar · ÷25 = ×4 y dos · ÷125 = ×8 y tres. */
export const FIVES = [
  { d: 5, m: 2, places: 1 },
  { d: 25, m: 4, places: 2 },
  { d: 125, m: 8, places: 3 },
] as const;

const places = (k: number) => `corre la coma ${k} ${k === 1 ? "lugar" : "lugares"}`;

/** 632 ÷ 5 → 632 × 2 = 1.264 · corre la coma 1 lugar · = 126,4 */
export function div5Steps(n: number, d: number): string[] {
  const f = FIVES.find((x) => x.d === d)!;
  return [`${fmt(n)} × ${f.m} = ${fmt(n * f.m)}`, places(f.places), `= ${fmt(r3(n / d))}`];
}

/** hard = false: 3 cifras ÷ 5 · hard = true: ÷ 25 o ÷ 125 (con 125, números terminados en 0 o 5: a lo más 2 decimales). */
export const div5: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const f = hard ? pick(rand, FIVES.slice(1)) : FIVES[0];
  const n = f.d === 5 ? until(() => int(rand, 112, 998), (x) => x % 10 !== 0)
    : f.d === 25 ? until(() => int(rand, 111, 995), (x) => x % 10 !== 0 && x % 25 !== 0)
    : until(() => 5 * int(rand, 21, 190), (x) => x % 100 !== 0);
  return {
    a: n, b: f.d, op: "÷", answer: r3(n / f.d), comma: true, steps: div5Steps(n, f.d),
    hint: [{ hl: `${n} × ${f.m}` }, "·", places(f.places)],
  };
};

// ---------------------------------------------------------------- divisor terminado en 5

/** Divisores cuyo doble es una tabla con un cero: 30, 70, 90 y 110. */
export const HALF_TENS = [15, 35, 45, 55];

/** 371 ÷ 35 → el doble de los dos: 742 ÷ 70 · 74,2 ÷ 7 = 10,6 · = 10,6 */
export function div35Steps(n: number, d: number): string[] {
  const q = r3(n / d);
  return [`${fmt(n)} × 2 = ${fmt(2 * n)}`, `${d} × 2 = ${2 * d}`, `${fmt(r3((2 * n) / 10))} ÷ ${(2 * d) / 10} = ${fmt(q)}`, `= ${fmt(q)}`];
}

/** hard = false: exacta · hard = true: con un decimal (10,6). */
export const div35: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const d = pick(rand, HALF_TENS);
  // con divisor terminado en 5, un cociente con decimal par (,2 ,4 ,6 ,8) da un número entero
  const q = hard ? r3(int(rand, 3, 14) + pick(rand, [2, 4, 6, 8]) / 10) : int(rand, 4, 19);
  const n = Math.round(q * d);
  return {
    a: n, b: d, op: "÷", answer: q, comma: true, steps: div35Steps(n, d),
    hint: ["el doble de los dos:", { hl: `${fmt(2 * n)} ÷ ${2 * d}` }],
  };
};

// ---------------------------------------------------------------- cancelar antes de multiplicar

/** 48 × 35 ÷ 12 → 48 ÷ 12 = 4 · 4 × 35 · = 140 */
export function cancelSteps(a: number, b: number, c: number): string[] {
  if (a % c === 0) return [`${a} ÷ ${c} = ${a / c}`, `${a / c} × ${b}`, `= ${fmt((a * b) / c)}`];
  const [p, q] = splitOf(a, b, c)!;
  return [`${c} = ${p} × ${q}`, `${a} ÷ ${p} = ${a / p}`, `${b} ÷ ${q} = ${b / q}`, `${a / p} × ${b / q}`, `= ${fmt((a * b) / c)}`];
}

/** Partir c en p × q con p en a y q en b (el p más grande): 36 × 35 ÷ 28 → 4 × 7. null si no se puede. */
export function splitOf(a: number, b: number, c: number): [number, number] | null {
  for (let p = c - 1; p > 1; p--) if (c % p === 0 && a % p === 0 && b % (c / p) === 0) return [p, c / p];
  return null;
}

/** hard = false: el divisor cabe en el primer número · hard = true: se parte en dos, un factor con cada número. */
export const cancela: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let a: number, b: number, c: number;
  if (!hard) {
    c = pick(rand, [6, 7, 8, 9, 12, 14, 15, 16, 18]);
    a = c * until(() => int(rand, 2, 9), (k) => k * c < 100);
    b = until(() => int(rand, 13, 48), (x) => x % 10 !== 0 && x % c !== 0);
  } else {
    [a, b, c] = until(() => {
      const p = int(rand, 3, 9), q = int(rand, 3, 9);
      return [p * int(rand, 2, 12), q * int(rand, 2, 12), p * q];
    }, ([x, y, z]) => x < 100 && y < 100 && x >= 12 && y >= 12 && x % 10 !== 0 && y % 10 !== 0 && x !== y && x % z !== 0 && y % z !== 0);
  }
  const s = hard ? splitOf(a, b, c)! : null;
  return {
    a: a * b, b: c, op: "÷", answer: (a * b) / c, steps: cancelSteps(a, b, c),
    hint: s ? [{ hl: `${a} ÷ ${s[0]}` }, "·", { hl: `${b} ÷ ${s[1]}` }] : [{ hl: `${a} ÷ ${c}` }, "primero"],
    display: { parts: [String(a), { op: "×" }, String(b), { op: "÷" }, String(c)] },
  };
};

// ---------------------------------------------------------------- doblar y dividir

/** 35 × 14 → 70 × 7 = 490 · 35 × 24 → 70 × 12 → 140 × 6 = 840: mientras el otro sea par y de 2 cifras. */
export function doblarSteps(a: number, b: number): string[] {
  const out: string[] = [];
  let x = a, y = b;
  while (y % 2 === 0 && y > 9) {
    out.push(`doble y mitad: ${fmt(2 * x)} × ${y / 2}`);
    x *= 2;
    y /= 2;
  }
  return [...out, `= ${fmt(a * b)}`];
}

export const DOBLAR_FIVES = [35, 45, 55, 65, 75, 85, 95];

/** hard = false: una vuelta (35 × 14) · hard = true: dos (35 × 24). El terminado en 5 puede venir en cualquier lado. */
export const doblar: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const x = pick(rand, DOBLAR_FIVES), y = pick(rand, hard ? [24, 28, 32, 36] : [12, 14, 16, 18]);
  const [a, b] = rand() < 0.5 ? [x, y] : [y, x];
  return { a, b, op: "×", answer: x * y, steps: doblarSteps(x, y), hint: [{ hl: `${2 * x} × ${y / 2}` }, ...(hard ? ["·", "y otra vez"] : [])] };
};

// ---------------------------------------------------------------- ×15 y ×1,5

/** 46 × 15 → 46 × 10 = 460 · su mitad: 230 · 460 + 230 · = 690 */
export const x15Steps = (n: number): string[] =>
  [`${n} × 10 = ${fmt(10 * n)}`, `su mitad: ${fmt(5 * n)}`, `${fmt(10 * n)} + ${fmt(5 * n)}`, `= ${fmt(15 * n)}`];

/** 84 × 1,5 → su mitad: 42 · 84 + 42 · = 126 */
export const x1_5Steps = (n: number): string[] =>
  [`su mitad: ${fmt(n / 2)}`, `${fmt(n)} + ${fmt(n / 2)}`, `= ${fmt(1.5 * n)}`];

/** hard = false: 2 cifras × 15 · hard = true: un par × 1,5 (84, 260). */
export const x15: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (hard) {
    const n = rand() < 0.6 ? until(() => 2 * int(rand, 12, 49), (k) => k % 10 !== 0) : 20 * int(rand, 6, 45);
    return { a: n, b: 1.5, op: "×", answer: 1.5 * n, steps: x1_5Steps(n), hint: [{ hl: fmt(n) }, "+", "su mitad"], display: { parts: [fmt(n), { op: "×" }, "1,5"] } };
  }
  const n = until(() => int(rand, 12, 98), (k) => k % 10 !== 0 && k !== 15 && k !== 25);
  return { a: n, b: 15, op: "×", answer: 15 * n, steps: x15Steps(n), hint: [{ hl: fmt(10 * n) }, "+", "su mitad"] };
};

// ---------------------------------------------------------------- compensar al multiplicar

/** Lo que le falta a `n` para su redondo de arriba: 89 → 90 y 1 · 298 → 300 y 2 · 4.990 → 5.000 y 10. null si no está casi redondo. */
export function upRound(n: number): { r: number; d: number } | null {
  if (n >= 1000) return n % 1000 >= 990 ? { r: Math.ceil(n / 1000) * 1000, d: 1000 - (n % 1000) } : null;
  if (n >= 100) return n % 100 >= 97 ? { r: Math.ceil(n / 100) * 100, d: 100 - (n % 100) } : null;
  return n > 10 && n % 10 >= 8 ? { r: n - (n % 10) + 10, d: 10 - (n % 10) } : null;
}

/** 37 × 89 → 37 × 90 = 3.330 · 3.330 − 37 · = 3.293 · 6 × 4.990 → 6 × 5.000 = 30.000 · 6 × 10 = 60 · 30.000 − 60 · = 29.940 */
export function casixSteps(a: number, b: number): string[] {
  const { r, d } = upRound(b)!;
  return [`${a} × ${fmt(r)} = ${fmt(a * r)}`, ...(d > 1 ? [`${a} × ${d} = ${a * d}`] : []), `${fmt(a * r)} − ${a * d}`, `= ${fmt(a * b)}`];
}

/** ¿Es de otra técnica más corta? (×11, terminado en 5, mismas decenas que suman 10 o un centro redondo). */
const otherShape = (a: number, b: number) =>
  a % 10 === 0 || a % 5 === 0 || a === 11 || a === b || isSuma10(a, b) || ((a + b) % 10 === 0 && Math.abs(a - b) <= 20);

/** hard = false: 2 cifras × uno terminado en 9 · hard = true: terminado en 8, o un precio en 990 por varias unidades. */
export const casix: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (hard && rand() < 0.5) {
    // por 5 y por 9 hay atajos propios
    const a = pick(rand, [3, 4, 6, 7, 8]), b = 1000 * int(rand, 2, 15) - 10;
    const { r } = upRound(b)!;
    return {
      a, b, op: "×", answer: a * b, steps: casixSteps(a, b), hint: [{ hl: `${a} × ${fmt(r)}` }, "−", `${a} × 10`],
      display: { parts: [String(a), { op: "×" }, `$${fmt(b)}`] },
    };
  }
  const [a, b] = until(() => [int(rand, 12, 67), 10 * int(rand, 2, 8) + (hard ? 8 : 9)], ([x, y]) => !otherShape(x, y) && x % 10 < 8);
  const { r, d } = upRound(b)!;
  return {
    a, b, op: "×", answer: a * b, steps: casixSteps(a, b), hint: [{ hl: `${a} × ${r}` }, "−", d === 1 ? String(a) : `${a} × ${d}`],
    parts: [{ label: `${a} × ${r}`, value: a * r }, ...(d > 1 ? [{ label: `${a} × ${d}`, value: a * d }] : [])],
  };
};

// ---------------------------------------------------------------- mismas decenas, unidades que suman 10

export const isSuma10 = (a: number, b: number) =>
  a > 10 && b > 10 && a !== b && Math.floor(a / 10) === Math.floor(b / 10) && (a % 10) + (b % 10) === 10;

/** 43 × 47 → 4 × 5 = 20 · 3 × 7 = 21 · 20 | 21 · = 2.021 */
export function suma10Steps(a: number, b: number): string[] {
  const t = Math.floor(a / 10), u = a % 10, v = b % 10;
  return [`${t} × ${t + 1} = ${t * (t + 1)}`, `${u} × ${v} = ${pad2(u * v)}`, `pega: ${t * (t + 1)} | ${pad2(u * v)}`, `= ${fmt(a * b)}`];
}

/** hard = false: 2 cifras (13 × 17 a 89 × 81) · hard = true: 3 cifras (112 × 118 a 199 × 191). */
export const suma10: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.4;
  const u = until(() => int(rand, 1, 9), (x) => x !== 5);
  const t = hard ? int(rand, 11, 19) : until(() => int(rand, 1, 8), (x) => x > 1 || (u !== 1 && u !== 9));
  const a = 10 * t + u, b = 10 * t + 10 - u;
  return { a, b, op: "×", answer: a * b, steps: suma10Steps(a, b), hint: [{ hl: `${t} × ${t + 1}` }, "|", `${u} × ${10 - u}`] } satisfies Problem;
};

export const CUENTAS_GENERATORS: Record<string, Generator> = {
  "sum.izquierda-a-derecha": izq,
  "sum.agrupar-decenas-redondas": lista,
  "sum.base-de-referencia-para-listas": base,
  "div.5-25-125": div5,
  "div.divisor-terminado-en-5": div35,
  "div.por-factores-y-cancelando": cancela,
  "mul.doblar-y-dividir": doblar,
  "mul.x15-y-x1-5": x15,
  "mul.compensacion-metodo-de-resta": casix,
  "mul.decenas-iguales-unidades-que-suman-10": suma10,
};
