// Finanzas cortas y estimación (hito C·2): dar vuelta un %, cambios seguidos, volver al punto de partida, puntos o %,
// markup y margen, P/E, renta perpetua, raíz cuadrada aproximada y crecimiento chico.
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/cortas.test.ts.
import { fmt } from "./facts";
import type { Generator, HintPart, PromptPart, Tol } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
const r1 = (x: number) => round(x, 1);
const r2 = (x: number) => round(x, 2);
const r3 = (x: number) => round(x, 3);
/** "=" si lo que se escribe es exacto; si no, "≈". */
const eq = (exact: number, shown: number) => (Math.abs(exact - shown) < 1e-9 ? "=" : "≈");
/** +20, −30 */
const signed = (d: number) => `${d < 0 ? "−" : "+"}${fmt(Math.abs(d))}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Repite hasta que `ok` (máximo 300 intentos; siempre hay casos válidos). */
function until<T>(make: () => T, ok: (x: T) => boolean): T {
  let x = make();
  for (let i = 0; i < 300 && !ok(x); i++) x = make();
  return x;
}

/** Margen de las respuestas en %: medio punto. */
export const TOL_PTS: Tol = { abs: 0.5 };

// ---------------------------------------------------------------- x% de y = y% de x

/** Los números que conviene poner como porcentaje, con su fracción: 25% es un cuarto. */
const QUARTERS: Record<number, { word: string; mul: number; div: number }> = {
  25: { word: "un cuarto", mul: 1, div: 4 },
  50: { word: "la mitad", mul: 1, div: 2 },
  75: { word: "tres cuartos", mul: 3, div: 4 },
};
export const TURN_BIG = [150, 250, 350, 450];

/** ¿Conviene dar vuelta "p% de n"? El número es 25, 50 o 75, o una centena y media. */
export const isTurn = (p: number, n: number) => (n in QUARTERS || TURN_BIG.includes(n)) && !(p in QUARTERS) && p % 10 !== 0;

/** 16% de 25 → 16% de 25 = 25% de 16 · un cuarto: 16 ÷ 4 = 4 · = 4. Con 250: 2,5 × 12 = 30. */
export function vueltaSteps(p: number, n: number): string[] {
  const ans = r2((p * n) / 100), q = QUARTERS[n];
  const how = !q
    ? `${fmt(n)}% es ${fmt(n / 100)} veces: ${fmt(n / 100)} × ${p} = ${fmt(ans)}`
    : q.mul === 1 ? `${q.word}: ${p} ÷ ${q.div} = ${fmt(ans)}` : `${q.word}: ${p} ÷ ${q.div} × ${q.mul} = ${fmt(ans)}`;
  return [`${p}% de ${fmt(n)} = ${fmt(n)}% de ${p}`, how, `= ${fmt(ans)}`];
}

/** hard = false: el número es 25 o 50 (un cuarto o la mitad) · hard = true: 75, o centenas y media (150 a 450). */
export const vuelta: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const n = !hard ? pick(rand, [25, 25, 50]) : rand() < 0.4 ? 75 : pick(rand, TURN_BIG);
  const p = n === 50 ? until(() => int(rand, 12, 98), (k) => isTurn(k, n))
    : n < 100 ? until(() => 4 * int(rand, 2, 24), (k) => isTurn(k, n))
      : until(() => 2 * int(rand, 1, 12), (k) => isTurn(k, n));
  return {
    a: p, b: n, op: "%", answer: r2((p * n) / 100), comma: true, steps: vueltaSteps(p, n),
    hint: [{ hl: `${fmt(n)}% de ${p}` }],
    display: { parts: [`${p}%`, { w: "de" }, fmt(n)] },
  };
};

// ---------------------------------------------------------------- cambios sucesivos: a + b + ab

/** Dos cambios seguidos, en %: +20 y +10 → 32 · +20 y −20 → −4. */
export const twoChanges = (a: number, b: number) => r2(a + b + (a * b) / 100);

/** +20 y +10: 20 + 10 = 30 · 20% de 10 = 2, se suma · 30 + 2 = 32 · = 32%. El producto se resta solo si los signos son distintos. */
export function sucesivosSteps(a: number, b: number): string[] {
  const s = a + b, x = Math.abs(a), y = Math.abs(b), prod = r2((x * y) / 100), total = twoChanges(a, b);
  const end = `= ${fmt(Math.abs(total))}%`;
  if (a > 0 && b > 0) return [`${x} + ${y} = ${s}`, `${x}% de ${y} = ${fmt(prod)}, se suma`, `${s} + ${fmt(prod)} = ${fmt(total)}`, end];
  if (a < 0 && b < 0) return [`baja ${x} + ${y} = ${x + y}`, `${x}% de ${y} = ${fmt(prod)}, se devuelve`, `${x + y} − ${fmt(prod)} = ${fmt(-total)}`, end];
  return [`${signed(a)} y ${signed(b)} → ${s ? signed(s) : "0"}`, `${x}% de ${y} = ${fmt(prod)}, se resta`, `${s ? signed(s) : "0"} y ${signed(-prod)} → ${signed(total)}`, end];
}

export const CHANGES = [5, 10, 20, 25, 30, 40, 50];
const LEAD_UP = ["Ventas, dos años seguidos", "Precio, dos alzas", "Clientes, dos años seguidos"];
const LEAD_DOWN = ["Descuento sobre descuento", "Ventas, dos años malos"];
const LEAD_MIX = ["Una acción, dos días", "Ventas, dos años", "Precio, dos cambios"];

/** hard = false: dos alzas · hard = true: dos bajas, o una de cada una. Se pregunta "sube" o "baja", y nunca queda en 0. */
export const sucesivos: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const both = hard && rand() < 0.4;
  const [a, b] = until(
    () => {
      const x = pick(rand, CHANGES), y = pick(rand, CHANGES);
      return !hard ? [x, y] : both ? [-x, -y] : rand() < 0.5 ? [x, -y] : [-x, y];
    },
    ([x, y]) => twoChanges(x, y) !== 0 && Number.isInteger(r2(twoChanges(x, y) * 10)) && (Math.abs(x) % 10 === 0 || Math.abs(y) % 10 === 0),
  );
  const t = twoChanges(a, b);
  const prod = r2((Math.abs(a) * Math.abs(b)) / 100);
  const hint: HintPart[] = [{ hl: a + b ? signed(a + b) : "0" }, "y", { hl: signed(a * b > 0 ? prod : -prod) }];
  return {
    a, b, op: "→", answer: Math.abs(t), comma: true, steps: sucesivosSteps(a, b), hint,
    display: {
      parts: [`${signed(a)}%`, { w: "y luego" }, `${signed(b)}%`], unit: "%",
      ask: t > 0 ? "¿Cuánto sube en total, en %?" : "¿Cuánto baja en total, en %?",
      lead: pick(rand, !hard ? LEAD_UP : both ? LEAD_DOWN : LEAD_MIX),
    },
  };
};

// ---------------------------------------------------------------- volver al punto de partida

/** Lo que hay que bajar para deshacer un alza de `a`% (o subir, si `a` es negativo), en %: 25 → 20 · −50 → 100. */
export const backPct = (a: number) => (100 * Math.abs(a)) / (100 + a);

/** Sube 25% → 100 queda en 125 · sobran 25 de 125: 25 ÷ 125 = 0,2 · = 20%. */
export function volverSteps(a: number): string[] {
  const now = 100 + a, x = Math.abs(a), q = x / now, back = backPct(a);
  return [
    `100 queda en ${fmt(now)}`,
    `${a > 0 ? "sobran" : "faltan"} ${fmt(x)}, medidos en ${fmt(now)}`,
    `${fmt(x)} ÷ ${fmt(now)} ${eq(q, r3(q))} ${fmt(r3(q))}`,
    `= ${fmt(r1(back))}%`,
  ];
}

export const BACK_UP = [10, 20, 25, 30, 40, 50, 60, 100, 150, 200, 300];
export const BACK_DOWN = [10, 20, 25, 30, 40, 50, 60, 75, 80, 90];

/** hard = false: subió, ¿cuánto baja para volver? · hard = true: cayó, ¿cuánto tiene que subir? */
export const volver: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const a = hard ? -pick(rand, BACK_DOWN) : pick(rand, BACK_UP), x = Math.abs(a);
  return {
    a, b: 100 + a, op: "→", answer: r1(backPct(a)), comma: true, tol: TOL_PTS, steps: volverSteps(a),
    hint: [{ hl: `${fmt(x)} ÷ ${fmt(100 + a)}` }],
    display: {
      parts: [{ w: hard ? "cae" : "sube" }, `${fmt(x)}%`], unit: "%",
      ask: hard ? "¿Cuánto sube para volver?" : "¿Cuánto baja para volver?",
      lead: pick(rand, ["Una acción", "Un precio", "Un fondo"]),
    },
  };
};

// ---------------------------------------------------------------- puntos porcentuales o %

/** De un % a otro (desde, hasta), con cambio relativo de a lo más un decimal. */
export const POINT_PAIRS: [number, number][] = [
  [20, 25], [10, 12], [40, 50], [25, 30], [30, 33], [50, 60], [8, 10], [12, 15], [20, 22], [40, 42], [5, 6], [16, 20], [4, 5], [2, 3],
  [25, 20], [10, 8], [50, 40], [20, 18], [40, 30], [5, 4], [60, 45], [8, 6], [12, 9], [20, 15],
];
/** Con números chicos, una tasa; con grandes, un margen o una participación. */
const pointLeads = (from: number) => (from <= 12 ? ["Tasa de interés", "Desempleo", "Conversión a venta"] : ["Margen", "Participación de mercado"]);

/** 20% → 25%: en puntos, 25 − 20 = 5; en %, 5 ÷ 20 = 0,25. */
export function puntosSteps(from: number, to: number, rel: boolean): string[] {
  const d = Math.abs(to - from), sub = to > from ? `${to} − ${from} = ${d}` : `${from} − ${to} = ${d}`;
  return rel ? [`${sub} puntos`, `${d} ÷ ${from} = ${fmt(r3(d / from))}`, `= ${fmt(r1((d / from) * 100))}%`] : [`${sub}`, `= ${d} puntos`];
}

/** 20% que sube 10% → 10% de 20 = 2 · 20 + 2 · = 22%. En puntos: 20 + 10 = 30. */
export function llegaSteps(from: number, x: number, rel: boolean): string[] {
  if (!rel) return ["los puntos se suman tal cual", `${from} + ${x} = ${from + x}`, `= ${from + x}%`];
  const d = r2((from * x) / 100);
  return [`${x}% de ${from} = ${fmt(d)}`, `${from} + ${fmt(d)} = ${fmt(r2(from + d))}`, `= ${fmt(r2(from + d))}%`];
}

/**
 * hard = false: de un % a otro, ¿cuántos puntos? o ¿cuánto en %? · hard = true: un % que sube x% o x puntos, ¿a cuánto llega?
 * La cifra es la misma y la palabra decide.
 */
export const puntos: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const rel = rand() < (hard ? 0.55 : 0.6);
  if (hard) {
    const from = pick(rand, [10, 15, 20, 25, 30, 40, 50, 60]), x = pick(rand, [5, 10, 20, 30]);
    return {
      a: from, b: x, op: rel ? "%" : "+", answer: rel ? r2(from + (from * x) / 100) : from + x, comma: true, steps: llegaSteps(from, x, rel),
      hint: rel ? [{ hl: `${x}% de ${from}` }, "y se suma"] : [{ hl: `${from} + ${x}` }],
      display: { parts: [`${from}%`, { w: "sube" }, ...(rel ? [`${x}%`] : [String(x), { w: "puntos" }])], ask: "¿A cuánto llega?", unit: "%", lead: pick(rand, pointLeads(from)) },
    };
  }
  const [from, to] = pick(rand, POINT_PAIRS), up = to > from, d = Math.abs(to - from);
  return {
    a: from, b: to, op: rel ? "→" : "−", answer: rel ? r1((d / from) * 100) : d, comma: true, steps: puntosSteps(from, to, rel),
    hint: rel ? [{ hl: `${d} ÷ ${from}` }] : [{ hl: up ? `${to} − ${from}` : `${from} − ${to}` }],
    display: {
      parts: [`${from}%`, { op: "→" }, `${to}%`], lead: pick(rand, pointLeads(Math.min(from, to))), unit: rel ? "%" : "puntos",
      ask: rel ? `¿Cuánto ${up ? "sube" : "baja"}, en %?` : `¿Cuántos puntos ${up ? "sube" : "baja"}?`,
    },
  };
};

// ---------------------------------------------------------------- markup y margen

export const MARKUPS = [10, 20, 25, 30, 40, 50, 60, 100, 150, 200, 300];
/** Markup k% sobre el costo → margen sobre el precio, en %: 25 → 20. */
export const marginOf = (k: number) => (100 * k) / (100 + k);

/** Markup 25% → costo 100, precio 125 · 25 ÷ 125 = 0,2 · = 20% */
export function markupSteps(k: number): string[] {
  const q = k / (100 + k);
  return [`costo 100, precio ${fmt(100 + k)}`, `${fmt(k)} ÷ ${fmt(100 + k)} ${eq(q, r3(q))} ${fmt(r3(q))}`, `= ${fmt(r1(marginOf(k)))}%`];
}

/** Costo 6.000 y margen 40% → el costo es 60% del precio · 6.000 ÷ 3 = 2.000 · 2.000 × 5 = 10.000 · = 10.000 */
export function precioSteps(cost: number, m: number): string[] {
  const q = 100 - m, g = gcd(q, 100), num = q / g, den = 100 / g, one = cost / num;
  const head = `el costo es ${q}% del precio: ${num}/${den}`;
  return num === 1 ? [head, `${fmt(cost)} × ${den} = ${fmt(cost * den)}`, `= ${fmt(cost * den)}`]
    : [head, `${fmt(cost)} ÷ ${num} = ${fmt(one)}`, `${fmt(one)} × ${den} = ${fmt(one * den)}`, `= ${fmt(one * den)}`];
}

export const PRICE_MARGINS = [20, 25, 30, 40, 50, 60];
export const PRICES = [2000, 4000, 5000, 8000, 10000, 12000, 16000, 20000, 24000, 30000, 40000, 60000, 80000];

/** hard = false: del markup al margen · hard = true: costo y margen que se quiere → precio (dividir por 1 − margen). */
export const markup: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const k = pick(rand, MARKUPS);
    return {
      a: k, b: 100 + k, op: "→", answer: r1(marginOf(k)), comma: true, tol: TOL_PTS, steps: markupSteps(k),
      hint: [{ hl: `${fmt(k)} ÷ ${fmt(100 + k)}` }],
      display: { parts: [{ w: "markup" }, `${fmt(k)}%`], ask: "¿Qué margen es, sobre el precio?", unit: "%", lead: "Recargo sobre el costo" },
    };
  }
  const m = pick(rand, PRICE_MARGINS), price = pick(rand, PRICES), cost = (price * (100 - m)) / 100;
  return {
    a: cost, b: 100 - m, op: "÷", answer: price, steps: precioSteps(cost, m),
    hint: [{ hl: `${fmt(cost)} es ${100 - m}%` }, "del precio"],
    display: { parts: [`$${fmt(cost)}`, { w: "costo" }], ask: `¿A qué precio, para un margen de ${m}%?`, lead: "Poner precio" },
  };
};

// ---------------------------------------------------------------- P/E y rendimiento

export const TOL_PE: Tol = { abs: 0.1 };
export const MULTS = [5, 8, 10, 12.5, 15, 16, 20, 25, 30, 40, 50];
export const YIELDS_PE = [2, 2.5, 4, 5, 8, 10, 12.5, 20];

/** P/E 20 → 100 ÷ 20 = 5 · = 5% · rendimiento 8% → 100 ÷ 8 = 12,5 · = 12,5 veces */
export function peSteps(x: number, toYield: boolean): string[] {
  const v = 100 / x;
  return [toYield ? `pagas ${fmt(x)} por cada 1 de utilidad` : `por cada 100 pagados, ${fmt(x)} de utilidad`, `100 ÷ ${fmt(x)} ${eq(v, r2(v))} ${fmt(r2(v))}`, `= ${fmt(r2(v))}${toYield ? "%" : " veces"}`];
}

/** Precio 3.000 y utilidad 150 → 3.000 ÷ 150 = 20 · 100 ÷ 20 = 5 · = 5% */
export function pePriceSteps(price: number, eps: number): string[] {
  const pe = price / eps;
  return [`P/E: ${fmt(price)} ÷ ${fmt(eps)} = ${fmt(pe)}`, `100 ÷ ${fmt(pe)} = ${fmt(r2(100 / pe))}`, `= ${fmt(r2(100 / pe))}%`];
}

/** hard = false: del P/E al rendimiento · hard = true: precio y utilidad por acción → rendimiento, o del rendimiento al P/E. */
export const pe: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (hard && rand() < 0.6) {
    const mult = pick(rand, [5, 8, 10, 12.5, 20, 25, 40, 50]), eps = pick(rand, [20, 40, 60, 80, 120, 150, 200, 300, 400]), price = mult * eps;
    return {
      a: price, b: eps, op: "→", answer: r2(100 / mult), comma: true, tol: TOL_PE, steps: pePriceSteps(price, eps),
      hint: [{ hl: `P/E ${fmt(mult)}` }, "·", `100 ÷ ${fmt(mult)}`],
      display: { parts: [`$${fmt(price)}`, { w: "precio" }, { br: true }, `$${fmt(eps)}`, { w: "utilidad" }], ask: "¿Qué rendimiento da, en %?", unit: "%" },
    };
  }
  const toYield = !hard, x = pick(rand, toYield ? MULTS : YIELDS_PE);
  return {
    a: 100, b: x, op: "÷", answer: r2(100 / x), comma: true, tol: toYield ? TOL_PE : {}, steps: peSteps(x, toYield), hint: [{ hl: `100 ÷ ${fmt(x)}` }],
    display: toYield
      ? { parts: [{ w: "P/E" }, fmt(x)], ask: "¿Qué rendimiento da, en %?", unit: "%", lead: "Precio dividido por utilidad" }
      : { parts: [`${fmt(x)}%`, { w: "de rendimiento" }], ask: "¿A qué P/E equivale?", unit: "veces", lead: "Utilidad dividida por precio" },
  };
};

// ---------------------------------------------------------------- renta perpetua y Gordon

/** Cuántas veces el flujo vale una renta para siempre: 5% → 20 · 4% → 25. */
export const PERP: Record<number, number> = { 2: 50, 2.5: 40, 4: 25, 5: 20, 8: 12.5, 10: 10 };
export const FLOWS = [2, 4, 6, 8, 10, 12, 20, 30, 40, 50, 60, 80, 100, 120, 200];

/** 100 al año, 8% y crece 3% → 8 − 3 = 5 · 5% son 20 veces: 100 ÷ 5 = 20 · 100 × 20 = 2.000 · = 2.000 millones */
export function gordonSteps(flow: number, r: number, g: number): string[] {
  const s = r2(r - g), m = 100 / s;
  return [
    ...(g ? [`${fmt(r)}% − ${fmt(g)}% = ${fmt(s)}%`] : []),
    `veces: 100 ÷ ${fmt(s)} = ${fmt(m)}`,
    `${fmt(flow)} × ${fmt(m)} = ${fmt(flow * m)}`,
    `= ${fmt(flow * m)} millones`,
  ];
}

/** hard = false: flujo parejo, sin crecer · hard = true: flujo que crece g% al año, se divide por r − g. */
export const gordon: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const flow = pick(rand, FLOWS);
  const [s, g] = until(() => [Number(pick(rand, Object.keys(PERP))), hard ? pick(rand, [1, 2, 3, 4]) : 0], ([x, y]) => !hard || x + y >= 6);
  const r = r2(s + g), m = PERP[s];
  const parts: PromptPart[] = [fmt(flow), { w: hard ? "el próximo año" : "al año" }, { br: true }, `${fmt(r)}%`, { w: "de tasa" }];
  return {
    a: flow, b: r, op: "→", answer: flow * m, comma: true, steps: gordonSteps(flow, r, g),
    hint: [{ hl: hard ? `${fmt(r)} − ${g} = ${fmt(s)}` : `${fmt(s)}%` }, "·", `${fmt(m)} veces`],
    display: { parts, ask: hard ? `Después crece ${g}% al año. ¿Cuánto vale hoy?` : "Para siempre. ¿Cuánto vale hoy?", unit: "millones" },
  };
};

// ---------------------------------------------------------------- raíz cuadrada aproximada

/** Margen de la raíz: 1%. Decir solo la raíz del cuadrado vecino queda afuera. */
export const TOL_RAIZ: Tol = { rel: 0.01 };

/** La raíz al ojo de n: parte de r² (el cuadrado más cercano) y reparte lo que sobra o falta en el doble de r. */
export function rootGuess(n: number) {
  const r = Math.round(Math.sqrt(n)), d = n - r * r;
  return { r, d, fix: Math.abs(d) / (2 * r), approx: r + d / (2 * r) };
}

/** √39 → 6 × 6 = 36, sobran 3 · 3 ÷ 12 = 0,25 · 6 + 0,25 = 6,25 · = 6,245 */
export function raizapSteps(n: number): string[] {
  const { r, d, fix } = rootGuess(n), f = r2(fix), at = r2(d > 0 ? r + f : r - f);
  return [
    `${r} × ${r} = ${fmt(r * r)}, ${d > 0 ? "sobran" : "faltan"} ${Math.abs(d)}`,
    `${Math.abs(d)} ÷ ${2 * r} ${eq(fix, f)} ${fmt(f)}`,
    `${r} ${d > 0 ? "+" : "−"} ${fmt(f)} = ${fmt(at)}`,
    `= ${fmt(r3(Math.sqrt(n)))}`,
  ];
}

/** Cuadrados que se saben de memoria: hasta 12, y los redondos o conocidos. */
export const KNOWN_ROOTS = [4, 5, 6, 7, 8, 9, 10, 11, 12];
export const BIG_ROOTS = [13, 14, 15, 16, 20, 25, 30];
/** Sirve: el vecino solo queda a más de 1,5% y la corrección deja a menos de 0,8%. */
export const rootOk = (n: number) => {
  const { r, d, approx } = rootGuess(n), real = Math.sqrt(n);
  return d !== 0 && Math.abs(r / real - 1) > 0.015 && Math.abs(approx / real - 1) < 0.008;
};

/** hard = false: el cuadrado queda abajo y sobra · hard = true: queda arriba y falta, o números de 3 cifras. */
export const raizap: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const n = until(
    () => {
      const r = pick(rand, hard && rand() < 0.5 ? BIG_ROOTS : KNOWN_ROOTS), d = int(rand, 1, r);
      return hard && (r <= 12 || rand() < 0.5) ? r * r - d : r * r + d;
    },
    (x) => rootOk(x) && (!hard ? rootGuess(x).d > 0 : x > 150 || rootGuess(x).d < 0),
  );
  const { r, d, approx } = rootGuess(n);
  return {
    a: n, b: 2, op: "√", answer: r3(Math.sqrt(n)), approx: r2(approx), comma: true, tol: TOL_RAIZ, steps: raizapSteps(n),
    hint: [{ hl: `${r}² = ${fmt(r * r)}` }, "·", `${d > 0 ? "sobran" : "faltan"} ${Math.abs(d)}`],
    display: { parts: [{ rad: fmt(n), n: 2 }], ask: "Más o menos, ¿cuánto es?" },
  };
};

// ---------------------------------------------------------------- (1 + x)ⁿ ≈ 1 + nx

/** Crecer x% durante n años, en %: 2 y 5 → 10,41. */
export const growth = (x: number, n: number) => ((1 + x / 100) ** n - 1) * 100;
/** Lo que falta al sumar: la mitad del cuadrado de la suma. 15% → 15% de 15 = 2,25, la mitad 1,125. */
export const growthFix = (s: number) => (s * s) / 200;

/** 2% por 5 años → 5 × 2 = 10 · ≈ 10% · = 10,41%. Sobre 10% se agrega la mitad del cuadrado. */
export function linealSteps(x: number, n: number, fix: boolean): string[] {
  const s = r2(x * n), real = r2(growth(x, n));
  if (!fix) return [`${n} × ${fmt(x)} = ${fmt(s)}`, `≈ ${fmt(s)}%, lo demás es muy chico`, `= ${fmt(real)}%`];
  const sq = r2((s * s) / 100), half = r1(sq / 2);
  return [`${n} × ${fmt(x)} = ${fmt(s)}`, `${fmt(s)}% de ${fmt(s)} ${eq((s * s) / 100, sq)} ${fmt(sq)}, la mitad ${eq(sq / 2, half)} ${fmt(half)}`, `${fmt(s)} + ${fmt(half)} = ${fmt(r1(s + half))}`, `= ${fmt(real)}%`];
}

/** Subió 6% en 2 años: ¿cuánto por año? 6 ÷ 2 = 3 (real 2,96). */
export const perYear = (total: number, n: number) => ((1 + total / 100) ** (1 / n) - 1) * 100;
export const linealBackSteps = (t: number, n: number) => [`${fmt(t)} ÷ ${n} = ${fmt(r2(t / n))}`, `= ${fmt(r2(perYear(t, n)))}%`];

const combos = (xs: number[], ns: number[], ok: (x: number, n: number) => boolean) => xs.flatMap((x) => ns.filter((n) => ok(x, n)).map((n): [number, number] => [x, n]));
/** Suma de hasta 10%: basta con multiplicar. */
export const SMALL = combos([0.5, 1, 1.5, 2, 2.5, 3, 4, 5], [2, 3, 4, 5, 6, 8, 10], (x, n) => x * n >= 3 && x * n <= 10);
/** De 12 a 24%: sumar no alcanza (queda a más de 0,55 puntos) y la mitad del cuadrado sí (a menos de 0,45). */
export const MEDIUM = combos([1.5, 2, 2.5, 3, 4, 5, 6], [3, 4, 5, 6, 7, 8, 10], (x, n) => {
  const s = x * n, real = growth(x, n);
  return s >= 12 && s <= 24 && real - s > 0.55 && Math.abs(s + r1(growthFix(s)) - real) < 0.45;
});
/** Total en n años que se reparte parejo. */
export const BACK: [number, number][] = [[4, 2], [6, 2], [8, 2], [10, 2], [6, 3], [9, 3], [8, 4], [10, 4], [10, 5], [6, 4], [5, 2], [3, 2]];

/** hard = false: crece poco (hasta 10%) o la vuelta, por año · hard = true: de 12 a 24%, con la corrección. */
export const lineal: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard && rand() < 0.3) {
    const [t, n] = pick(rand, BACK);
    return {
      a: t, b: n, op: "÷", answer: r2(perYear(t, n)), approx: r2(t / n), comma: true, tol: { abs: 0.3 }, steps: linealBackSteps(t, n),
      hint: [{ hl: `${t} ÷ ${n}` }],
      display: { parts: [`+${t}%`, { w: "en" }, String(n), { w: "años" }], ask: "¿Cuánto fue por año, en %?", unit: "%", lead: "Subió parejo" },
    };
  }
  const [x, n] = pick(rand, hard ? MEDIUM : SMALL), s = r2(x * n), fix = r1(growthFix(s));
  return {
    a: x, b: n, op: "→", answer: r2(growth(x, n)), approx: hard ? r1(s + fix) : s, comma: true, tol: TOL_PTS, steps: linealSteps(x, n, hard),
    hint: hard ? [{ hl: `${fmt(s)}%` }, "y", { hl: `la mitad de ${fmt(s)}% de ${fmt(s)}` }] : [{ hl: `${n} × ${fmt(x)}` }],
    display: { parts: [`+${fmt(x)}%`, { w: "al año," }, String(n), { w: "años" }], ask: "¿Cuánto crece en total, en %?", unit: "%", lead: pick(rand, ["Ventas", "Sueldo", "Gasto fijo"]) },
  };
};

/** Generadores por id de técnica del catálogo (generators.ts los suma a GENERATORS). */
export const CORTAS_GENERATORS: Record<string, Generator> = {
  "fin.x-de-y-y-de-x": vuelta,
  "fin.cambios-sucesivos-a-b-ab": sucesivos,
  "fin.subir-y-bajar-no-es-simetrico": volver,
  "fin.puntos-porcentuales-vs-porcentaje": puntos,
  "fin.margen-vs-markup": markup,
  "fin.p-e-rendimiento": pe,
  "fin.perpetuidad-y-gordon": gordon,
  "rai.linealizacion": raizap,
  "est.1-x-1-nx": lineal,
};
