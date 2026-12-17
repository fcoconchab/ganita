// Generadores de Finanzas y casos (hito 3b·1): regla del 72, CAGR por múltiplo, MOIC a TIR y punto de equilibrio.
// Las reglas del 72 y del CAGR son aproximadas y se responden con margen; la grilla de TIR también.
// El punto de equilibrio es exacto (en entrevista se pide exacto). Todo se prueba en tests/finanzas.test.ts.
import { fmt } from "./facts";
import type { Generator, Tol } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Número con coma y sin ceros de más: 3,8 · 14,25 · 9 */
const n2 = (x: number) => fmt(r2(x));
const eq = (exact: number, shown: number) => (Math.abs(exact - shown) < 1e-9 ? "=" : "≈");

/** Años para duplicar o triplicar: margen de 3% (la regla queda a menos de 2,9% en todo lo que se pregunta). */
export const TOL_ANOS: Tol = { rel: 0.03 };
/** CAGR por múltiplo: medio punto (la regla queda a menos de 0,48 puntos hasta 15% anual). */
export const TOL_CAGR: Tol = { abs: 0.5 };
/** TIR desde la grilla: 1 punto. */
export const TOL_TIR: Tol = { abs: 1 };

// ---------------------------------------------------------------- regla del 72

/** Constante de la regla para cada múltiplo: 72 duplica, 114 triplica, 144 cuadruplica; 42 es ×1,5 (CAGR). */
export const RULE_K: Record<number, number> = { 1.5: 42, 2: 72, 3: 114, 4: 144 };

/** Años exactos para multiplicar por `m` al `r`% anual compuesto, a 2 decimales. */
export const yearsExact = (r: number, m: number) => r2(Math.log(m) / Math.log(1 + r / 100));

/** Sobre 15% la constante de duplicar sube: 72 + (r − 8) ÷ 3 (al 20%, 76). Derivación propia, verificada en tests. */
export const highK = (r: number) => 72 + (r - 8) / 3;

export const R72_EASY = [3, 4, 6, 8, 9, 12];
/** Tasas altas donde (r − 8) ÷ 3 da entero: la constante es 75, 76, 77, 78, 79 u 80. */
export const R72_HARD = [17, 20, 23, 26, 29, 32];

/** 8%, duplicar: 72 ÷ 8 = 9 · = 9,01 años. 20%: 72 + 12 ÷ 3 = 76 · 76 ÷ 20 = 3,8 · = 3,8 años. */
export function r72Steps(r: number, m: number): string[] {
  const exact = yearsExact(r, m);
  if (m === 2 && r > 15) {
    const k = highK(r);
    return [`sobre 15%: 72 + (${r} − 8) ÷ 3 = ${fmt(k)}`, `${fmt(k)} ÷ ${r} ${eq(k / r, r2(k / r))} ${n2(k / r)}`, `= ${n2(exact)} años`];
  }
  const k = RULE_K[m];
  return [`×${m} → ${k}`, `${k} ÷ ${r} ${eq(k / r, r2(k / r))} ${n2(k / r)}`, `= ${n2(exact)} años`];
}

const WHAT: Record<number, string> = { 2: "duplicar", 3: "triplicar", 4: "cuadruplicar" };
const R72_LEAD = ["Depósito", "Fondo mutuo", "Ventas que crecen", "Deuda que no pagas", "Población de una ciudad", "Precio de un depto"];

/**
 * hard = false: duplicar, triplicar o cuadruplicar a tasas de 3% a 12% (72, 114, 144).
 * hard = true: duplicar a tasas altas (17% a 32%), donde 72 ya no alcanza el margen y hay que subir la constante.
 */
export const regla72: Generator = (rand, opts = {}) => {
  if (opts.hard === undefined && rand() < 0.25) return tablaRxN(rand);
  const hard = opts.hard ?? rand() < 0.5;
  const r = pick(rand, hard ? R72_HARD : R72_EASY);
  const m = hard ? 2 : pick(rand, [2, 2, 3, 4]);
  return {
    a: r, b: m, op: "→", answer: yearsExact(r, m), steps: r72Steps(r, m), tol: TOL_ANOS, comma: true,
    hint: hard ? [{ hl: `72 + (${r} − 8) ÷ 3` }, "·", `÷ ${r}`] : [{ hl: `${RULE_K[m]} ÷ ${r}` }],
    display: { parts: [`${r}%`, { w: "al año" }], ask: `¿Años para ${WHAT[m]}?`, unit: "años", lead: pick(rand, R72_LEAD) },
  };
};

/** Tabla tasa × años (3b·2): el producto dice el múltiplo, para tasas de 6% a 10%. */
export const RXN: Record<number, number> = { 42: 1.5, 72: 2, 96: 2.5, 114: 3, 144: 4, 168: 5 };
/** Pares (tasa, años) cuyo producto está en la tabla. */
export const RXN_PAIRS: [number, number][] = [[6, 7], [6, 12], [6, 16], [6, 19], [6, 24], [6, 28], [7, 6], [7, 24], [8, 9], [8, 12], [8, 18], [8, 21], [9, 8], [9, 16]];

/** Múltiplo exacto tras n años al r%, a 2 decimales. */
export const multipleExact = (r: number, n: number) => r2((1 + r / 100) ** n);

/** 8% por 12 años → 8 × 12 = 96 · 96 → ×2,5 · = 2,52x */
export function rxnSteps(r: number, n: number): string[] {
  const k = r * n;
  return [`${r} × ${n} = ${k}`, `${k} → ×${fmt(RXN[k])}`, `= ${n2(multipleExact(r, n))}x`];
}

function tablaRxN(rand: () => number) {
  const [r, n] = pick(rand, RXN_PAIRS);
  return {
    a: r, b: n, op: "→" as const, answer: multipleExact(r, n), steps: rxnSteps(r, n), tol: TOL_ANOS, comma: true,
    hint: [{ hl: `${r} × ${n}` }, "·", "y la tabla"],
    display: { parts: [`${r}%`, { w: "al año" }, { w: "por" }, String(n), { w: "años" }], ask: "¿Por cuánto se multiplica?", unit: "x", lead: pick(rand, R72_LEAD) },
  };
}

// ---------------------------------------------------------------- CAGR por múltiplo

/** Crecimiento anual exacto (%) para multiplicar por `m` en `n` años, a 2 decimales. */
export const cagrExact = (m: number, n: number) => r2((m ** (1 / n) - 1) * 100);

/** Años que se preguntan con cada múltiplo: siempre con tasas bajo 15%, donde la regla funciona. */
export const CAGR_YEARS: Record<number, number[]> = { 1.5: [3, 4, 5, 6, 7], 2: [5, 6, 8, 9, 10, 12], 3: [8, 10, 12, 15], 4: [10, 12, 16, 18] };

/** ×2 en 6 años: ×2 → 72 · 72 ÷ 6 = 12 · = 12,25% */
export function cagrSteps(m: number, n: number): string[] {
  const k = RULE_K[m];
  return [`×${fmt(m)} → ${k}`, `${k} ÷ ${n} ${eq(k / n, r2(k / n))} ${n2(k / n)}`, `= ${n2(cagrExact(m, n))}%`];
}

const CAGR_LEAD = ["Ventas de la empresa", "Clientes de una app", "Precio de las casas", "Tu sueldo", "Utilidad de un banco", "Patrimonio de un fondo"];

/**
 * Rentabilidad anualizada (3b·4): de un retorno total en 2 o 3 años al % anual, con los cuadrados y cubos que ya sabes.
 * 44% en 2 años no es 22% al año: 1,2 × 1,2 = 1,44, o sea 20%.
 */
export const ANNUAL_PAIRS: [number, number, number][] = [
  [1.21, 2, 10], [1.44, 2, 20], [1.69, 2, 30], [1.96, 2, 40], [2.25, 2, 50],
  [1.331, 3, 10], [1.728, 3, 20], [2.197, 3, 30],
];
export const ANNUAL_MULTS = ANNUAL_PAIRS.map(([m]) => m);

/** +44% en 2 años → +44% → ×1,44 · 1,2 × 1,2 = 1,44 · = 20% */
export function annualizedSteps(m: number, n: number, r: number): string[] {
  const b = fmt(r2(1 + r / 100));
  const total = fmt(r2((m - 1) * 1000) / 10);
  return [`+${total}% → ×${fmt(m)}`, `${Array(n).fill(b).join(" × ")} = ${fmt(m)}`, `= ${fmt(r)}%`];
}

function anualizada(rand: () => number) {
  const [m, n, r] = pick(rand, ANNUAL_PAIRS);
  const total = fmt(r2((m - 1) * 1000) / 10);
  return {
    a: m, b: n, op: "→" as const, answer: cagrExact(m, n), steps: annualizedSteps(m, n, r), tol: TOL_CAGR, comma: true,
    hint: [{ hl: `¿qué número${n === 3 ? " al cubo" : " al cuadrado"} da ${fmt(m)}?` }],
    display: { parts: [`+${total}%`, { w: "en" }, String(n), { w: "años" }], ask: "¿Cuánto al año?", unit: "%", lead: pick(rand, CAGR_LEAD) },
  };
}

/** hard = false: ×2 (72) · hard = true: ×1,5 (42), ×3 (114) o ×4 (144). Margen medio punto. Sin `hard`, 1 de cada 5 es anualizar. */
export const cagr: Generator = (rand, opts = {}) => {
  if (opts.hard === undefined && rand() < 0.2) return anualizada(rand);
  const hard = opts.hard ?? rand() < 0.5;
  const m = hard ? pick(rand, [1.5, 3, 4]) : 2;
  const n = pick(rand, CAGR_YEARS[m]);
  return {
    a: m, b: n, op: "→", answer: cagrExact(m, n), steps: cagrSteps(m, n), tol: TOL_CAGR, comma: true,
    hint: [{ hl: `×${fmt(m)} → ${RULE_K[m]}` }, "·", `÷ ${n}`],
    display: { parts: [`×${fmt(m)}`, { w: "en" }, String(n), { w: "años" }], ask: "¿Cuánto creció al año?", unit: "%", lead: pick(rand, CAGR_LEAD) },
  };
};

// ---------------------------------------------------------------- MOIC a TIR

export const GRID_MOIC = [1.5, 2, 2.5, 3];
export const GRID_YEARS = [3, 4, 5];

/** TIR exacta (%) con una entrada y una salida: MOIC^(1/n) − 1, a 1 decimal. */
export const tirExact = (m: number, n: number) => r1((m ** (1 / n) - 1) * 100);

/** La grilla que se memoriza, redondeada a la unidad (2x en 3 años = 26%). */
export const gridTir = (m: number, n: number) => Math.round(tirExact(m, n));

/** Entre qué filas de la grilla cae un MOIC (1,8x: entre 1,5x y 2x). */
export function gridRows(m: number): [number, number] {
  for (let k = 0; k < GRID_MOIC.length - 1; k++) if (m >= GRID_MOIC[k] && m <= GRID_MOIC[k + 1]) return [GRID_MOIC[k], GRID_MOIC[k + 1]];
  throw new Error(`MOIC fuera de la grilla: ${m}`);
}

/** TIR por la grilla: si el MOIC está en ella, la celda; si no, la recta entre las dos filas vecinas. */
export function tirByGrid(m: number, n: number): number {
  if (GRID_MOIC.includes(m)) return gridTir(m, n);
  const [lo, hi] = gridRows(m);
  const f = (m - lo) / (hi - lo);
  return r1(gridTir(lo, n) + f * (gridTir(hi, n) - gridTir(lo, n)));
}

/** 2x en 4 años: grilla → 19% · = 18,9%. 1,8x en 4 años: entre 11% y 19% · 11 + 0,6 × 8 = 15,8 · = 15,8% */
export function moicSteps(m: number, n: number): string[] {
  const exact = tirExact(m, n);
  if (GRID_MOIC.includes(m)) return [`grilla: ${fmt(m)}x en ${n} años`, `≈ ${gridTir(m, n)}%`, `= ${fmt(exact)}%`];
  const [lo, hi] = gridRows(m);
  const a = gridTir(lo, n), b = gridTir(hi, n);
  const f = r1((m - lo) / (hi - lo));
  return [`${fmt(lo)}x = ${a}% · ${fmt(hi)}x = ${b}%`, `${fmt(m)}x está a ${fmt(f)} del camino`, `${a} + ${fmt(f)} × ${b - a} ${eq(a + f * (b - a), r1(a + f * (b - a)))} ${fmt(r1(a + f * (b - a)))}`, `= ${fmt(exact)}%`];
}

export const MOIC_HARD = [1.6, 1.8, 2.2, 2.4, 2.6, 2.8];
const MOIC_LEAD = ["Fondo de private equity", "Compra de una empresa", "Un depto que vendiste", "Startup en la que invertiste", "Paper LBO"];

/** hard = false: una celda de la grilla · hard = true: MOIC entre dos filas, se interpola. Margen 1 punto. */
export const moicTir: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const m = pick(rand, hard ? MOIC_HARD : GRID_MOIC);
  const n = pick(rand, GRID_YEARS);
  return {
    a: m, b: n, op: "→", answer: tirExact(m, n), steps: moicSteps(m, n), tol: TOL_TIR, comma: true,
    hint: hard ? [{ hl: `entre ${fmt(gridRows(m)[0])}x y ${fmt(gridRows(m)[1])}x` }, "·", "la recta entre las dos"] : [{ hl: `grilla: ${fmt(m)}x · ${n} años` }],
    display: { parts: [`${fmt(m)}x`, { w: "en" }, String(n), { w: "años" }], ask: "¿TIR?", unit: "%", lead: pick(rand, MOIC_LEAD) },
  };
};

// ---------------------------------------------------------------- punto de equilibrio

/** Margen unitario (pesos) y unidades de equilibrio que se combinan: los fijos dan millones enteros. */
export const BE_MARGINS = [1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000];

/** Fijos $36 millones, precio 12.000 y costo 8.000: 12.000 − 8.000 = 4.000 · 36 millones ÷ 4.000 = 9.000 · = 9.000 unidades */
export function beUnitsSteps(fixedM: number, price: number, cost: number): string[] {
  const m = price - cost;
  const u = (fixedM * 1e6) / m;
  return [`${fmt(price)} − ${fmt(cost)} = ${fmt(m)} por unidad`, `${fmt(fixedM)} millones ÷ ${fmt(m)}`, `= ${fmt(u)} unidades`];
}

/** Multiplicador de dividir por un margen %: 40% → × 2,5. Solo los que se dicen fácil. */
export const BE_PCT: Record<number, string> = { 20: "× 5", 25: "× 4", 40: "× 2,5", 50: "× 2", 80: "× 1,25", 30: "÷ 3 × 10", 60: "÷ 6 × 10" };

/** Fijos $30 millones con margen 40%: ÷ 40% = × 2,5 · 30 × 2,5 = 75 · = 75 millones */
export function beSalesSteps(fixedM: number, pct: number): string[] {
  const s = (fixedM * 100) / pct;
  return [`÷ ${pct}% = ${BE_PCT[pct]}`, `${fmt(fixedM)} ${BE_PCT[pct]} = ${fmt(s)}`, `= ${fmt(s)} millones`];
}

const BE_LEAD = ["Lanzamiento", "Cafetería nueva", "Línea de producto", "Food truck", "Gimnasio", "App de suscripción"];

/**
 * hard = false: precio y costo variable → unidades (exacto).
 * hard = true: margen de contribución % → ventas en millones (exacto).
 */
export const breakEven: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const lead = pick(rand, BE_LEAD);
  if (!hard) {
    let m = 0, u = 0, fixed = 0;
    do {
      m = pick(rand, BE_MARGINS);
      u = int(rand, 2, 40) * 500;
      fixed = (u * m) / 1e6;
    } while (!Number.isInteger(fixed) || fixed < 4 || fixed > 120);
    const cost = int(rand, 2, 30) * 500;
    const price = cost + m;
    return {
      a: fixed, b: m, op: "÷", answer: u, steps: beUnitsSteps(fixed, price, cost),
      hint: [{ hl: `${fmt(price)} − ${fmt(cost)}` }, "·", `${fmt(fixed)} millones ÷ eso`],
      display: { parts: [`$${fmt(price)}`, { w: "precio" }, { br: true }, `$${fmt(cost)}`, { w: "costo" }], ask: "¿Unidades para empatar?", lead: `${lead} · fijos $${fmt(fixed)} millones` },
    };
  }
  const pct = pick(rand, [20, 25, 40, 50, 80, 30, 60]);
  let s = 0, fixed = 0;
  do {
    s = int(rand, 4, 60) * 5;
    fixed = (s * pct) / 100;
  } while (!Number.isInteger(fixed) || fixed < 3);
  return {
    a: fixed, b: pct, op: "%", answer: s, steps: beSalesSteps(fixed, pct),
    hint: [{ hl: `÷ ${pct}%` }, "·", BE_PCT[pct]],
    display: { parts: [`${pct}%`, { w: "margen" }], ask: "¿Ventas para empatar?", unit: "millones", lead: `${lead} · fijos $${fmt(fixed)} millones` },
  };
};

export const FINANZAS_GENERATORS: Record<string, Generator> = {
  "fin.reglas-del-72-114-y-144": regla72,
  "fin.cagr-por-multiplo": cagr,
  "fin.moic-a-tir": moicTir,
  "fin.punto-de-equilibrio": breakEven,
};
