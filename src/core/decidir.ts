// Generadores de "Márgenes y decisiones" (hito 3b·3): total desde un %, ¿cumple la meta?, margen de una mezcla,
// elasticidad y descuentos, y valor esperado. Todas las respuestas son exactas (con 1 o 2 decimales a lo más).
// Las reglas que se enseñan (multiplicar en vez de dividir, partir del menor, "y" multiplica) se prueban
// contra la cuenta directa en tests/decidir.test.ts.
import { fmt } from "./facts";
import type { Generator } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r2 = (x: number) => Math.round(x * 100) / 100;
const r4 = (x: number) => Math.round(x * 10000) / 10000;
/** ¿Tiene a lo más `d` decimales? */
export const decimals = (x: number, d: number) => Math.abs(Math.round(x * 10 ** d) - x * 10 ** d) < 1e-6;

// ---------------------------------------------------------------- total desde un %

/** Dividir por un % fácil es multiplicar: ÷ 25% = × 4. */
export const TOT_EASY: Record<number, string> = { 10: "× 10", 20: "× 5", 25: "× 4", 40: "× 2,5", 50: "× 2" };
export const TOT_EASY_K: Record<number, number> = { 10: 10, 20: 5, 25: 4, 40: 2.5, 50: 2 };
/** % sin atajo: se pasa por el 1% (parte ÷ %) y se multiplica por 100. */
export const TOT_HARD = [6, 8, 12, 15, 30, 35, 45, 60, 70, 80];
/** Lo que vale el 1% en los problemas difíciles: queda con a lo más un decimal. */
export const TOT_ONE = [0.5, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 12, 15, 20, 25, 30, 40];

/** 25% son 42 → ÷ 25% = × 4 · 42 × 4 = 168 · = 168 */
export function totEasySteps(p: number, part: number): string[] {
  const t = r2(part * TOT_EASY_K[p]);
  return [`÷ ${p}% = ${TOT_EASY[p]}`, `${fmt(part)} ${TOT_EASY[p]} = ${fmt(t)}`, `= ${fmt(t)}`];
}

/** 35% son 42 → 42 ÷ 35 = 1,2 → el 1% · 1,2 × 100 = 120 → el 100% · = 120 */
export function totHardSteps(p: number, part: number): string[] {
  const one = r4(part / p), t = r2((part * 100) / p);
  return [`${fmt(part)} ÷ ${p} = ${fmt(one)} → el 1%`, `${fmt(one)} × 100 = ${fmt(t)} → el 100%`, `= ${fmt(t)}`];
}

const TOT_LEAD = ["Ventas por la app", "Clientes que vuelven", "Gasto en arriendo", "Exportaciones a China", "Votos de una lista", "Costo de la mano de obra"];

/** hard = false: 10, 20, 25, 40 o 50% (multiplicar) · hard = true: otros %, pasando por el 1%. */
export const totalDesdePct: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let p = 0, part = 0, total = 0;
  if (!hard) {
    p = pick(rand, [10, 20, 25, 40, 50]);
    do {
      total = int(rand, 6, 400) * 5;
      part = (total * p) / 100;
    } while (!Number.isInteger(part) || part < 12);
  } else {
    do {
      p = pick(rand, TOT_HARD);
      const one = pick(rand, TOT_ONE);
      part = r2(one * p);
      total = r2(one * 100);
    } while (!Number.isInteger(part) || part < 12);
  }
  return {
    a: p, b: part, op: "→", answer: total, comma: true,
    steps: hard ? totHardSteps(p, part) : totEasySteps(p, part),
    hint: hard ? [{ hl: `${fmt(part)} ÷ ${p}` }, "·", "× 100"] : [{ hl: `÷ ${p}% = ${TOT_EASY[p]}` }],
    display: { parts: [`${p}%`, { w: "son" }, fmt(part)], ask: "¿Cuál es el total?", lead: pick(rand, TOT_LEAD) },
  };
};

// ---------------------------------------------------------------- ¿cumple la meta?

/** Bloques de 10%, 5% y 1% (como pctSteps de generators.ts, copiado para no importar en círculo), sin el "= total". */
function blocks(p: number, n: number): string[] {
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
    if (tens > 0) out.push(tens === 1 ? `${fmt(t)} + ${u} × ${fmt(o)}` : `${tens} × ${fmt(t)} + ${u} × ${fmt(o)}`);
    else return [`1% de ${fmt(n)} = ${fmt(o)}`, `${u} × ${fmt(o)} = ${fmt(r2(u * o))}`];
  }
  return out;
}

/** Meta en pesos: base + m% de la base. */
export const metaTarget = (base: number, m: number) => r2(base + (base * m) / 100);

/** 840 con meta 12% y llegó a 950 → bloques de 10% y 1% · meta en pesos: 100,8 · 840 + 100,8 = 940,8 · llegó a 950: cumple · = 940,8 */
export function metaSteps(base: number, m: number, actual: number): string[] {
  const inc = r2((base * m) / 100), t = metaTarget(base, m);
  const body = m === 10 ? [`10% de ${fmt(base)} = ${fmt(inc)}`] : [...blocks(m, base), `meta en pesos: ${fmt(inc)}`];
  const verdict = actual >= t ? `llegó a ${fmt(actual)}: cumple` : `llegó a ${fmt(actual)}: no cumple`;
  return [...body, `${fmt(base)} + ${fmt(inc)} = ${fmt(t)}`, verdict, `= ${fmt(t)}`];
}

const META_LEAD = ["Ventas del trimestre", "Clientes de la app", "Ingresos de la sucursal", "Tu cartera", "Pedidos online", "Arriendos cobrados"];

/**
 * hard = false: meta de 5, 10, 15, 20 o 25% sobre una base par de 2 o 3 cifras (exacto).
 * hard = true: meta de 3, 6, 7, 8, 12 o 18% sobre decenas (con un decimal).
 * Llega un poco arriba o abajo de la meta (1 a 4% de la base), nunca justo en ella.
 */
export const metaUmbral: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let base = 0, m = 0;
  do {
    m = hard ? pick(rand, [3, 6, 7, 8, 12, 18]) : pick(rand, [5, 10, 15, 20, 25]);
    base = hard ? 10 * int(rand, 12, 150) : 20 * int(rand, 6, 60);
  } while (!decimals((base * m) / 100, 1));
  const t = metaTarget(base, m);
  const off = Math.max(1, Math.round((base * int(rand, 1, 4)) / 100));
  const actual = Math.round(rand() < 0.5 ? t + off : t - off);
  return {
    a: base, b: actual, op: "→", answer: t, comma: true, steps: metaSteps(base, m, actual),
    hint: [{ hl: `${m}% de ${fmt(base)}` }, "·", "súmalo a la base"],
    display: { parts: [fmt(base), { op: "→" }, fmt(actual)], ask: "¿A cuánto tenía que llegar?", lead: `${pick(rand, META_LEAD)} · meta +${m}%` },
  };
};

// ---------------------------------------------------------------- margen de una mezcla

/** 70% al 30% y 30% al 10% → parte del menor: 10% · la diferencia: 20 puntos · 70% de 20 = 14 · 10 + 14 = 24 · = 24% */
export function mixSteps(sHi: number, mHi: number, mLo: number): string[] {
  const g = mHi - mLo, x = r2((sHi * g) / 100), ans = r2(mLo + x);
  return [`parte del menor: ${fmt(mLo)}%`, `diferencia: ${fmt(mHi)} − ${fmt(mLo)} = ${fmt(g)} puntos`, `${sHi}% de ${fmt(g)} = ${fmt(x)}`, `${fmt(mLo)} + ${fmt(x)} = ${fmt(ans)}`, `= ${fmt(ans)}%`];
}

/** Tres líneas: cada peso por su margen y se suman. 50% × 40 = 20 · 30% × 20 = 6 · 20% × 10 = 2 · 20 + 6 + 2 = 28 · = 28% */
export function mix3Steps(shares: number[], margins: number[]): string[] {
  const xs = shares.map((s, k) => r2((s * margins[k]) / 100));
  const ans = r2(xs.reduce((a, b) => a + b, 0));
  return [...shares.map((s, k) => `${s}% × ${fmt(margins[k])} = ${fmt(xs[k])}`), `${xs.map(fmt).join(" + ")} = ${fmt(ans)}`, `= ${fmt(ans)}%`];
}

export const mixValue = (shares: number[], margins: number[]) => r2(shares.reduce((t, s, k) => t + (s * margins[k]) / 100, 0));

const MIX_LEAD = ["Tienda: ropa y accesorios", "Cafetería: café y comida", "Banco: créditos y seguros", "Clínica: consultas y exámenes", "Software: licencias y servicios"];

/** hard = false: dos líneas (parte del menor + peso del mayor × la diferencia) · hard = true: tres líneas. */
export const mezcla: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    let sHi = 0, mHi = 0, mLo = 0;
    do {
      sHi = pick(rand, [20, 25, 30, 40, 60, 70, 75, 80]);
      mLo = 5 * int(rand, 1, 8);
      mHi = mLo + 5 * int(rand, 2, 8);
    } while (!decimals((sHi * (mHi - mLo)) / 100, 1) || mHi > 70);
    const sLo = 100 - sHi;
    const hiFirst = rand() < 0.5;
    const line = (s: number, m: number) => [`${s}%`, { w: "de las ventas al" }, `${m}%`];
    const parts = hiFirst ? [...line(sHi, mHi), { br: true as const }, ...line(sLo, mLo)] : [...line(sLo, mLo), { br: true as const }, ...line(sHi, mHi)];
    return {
      a: sHi, b: mHi * 100 + mLo, op: "→", answer: mixValue([sHi, sLo], [mHi, mLo]), comma: true, steps: mixSteps(sHi, mHi, mLo),
      hint: [{ hl: `${mLo}% + ${sHi}% de ${mHi - mLo}` }],
      display: { parts, ask: "¿Margen total?", unit: "%", lead: pick(rand, MIX_LEAD) },
    };
  }
  const shares = pick(rand, [[50, 30, 20], [40, 40, 20], [60, 30, 10], [50, 25, 25], [40, 30, 30], [70, 20, 10]]);
  let margins: number[] = [];
  do {
    margins = [0, 0, 0].map(() => 5 * int(rand, 1, 12));
  } while (new Set(margins).size < 3 || !decimals(mixValue(shares, margins), 1) || margins.some((m, k) => !decimals((shares[k] * m) / 100, 1)));
  const parts = shares.flatMap((s, k) => [...(k ? [{ br: true as const }] : []), `${s}%`, { w: "al" }, `${margins[k]}%`]);
  return {
    a: shares[0] * 10000 + shares[1] * 100 + shares[2], b: margins[0] * 10000 + margins[1] * 100 + margins[2], op: "→",
    answer: mixValue(shares, margins), comma: true, steps: mix3Steps(shares, margins),
    hint: [{ hl: "cada peso × su margen" }, "·", "y suma"],
    display: { parts, ask: "¿Margen total?", unit: "%", lead: pick(rand, MIX_LEAD) },
  };
};

// ---------------------------------------------------------------- elasticidad y descuentos

/** Volumen extra (%) para que un descuento d no baje la utilidad con margen m: d ÷ (m − d). */
export const breakEvenVolume = (m: number, d: number) => r2((d / (m - d)) * 100);

/** Pares (margen, descuento) en que d ÷ (m − d) queda exacto con a lo más un decimal. */
export const ELAST_PAIRS: [number, number][] = [
  [50, 10], [30, 10], [60, 20], [25, 5], [40, 20], [30, 5], [60, 10], [45, 5], [35, 10], [55, 5], [70, 20], [45, 15], [50, 25], [40, 8], [65, 15], [90, 10], [60, 12], [30, 15],
];

/** Margen 50% y descuento 10% → queda 50 − 10 = 40 por cada 100 · 10 ÷ 40 = 0,25 · = 25% más volumen */
export function elastVolSteps(m: number, d: number): string[] {
  const left = m - d;
  return [`queda: ${m} − ${d} = ${left} por cada 100`, `${d} ÷ ${left} = ${fmt(r4(d / left))}`, `= ${fmt(breakEvenVolume(m, d))}% más volumen`];
}

/** Ingreso por cada $100 de hoy si el precio cambia p% y la elasticidad es −e: (100 + p) × (100 − e × p) ÷ 100. */
export const revenueAfter = (p: number, e: number) => r2(((100 + p) * (100 - e * p)) / 100);

/** +10% de precio con elasticidad −1,5 → volumen: −1,5 × 10% = −15% · 1,1 × 0,85 = 0,935 · ingreso −6,5% · = 93,5 */
export function elastRevSteps(p: number, e: number): string[] {
  const v = r2(-e * p), P = r2(1 + p / 100), V = r2(1 + v / 100), R = revenueAfter(p, e);
  const sign = (x: number) => (x > 0 ? `+${fmt(x)}` : x < 0 ? `−${fmt(-x)}` : "0");
  return [`volumen: −${fmt(e)} × ${sign(p)}% = ${sign(v)}%`, `${fmt(P)} × ${fmt(V)} = ${fmt(r4(P * V))}`, `ingreso ${sign(r2(R - 100))}%`, `= ${fmt(R)}`];
}

export const ELAST_E = [0.5, 1, 1.5, 2, 2.5, 3];
export const ELAST_P = [5, 10, 20, -5, -10, -20];

const ELAST_LEAD = ["Café de grano", "Plan de celular", "Entrada al cine", "Pasaje en bus", "Suscripción de música", "Bebida en lata"];

/**
 * hard = false: margen y descuento → volumen extra para empatar, d ÷ (m − d).
 * hard = true: cambio de precio y elasticidad → ingreso por cada $100 de hoy.
 */
export const elasticidad: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const lead = pick(rand, ELAST_LEAD);
  if (!hard) {
    const [m, d] = pick(rand, ELAST_PAIRS);
    return {
      a: m, b: d, op: "→", answer: breakEvenVolume(m, d), comma: true, steps: elastVolSteps(m, d),
      hint: [{ hl: `${d} ÷ (${m} − ${d})` }],
      display: { parts: [{ w: "margen" }, `${m}%`, { br: true }, { w: "descuento" }, `${d}%`], ask: "¿Cuánto más volumen para empatar?", unit: "%", lead },
    };
  }
  let p = 0, e = 0;
  do {
    p = pick(rand, ELAST_P);
    e = pick(rand, ELAST_E);
  } while (!decimals(revenueAfter(p, e), 1) || 100 - e * p <= 0);
  return {
    a: p, b: e, op: "→", answer: revenueAfter(p, e), comma: true, steps: elastRevSteps(p, e),
    hint: [{ hl: `volumen: −${fmt(e)} × ${p > 0 ? "+" : "−"}${Math.abs(p)}%` }, "·", "precio × volumen"],
    display: { parts: [{ w: "precio" }, `${p > 0 ? "+" : "−"}${Math.abs(p)}%`, { br: true }, { w: "elasticidad" }, `−${fmt(e)}`], ask: "¿Ingreso por cada $100 de hoy?", lead },
  };
};

// ---------------------------------------------------------------- valor esperado

/** Dos etapas que tienen que salir las dos ("y"): las probabilidades se multiplican. */
export const VE_P = [20, 25, 40, 50, 60, 75, 80, 90];
export const VE_M = [100, 200, 300, 400, 500, 600, 800, 1000, 1200, 2000];

/** 60% y 50%, $800 millones → 60% × 50% = 30% · 30% de 800 = 240 · = 240 millones */
export function veAndSteps(p1: number, p2: number, m: number): string[] {
  const q = r2((p1 * p2) / 100), v = r2((q * m) / 100);
  return [`${p1}% × ${p2}% = ${fmt(q)}%`, `${fmt(q)}% de ${fmt(m)} = ${fmt(v)}`, `= ${fmt(v)} millones`];
}

/** 70% vende en 300 o 30% en 100 → 70% × 300 = 210 · 30% × 100 = 30 · 210 + 30 = 240 · = 240 millones */
export function veOrSteps(p: number, a: number, b: number): string[] {
  const x = r2((p * a) / 100), y = r2(((100 - p) * b) / 100);
  return [`${p}% × ${fmt(a)} = ${fmt(x)}`, `${100 - p}% × ${fmt(b)} = ${fmt(y)}`, `${fmt(x)} + ${fmt(y)} = ${fmt(r2(x + y))}`, `= ${fmt(r2(x + y))} millones`];
}

const VE_AND_LEAD: [string, string][] = [
  ["Licitación", "pasar el filtro y ganar"],
  ["Remedio nuevo", "aprobar dos fases"],
  ["Juicio", "llegar a sentencia y ganar"],
  ["Startup", "levantar plata y vender"],
  ["Minera", "encontrar el mineral y el permiso"],
];
const VE_OR_LEAD = ["Venta de un terreno", "Película: éxito o fracaso", "Proyecto inmobiliario", "Cosecha: buen o mal año", "Lanzamiento en dos escenarios"];

/** hard = false: "y" (dos probabilidades × monto) · hard = true: "o" (dos escenarios que se suman). En millones. */
export const valorEsperado: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    let p1 = 0, p2 = 0, m = 0;
    do {
      p1 = pick(rand, VE_P);
      p2 = pick(rand, VE_P);
      m = pick(rand, VE_M);
    } while (!decimals((p1 * p2) / 100, 1) || !decimals((p1 * p2 * m) / 10000, 1));
    const [lead, what] = pick(rand, VE_AND_LEAD);
    return {
      a: p1 * 100 + p2, b: m, op: "→", answer: r2((p1 * p2 * m) / 10000), comma: true, steps: veAndSteps(p1, p2, m),
      hint: [{ hl: `${p1}% × ${p2}%` }, "·", `de ${fmt(m)}`],
      display: { parts: [`${p1}%`, { op: "×" }, `${p2}%`, { br: true }, { w: "premio" }, `$${fmt(m)}`, { w: "millones" }], ask: "¿Valor esperado?", unit: "millones", lead: `${lead}: ${what}` },
    };
  }
  let p = 0, a = 0, b = 0;
  do {
    p = pick(rand, [10, 20, 25, 30, 40, 60, 70, 75, 80, 90]);
    a = 50 * int(rand, 4, 40);
    b = 10 * int(rand, 1, Math.floor(a / 20));
  } while (!decimals((p * a) / 100, 1) || !decimals(((100 - p) * b) / 100, 1));
  return {
    a: p, b: a * 10000 + b, op: "→", answer: r2((p * a + (100 - p) * b) / 100), comma: true, steps: veOrSteps(p, a, b),
    hint: [{ hl: `${p}% × ${fmt(a)}` }, "+", { hl: `${100 - p}% × ${fmt(b)}` }],
    display: { parts: [`${p}%`, { w: "→" }, `$${fmt(a)}`, { br: true }, `${100 - p}%`, { w: "→" }, `$${fmt(b)}`], ask: "¿Valor esperado?", unit: "millones", lead: pick(rand, VE_OR_LEAD) },
  };
};

export const DECIDIR_GENERATORS: Record<string, Generator> = {
  "fin.total-desde-porcentaje": totalDesdePct,
  "fin.umbral-sin-dividir": metaUmbral,
  "fin.promedio-ponderado-por-mezcla": mezcla,
  "fin.elasticidad": elasticidad,
  "pru.valor-esperado": valorEsperado,
};
