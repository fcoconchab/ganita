// Generadores de problemas por habilidad. Cada uno devuelve un problema nuevo
// con su respuesta, usando un generador aleatorio inyectable (para tests).
import { CHILE_GENERATORS } from "./chile";
import { FINANZAS_GENERATORS } from "./finanzas";
import { DECIDIR_GENERATORS } from "./decidir";
import { VALORAR_GENERATORS } from "./valorar";
import { GRANDES_GENERATORS } from "./grandes";
import { MEMORIA_GENERATORS } from "./memoria";
import { ESTIMAR_GENERATORS } from "./estimar";
import { VERIFICAR_GENERATORS } from "./verificar";
import { MAGICO_GENERATORS, type MagicBoard } from "./magico";
import { CUENTAS_GENERATORS } from "./cuentas";
import { CORTAS_GENERATORS } from "./cortas";
import { DIARIAS_GENERATORS } from "./diarias";
import { FORMA_GENERATORS } from "./forma";
import { ANCLAS_GENERATORS } from "./anclas";
import { fmt } from "./facts";

/** Parte de la ayuda de la práctica guiada: texto normal o destacado. */
export type HintPart = string | { hl: string };

/**
 * Operación del problema. "²" se muestra a²; "^" es a elevado a b (7³); "√" es la raíz b-ésima de a; las demás, a op b.
 * Un problema con `display` se muestra con ese enunciado (porcentajes, fracciones, magnitudes).
 */
export type Op = "×" | "²" | "^" | "√" | "+" | "−" | "÷" | "/" | "%" | "→";

/** Pieza del enunciado: número (string), operador, palabra, fracción apilada, salto de línea, raíz (índice y número), potencia (base y exponente) o la grilla del cuadrado mágico. */
export type PromptPart = string | { op: string } | { w: string } | { frac: [string, string] } | { br: true } | { rad: string; n: number } | { pow: [string, string] } | { board: MagicBoard };

export interface Display {
  parts: PromptPart[];
  /** pregunta corta bajo el enunciado: "¿Cuántos millones?" */
  ask?: string;
  /** unidad que acompaña la respuesta: "%", "millones" */
  unit?: string;
  /** contexto sobre el enunciado (Mundo real): "Arriendo", "Cena para 6" */
  lead?: string;
}

/**
 * Margen aceptado (Mundo real): `rel` es una fracción de la respuesta (0,01 = 1%), `abs` va en las unidades de la
 * respuesta (0,1 punto en tasas). Con margen no se corrige al llegar al largo: se responde con la tecla Listo.
 */
export interface Tol {
  rel?: number;
  abs?: number;
}

/** ¿`x` queda dentro del margen? Sin margen, tiene que ser exacto. */
export function withinTol(x: number, answer: number, tol?: Tol): boolean {
  if (!Number.isFinite(x)) return false;
  const lim = Math.max(tol?.rel ? Math.abs(answer) * tol.rel : 0, tol?.abs ?? 0);
  return Math.abs(x - answer) <= lim + 1e-9;
}

/**
 * Dígitos bien, ceros mal: `x` no es la respuesta, pero sí lo es corrida 1 a 6 lugares (x = respuesta × 10^k, k ≠ 0).
 * Con margen, se compara con el mismo margen relativo; sin margen, exacto.
 */
export function zerosOff(x: number, answer: number, tol?: Tol): boolean {
  if (!Number.isFinite(x) || x === 0 || answer === 0 || withinTol(x, answer, tol)) return false;
  const rel = tol?.rel ?? (tol?.abs ? tol.abs / Math.abs(answer) : 1e-9);
  for (let k = -6; k <= 6; k++) {
    if (k === 0) continue;
    const target = answer * 10 ** k;
    if (Math.abs(x - target) <= Math.abs(target) * rel + 1e-9) return true;
  }
  return false;
}

/** Cómo se dice el margen: "± 1%", "± 0,1 puntos" si la respuesta va en %, o solo "± 0,01". */
export const tolText = (tol: Tol, unit = "%") =>
  tol.rel ? `± ${String(tol.rel * 100).replace(".", ",")}%` : tol.abs ? `± ${String(tol.abs).replace(".", ",")}${unit === "%" ? (tol.abs === 1 ? " punto" : " puntos") : ""}` : "";

/** Margen vacío: la respuesta es exacta, pero se responde con Listo (no se corrige al llegar al largo, así no delata los ceros). */
export const EXACT: Tol = {};

/** Lo tecleado como número: "1456000" → 1456000 · "60,1" → 60.1 */
export const typedNumber = (s: string) => (s === "" ? NaN : Number(s.replace(",", ".")));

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
  /** parciales que se escriben antes del total (Pizarra que se borra, hito M) */
  parts?: Part[];
  /** margen aceptado (Mundo real): se responde con Listo y se muestra el exacto */
  tol?: Tol;
  /** adonde llega el método cuando no es el exacto (Estimar): los pasos lo muestran como resultado y el exacto va aparte */
  approx?: number;
  /** se responde con botones en vez del teclado (días de la semana, palabras): `answer` es la posición de la correcta */
  keys?: string[];
}

/** Un parcial de la Pizarra: "64 × 40" = 2.560. */
export interface Part {
  label: string;
  value: number;
}

/** Lo opcional de un problema que viaja a la pregunta: enunciado, coma, parciales y margen. */
export const problemExtras = (p: Problem) => ({
  ...(p.display ? { display: p.display } : {}),
  ...(p.comma ? { comma: true } : {}),
  ...(p.parts ? { parts: p.parts } : {}),
  ...(p.tol ? { tol: p.tol } : {}),
  ...(p.approx !== undefined && p.approx !== p.answer ? { approx: p.approx } : {}),
  ...(p.keys ? { keys: p.keys } : {}),
});

/** Lo que hay que teclear: sin puntos de miles, con coma decimal. 12.5 → "12,5". */
export const answerText = (n: number) => String(n).replace(".", ",");

/** Id estable de un problema (para no repetirlo y para el registro). ×: "72×11", como antes. */
export const problemId = (p: Pick<Problem, "a" | "b" | "op">) => (p.op === "²" ? `${p.a}²` : `${p.a}${p.op}${p.b}`);
// raíz: "300763√3" · potencia: "7^3"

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

// ---------------------------------------------------------------- tablas del 11 al 19 (Arsenal A2)

/** ¿Conviene partir desde 20? Solo con 18 y 19: lo que falta (2 o 1) hace regalada la cuenta de la tabla. */
export const fromTwenty = (t: number) => t >= 18;

/** 14 × 7 → 10 × 7 = 70 · 4 × 7 = 28 · 70 + 28 · = 98 · 19 × 7 → 20 × 7 = 140 · 1 × 7 = 7 · 140 − 7 · = 133 */
export function teensSteps(t: number, d: number): string[] {
  if (fromTwenty(t)) {
    const f = 20 - t;
    return [`20 × ${d} = ${20 * d}`, `${f} × ${d} = ${f * d}`, `${20 * d} − ${f * d}`, `= ${t * d}`];
  }
  const u = t - 10;
  return [`10 × ${d} = ${10 * d}`, `${u} × ${d} = ${u * d}`, `${10 * d} + ${u * d}`, `= ${t * d}`];
}

/** Parciales de la Pizarra: 14 × 7 → 10 × 7, 4 × 7 · 19 × 7 → 20 × 7, 1 × 7. */
export function teensParts(t: number, d: number): Part[] {
  const [base, k] = fromTwenty(t) ? [20, 20 - t] : [10, t - 10];
  return [{ label: `${base} × ${d}`, value: base * d }, { label: `${k} × ${d}`, value: k * d }];
}

/**
 * 11–19 × 2–9, los 72 hechos del Arsenal A2. hard = false: del 11 al 17, decena + unidades (14 × 7) ·
 * hard = true: 18 y 19, desde 20 (19 × 7). Sin `hard`, cualquiera de los 72 con la misma probabilidad.
 */
export const teens: Generator = (rand, opts = {}) => {
  const t = opts.hard === undefined ? int(rand, 11, 19) : opts.hard ? int(rand, 18, 19) : int(rand, 11, 17);
  const d = int(rand, 2, 9);
  const hint: HintPart[] = fromTwenty(t)
    ? [{ hl: `20 × ${d}` }, "−", `${20 - t} × ${d}`]
    : [{ hl: `10 × ${d}` }, "+", `${t - 10} × ${d}`];
  return { a: t, b: d, op: "×", answer: t * d, steps: teensSteps(t, d), hint, parts: teensParts(t, d) };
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

/** Parciales de la distributiva: 86 × 7 → 80 × 7, 6 × 7 · 64 × 42 → 64 × 40, 64 × 2. */
export function distParts(a: number, b: number): Part[] {
  if (b < 10) {
    const t = a - (a % 10), u = a % 10;
    return [{ label: `${t} × ${b}`, value: t * b }, { label: `${u} × ${b}`, value: u * b }];
  }
  const t = b - (b % 10), u = b % 10;
  return [{ label: `${a} × ${t}`, value: a * t }, { label: `${a} × ${u}`, value: a * u }];
}

/** hard = false: 2 cifras × 1 cifra (86 × 7) · hard = true: 2 × 2, partiendo el segundo (64 × 42). */
export const dist: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const a = draw(() => int(rand, 13, 98), (k) => k % 10 !== 0);
    const b = int(rand, 3, 9);
    const t = a - (a % 10);
    return { a, b, op: "×", answer: a * b, steps: distSteps(a, b), hint: [{ hl: `${t} × ${b}` }, "+", `${a % 10} × ${b}`], parts: distParts(a, b) };
  }
  const a = draw(() => int(rand, 13, 89), (k) => k % 10 !== 0 && k % 11 !== 0);
  const b = 10 * int(rand, 2, 5) + int(rand, 1, 3);
  const t = b - (b % 10);
  return { a, b, op: "×", answer: a * b, steps: distSteps(a, b), hint: [{ hl: `${a} × ${t}` }, "+", `${a} × ${b % 10}`], parts: distParts(a, b) };
};

// ---------------------------------------------------------------- base de casos: utilidades

/** Redondea a 2 decimales (evita 3 × 8,4 = 25,200000000000003). */
const r2 = (x: number) => Math.round(x * 100) / 100;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// ---------------------------------------------------------------- división corta y por factores

/** 1.794 ÷ 6 → 17 ÷ 6 → 2, sobran 5 · 59 ÷ 6 → 9, sobran 5 · 54 ÷ 6 → 9 · = 299 */
export function shortDivSteps(n: number, d: number): string[] {
  const s = String(n);
  const out: string[] = [];
  let cur = 0;
  let started = false;
  for (let i = 0; i < s.length; i++) {
    cur = cur * 10 + Number(s[i]);
    if (!started && cur < d && i < s.length - 1) continue;
    started = true;
    const q = Math.floor(cur / d), r = cur % d;
    out.push(`${cur} ÷ ${d} → ${q}${r ? `, ${r === 1 ? "sobra" : "sobran"} ${r}` : ""}`);
    cur = r;
  }
  out.push(`= ${fmt(n / d)}`);
  return out;
}

/**
 * Parciales de la división corta: el cociente que llevas después de cada paso, menos el último (que es el total).
 * 1.794 ÷ 6 → "17 ÷ 6" = 2 · "59 ÷ 6" = 29 · total 299.
 */
export function shortDivParts(n: number, d: number): Part[] {
  const s = String(n);
  const out: Part[] = [];
  let cur = 0, q = 0, started = false;
  for (let i = 0; i < s.length; i++) {
    cur = cur * 10 + Number(s[i]);
    if (!started && cur < d && i < s.length - 1) continue;
    started = true;
    q = q * 10 + Math.floor(cur / d);
    out.push({ label: `${cur} ÷ ${d}`, value: q });
    cur %= d;
  }
  return out.slice(0, -1);
}

/** Divisores de dos cifras que se parten en dos factores de una cifra (el par más parejo). */
export const FACTOR_DIVISORS: Record<number, [number, number]> = {
  12: [3, 4], 14: [2, 7], 15: [3, 5], 16: [4, 4], 18: [3, 6], 21: [3, 7], 24: [4, 6], 27: [3, 9], 28: [4, 7],
  32: [4, 8], 35: [5, 7], 36: [6, 6], 42: [6, 7], 45: [5, 9], 48: [6, 8], 49: [7, 7], 54: [6, 9], 56: [7, 8],
  63: [7, 9], 64: [8, 8], 72: [8, 9],
};

/** 784 ÷ 56 → 56 = 7 × 8 · 784 ÷ 7 = 112 · 112 ÷ 8 = 14 · = 14 */
export function factorDivSteps(n: number, d: number): string[] {
  const [f1, f2] = FACTOR_DIVISORS[d];
  const m = n / f1;
  return [`${d} = ${f1} × ${f2}`, `${fmt(n)} ÷ ${f1} = ${fmt(m)}`, `${fmt(m)} ÷ ${f2} = ${fmt(m / f2)}`, `= ${fmt(n / d)}`];
}

/** hard = false: 4 cifras ÷ 1 cifra, con restos que arrastrar · hard = true: ÷ 2 cifras por factores. */
export const div: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const d = int(rand, 3, 9);
    const q = draw(() => int(rand, 112, 999), (k) => k % 10 !== 0 && shortDivSteps(k * d, d).some((s) => s.includes("sobra")) && k * d >= 1000);
    const n = q * d;
    const first = shortDivSteps(n, d)[0].split(" →")[0];
    return { a: n, b: d, op: "÷", answer: q, steps: shortDivSteps(n, d), hint: [{ hl: first }, "·", "arrastra lo que sobra"], parts: shortDivParts(n, d) };
  }
  const ds = Object.keys(FACTOR_DIVISORS).map(Number);
  const d = pick(rand, ds);
  const q = draw(() => int(rand, 12, 39), (k) => k % 10 !== 0);
  const [f1, f2] = FACTOR_DIVISORS[d];
  return { a: q * d, b: d, op: "÷", answer: q, steps: factorDivSteps(q * d, d), hint: [{ hl: `÷ ${f1}` }, "y después", { hl: `÷ ${f2}` }], parts: [{ label: `${fmt(q * d)} ÷ ${f1}`, value: (q * d) / f1 }] };
};

// ---------------------------------------------------------------- fracción ↔ %

/** Fracciones del truco (exactas) y de la regla (llevar a 100, o un decimal). */
export const FRAC_EASY = [2, 4, 5, 8, 10, 20];
export const FRAC_HARD = [25, 50, 3, 6, 7, 9, 12];
/** Anclas que no son exactas: 1/d en %, con dos decimales y puntos suspensivos. */
const ANCHOR: Record<number, string> = { 3: "33,33…", 6: "16,67…", 7: "14,29…", 9: "11,11…", 12: "8,33…" };

/** n/d en %, a un decimal (redondeo normal): 2/3 → 66,7 · 1/8 → 12,5 */
export const fracPct = (n: number, d: number) => Math.round((n * 1000) / d) / 10;

export const fracValid = (n: number, d: number) => n >= 1 && n < d && gcd(n, d) === 1 && (d !== 7 || n <= 3);

export function fracSteps(n: number, d: number): string[] {
  const ans = fmt(fracPct(n, d));
  if (100 % d === 0) {
    const k = 100 / d;
    return [`× ${k} arriba y abajo: ${n * k}/100`, `= ${ans}%`];
  }
  if (d === 8) return n === 1 ? ["1/8 = 12,5%", `= ${ans}%`] : ["1/8 = 12,5%", `${n} × 12,5 = ${ans}`, `= ${ans}%`];
  // n = d − 1 (5/6, 11/12): lo que falta para 100 es más corto y no arrastra error de redondeo
  if (n === 1) return [`1/${d} = ${ANCHOR[d]}%`, `= ${ans}%`];
  if (n === d - 1) return [`1/${d} = ${ANCHOR[d]}%`, `100 − ${ANCHOR[d]} ≈ ${ans}`, `= ${ans}%`];
  return [`1/${d} = ${ANCHOR[d]}%`, `${n} × ${ANCHOR[d]} ≈ ${ans}`, `= ${ans}%`];
}

/** hard = false: medios, cuartos, quintos, octavos, décimos y veinteavos · hard = true: 25 y 50 avos, tercios, sextos, séptimos, novenos, doceavos. */
export const frac: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const d = pick(rand, hard ? FRAC_HARD : FRAC_EASY);
  const n = draw(() => int(rand, 1, d - 1), (k) => fracValid(k, d));
  const hint: HintPart[] = 100 % d === 0
    ? [{ hl: `× ${100 / d}` }, "arriba y abajo"]
    : [{ hl: d === 8 ? "1/8 = 12,5%" : `1/${d} = ${ANCHOR[d]}%` }, ...(n === 1 ? [] : n === d - 1 && d !== 8 ? ["·", "100 menos eso"] : ["·", `× ${n}`])];
  return {
    a: n, b: d, op: "/", answer: fracPct(n, d), comma: true, steps: fracSteps(n, d), hint,
    display: { parts: [{ frac: [String(n), String(d)] }], ask: "En %, con un decimal si hace falta", unit: "%" },
  };
};

// ---------------------------------------------------------------- bloques de 10%, 5% y 1%

/** 15% de 84 → 10% de 84 = 8,4 · 5% = mitad de 8,4 = 4,2 · 8,4 + 4,2 · = 12,6 */
export function pctSteps(p: number, n: number): string[] {
  const t = r2(n / 10), tens = Math.floor(p / 10), u = p % 10;
  const out = [`10% de ${fmt(n)} = ${fmt(t)}`];
  if (u === 5) {
    if (tens > 1) out.push(`${tens} × ${fmt(t)} = ${fmt(r2(tens * t))}`);
    out.push(`5% = mitad de ${fmt(t)} = ${fmt(r2(t / 2))}`);
    if (tens > 0) out.push(`${fmt(r2(tens * t))} + ${fmt(r2(t / 2))}`);
  } else if (u === 0) {
    out.push(`${tens} × ${fmt(t)}`);
  } else {
    const o = r2(n / 100);
    out.push(`1% de ${fmt(n)} = ${fmt(o)}`);
    out.push(tens === 1 ? `${fmt(t)} + ${u} × ${fmt(o)}` : `${tens} × ${fmt(t)} + ${u} × ${fmt(o)}`);
  }
  out.push(`= ${fmt((p * n) / 100)}`);
  return out;
}

/** hard = false: múltiplos de 5% sobre un número par · hard = true: 10% y 1% (12%, 34%) sobre decenas. */
export const pct: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let p: number, n: number;
  if (!hard) {
    p = pick(rand, [5, 15, 20, 25, 30, 35, 45]);
    n = draw(() => 2 * int(rand, 12, 240), (k) => k % 10 !== 0);
  } else {
    // regla del 3b·2: sobre 50%, el total menos el complemento (80% de 330 = 330 − 66)
    if (rand() < 0.3) {
      const q = pick(rand, [5, 10, 15, 20, 25, 30, 40]);
      const m = 10 * int(rand, 3, 90);
      return pctHigh(100 - q, m);
    }
    p = 10 * int(rand, 1, 4) + int(rand, 1, 4);
    n = 10 * int(rand, 3, 90);
  }
  const t = r2(n / 10);
  const hint: HintPart[] = hard
    ? [{ hl: `10% = ${fmt(t)}` }, "·", { hl: `1% = ${fmt(r2(n / 100))}` }]
    : p % 10 === 5 ? [{ hl: `10% = ${fmt(t)}` }, "·", "5% es la mitad"] : [{ hl: `10% = ${fmt(t)}` }];
  return {
    a: p, b: n, op: "%", answer: (p * n) / 100, comma: true, steps: pctSteps(p, n), hint,
    display: { parts: [`${p}%`, { w: "de" }, fmt(n)] },
  };
};

/** 80% de 330 → 100% − 80% = 20% · 20% de 330 = 66 · 330 − 66 · = 264 */
export function pctHighSteps(p: number, n: number): string[] {
  const q = 100 - p, c = r2((q * n) / 100);
  return [`100% − ${p}% = ${q}%`, `${q}% de ${fmt(n)} = ${fmt(c)}`, `${fmt(n)} − ${fmt(c)}`, `= ${fmt(r2((p * n) / 100))}`];
}

const pctHigh = (p: number, n: number): Problem => ({
  a: p, b: n, op: "%", answer: r2((p * n) / 100), comma: true, steps: pctHighSteps(p, n),
  hint: [{ hl: `${fmt(n)} − ${100 - p}%` }],
  display: { parts: [`${p}%`, { w: "de" }, fmt(n)] },
});

// ---------------------------------------------------------------- variación porcentual

export const VAR_BASES = [20, 25, 40, 50, 60, 75, 80, 120, 125, 150, 160, 200, 240, 250, 300, 400, 500, 800];
export const VAR_PCTS = [5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 75];

/** De 80 a 92 → cambio: 92 − 80 = 12 · 12 ÷ 80 = 0,15 · = 15% */
export function varSteps(from: number, to: number): string[] {
  const c = Math.abs(to - from);
  const change = to > from ? `cambio: ${fmt(to)} − ${fmt(from)} = ${fmt(c)}` : `cambio: ${fmt(from)} − ${fmt(to)} = ${fmt(c)}`;
  const ratio = Math.round((c / from) * 10000) / 10000;
  return [change, `${fmt(c)} ÷ ${fmt(from)} = ${fmt(ratio)}`, `= ${fmt(Math.round(ratio * 1000) / 10)}%`];
}

/** hard = false: subidas · hard = true: bajadas (siempre sobre el valor de partida). */
/** Base redonda (3b·2): primero cuánto vale 1%. De 300 a 336 → 1% de 300 = 3 · 36 ÷ 3 = 12 · = 12% */
export function varOneSteps(from: number, to: number): string[] {
  const c = Math.abs(to - from), one = from / 100;
  const change = to > from ? `cambio: ${fmt(to)} − ${fmt(from)} = ${fmt(c)}` : `cambio: ${fmt(from)} − ${fmt(to)} = ${fmt(c)}`;
  return [change, `1% de ${fmt(from)} = ${fmt(one)}`, `${fmt(c)} ÷ ${fmt(one)} = ${fmt(c / one)}`, `= ${fmt(c / one)}%`];
}

export const VAR_ROUND_BASES = [200, 300, 400, 600, 700, 800];
export const VAR_ROUND_PCTS = [3, 6, 7, 8, 9, 11, 12, 13, 14, 16, 18];

/** Puntos vs % (3b·3): margen de 20% a 25% → 25 − 20 = 5 puntos · 5 ÷ 20 = 0,25 · = 25% */
export function ppSteps(from: number, to: number): string[] {
  const d = to - from, ratio = Math.round((d / from) * 10000) / 10000;
  return [`${fmt(to)} − ${fmt(from)} = ${fmt(d)} puntos`, `${fmt(d)} ÷ ${fmt(from)} = ${fmt(ratio)}`, `= ${fmt(Math.round(ratio * 1000) / 10)}%`];
}

/** Pares de % (desde, hasta) en que el cambio relativo queda con a lo más un decimal. */
export const PP_PAIRS: [number, number][] = [[20, 25], [10, 12], [40, 50], [25, 30], [15, 18], [30, 33], [50, 60], [8, 10], [12, 15], [20, 22], [40, 42], [5, 6], [16, 20], [60, 75]];

export const variation: Generator = (rand, opts = {}) => {
  const up = !(opts.hard ?? rand() < 0.5);
  if (up && rand() < 0.2) {
    const [from, to] = pick(rand, PP_PAIRS);
    const lead = pick(rand, ["Margen", "Tasa de interés", "Participación de mercado", "Tasa de desempleo", "Clientes que se van"]);
    return {
      a: from, b: to, op: "→", answer: Math.round(((to - from) / from) * 1000) / 10, comma: true, steps: ppSteps(from, to),
      hint: [{ hl: `${to - from} puntos` }, "·", `÷ ${from}`],
      display: { parts: [`${from}%`, { op: "→" }, `${to}%`], ask: "¿Cuánto sube, en % (no en puntos)?", unit: "%", lead: `${lead}: puntos o %` },
    };
  }
  if (up && rand() < 0.3) {
    const from = pick(rand, VAR_ROUND_BASES), p = pick(rand, VAR_ROUND_PCTS), to = from + (from * p) / 100;
    return {
      a: from, b: to, op: "→", answer: p, comma: true, steps: varOneSteps(from, to), hint: [{ hl: `1% de ${fmt(from)} = ${fmt(from / 100)}` }],
      display: { parts: [{ w: "de" }, fmt(from), { op: "→" }, fmt(to)], ask: "¿Cuánto sube, en %?", unit: "%" },
    };
  }
  let from = 0, p = 0;
  for (let k = 0; k < 200; k++) {
    from = pick(rand, VAR_BASES);
    p = pick(rand, VAR_PCTS);
    if (Number.isInteger((from * p) / 100) && (up || p <= 75)) break;
  }
  const c = (from * p) / 100;
  const to = up ? from + c : from - c;
  return {
    a: from, b: to, op: "→", answer: p, comma: true, steps: varSteps(from, to), hint: [{ hl: `${fmt(c)} ÷ ${fmt(from)}` }],
    display: { parts: [{ w: "de" }, fmt(from), { op: "→" }, fmt(to)], ask: up ? "¿Cuánto sube, en %?" : "¿Cuánto baja, en %?", unit: "%" },
  };
};

// ---------------------------------------------------------------- ceros y magnitudes

export const MAG_M = [1.2, 1.5, 2, 2.5, 3, 3.2, 4, 4.5, 6, 8, 12, 25];
export const MAG_K = [20, 30, 40, 50, 300, 400, 1500, 2000, 2500, 4500];
export const MAG_Q = [5, 8, 12, 15, 20, 25, 40, 50, 120, 250, 500, 5000];
export const MAG_D = [2, 2.5, 3.6, 4, 8, 12, 20];
export const MAG_BILLION = [1.5, 2, 2.5, 3, 4.5, 12, 40];
export const MAG_BILLON = [1, 1.5, 2, 3, 4.2];

/** 3,2 millones × 4.500 → 3,2 × 4,5 = 14,4 · millones × mil = mil millones · 14,4 mil millones · = 14.400 millones */
export function magMulSteps(m: number, k: number): string[] {
  const ans = r2(m * k);
  if (k >= 1000) {
    const kk = r2(k / 1000), mm = r2(m * kk);
    return [`${fmt(m)} × ${fmt(kk)} = ${fmt(mm)}`, "millones × mil = mil millones", `${fmt(mm)} mil millones`, `= ${fmt(ans)} millones`];
  }
  return [`${fmt(m)} × ${fmt(k)} = ${fmt(ans)}`, `= ${fmt(ans)} millones`];
}

export function magDivSteps(a: number, d: number): string[] {
  const q = r2(a / d);
  return [`${fmt(a)} ÷ ${fmt(d)} = ${fmt(q)}`, "millones ÷ millones: se cancelan", `= ${fmt(q)}`];
}

/** hard = false: millones × un número · hard = true: dividir magnitudes, billion (inglés) o billones (español) a millones. */
/** 5,6 × 3,8 → 56 × 38 = 2.128 · 2 decimales: corre la coma 2 lugares · = 21,28 */
export function decimalSteps(a: number, b: number): string[] {
  const A = Math.round(a * 10), B = Math.round(b * 10);
  return [`${A} × ${B} = ${fmt(A * B)}`, "2 decimales: corre la coma 2 lugares", `= ${fmt(r2(a * b))}`];
}

/** Anualizar (3b·3): ×52 = ×50 + ×2 y ×365 = ×400 − ×35. */
export function annualSteps(x: number, per: 52 | 365): string[] {
  if (per === 52) return ["×52 = ×50 + ×2", `${fmt(x)} × 50 = ${fmt(x * 50)}`, `${fmt(x)} × 2 = ${fmt(x * 2)}`, `${fmt(x * 50)} + ${fmt(x * 2)} = ${fmt(x * 52)}`, `= ${fmt(x * 52)}`];
  return ["×365 = ×400 − ×35", `${fmt(x)} × 400 = ${fmt(x * 400)}`, `${fmt(x)} × 35 = ${fmt(x * 35)}`, `${fmt(x * 400)} − ${fmt(x * 35)} = ${fmt(x * 365)}`, `= ${fmt(x * 365)}`];
}
export const ANNUAL_WEEK = [1500, 2000, 2500, 3000, 3500, 4000, 4500, 6000, 8000, 12000, 15000];
export const ANNUAL_DAY = [4000, 6000, 8000, 12000, 15000, 20000, 25000];

export const mag: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard && rand() < 0.3) {
    const per = rand() < 0.5 ? 52 : 365;
    const x = pick(rand, per === 52 ? ANNUAL_WEEK : ANNUAL_DAY);
    return {
      a: x, b: per, op: "×", answer: x * per, steps: annualSteps(x, per),
      hint: [{ hl: per === 52 ? "×50 + ×2" : "×400 − ×35" }],
      display: { parts: [`$${fmt(x)}`, { w: per === 52 ? "a la semana" : "al día" }], ask: "¿Cuánto al año?", lead: per === 52 ? "Anualizar · 52 semanas" : "Anualizar · 365 días" },
    };
  }
  if (!hard) {
    const m = pick(rand, MAG_M), k = pick(rand, MAG_K);
    return {
      a: Math.round(m * 1e6), b: k, op: "×", answer: r2(m * k), steps: magMulSteps(m, k),
      hint: k >= 1000 ? [{ hl: `${fmt(m)} × ${fmt(r2(k / 1000))}` }, "·", "y los ceros aparte"] : [{ hl: `${fmt(m)} × ${fmt(k)}` }, "·", "en millones"],
      display: { parts: [fmt(m), { w: "millones" }, { br: true }, { op: "×" }, fmt(k)], ask: "¿Cuántos millones?", unit: "millones" },
    };
  }
  const kind = rand();
  if (kind < 0.25) {
    // regla del 3b·2: decimales como enteros y correr la coma
    const a = draw(() => int(rand, 12, 98), (k) => k % 10 !== 0) / 10;
    const b = draw(() => int(rand, 12, 98), (k) => k % 10 !== 0) / 10;
    return {
      a, b, op: "×", answer: r2(a * b), comma: true, steps: decimalSteps(a, b),
      hint: [{ hl: `${Math.round(a * 10)} × ${Math.round(b * 10)}` }, "·", "y 2 decimales"],
      display: { parts: [fmt(a), { op: "×" }, fmt(b)], ask: "¿Cuánto da?" },
    };
  }
  if (kind < 0.6) {
    const d = pick(rand, MAG_D), q = pick(rand, MAG_Q), a = r2(q * d);
    return {
      a: Math.round(a * 1e6), b: Math.round(d * 1e6), op: "÷", answer: q, steps: magDivSteps(a, d), hint: [{ hl: `${fmt(a)} ÷ ${fmt(d)}` }, "·", "los millones se cancelan"],
      display: { parts: [fmt(a), { w: "millones" }, { br: true }, { op: "÷" }, fmt(d), { w: "millones" }], ask: "¿Cuánto da?" },
    };
  }
  if (kind < 0.8) {
    const x = pick(rand, MAG_BILLION);
    return {
      a: Math.round(x * 1e9), b: 1e6, op: "÷", answer: r2(x * 1000),
      steps: ["1 billion = mil millones = 1.000 millones", `${fmt(x)} × 1.000 = ${fmt(r2(x * 1000))}`, `= ${fmt(r2(x * 1000))} millones`],
      hint: [{ hl: "billion = mil millones" }],
      display: { parts: [{ w: "US$" }, fmt(x), { w: "billion" }], ask: "¿Cuántos millones de dólares?", unit: "millones" },
    };
  }
  const x = pick(rand, MAG_BILLON);
  return {
    a: Math.round(x * 1e12), b: 1e6, op: "÷", answer: r2(x * 1e6),
    steps: ["1 billón = un millón de millones", `${fmt(x)} × 1.000.000 = ${fmt(r2(x * 1e6))}`, `= ${fmt(r2(x * 1e6))} millones`],
    hint: [{ hl: "billón = millón de millones" }],
    display: { parts: [fmt(x), { w: x === 1 ? "billón" : "billones" }], ask: "¿Cuántos millones?", unit: "millones" },
  };
};

// ---------------------------------------------------------------- raíces de potencias perfectas (shows)

/** Cubos y quintas del 0 al 9: las anclas de los shows. */
export const CUBES = [0, 1, 8, 27, 64, 125, 216, 343, 512, 729];
export const FIFTHS = [0, 1, 32, 243, 1024, 3125, 7776, 16807, 32768, 59049];

/** Última cifra de la raíz según la última del cubo: solo se cruzan 2↔8 y 3↔7. */
export const CUBE_ROOT_END = [0, 1, 8, 7, 4, 5, 6, 3, 2, 9];

/**
 * Raíz de una potencia perfecta de 2 cifras, como se hace de cabeza:
 * la última cifra sale de la terminación; la primera, de tapar 3 (cubo) o 5 (quinta) cifras
 * y ubicar lo que queda entre dos potencias.
 */
export function rootParts(n: number, e: 3 | 5) {
  const table = e === 3 ? CUBES : FIFTHS;
  const end = n % 10;
  const unit = e === 3 ? CUBE_ROOT_END[end] : end;
  const lead = Math.floor(n / 10 ** e);
  let tens = 0;
  while (tens < 9 && table[tens + 1] <= lead) tens++;
  return { end, unit, lead, tens, lo: table[tens], hi: tens < 9 ? table[tens + 1] : 10 ** e, root: tens * 10 + unit };
}

export function rootSteps(n: number, e: 3 | 5): string[] {
  const r = rootParts(n, e);
  const out = [`termina en ${r.end} → ${r.unit}`];
  if (e === 5) out.push(`tapa 5 cifras: queda ${fmt(r.lead)}`);
  else out.push(`tapa 3 cifras: queda ${fmt(r.lead)}`);
  out.push(`${fmt(r.lead)} entre ${fmt(r.lo)} y ${fmt(r.hi)} → ${r.tens}`, `= ${r.root}`);
  return out;
}

function rootProblem(root: number, e: 3 | 5): Problem {
  const n = root ** e;
  const r = rootParts(n, e);
  return {
    a: n, b: e, op: "√", answer: root, steps: rootSteps(n, e),
    hint: [{ hl: `termina en ${r.end}` }, "·", `${fmt(r.lead)} entre ${fmt(r.lo)} y ${fmt(r.hi)}`],
    display: { parts: [{ rad: fmt(n), n: e }] },
  };
}

/** hard = false: cubos de 6 cifras (raíz 47 a 99) · hard = true: de 4 y 5 cifras (raíz 11 a 46). Nunca raíces terminadas en 0. */
export const cubeRoot: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.35;
  const root = draw(() => (hard ? int(rand, 11, 46) : int(rand, 47, 99)), (k) => k % 10 !== 0);
  return rootProblem(root, 3);
};

/** hard = false: raíz 11 a 49 (quintas chicas) · hard = true: 51 a 99 (3.125 en adelante). Nunca terminadas en 0. */
export const fifthRoot: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const root = draw(() => (hard ? int(rand, 51, 99) : int(rand, 11, 49)), (k) => k % 10 !== 0);
  return rootProblem(root, 5);
};

// ---------------------------------------------------------------- base cercana (Nikhilam)

/**
 * Base 100: cada número se mira por su distancia a 100 (97 → −3, 104 → +4).
 * Izquierda = un número más la distancia del otro (en cruz); derecha = producto de las distancias, con 2 cifras.
 * Rango: los dos bajo 100 (91 a 99) o los dos sobre 100 (101 a 109), así la derecha nunca pasa de 81.
 */
export function nikhilamParts(a: number, b: number) {
  const da = a - 100, db = b - 100;
  const left = a + db; // = b + da
  const right = da * db; // siempre positivo: los dos del mismo lado
  return { da, db, left, right, answer: left * 100 + right };
}

export const nikhilamValid = (a: number, b: number) =>
  (a >= 91 && a <= 99 && b >= 91 && b <= 99) || (a >= 101 && a <= 109 && b >= 101 && b <= 109);

/** 97 × 96 → faltan 3 y 4 para 100 · 97 − 4 = 93 · 3 × 4 = 12 · 93 | 12 · = 9.312 */
export function nikhilamSteps(a: number, b: number): string[] {
  const { da, db, left, right } = nikhilamParts(a, b);
  const under = da < 0;
  const x = Math.abs(da), y = Math.abs(db);
  return [
    under ? `faltan ${x} y ${y} para 100` : `sobran ${x} y ${y} sobre 100`,
    under ? `${a} − ${y} = ${left}` : `${fmt(a)} + ${y} = ${fmt(left)}`,
    `${x} × ${y} = ${pad2(right)}`,
    `${fmt(left)} | ${pad2(right)}`,
    `= ${fmt(left * 100 + right)}`,
  ];
}

/** hard = false: los dos entre 91 y 99 · hard = true: los dos entre 101 y 109. Nunca 100. */
export const nikhilam: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const lo = hard ? 101 : 91, hi = hard ? 109 : 99;
  const a = int(rand, lo, hi);
  const b = draw(() => int(rand, lo, hi), (k) => k !== a || rand() < 0.1);
  const { da, db } = nikhilamParts(a, b);
  const sign = hard ? "+" : "−";
  return {
    a, b, op: "×", answer: a * b, steps: nikhilamSteps(a, b),
    hint: [{ hl: `${a} ${sign} ${Math.abs(db)}` }, "|", `${Math.abs(da)} × ${Math.abs(db)}`],
  };
};

// ---------------------------------------------------------------- diferencia de cuadrados

/** Dos números a la misma distancia d de un centro c: (c − d)(c + d) = c² − d². */
export function diffSquaresParts(a: number, b: number) {
  const c = (a + b) / 2, d = Math.abs(a - b) / 2;
  return { c, d, c2: c * c, d2: d * d, answer: c * c - d * d };
}

/** 47 × 53 → centro 50, distancia 3 · 50² = 2.500 · 3² = 9 · 2.500 − 9 · = 2.491 */
export function diffSquaresSteps(a: number, b: number): string[] {
  const { c, d, c2, d2 } = diffSquaresParts(a, b);
  return [`centro ${c}, distancia ${d}`, `${c}² = ${fmt(c2)}`, `${d}² = ${d2}`, `${fmt(c2)} − ${d2}`, `= ${fmt(c2 - d2)}`];
}

/** Centros del truco (redondos) y de la regla (terminados en 5, con distancia 1 a 4; y 100). */
export const DSQ_EASY = [20, 30, 40, 50, 60, 70, 80, 90];
export const DSQ_FIVE = [15, 25, 35, 45, 55, 65, 75, 85, 95];

/** hard = false: centro 20 a 90, distancia 1 a 9 · hard = true: centro terminado en 5 (distancia 1 a 4) o centro 100 (1 a 9). */
export const diffSquares: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let c: number, d: number;
  if (!hard) { c = pick(rand, DSQ_EASY); d = int(rand, 1, 9); }
  else if (rand() < 0.7) { c = pick(rand, DSQ_FIVE); d = int(rand, 1, 4); }
  else { c = 100; d = int(rand, 1, 9); }
  const [a, b] = rand() < 0.5 ? [c - d, c + d] : [c + d, c - d];
  return {
    a, b, op: "×", answer: a * b, steps: diffSquaresSteps(a, b),
    hint: [{ hl: `${c}² − ${d}²` }, "·", `centro ${c}`],
  };
};

// ---------------------------------------------------------------- decir y soltar (hito M)

/** Piezas de n × d de izquierda a derecha (sin las cifras 0): 347 × 6 → 300 × 6, 40 × 6, 7 × 6. */
export function soltarPieces(n: number, d: number) {
  const s = String(n);
  const out: { label: string; value: number; total: number }[] = [];
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = Number(s[i]) * 10 ** (s.length - 1 - i);
    if (!v) continue;
    total += v * d;
    out.push({ label: `${fmt(v)} × ${d}`, value: v * d, total });
  }
  return out;
}

/** 347 × 6 → 300 × 6 = 1.800 · 40 × 6 = 240 → 2.040 · 7 × 6 = 42 → 2.082 · = 2.082 */
export function soltarSteps(n: number, d: number): string[] {
  const ps = soltarPieces(n, d);
  return [
    ...ps.map((p, k) => (k === 0 ? `${p.label} = ${fmt(p.value)}` : `${p.label} = ${fmt(p.value)} → ${fmt(p.total)}`)),
    `= ${fmt(n * d)}`,
  ];
}

/** Parciales de la Pizarra: el total que llevas (sin el último, que es la respuesta). */
export const soltarParts = (n: number, d: number): Part[] =>
  soltarPieces(n, d).slice(0, -1).map((p, k) => ({ label: k === 0 ? p.label : `+ ${p.label}`, value: p.total }));

const noZeros = (k: number) => !String(k).includes("0");

/** hard = false: 3 cifras × 1 cifra (347 × 6) · hard = true: 4 cifras × 1 cifra (2.347 × 6). Sin ceros, multiplicador 3 a 9. */
export const soltar: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const n = draw(() => (hard ? int(rand, 1111, 9999) : int(rand, 111, 999)), (k) => noZeros(k) && k % 111 !== 0);
  const d = int(rand, 3, 9);
  const first = soltarPieces(n, d)[0];
  return {
    a: n, b: d, op: "×", answer: n * d, steps: soltarSteps(n, d), parts: soltarParts(n, d),
    hint: [{ hl: `${first.label} = ${fmt(first.value)}` }, "·", "suma y suelta"],
  };
};

// ---------------------------------------------------------------- bloques de 3 cifras (hito M)

/** Un número dicho por bloques: 12 millones, 40 mil, 5. Bloques en 0 se omiten. */
export interface Blocks {
  m: number; // millones (0 a 999)
  k: number; // miles (0 a 999)
  u: number; // unidades (0 a 999)
}

export const blocksValue = (b: Blocks) => b.m * 1_000_000 + b.k * 1000 + b.u;

/** Cómo se dice: ["12", millones, "40", mil, "5"]. */
export function blocksWords(b: Blocks): PromptPart[] {
  const out: PromptPart[] = [];
  if (b.m) out.push(String(b.m), { w: b.m === 1 ? "millón" : "millones" });
  if (b.k) out.push(String(b.k), { w: "mil" });
  if (b.u) out.push(String(b.u));
  return out;
}

/** El texto plano: "12 millones 40 mil 5". */
export const blocksText = (b: Blocks) => blocksWords(b).map((p) => (typeof p === "string" ? p : "w" in p ? p.w : "")).join(" ");

const pad3 = (n: number) => String(n).padStart(3, "0");

/** 12 millones 40 mil 5 → 12 | ___ | ___ · 40 mil: 3 cifras → 040 · 5 → 005 · 12 | 040 | 005 · = 12.040.005 */
export function blocksSteps(b: Blocks): string[] {
  const out: string[] = [];
  const top = b.m ? "m" : "k";
  if (b.m) out.push(`${b.m} ${b.m === 1 ? "millón" : "millones"} → ${b.m} | ··· | ···`);
  if (b.k || top === "m") {
    const pk = top === "m" ? pad3(b.k) : String(b.k);
    out.push(b.k ? (pk !== String(b.k) ? `${b.k} mil → ${pk}: cada bloque lleva 3 cifras` : `${b.k} mil → ${pk}`) : "sin miles → 000");
  }
  const pu = pad3(b.u);
  out.push(b.u ? (pu !== String(b.u) ? `${b.u} → ${pu}` : `${b.u} → ${pu}`) : "sin unidades → 000");
  const blocks = b.m ? [String(b.m), pad3(b.k), pu] : [String(b.k), pu];
  out.push(blocks.join(" | "), `= ${fmt(blocksValue(b))}`);
  return out;
}

/** El bloque tiene ceros a la izquierda (40 → 040): la trampa de la regla. */
const tricky = (b: Blocks) => (b.m > 0 && b.k > 0 && b.k < 100) || (b.u > 0 && b.u < 100);

/**
 * hard = false: millones y mil, con miles de 3 cifras (4 millones 380 mil) o miles y unidades de 3 cifras (305 mil 250).
 * hard = true: algún bloque con ceros adentro (12 millones 40 mil 5 · 7 millones 5 mil · 640 mil 8).
 */
export const bloques: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let b: Blocks;
  if (!hard) {
    b = rand() < 0.65
      ? { m: int(rand, 1, 99), k: draw(() => int(rand, 100, 999), (x) => x % 10 !== 0), u: 0 }
      : { m: 0, k: int(rand, 101, 999), u: draw(() => int(rand, 100, 999), (x) => x % 10 !== 0) };
  } else {
    const r = rand();
    if (r < 0.45) b = { m: int(rand, 1, 99), k: int(rand, 1, 99), u: int(rand, 1, 99) };
    else if (r < 0.75) b = { m: int(rand, 1, 999), k: int(rand, 1, 99), u: 0 };
    else b = { m: 0, k: int(rand, 101, 999), u: int(rand, 1, 99) };
  }
  return {
    a: blocksValue(b), b: 0, op: "→", answer: blocksValue(b), steps: blocksSteps(b),
    hint: hard ? [{ hl: "3 cifras por bloque" }, "·", "rellena con ceros"] : [{ hl: "un bloque por palabra" }],
    display: { parts: blocksWords(b), ask: "En cifras" },
  };
};

export const isTrickyBlocks = tricky;

export const GENERATORS: Record<string, Generator> = {
  "rai.raiz-cubica-de-un-cubo-perfecto": cubeRoot,
  "rai.raiz-quinta-de-una-potencia-perfecta": fifthRoot,
  "div.division-corta-de-izquierda-a-derecha": div,
  "div.fraccion-decimal": frac,
  "fin.bloques-de-10-5-y-1": pct,
  "fin.variacion-porcentual": variation,
  "mag.mantisa-y-potencia-por-separado": mag,
  "sum.compensacion": comp,
  "sum.complemento-todos-de-9-el-ultimo-de-10": complement,
  "mul.distributiva-de-izquierda-a-derecha": dist,
  "mul.base-cercana-nikhilam": nikhilam,
  "mul.diferencia-de-cuadrados": diffSquares,
  "mul.x11-y-x101": x11,
  "fun.tablas-del-11-al-19": teens,
  "mul.x5-x25-x125": x5,
  "mul.x9-x99-x999": x9,
  "pot.cuadrados-terminados-en-5": sq5,
  "mem.decir-los-parciales-en-voz-alta": soltar,
  "mem.bloques-de-3-digitos": bloques,
  ...CHILE_GENERATORS,
  ...DECIDIR_GENERATORS,
  ...VALORAR_GENERATORS,
  ...FINANZAS_GENERATORS,
  ...GRANDES_GENERATORS,
  ...MEMORIA_GENERATORS,
  ...ESTIMAR_GENERATORS,
  ...VERIFICAR_GENERATORS,
  ...MAGICO_GENERATORS,
  ...CUENTAS_GENERATORS,
  ...CORTAS_GENERATORS,
  ...DIARIAS_GENERATORS,
  ...FORMA_GENERATORS,
  ...ANCLAS_GENERATORS,
};
