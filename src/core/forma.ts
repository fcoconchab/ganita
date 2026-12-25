// Números con forma (hito C·4): factorizar, mismas decenas, base 50, 200 o 1.000, cuadrados cerca de 50 y de 100,
// raíz de un cuadrado perfecto, divisibilidad y séptimos.
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/forma.test.ts.
import { isSuma10 } from "./cuentas";
import { fmt } from "./facts";
import type { Generator, HintPart, Tol } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r2 = (x: number) => Math.round(x * 100) / 100;
const pad = (x: number, len: number) => String(x).padStart(len, "0");
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);

/** Repite hasta que `ok` (máximo 2.000 intentos; siempre hay casos válidos). */
function until<T>(make: () => T, ok: (x: T) => boolean): T {
  let x = make();
  for (let i = 0; i < 2000 && !ok(x); i++) x = make();
  return x;
}

// ---------------------------------------------------------------- factorizar

/** Los que salen de las tablas y se parten en dos números de una cifra. */
export const FACTORS = [21, 24, 27, 28, 32, 36, 42, 48, 54, 56, 63, 64, 72, 81];
const TABLE_EASY = [21, 24, 27, 32, 36, 42];
const TABLE_HARD = [54, 56, 63, 64, 72, 81];
/** 3 cifras que con un 4 o un 8 quedan en centenas: 225 × 4 = 900. */
const QUARTERS = [175, 225, 275, 325, 350, 375, 425, 450];
const TABLE_QUARTERS = [24, 28, 32, 36, 48, 56, 64, 72];

/** ¿Uno de los dos sale de las tablas y el otro tiene 2 cifras o más? */
export const isFactors = (a: number, b: number) => (FACTORS.includes(b) && a > 10) || (FACTORS.includes(a) && b > 10);

/** Cuántas reservas pide n × d. */
export const carries = (n: number, d: number) => [...String(n)].filter((c) => Number(c) * d >= 10).length;

/**
 * En qué orden multiplicar a por los dos factores de b: el que deja un número redondo o simple, para que la segunda
 * multiplicación no pida reservas. Si empatan, primero el más grande, y queda uno chico para el final.
 */
export function factorOrder(a: number, b: number): [number, number] {
  let best: [number, number] = [0, 0], cost = Infinity;
  for (let x = 9; x >= 2; x--) {
    const y = b / x;
    if (!Number.isInteger(y) || y < 2 || y > 9) continue;
    const c = carries(a * x, y) * 10 + y;
    if (c < cost) { cost = c; best = [x, y]; }
  }
  return best;
}

/** 43 × 21 → 21 = 7 × 3 · 43 × 7 = 301 · 301 × 3 = 903 · = 903 */
export function factoresSteps(a: number, b: number): string[] {
  const [x, y] = factorOrder(a, b);
  return [`${b} = ${x} × ${y}`, `${a} × ${x} = ${fmt(a * x)}`, `${fmt(a * x)} × ${y} = ${fmt(a * b)}`, `= ${fmt(a * b)}`];
}

/** hard = false: 2 cifras por un número de la tabla hasta 42 · hard = true: hasta 81, o uno de 3 cifras que queda en centenas. */
export const factores: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const [a, b] = hard && rand() < 0.45
    ? until(() => [pick(rand, QUARTERS), pick(rand, TABLE_QUARTERS)], ([x, y]) => (x * factorOrder(x, y)[0]) % 100 === 0)
    : until(() => [int(rand, 23, hard ? 87 : 77), pick(rand, hard ? TABLE_HARD : TABLE_EASY)], ([x, y]) => x % 10 >= 1 && x % 10 <= 7 && x % 5 !== 0 && Math.floor(x / 10) !== Math.floor(y / 10) && (x + y) % 10 !== 0);
  const [x, y] = factorOrder(a, b);
  return {
    a, b, op: "×", answer: a * b, steps: factoresSteps(a, b), hint: [{ hl: `${a} × ${x}` }, "y después", { hl: `× ${y}` }],
    parts: [{ label: `${a} × ${x}`, value: a * x }],
  };
};

// ---------------------------------------------------------------- base 50, 200, 300, 500 o 1.000

export const BASES = [50, 200, 300, 500, 1000];

/** La base redonda que sirve para los dos (los dos bajo ella o los dos sobre ella); null si no hay. */
export function baseOf(a: number, b: number): number | null {
  for (const z of BASES) {
    const lim = z === 50 ? 8 : 12, da = a - z, db = b - z;
    if (da !== 0 && db !== 0 && Math.abs(da) <= lim && Math.abs(db) <= lim && da > 0 === db > 0) return z;
  }
  return null;
}

/** 48 × 47 → faltan 2 y 3 para 50 · 48 − 3 = 45 · 45 × 50 = 2.250 · 2 × 3 = 6 · 2.250 + 6 · = 2.256 */
export function base50Steps(a: number, b: number): string[] {
  const z = baseOf(a, b)!, x = Math.abs(a - z), y = Math.abs(b - z), under = a < z, m = a + b - z;
  return [
    under ? `faltan ${x} y ${y} para ${fmt(z)}` : `sobran ${x} y ${y} sobre ${fmt(z)}`,
    `${fmt(a)} ${under ? "−" : "+"} ${y} = ${fmt(m)}`,
    `${fmt(m)} × ${fmt(z)} = ${fmt(m * z)}`,
    `${x} × ${y} = ${x * y}`,
    `${fmt(m * z)} + ${x * y}`,
    `= ${fmt(a * b)}`,
  ];
}

/** hard = false: los dos cerca de 50 · hard = true: cerca de 200, 300, 500 o 1.000 (el 999 tiene su propio atajo). */
export const base50: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const z = hard ? pick(rand, BASES.slice(1)) : 50, lim = hard ? 12 : 8;
  const [a, b] = until(
    () => { const s = rand() < 0.5 ? -1 : 1; return [z + s * int(rand, 1, lim), z + s * int(rand, 1, lim)]; },
    ([x, y]) => x !== y && x !== 999 && y !== 999 && x % 10 !== 0 && y % 10 !== 0 && !isSuma10(x, y) && ((x + y) / 2) % 5 !== 0,
  );
  const y = Math.abs(b - z), m = a + b - z;
  return {
    a, b, op: "×", answer: a * b, steps: base50Steps(a, b), hint: [{ hl: `${fmt(a)} ${a < z ? "−" : "+"} ${y}` }, `× ${fmt(z)}`, "+", `${Math.abs(a - z)} × ${y}`],
    parts: [{ label: `${fmt(m)} × ${fmt(z)}`, value: m * z }],
  };
};

// ---------------------------------------------------------------- mismas decenas

/** ¿Mismas decenas y unidades distintas, sin ser redondos? */
export const isMisma = (a: number, b: number) => a > 10 && a < 100 && b < 100 && a !== b && Math.floor(a / 10) === Math.floor(b / 10) && a % 10 !== 0 && b % 10 !== 0;

/** 61 × 68 → 61 + 8 = 69 · 69 × 60 = 4.140 · 1 × 8 = 8 · 4.140 + 8 · = 4.148 */
export function mismaSteps(a: number, b: number): string[] {
  const t = a - (a % 10), u = a % 10, v = b % 10, m = a + v;
  return [`${a} + ${v} = ${m}`, `${m} × ${t} = ${fmt(m * t)}`, `${u} × ${v} = ${u * v}`, `${fmt(m * t)} + ${u * v}`, `= ${fmt(a * b)}`];
}

/** hard = false: decenas 2 a 4 · hard = true: 6 a 8. Sin las que tienen un atajo más corto. */
export const misma: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const [a, b] = until(
    () => { const t = 10 * int(rand, hard ? 6 : 2, hard ? 8 : 4); return [t + int(rand, 1, 9), t + int(rand, 1, 9)]; },
    ([x, y]) => isMisma(x, y) && x !== 25 && y !== 25 && !isSuma10(x, y) && !baseOf(x, y) && ((x + y) / 2) % 5 !== 0,
  );
  const t = a - (a % 10), v = b % 10;
  return {
    a, b, op: "×", answer: a * b, steps: mismaSteps(a, b), hint: [{ hl: `${a} + ${v}` }, `× ${t}`, "+", `${a % 10} × ${v}`],
    parts: [{ label: `${a + v} × ${t}`, value: (a + v) * t }],
  };
};

// ---------------------------------------------------------------- cuadrados cerca de 50 y de 500

/** 41 a 59, o 485 a 515: el centro es 50 o 500. null si no está cerca. */
export const half = (n: number) => (n !== 50 && Math.abs(n - 50) <= 9 ? 50 : n !== 500 && Math.abs(n - 500) <= 15 ? 500 : null);

/** 53² → 53 = 50 + 3 · 25 + 3 = 28 · 3 × 3 = 09 · 28 | 09 · = 2.809. Con 500: 250 y tres cifras a la derecha. */
export function cua50Steps(n: number): string[] {
  const z = half(n)!, d = Math.abs(n - z), s = n > z ? "+" : "−", q = z === 50 ? 25 : 250, left = q + n - z, len = z === 50 ? 2 : 3;
  return [`${n} = ${z} ${s} ${d}`, `${q} ${s} ${d} = ${left}`, `${d} × ${d} = ${pad(d * d, len)}`, `${left} | ${pad(d * d, len)}`, `= ${fmt(n * n)}`];
}

/** hard = false: cerca de 50 · hard = true: cerca de 500. Sin los terminados en 5, que tienen su regla. */
export const cua50: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const n = until(() => (hard ? int(rand, 485, 515) : int(rand, 41, 59)), (x) => half(x) !== null && x % 5 !== 0);
  const z = half(n)!, d = Math.abs(n - z);
  return { a: n, b: n, op: "²", answer: n * n, steps: cua50Steps(n), hint: [{ hl: `${z / 2} ${n > z ? "+" : "−"} ${d}` }, "|", `${d} × ${d}`] };
};

// ---------------------------------------------------------------- cuadrados cerca de 100 y de 1.000

/** 87 a 113, o 985 a 1.015: el centro es 100 o 1.000. null si no está cerca. */
export const whole = (n: number) => (n !== 100 && Math.abs(n - 100) <= 13 ? 100 : n !== 1000 && Math.abs(n - 1000) <= 15 ? 1000 : null);

/** 97² → faltan 3 para 100 · 97 − 3 = 94 · 3 × 3 = 09 · 94 | 09 · = 9.409. Si la derecha no cabe, se suma: 112² = 12.400 + 144. */
export function cua100Steps(n: number): string[] {
  const z = whole(n)!, d = Math.abs(n - z), left = n + (n - z), len = z === 100 ? 2 : 3, fits = d * d < z;
  return [
    `${n < z ? "falta" : "sobra"}${d > 1 ? "n" : ""} ${d} ${n < z ? "para" : "sobre"} ${fmt(z)}`,
    `${fmt(n)} ${n < z ? "−" : "+"} ${d} = ${fmt(left)}`,
    `${d} × ${d} = ${fits ? pad(d * d, len) : d * d}`,
    fits ? `${fmt(left)} | ${pad(d * d, len)}` : `${fmt(left * z)} + ${d * d}`,
    `= ${fmt(n * n)}`,
  ];
}

/** hard = false: 91 a 109 · hard = true: 87 a 113 con reserva, o cerca de 1.000. Sin los terminados en 5. */
export const cua100: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const n = until(
    () => (!hard ? int(rand, 91, 109) : rand() < 0.3 ? pick(rand, [87, 88, 89, 111, 112, 113]) : int(rand, 985, 1015)),
    (x) => whole(x) !== null && x % 5 !== 0,
  );
  const z = whole(n)!, d = Math.abs(n - z);
  return { a: n, b: n, op: "²", answer: n * n, steps: cua100Steps(n), hint: [{ hl: `${fmt(n)} ${n < z ? "−" : "+"} ${d}` }, "|", `${d} × ${d}`] };
};

// ---------------------------------------------------------------- raíz de un cuadrado perfecto

/** En qué puede terminar la raíz según la última cifra del cuadrado. */
export const ROOT_ENDS: Record<number, number[]> = { 1: [1, 9], 4: [2, 8], 5: [5], 6: [4, 6], 9: [3, 7] };

/** √5.329 → 53 está entre 49 y 64: parte con 7 · termina en 9: 73 o 77 · 7 × 8 = 56, 53 es menos: el menor · = 73 */
export function raiz2Steps(n: number): string[] {
  const r = Math.round(Math.sqrt(n)), t = Math.floor(r / 10), front = Math.floor(n / 100), ends = ROOT_ENDS[n % 10], mid = t * (t + 1);
  const start = `${t} × ${t} = ${t * t}, y ${t + 1} × ${t + 1} se pasa: parte con ${t}`;
  if (ends.length === 1) return [start, "termina en 5: la raíz también", `= ${r}`];
  return [start, `termina en ${n % 10}: ${10 * t + ends[0]} o ${10 * t + ends[1]}`, `${t} × ${t + 1} = ${mid}, y ${front} es ${front < mid ? "menos: el menor" : front === mid ? "igual: el mayor" : "más: el mayor"}`, `= ${r}`];
}

/** hard = false: raíces de 2 cifras (21 a 99) · hard = true: de 3 cifras (111 a 199). */
export const raiz2: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const r = until(() => (hard ? int(rand, 111, 199) : int(rand, 21, 99)), (x) => x % 10 !== 0);
  const n = r * r, t = Math.floor(r / 10), ends = ROOT_ENDS[n % 10];
  return {
    a: n, b: 2, op: "√", answer: r, steps: raiz2Steps(n), hint: ends.length === 1 ? [{ hl: `parte con ${t}` }, "y termina en 5"] : [{ hl: ends.map((e) => 10 * t + e).join(" o ") }, "· compara con", `${t} × ${t + 1}`],
    display: { parts: [{ rad: fmt(n), n: 2 }], ask: "Es exacta. ¿Cuánto da?" },
  };
};

// ---------------------------------------------------------------- divisibilidad

const digits = (n: number) => [...String(n)].map(Number);
const sum = (xs: readonly number[]) => xs.reduce((t, x) => t + x, 0);

/** Un renglón por divisor: la prueba y si pasa. */
export function diviLine(n: number, d: number): string {
  const ok = n % d === 0, s = sum(digits(n)), add = `${digits(n).join(" + ")} = ${s}`;
  const table = (x: number) => (ok ? `está en la tabla del ${x}` : `no está en la tabla del ${x}`);
  switch (d) {
    case 3: case 9: return `por ${d}: ${add}, ${table(d)}`;
    case 4: return `por 4: termina en ${pad(n % 100, 2)}, ${ok ? "se parte en 4" : "no se parte en 4"}`;
    case 6: return n % 2 ? "por 6: es impar, no" : `por 6: es par y ${add}, ${ok ? "sirve para 3" : "no sirve para 3"}`;
    case 8: return `por 8: termina en ${pad(n % 1000, 3)}, ${ok ? "se parte en 8" : "no se parte en 8"}`;
    case 7: { const h = Math.floor(n / 100), l = n % 100; return `por 7: 2 × ${h} + ${l} = ${2 * h + l}, ${table(7)}`; }
    default: { const h = Math.floor(n / 100), l = n % 100; return `por 11: ${h} + ${pad(l, 2)} = ${h + l}, ${table(11)}`; }
  }
}

/** Qué divisor sirve, revisando uno por uno: el que pasa va al final. */
export function diviSteps(n: number, opts: readonly number[]): string[] {
  const right = opts.find((d) => n % d === 0)!;
  return [...opts.filter((d) => d !== right).map((d) => diviLine(n, d)), diviLine(n, right), `= ${right}`];
}

const DIVI_EASY = [3, 4, 6, 9], DIVI_HARD = [4, 6, 7, 8, 9, 11];

/** hard = false: por 3, 4, 6 o 9 · hard = true: también por 7, 8 y 11. Tres opciones y una sola divide justo. */
export const divi: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const set = hard ? DIVI_HARD : DIVI_EASY, right = pick(rand, set);
  const [n, xs] = until<[number, number[]]>(
    () => {
      const big = right !== 7 && rand() < 0.5, others = set.filter((d) => d !== right);
      const two = until(() => [pick(rand, others), pick(rand, others)], ([x, y]) => x !== y);
      return [right * int(rand, Math.ceil((big ? 1001 : 112) / right), Math.floor((big ? 9989 : 989) / right)), [right, ...two].sort((x, y) => x - y)];
    },
    ([m, ds]) => m % 10 !== 0 && (m < 1000 || !ds.includes(7)) && ds.filter((d) => m % d === 0).length === 1,
  );
  return {
    a: n, b: xs.reduce((t, x) => t * 100 + x, 0), op: "→", answer: xs.indexOf(right), keys: xs.map(String), steps: diviSteps(n, xs), hint: DIVI_HINT[right],
    display: { parts: [fmt(n)], ask: "¿Por cuál se divide justo?" },
  };
};

const DIVI_HINT: Record<number, HintPart[]> = {
  3: [{ hl: "suma las cifras" }, "· tabla del 3"], 9: [{ hl: "suma las cifras" }, "· tabla del 9"],
  4: [{ hl: "las dos últimas cifras" }, "÷ 4"], 8: [{ hl: "las tres últimas" }, "÷ 8"], 6: [{ hl: "par" }, "y la suma en la tabla del 3"],
  7: [{ hl: "2 × las centenas" }, "+ las dos últimas"], 11: [{ hl: "suma de a dos cifras" }, "· tabla del 11"],
};

/** Se responden con botones: no entran a De oído ni a Bajo presión. */
export const FORMA_KEYED = ["divi"];

// ---------------------------------------------------------------- séptimos

/** La rueda de 1/7 y sus cifras ordenadas: k/7 parte en la k-ésima más chica. */
export const WHEEL = "142857";
export const SORTED = [...WHEEL].sort();
/** Las seis cifras de k/7. */
export const seventh = (k: number) => { const i = WHEEL.indexOf(SORTED[k - 1]); return WHEEL.slice(i) + WHEEL.slice(0, i); };
export const TOL_SEPT: Tol = { abs: 0.01 };

/** 3/7 → 1, 2, 4, 5, 7, 8: la 3.ª es 4 · la rueda desde el 4: 0,428571… · = 42,86% */
export const septSteps = (k: number) => [
  `en orden: ${SORTED.join(", ")}. La ${k}.ª es ${SORTED[k - 1]}`, `la rueda 142857 desde el ${SORTED[k - 1]}: 0,${seventh(k)}…`, `= ${fmt(r2((k * 100) / 7))}%`,
];

/** 23 ÷ 7 → 3 × 7 = 21, sobran 2 · 2/7 es 0,2857… · = 3,29 */
export function sept7Steps(n: number): string[] {
  const q = Math.floor(n / 7), k = n % 7;
  return [`${q} × 7 = ${7 * q}, ${k === 1 ? "sobra 1" : `sobran ${k}`}`, `${k}/7 parte con ${SORTED[k - 1]}: 0,${seventh(k).slice(0, 4)}…`, `= ${fmt(r2(n / 7))}`];
}

/** hard = false: k/7 en % · hard = true: n ÷ 7 con dos decimales. */
export const septimos: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.65;
  if (!hard) {
    const k = int(rand, 1, 6);
    return {
      a: k, b: 7, op: "/", answer: r2((k * 100) / 7), comma: true, tol: TOL_SEPT, steps: septSteps(k), hint: [{ hl: "142857" }, `desde el ${SORTED[k - 1]}`],
      display: { parts: [{ frac: [String(k), "7"] }], ask: "En %, con 2 decimales", unit: "%" },
    };
  }
  const n = until(() => int(rand, 8, 99), (x) => x % 7 !== 0), k = n % 7;
  return {
    a: n, b: 7, op: "÷", answer: r2(n / 7), comma: true, tol: TOL_SEPT, steps: sept7Steps(n), hint: [{ hl: `${Math.floor(n / 7)} y ${k}/7` }, `· parte con ${SORTED[k - 1]}`],
    display: { parts: [String(n), { op: "÷" }, "7"], ask: "Con 2 decimales" },
  };
};

/** Valores que usan los tests para recorrer todo. */
export const CUA50_ALL = [...range(41, 59), ...range(485, 515)].filter((x) => half(x) !== null && x % 5 !== 0);
export const CUA100_ALL = [...range(87, 113), ...range(985, 1015)].filter((x) => whole(x) !== null && x % 5 !== 0);

export const FORMA_GENERATORS: Record<string, Generator> = {
  "mul.factorizacion": factores,
  "mul.base-de-referencia-50-200-30": base50,
  "mul.decenas-iguales-caso-general": misma,
  "pot.cuadrados-cerca-de-50": cua50,
  "pot.cuadrados-cerca-de-100": cua100,
  "rai.raiz-de-un-cuadrado-perfecto": raiz2,
  "div.reglas-de-divisibilidad": divi,
  "div.septimos-ciclicos": septimos,
};
