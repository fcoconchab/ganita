// Anclas y crecimiento (hito C·5): ×12 y ×75, recíprocos hasta 1/20, potencias de 2, 2¹⁰ ≈ 10³, interpolación,
// crecimiento compuesto por parejas y UF a dólares.
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/anclas.test.ts.
import { fmt } from "./facts";
import type { Generator, Problem, Tol } from "./generators";
import { currentRates, ufInDollars } from "./indicadores";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
/** "=" si `shown` es exacto, "≈" si está redondeado. */
const eq = (exact: number, shown: number) => (Math.abs(exact - shown) < 1e-9 ? "=" : "≈");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Repite hasta que `ok` (máximo 2.000 intentos; siempre hay casos válidos). */
function until<T>(make: () => T, ok: (x: T) => boolean): T {
  let x = make();
  for (let i = 0; i < 2000 && !ok(x); i++) x = make();
  return x;
}

// ---------------------------------------------------------------- por 12 y por 75

/**
 * 35 × 12 → 350 + 70 = 420.
 * 24 × 75 → un cuarto de 24 es 6 · 24 − 6 = 18 · con dos ceros, 1.800.
 */
export function anclaSteps(n: number, m: 12 | 75): string[] {
  if (m === 12) return [`${fmt(n)} × 10 = ${fmt(n * 10)}`, `${fmt(n)} × 2 = ${fmt(n * 2)}`, `${fmt(n * 10)} + ${fmt(n * 2)}`, `= ${fmt(n * 12)}`];
  const q = n / 4;
  return [`${fmt(n)} ÷ 4 = ${fmt(q)}`, `${fmt(n)} − ${fmt(q)} = ${fmt(n - q)}`, `${fmt(n - q)} × 100`, `= ${fmt(n * 75)}`];
}

const MONTHLY = ["Arriendo", "Gimnasio", "Colegio", "Ahorro", "Gastos comunes", "Plan del celular"];

/** hard = false: 2 cifras × 12, o × 75 con un múltiplo de 4 · hard = true: un gasto al mes llevado al año, o × 75 con cualquier par. */
export const ancla: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (rand() < 0.5) {
    const n = hard
      ? until(() => 2 * int(rand, 3, 44), (x) => x % 4 !== 0 && x % 10 !== 0)
      : until(() => 4 * int(rand, 3, 22), (x) => x % 10 !== 0);
    return {
      a: n, b: 75, op: "×", answer: n * 75, steps: anclaSteps(n, 75), hint: [{ hl: `${n} menos un cuarto` }, "·", "× 100"],
    };
  }
  if (!hard) {
    const n = until(() => int(rand, 21, 78), (x) => x !== 25 && x % 10 !== 0 && x % 11 !== 0);
    return { a: n, b: 12, op: "×", answer: n * 12, steps: anclaSteps(n, 12), hint: [{ hl: `${n} × 10` }, "+", `${n} × 2`] };
  }
  const n = until(() => int(rand, 5, 90) * 5000, (x) => x % 50000 !== 0);
  return {
    a: n, b: 12, op: "×", answer: n * 12, steps: anclaSteps(n, 12), hint: [{ hl: "× 10" }, "+", "× 2"],
    display: { parts: [`$${fmt(n)}`, { w: "al mes" }], ask: "¿Cuánto es al año?", lead: pick(rand, MONTHLY) },
  };
};

// ---------------------------------------------------------------- recíprocos 1/11 a 1/19

export const TOL_REC: Tol = { abs: 0.2 };
/** 1/n en %, a 2 decimales: 16 → 6,25 · 17 → 5,88. */
export const unit = (n: number) => r2(100 / n);
/** Los pares: la mitad de uno que ya sabes. */
export const HALVES = [12, 14, 16, 18];
/** Un tercio de uno que ya sabes: 1/15 sale de 1/5. */
const THIRD = 15;
/** Los demás: el múltiplo más cercano a 100 y lo que falta o sobra en %. */
export const NEAR: Record<number, number> = { 11: 9, 13: 8, 17: 6, 19: 5 };

/** 1/17: 17 × 6 = 102, 2 de más, así que 6 menos 2% de 6: 5,88. Devuelve adonde llega. */
export function nearUnit(n: number): { k: number; prod: number; fix: number; got: number } {
  const k = NEAR[n], prod = n * k;
  const fix = r2((k * Math.abs(100 - prod)) / 100);
  return { k, prod, fix, got: r2(prod > 100 ? k - fix : k + fix) };
}

/** 5/16 → 1/16 es la mitad de 1/8: 12,5 ÷ 2 = 6,25 · 5 × 6,25 = 31,25 · = 31,25% */
export function recipSteps(k: number, n: number): string[] {
  const u = unit(n), ans = r2((100 * k) / n), out: string[] = [];
  if (HALVES.includes(n)) {
    const h = unit(n / 2);
    out.push(`1/${n} es la mitad de 1/${n / 2}`, `${fmt(h)} ÷ 2 ${eq(h / 2, u)} ${fmt(u)}`);
  } else if (n === THIRD) {
    out.push("1/15 es un tercio de 1/5", `20 ÷ 3 ≈ ${fmt(u)}`);
  } else {
    const { k: m, prod, got } = nearUnit(n);
    out.push(`${n} × ${m} = ${prod}`, `${m} ${prod > 100 ? "−" : "+"} ${Math.abs(100 - prod)}% de ${m} = ${fmt(got)}${got === u ? "" : `, afinado ${fmt(u)}`}`);
  }
  if (k > 1) out.push(`${k} × ${fmt(u)} = ${fmt(r2(k * u))}`);
  out.push(`= ${fmt(ans)}%`);
  return out;
}

/** hard = false: de uno a cinco pedazos de 12, 14, 16, 18 y 11 · hard = true: 13, 15, 17 y 19, y más pedazos. En %, a 0,2 puntos. */
export const recip: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const [k, n] = until(
    () => (hard ? [int(rand, 1, 8), pick(rand, [13, 15, 17, 19, 14, 16, 18])] : [int(rand, 1, 5), pick(rand, [12, 14, 16, 18, 11])]),
    ([x, y]) => gcd(x, y) === 1 && !(hard && y % 2 === 0 && x < 6),
  );
  const near = NEAR[n];
  return {
    a: k, b: n, op: "/", answer: r2((100 * k) / n), comma: true, tol: TOL_REC, steps: recipSteps(k, n),
    hint: [{ hl: near ? `${n} × ${near} = ${n * near}` : n === THIRD ? "un tercio de 1/5" : `la mitad de 1/${n / 2}` }, ...(k > 1 ? ["·", `× ${k}`] : [])],
    display: { parts: [{ frac: [String(k), String(n)] }], ask: "¿Cuánto es en %?", unit: "%" },
  };
};

// ---------------------------------------------------------------- potencias de 2

/** Las tres que se saben de memoria. */
export const POW2_ANCHORS = [5, 8, 10];
export const pow2 = (n: number) => 2 ** n;

/** 2¹³ → 10 dobles son 1.024 · faltan 3: × 8 · 8 × 1.000 = 8.000 · 8 × 24 = 192 · = 8.192 */
export function pot2Steps(n: number): string[] {
  const p = pow2(n), end = `= ${fmt(p)}`;
  if (POW2_ANCHORS.includes(n)) return [n === 10 ? "32 × 32 = 1.024" : n === 8 ? "16 × 16 = 256" : "4 × 8 = 32", end];
  if (n < 10) {
    const z = n > 8 ? 8 : 5, m = pow2(n - z);
    return [`${z} dobles son ${fmt(pow2(z))}`, `${n - z === 1 ? "falta 1" : `faltan ${n - z}`}: × ${m}`, `${fmt(pow2(z))} × ${m} = ${fmt(p)}`, end];
  }
  const m = pow2(n - 10);
  return [`10 dobles son 1.024`, `${n - 10 === 1 ? "falta 1" : `faltan ${n - 10}`}: × ${fmt(m)}`, `${fmt(m)} × 1.000 = ${fmt(m * 1000)}`, `${fmt(m)} × 24 = ${fmt(m * 24)}`, `${fmt(m * 1000)} + ${fmt(m * 24)}`, end];
}

/** 15 se dobla 5 veces → × 32 · = 480 */
export const dobleSteps = (s: number, n: number) => [`${n} dobles = × ${fmt(pow2(n))}`, `${fmt(s)} × ${fmt(pow2(n))} = ${fmt(s * pow2(n))}`, `= ${fmt(s * pow2(n))}`];
const DOUBLE_LEAD = ["Clientes", "Seguidores", "Ahorro", "Ventas"];

/** hard = false: 2⁵ a 2¹², o algo que se dobla 3 a 5 veces · hard = true: 2¹¹ a 2²⁰, o algo que se dobla 5 a 10 veces. */
export const pot2: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (rand() < 0.5) {
    const n = hard ? int(rand, 11, 20) : int(rand, 5, 12);
    return {
      a: 2, b: n, op: "^", answer: pow2(n), steps: pot2Steps(n),
      hint: n > 10 ? [{ hl: "10 dobles son 1.024" }, "·", `× ${fmt(pow2(n - 10))}`] : POW2_ANCHORS.includes(n) ? [{ hl: "de memoria" }, "·", pot2Steps(n)[0].split(" = ")[0]] : [{ hl: pot2Steps(n)[0] }, "·", `× ${pow2(n - (n > 8 ? 8 : 5))}`],
    };
  }
  const n = hard ? pick(rand, [5, 6, 7, 10]) : int(rand, 3, 5);
  const s = hard ? pick(rand, [3, 5, 11, 15, 20, 25, 30, 50]) : pick(rand, [3, 5, 6, 7, 9, 11, 15, 25]);
  return {
    a: s, b: n, op: "→", answer: s * pow2(n), steps: dobleSteps(s, n), hint: [{ hl: `${n} dobles = × ${fmt(pow2(n))}` }],
    display: { parts: [fmt(s), { w: "se dobla" }, String(n), { w: "veces" }], ask: "¿A cuánto llega?", lead: pick(rand, DOUBLE_LEAD) },
  };
};

// ---------------------------------------------------------------- 2¹⁰ ≈ 10³

/** Cada 10 dobles es casi × 1.000: 20 un millón, 30 mil millones, 40 un billón. */
export const LADDER: { at: number; one: string; many: string; value: number }[] = [
  { at: 10, one: "mil", many: "mil", value: 1e3 },
  { at: 20, one: "un millón", many: "millones", value: 1e6 },
  { at: 30, one: "mil millones", many: "mil millones", value: 1e9 },
  { at: 40, one: "un billón", many: "billones", value: 1e12 },
];
/** A 40 dobles el real ya es 10% más. */
export const TOL_DOS: Tol = { rel: 0.1 };
const ASK_MANY: Record<number, string> = { 10: "¿Cuántos miles", 20: "¿Cuántos millones", 30: "¿Cuántos miles de millones", 40: "¿Cuántos billones" };
const ladderOf = (n: number) => LADDER.filter((l) => l.at <= n).pop()!;
/** 2³⁵ en miles de millones: 34,36. */
export const inLadder = (n: number) => r2(pow2(n) / ladderOf(n).value);

/** 2³⁵ → 30 dobles ≈ mil millones · quedan 5: × 32 · ≈ 32 mil millones · = 34,36 */
export function dosdiezSteps(n: number): string[] {
  const l = ladderOf(n), r = n - l.at;
  return [`${l.at} dobles ≈ ${l.one}`, `${r === 1 ? "queda 1" : `quedan ${r}`}: × ${pow2(r)}`, `≈ ${pow2(r)} ${l.many}`, `= ${fmt(inLadder(n))}`];
}

/** De s a s × 2ʳ × 1.000ᵏ: cuántas veces se dobló (10k + r). */
export function doublesSteps(times: number, r: number, k: number): string[] {
  return [
    `creció × ${fmt(times)}`,
    ...(r ? [`${fmt(times)} = ${pow2(r)} × ${fmt(1000 ** k)}`, `× ${pow2(r)}: ${r === 1 ? "1 doble" : `${r} dobles`}`] : []),
    `× ${fmt(1000 ** k)} ≈ ${10 * k} dobles`,
    ...(r ? [`${10 * k} + ${r}`] : []),
    `= ${10 * k + r}`,
  ];
}
const GROW_LEAD = ["Un video", "Una app nueva", "Una cadena de mensajes", "Una inversión"];

/** hard = false: 2²¹ a 2³⁹ en millones o miles de millones · hard = true: cuántas veces se dobló algo que creció × 4.000. */
export const dosdiez: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const n = pick(rand, [11, 12, 13, 14, 15, 16, 21, 22, 23, 24, 25, 26, 31, 32, 33, 34, 35, 36, 41, 42, 43]), l = ladderOf(n), r = n - l.at;
    return {
      a: 2, b: n, op: "^", answer: inLadder(n), approx: pow2(r), comma: true, tol: TOL_DOS, steps: dosdiezSteps(n),
      hint: [{ hl: `${l.at} dobles ≈ ${l.one}` }, "·", `quedan ${r}`],
      display: { parts: [{ pow: ["2", String(n)] }], ask: `${ASK_MANY[l.at]}, más o menos?` },
    };
  }
  const [s, r, k] = until(() => [pick(rand, [1, 2, 5, 10, 20, 50, 100, 500]), int(rand, 0, 5), int(rand, 1, 2)], ([x, y, z]) => x * pow2(y) * 1000 ** z >= 1e4 && x * pow2(y) * 1000 ** z <= 1e8);
  const times = pow2(r) * 1000 ** k;
  return {
    a: s, b: s * times, op: "→", answer: 10 * k + r, steps: doublesSteps(times, r, k),
    hint: [{ hl: `× ${fmt(times)}` }, "·", r ? `${pow2(r)} × ${fmt(1000 ** k)}` : "10 dobles cada mil"],
    display: { parts: [{ w: "de" }, fmt(s), { w: "a" }, fmt(s * times)], ask: "¿Cuántas veces se dobló, más o menos?", lead: pick(rand, GROW_LEAD) },
  };
};

// ---------------------------------------------------------------- interpolar

/** Entre (x0, y0) y (x1, y1), en línea recta. */
export const lerp = (x0: number, y0: number, x1: number, y1: number, x: number) => r2(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));

/** 5 años 4,6 y 10 años 5,2, a 7 años: 2 de 5 · sube 0,6 · 0,6 × 2 ÷ 5 = 0,24 · 4,6 + 0,24 · = 4,84 */
export function interpSteps(x0: number, y0: number, x1: number, y1: number, x: number, unit = ""): string[] {
  const up = y1 > y0, d = r2(Math.abs(y1 - y0)), g = gcd(x - x0, x1 - x0), p = (x - x0) / g, q = (x1 - x0) / g, m = r2((d * p) / q);
  return [
    `avanza ${x - x0} de ${x1 - x0}${g > 1 ? `, o sea ${p}/${q}` : ""}`,
    `${up ? "sube" : "baja"}: ${up ? `${fmt(y1)} − ${fmt(y0)}` : `${fmt(y0)} − ${fmt(y1)}`} = ${fmt(d)}`,
    `${fmt(d)} × ${p} ÷ ${q} = ${fmt(m)}`,
    `${fmt(y0)} ${up ? "+" : "−"} ${fmt(m)}`,
    `= ${fmt(lerp(x0, y0, x1, y1, x))}${unit}`,
  ];
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** hard = false: una meta entre dos meses, o el arriendo entre dos tamaños · hard = true: una tasa entre dos plazos, que sube o baja. */
export const interp: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const make = (x0: number, y0: number, x1: number, y1: number, x: number, rest: Pick<Problem, "display" | "tol"> & { comma?: boolean }): Problem => {
    const g = gcd(x - x0, x1 - x0), d = r2(Math.abs(y1 - y0));
    return {
      // el id sale de a y b: el punto que se pide y los dos valores conocidos
      a: x, b: y0 * 1000 + y1, op: "→", answer: lerp(x0, y0, x1, y1, x), steps: interpSteps(x0, y0, x1, y1, x, rest.display?.unit),
      hint: [{ hl: `${(x - x0) / g}/${(x1 - x0) / g} del camino` }, "·", `${y1 > y0 ? "sube" : "baja"} ${fmt(d)}`], ...rest,
    };
  };
  if (!hard && rand() < 0.5) {
    const span = pick(rand, [3, 4, 5, 6]), m0 = int(rand, 0, 11 - span), t = int(rand, 1, span - 1), y0 = int(rand, 10, 60) * 10, y1 = y0 + span * int(rand, 2, 20) * (rand() < 0.75 ? 1 : 0.5) * 2;
    return make(m0, y0, m0 + span, y1, m0 + t, {
      display: { parts: [{ w: MONTHS[m0] }, fmt(y0), { br: true }, { w: MONTHS[m0 + span] }, fmt(y1)], ask: `¿Cuánto en ${MONTHS[m0 + t]}, si sube parejo?` },
    });
  }
  if (!hard) {
    const x0 = pick(rand, [40, 50, 60]), w = pick(rand, [20, 30, 40, 50]), t = int(rand, 1, w / 10 - 1) * 10, y0 = int(rand, 9, 18), y1 = y0 + (w / 10) * int(rand, 1, 4);
    return make(x0, y0, x0 + w, y1, x0 + t, {
      display: { parts: [`${x0} m²`, `${y0} UF`, { br: true }, `${x0 + w} m²`, `${y1} UF`], ask: `¿Cuántas UF por ${x0 + t} m²?` },
    });
  }
  const [x0, x1] = pick(rand, [[5, 10], [2, 7], [1, 5], [10, 20], [10, 30], [2, 10], [5, 30]]);
  const span = x1 - x0, down = rand() < 0.3;
  const [x, y0, y1] = until(() => {
    const lo = int(rand, 25, 65) / 10, d = int(rand, 3, 14) / 10, hi = r1(lo + d);
    return [x0 + int(rand, 1, span - 1), down ? hi : lo, down ? lo : hi];
  }, ([p, a, b]) => {
    const g = gcd(p - x0, span), q = span / g, m = (r2(Math.abs(b - a)) * (p - x0)) / span;
    return q <= 5 && Math.abs(m - r2(m)) < 1e-9;
  });
  return make(x0, y0, x1, y1, x, {
    comma: true, tol: {},
    display: { parts: [String(x0), { w: x0 === 1 ? "año" : "años" }, `${fmt(y0)}%`, { br: true }, String(x1), { w: "años" }, `${fmt(y1)}%`], ask: `¿Qué tasa a ${x} años, si ${down ? "baja" : "sube"} parejo?`, unit: "%" },
  });
};

// ---------------------------------------------------------------- crecimiento compuesto por parejas

/** Cuántas parejas de años y cuántos tríos hay en n: 10 → 45 y 120. */
export const pairs = (n: number) => (n * (n - 1)) / 2;
export const trios = (n: number) => (n * (n - 1) * (n - 2)) / 6;
export const TOL_BIN: Tol = { abs: 0.5 };
/** Crecer x% por n años, en %, exacto. */
const grown = (x: number, n: number) => ((1 + x / 100) ** n - 1) * 100;
/** Los tres primeros términos, en %: 5% por 10 años → 50 · 11,25 · 1,5. */
export const terms = (x: number, n: number): [number, number, number] => [n * x, (pairs(n) * x * x) / 100, (trios(n) * x ** 3) / 10000];

const combos = (xs: number[], ns: number[], ok: (x: number, n: number) => boolean) => xs.flatMap((x) => ns.filter((n) => ok(x, n)).map((n): [number, number] => [x, n]));
/** Bastan los años y las parejas: quedan a menos de medio punto. */
export const BIN_TWO = combos([2, 3, 4, 5, 6, 7, 8, 9, 10], [3, 4, 5, 6, 8, 10], (x, n) => {
  const [a, b] = terms(x, n);
  return a >= 12 && grown(x, n) - a - b < 0.45;
});
/** Ya hace falta el trío. */
export const BIN_THREE = combos([3, 4, 5, 6, 7, 8, 10], [4, 5, 6, 8, 10], (x, n) => {
  const [a, b, c] = terms(x, n), real = grown(x, n);
  return real - a - b >= 0.45 && real - a - r1(b) - r1(c) < 0.45;
});

/** 5% por 10 años → 10 × 5 = 50 · 45 parejas: 45 × 0,25 ≈ 11,3 · 120 tríos: 120 × 0,0125 = 1,5 · 50 + 11,3 + 1,5 = 62,8 · = 62,89% */
export function binomSteps(x: number, n: number, three: boolean): string[] {
  const [a, b, c] = terms(x, n), p = (x * x) / 100, t = Math.round(x ** 3) / 10000, bb = r1(b), cc = r1(c);
  return [
    `${n} × ${fmt(x)} = ${fmt(a)}`,
    `${pairs(n)} parejas: ${pairs(n)} × ${fmt(p)} ${eq(b, bb)} ${fmt(bb)}`,
    ...(three ? [`${trios(n)} tríos: ${trios(n)} × ${fmt(t)} ${eq(c, cc)} ${fmt(cc)}`] : []),
    `${fmt(a)} + ${fmt(bb)}${three ? ` + ${fmt(cc)}` : ""} = ${fmt(r1(a + bb + (three ? cc : 0)))}`,
    `= ${fmt(r2(grown(x, n)))}%`,
  ];
}

/** hard = false: años y parejas · hard = true: también los tríos. A medio punto. */
export const binom: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const [x, n] = pick(rand, hard ? BIN_THREE : BIN_TWO), [a, b, c] = terms(x, n);
  return {
    a: x, b: n, op: "→", answer: r2(grown(x, n)), approx: r1(a + r1(b) + (hard ? r1(c) : 0)), comma: true, tol: TOL_BIN, steps: binomSteps(x, n, hard),
    hint: [{ hl: `${n} × ${x}` }, "+", `${pairs(n)} × ${fmt((x * x) / 100)}`, ...(hard ? ["+", fmt(r1(c))] : [])],
    display: { parts: [`+${x}%`, { w: "al año," }, String(n), { w: "años" }], ask: "¿Cuánto crece en total, en %?", unit: "%", lead: pick(rand, ["Ventas", "Inversión", "Utilidades"]) },
  };
};

// ---------------------------------------------------------------- UF a dólares

export const TOL_UFUSD: Tol = { rel: 0.01 };
/** El cociente del día en decena y resto: 40,6 → 40 y 0,6. */
export function ufSplit(q: number) {
  const base = Math.floor(q / 10) * 10;
  return { base, rest: r1(q - base) };
}
const quotient = (uf: number, d: number) => ufInDollars({ uf: { value: uf, date: "" }, dolar: { value: d, date: "" } });
/** Con montos grandes se redondea al dólar; con los chicos, a un decimal. */
const usdRound = (x: number) => (x >= 10000 ? Math.round(x) : r1(x));

/** 35 UF → 1 UF ≈ US$ 40,6 · 35 × 40 = 1.400 · 35 × 0,6 = 21 · ≈ 1.421 · = 1.420,6 */
export function ufusdSteps(k: number, uf: number, d: number): string[] {
  const q = quotient(uf, d), { base, rest } = ufSplit(q);
  return [
    `1 UF ≈ US$ ${fmt(q)}`,
    `${fmt(k)} × ${base} = ${fmt(k * base)}`,
    ...(rest ? [`${fmt(k)} × ${fmt(rest)} = ${fmt(r1(k * rest))}`] : []),
    `≈ ${fmt(r1(k * q))}`,
    `= ${fmt(usdRound((k * uf) / d))}`,
  ];
}

/** US$ 2.000 → 40,6 × 40 = 1.624 · sobran 376 ≈ 9,3 UF · ≈ 49,3 · = 49,3 */
export function usdufSteps(usd: number, uf: number, d: number): string[] {
  const q = quotient(uf, d), t = Math.floor(usd / q / 10) * 10, left = r1(usd - t * q);
  return [
    `1 UF ≈ US$ ${fmt(q)}`,
    `${fmt(q)} × ${fmt(t)} = ${fmt(r1(q * t))}`,
    ...(left ? [`sobran ${fmt(left)} ≈ ${fmt(r1(left / q))} UF`] : []),
    `≈ ${fmt(r1(t + r1(left / q)))}`,
    `= ${fmt(r1((usd * d) / uf))}`,
  ];
}

const UF_LEAD: { lead: string; make: (r: () => number) => number }[] = [
  { lead: "Arriendo", make: (r) => int(r, 12, 45) },
  { lead: "Honorarios", make: (r) => int(r, 20, 95) },
  { lead: "Un departamento", make: (r) => int(r, 18, 75) * 100 },
  { lead: "Un terreno", make: (r) => int(r, 6, 40) * 100 },
];

/** hard = false: UF a dólares con el cociente del día · hard = true: dólares a UF. Margen 1%. */
export const ufusd: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const { uf: { value: uf }, dolar: { value: d } } = currentRates(), q = quotient(uf, d);
  if (!hard) {
    const c = pick(rand, UF_LEAD), k = c.make(rand);
    return {
      a: k, b: 2, op: "→", answer: usdRound((k * uf) / d), steps: ufusdSteps(k, uf, d), tol: TOL_UFUSD, comma: true, hint: [{ hl: `1 UF ≈ US$ ${fmt(q)}` }],
      display: { parts: [fmt(k), { w: "UF" }], ask: "¿Cuántos dólares?", unit: "US$", lead: c.lead },
    };
  }
  const usd = int(rand, 9, 90) * 100;
  return {
    a: usd, b: 3, op: "→", answer: r1((usd * d) / uf), steps: usdufSteps(usd, uf, d), tol: TOL_UFUSD, comma: true, hint: [{ hl: `÷ ${fmt(q)}` }, "·", "¿cuántas veces cabe?"],
    display: { parts: [`US$\u202f${fmt(usd)}`], ask: "¿Cuántas UF?", unit: "UF", lead: pick(rand, ["Sueldo en dólares", "Ahorro en dólares", "Bono en dólares"]) },
  };
};

/** Generadores por id de técnica del catálogo (generators.ts los suma a GENERATORS). */
export const ANCLAS_GENERATORS: Record<string, Generator> = {
  "fun.multiplos-ancla": ancla,
  "fun.reciprocos-1-2-a-1-20": recip,
  "fun.potencias-de-2-hasta-2": pot2,
  "est.2-10": dosdiez,
  "est.interpolacion-lineal": interp,
  "fin.crecimiento-compuesto-binomial": binom,
  "chi.uf-dolares": ufusd,
};
