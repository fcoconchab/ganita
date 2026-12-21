// Generadores de Estimar (hito 6·1): dos cifras, corregir el redondeo, dividir por casi redondo y entre dos cotas.
// Todos se responden con margen (tecla Listo) y muestran el exacto al responder.
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/estimar.test.ts.
import { fmt } from "./facts";
import type { Generator, Tol } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r2 = (x: number) => Math.round(x * 100) / 100;

// ---------------------------------------------------------------- dos cifras

/** Margen de Dos cifras: 5%. Redondear a una sola cifra casi siempre queda afuera. */
export const TOL_DOS: Tol = { rel: 0.05 };

/** Redondea a dos cifras: 158 → 16 y un cero (160) · 4.870 → 49 y dos ceros (4.900). */
export function twoFigures(n: number): { m: number; zeros: number; value: number } {
  let zeros = String(n).length - 2;
  let m = Math.round(n / 10 ** zeros);
  if (m === 100) { m = 10; zeros += 1; }
  return { m, zeros, value: m * 10 ** zeros };
}

const zerosText = (k: number) => (k === 1 ? "1 cero" : `${k} ceros`);

/** 158 × 371 → 158 → 160 · 371 → 370 · 16 × 37 = 592 · con 2 ceros: ≈ 59.200 · = 58.618 */
export function dosSteps(a: number, b: number): string[] {
  const x = twoFigures(a), y = twoFigures(b);
  return [
    `${fmt(a)} → ${fmt(x.value)} · ${fmt(b)} → ${fmt(y.value)}`,
    `${x.m} × ${y.m} = ${fmt(x.m * y.m)}`,
    `con ${zerosText(x.zeros + y.zeros)}: ≈ ${fmt(x.value * y.value)}`,
    `= ${fmt(a * b)}`,
  ];
}

/** Sirve para la lección: se redondea de verdad, las dos cifras no son redondas y una es chica (la cuenta sale de cabeza). */
function dosOk(a: number, b: number): boolean {
  const x = twoFigures(a), y = twoFigures(b);
  if (x.value === a || y.value === b || x.m % 10 === 0 || y.m % 10 === 0) return false;
  if (Math.min(x.m, y.m) > 25 || a * b >= 1e7) return false; // hasta 7 cifras en el teclado
  return Math.abs((x.value * y.value) / (a * b) - 1) <= 0.04;
}

/**
 * hard = false: 3 cifras × 3 cifras (158 × 371) · hard = true: 4 cifras × 3 o 4 cifras (4.870 × 213), hasta 7 cifras de resultado, donde se pierden los ceros.
 * Dos cifras siempre queda a 4% o menos del exacto; se acepta hasta 5%.
 */
export const dos: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let a = 0, b = 0;
  do {
    a = hard ? int(rand, 1050, 9940) : int(rand, 105, 994);
    b = hard && rand() < 0.4 ? int(rand, 1050, 9940) : int(rand, 105, 994);
  } while (!dosOk(a, b));
  const x = twoFigures(a), y = twoFigures(b);
  return {
    a, b, op: "×", answer: a * b, tol: TOL_DOS, approx: x.value * y.value, steps: dosSteps(a, b),
    parts: [{ label: `${x.m} × ${y.m}`, value: x.m * y.m }],
    hint: [{ hl: `${x.m} × ${y.m}` }, "y", zerosText(x.zeros + y.zeros)],
    display: { parts: [fmt(a), { op: "×" }, fmt(b)], ask: "Más o menos, ¿cuánto es?" },
  };
};

// ---------------------------------------------------------------- corregir el redondeo

/** Margen de las lecciones que corrigen: 1%. El redondeo sin corregir (2% o más) queda afuera. */
export const TOL_AJUSTE: Tol = { rel: 0.01 };

/** Redondos y a cuánto queda el número: 48 es 50 menos 4%. Solo diferencias de 2 a 6% que se dicen fácil (enteros o 2,5%). */
export const ROUNDS = [20, 25, 40, 50, 100, 200, 400, 500];
export interface Near { n: number; round: number; pct: number }

/** La distancia al redondo, medida contra el redondo: 48 → −4 (%), 205 → +2,5. */
export const pctOff = (n: number, round: number) => r2(((n - round) / round) * 100);

export const NEAR: Near[] = ROUNDS.flatMap((round) =>
  Array.from({ length: Math.floor(round * 0.06) }, (_, k) => k + 1).flatMap((d) => [round - d, round + d])
    .map((n) => ({ n, round, pct: pctOff(n, round) }))
    .filter((x) => Math.abs(x.pct) >= 2 && Math.abs(x.pct) <= 6 && (Number.isInteger(x.pct) || Math.abs(x.pct) === 2.5)));

const nearOf = (n: number) => NEAR.find((x) => x.n === n);
/** ¿Está a 2-6% de un redondo de la lista? (para Elige la ruta) */
export const isNear = (n: number) => !!nearOf(n);

/** "menos 4%" / "más 2,5%" */
const pctWord = (p: number) => `${p < 0 ? "menos" : "más"} ${fmt(Math.abs(p))}%`;
const signed = (p: number) => `${p < 0 ? "−" : "+"}${fmt(Math.abs(p))}%`;
const nearLine = (x: Near) => `${fmt(x.n)} es ${fmt(x.round)} ${pctWord(x.pct)}`;

/** 48 × 73 → 48 es 50 menos 4% · 50 × 73 = 3.650 · 4% de 3.650 = 146 · 3.650 − 146 · = 3.504 */
export function ajusteSteps(n: number, round: number, b: number): string[] {
  const x: Near = { n, round, pct: pctOff(n, round) };
  const prod = round * b, fix = r2((Math.abs(x.pct) * prod) / 100);
  return [nearLine(x), `${fmt(round)} × ${fmt(b)} = ${fmt(prod)}`, `${fmt(Math.abs(x.pct))}% de ${fmt(prod)} = ${fmt(fix)}`, `${fmt(prod)} ${x.pct < 0 ? "−" : "+"} ${fmt(fix)}`, `= ${fmt(n * b)}`];
}

/** Lo que da el método con dos redondeos: se suman los dos % y se corrige una vez. */
export function ajuste2(x: Near, y: Near) {
  const prod = x.round * y.round, net = r2(x.pct + y.pct), fix = r2((Math.abs(net) * prod) / 100);
  return { prod, net, fix, approx: r2(net < 0 ? prod - fix : prod + fix), exact: x.n * y.n };
}

/** 48 × 205 → 48 es 50 menos 4% · 205 es 200 más 2,5% · 50 × 200 = 10.000 · −4% y +2,5% → −1,5% · 10.000 − 150 = 9.850 · = 9.840 */
export function ajuste2Steps(x: Near, y: Near): string[] {
  const r = ajuste2(x, y);
  return [
    nearLine(x), nearLine(y), `${fmt(x.round)} × ${fmt(y.round)} = ${fmt(r.prod)}`,
    `${signed(x.pct)} y ${signed(y.pct)} → ${signed(r.net)}`,
    `${fmt(r.prod)} ${r.net < 0 ? "−" : "+"} ${fmt(r.fix)} = ${fmt(r.approx)}`,
    `= ${fmt(r.exact)}`,
  ];
}

/**
 * hard = false: un número casi redondo × uno de 2 cifras; el % corregido da el exacto · hard = true: los dos casi redondos;
 * se suman los % (queda a menos de 0,4% del exacto). El redondeo sin corregir nunca alcanza a pasar.
 */
export const ajuste: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const x = pick(rand, NEAR.filter((k) => k.round <= 200));
    let b = 0;
    do b = int(rand, 12, 98); while (b % 10 === 0 || isNear(b));
    return {
      a: x.n, b, op: "×", answer: x.n * b, tol: TOL_AJUSTE, comma: true, steps: ajusteSteps(x.n, x.round, b),
      parts: [{ label: `${fmt(x.round)} × ${b}`, value: x.round * b }],
      hint: [{ hl: `${fmt(x.round)} × ${b}` }, "·", pctWord(x.pct)],
      display: { parts: [fmt(x.n), { op: "×" }, fmt(b)], ask: "Bien cerca: a 1% o menos" },
    };
  }
  let x = NEAR[0], y = NEAR[0];
  do { x = pick(rand, NEAR); y = pick(rand, NEAR); } while (x.n === y.n || Math.abs(x.pct + y.pct) < 1.5);
  const r = ajuste2(x, y);
  return {
    a: x.n, b: y.n, op: "×", answer: x.n * y.n, tol: TOL_AJUSTE, approx: r.approx, comma: true, steps: ajuste2Steps(x, y),
    parts: [{ label: `${fmt(x.round)} × ${fmt(y.round)}`, value: r.prod }],
    hint: [{ hl: `${fmt(x.round)} × ${fmt(y.round)}` }, "·", `${signed(x.pct)} y ${signed(y.pct)}`],
    display: { parts: [fmt(x.n), { op: "×" }, fmt(y.n)], ask: "Bien cerca: a 1% o menos" },
  };
};

// ---------------------------------------------------------------- dividir por casi redondo

/** Lo que da el método: dividir por el redondo y mover el resultado al revés que el divisor. */
export function casi(a: number, x: Near) {
  const q = r2(a / x.round), fix = r2((Math.abs(x.pct) * q) / 100);
  return { q, fix, approx: r2(x.pct < 0 ? q + fix : q - fix), exact: r2(a / x.n) };
}

/** 4.500 ÷ 48 → 48 es 50 menos 4% · 4.500 ÷ 50 = 90 · al revés: +4% → 3,6 · 90 + 3,6 = 93,6 · = 93,75 */
export function casiSteps(a: number, x: Near): string[] {
  const r = casi(a, x), p = fmt(Math.abs(x.pct));
  return [
    nearLine(x), `${fmt(a)} ÷ ${fmt(x.round)} = ${fmt(r.q)}`, `al revés: ${x.pct < 0 ? "+" : "−"}${p}% → ${fmt(r.fix)}`,
    `${fmt(r.q)} ${x.pct < 0 ? "+" : "−"} ${fmt(r.fix)} = ${fmt(r.approx)}`, `= ${fmt(r.exact)}`,
  ];
}

/** hard = false: el divisor está bajo el redondo (48), el resultado sube · hard = true: está sobre el redondo (51), baja. */
export const casiRedondo: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const x = pick(rand, NEAR.filter((k) => (hard ? k.pct > 0 : k.pct < 0)));
  // el cociente redondo sale limpio: 2 cifras, a veces con un cero
  let q = 0;
  do q = int(rand, 2, 98) * pick(rand, [1, 1, 10]); while (q < 12 || q > 800);
  const a = q * x.round;
  return {
    a, b: x.n, op: "÷", answer: r2(a / x.n), tol: TOL_AJUSTE, approx: casi(a, x).approx, comma: true, steps: casiSteps(a, x),
    parts: [{ label: `${fmt(a)} ÷ ${fmt(x.round)}`, value: q }],
    hint: [{ hl: `÷ ${fmt(x.round)}` }, "·", `y ${x.pct < 0 ? "súbele" : "bájale"} ${fmt(Math.abs(x.pct))}%`],
    display: { parts: [fmt(a), { op: "÷" }, fmt(x.n)], ask: "Bien cerca: a 1% o menos" },
  };
};

// ---------------------------------------------------------------- entre dos cotas

/** Margen de las cotas: 10%. La regla de los ceros queda a 6,1% o menos de la raíz exacta. */
export const TOL_COTAS: Tol = { rel: 0.1 };

export interface Bound { c: number; z: number }
export const boundValue = (b: Bound) => b.c * 10 ** b.z;

/**
 * El medio en ceros (Weinstein): promedio de las cifras y promedio de los ceros. Si los ceros suman impar,
 * se saca uno, y el resultado va × 3 (la raíz de 10 es 3,16).
 */
export function middle(lo: Bound, hi: Bound) {
  const c = (lo.c + hi.c) / 2, sum = lo.z + hi.z, odd = sum % 2 === 1;
  const z = (odd ? sum - 1 : sum) / 2;
  const base = c * 10 ** z;
  return { c, sum, odd, z, base, approx: odd ? base * 3 : base, exact: Math.round(Math.sqrt(boundValue(lo) * boundValue(hi))) };
}

/** 2.000 y 400.000 → cifras: 2 y 4 → 3 · ceros: 3 y 5 → 4 · ≈ 30.000 · = 28.284 */
export function cotasSteps(lo: Bound, hi: Bound): string[] {
  const m = middle(lo, hi);
  const digits = lo.c === hi.c ? `cifras: ${lo.c} y ${hi.c} → ${lo.c}` : `cifras: ${lo.c} y ${hi.c} → ${fmt(m.c)}`;
  return m.odd
    ? [digits, `ceros: ${lo.z} y ${hi.z} suman ${m.sum}, impar`, `saca uno: ${m.sum - 1}, la mitad es ${m.z}`, `${fmt(m.base)} × 3 = ${fmt(m.approx)}`, `= ${fmt(m.exact)}`]
    : [digits, `ceros: ${lo.z} y ${hi.z} → ${m.z}`, `≈ ${fmt(m.approx)}`, `= ${fmt(m.exact)}`];
}

/** Pares de primeras cifras donde el promedio sirve: ninguna pasa del doble de la otra. */
const closeFigures = (a: number, b: number) => Math.max(a, b) <= 2 * Math.min(a, b);

/** hard = false: los ceros suman par · hard = true: suman impar (saca uno y × 3). */
export const cotas: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let c1 = 1, c2 = 1;
  do { c1 = int(rand, 1, 8); c2 = int(rand, 1, 8); } while (!closeFigures(c1, c2));
  const z = int(rand, 1, 4), gap = hard ? pick(rand, [1, 3]) : 2;
  const lo: Bound = { c: c1, z }, hi: Bound = { c: c2, z: z + gap };
  const m = middle(lo, hi);
  return {
    a: boundValue(lo), b: boundValue(hi), op: "→", answer: m.exact, tol: TOL_COTAS, approx: m.approx, steps: cotasSteps(lo, hi),
    hint: [{ hl: `ceros: ${lo.z} y ${hi.z}` }, "·", m.odd ? "impar: saca uno y × 3" : "la mitad"],
    display: { parts: [fmt(boundValue(lo)), { w: "y" }, fmt(boundValue(hi))], lead: "Seguro está entre", ask: "¿Tu mejor número?" },
  };
};

export const ESTIMAR_GENERATORS: Record<string, Generator> = {
  "est.dos-cifras-significativas": dos,
  "est.control-del-error": ajuste,
  "div.divisor-casi-redondo": casiRedondo,
  "est.medio-entre-dos-cotas": cotas,
};
