// Reuniones y vida diaria (hito C·3): contar hacia arriba, % de un %, puntos base, por persona y al mes, velocidad media,
// tamaño de un mercado, comparar fracciones y redondear en sentidos opuestos.
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/diarias.test.ts.
import { fmt } from "./facts";
import type { Generator, HintPart, Problem, PromptPart, Tol } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Borra el ruido del punto flotante. */
const clean = (x: number) => Math.round(x * 1e6) / 1e6;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const eq = (exact: number, shown: number) => (Math.abs(exact - shown) < 1e-9 ? "=" : "≈");
const sum = (xs: readonly number[]) => xs.reduce((t, x) => t + x, 0);

/** Repite hasta que `ok` (máximo 2.000 intentos; siempre hay casos válidos). */
function until<T>(make: () => T, ok: (x: T) => boolean): T {
  let x = make();
  for (let i = 0; i < 2000 && !ok(x); i++) x = make();
  return x;
}

// ---------------------------------------------------------------- contar hacia arriba

/** ¿Conviene contar hacia arriba en a − b? Cuando hay que pedir prestado: 832 − 467. */
export const isUp = (a: number, b: number) => a > b && b >= 100 && b % 100 > a % 100;

/** El redondo siguiente: 467 → 500 · 13.650 → 14.000. */
export const nextRound = (b: number, unit: number) => Math.ceil(b / unit) * unit;

/** 832 − 467 → 467 → 500: 33 · 500 → 832: 332 · 33 + 332 = 365 · = 365 */
export function arribaSteps(a: number, b: number, unit = 100): string[] {
  const m = nextRound(b, unit), u = m - b, v = a - m;
  return [`de ${fmt(b)} a ${fmt(m)}: ${fmt(u)}`, `de ${fmt(m)} a ${fmt(a)}: ${fmt(v)}`, `${fmt(u)} + ${fmt(v)} = ${fmt(a - b)}`, `= ${fmt(a - b)}`];
}

/** Una hora en minutos desde medianoche → "9:40". */
export const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

/** De 9:40 a 13:15 → 20 min hasta las 10:00, 3 horas hasta las 13:00 y 15 min más: 215. */
export function horaSteps(from: number, to: number): string[] {
  const h0 = nextRound(from, 60), h1 = Math.floor(to / 60) * 60, u = h0 - from, v = h1 - h0, w = to - h1, n = v / 60;
  return [
    `hasta las ${clock(h0)}: ${u} min`,
    `${n === 1 ? "1 hora" : `${n} horas`} hasta las ${clock(h1)}: ${v} min`,
    `hasta las ${clock(to)}: ${w} min`,
    `${u} + ${v} + ${w} = ${to - from}`,
    `= ${to - from} min`,
  ];
}

export const BILLS = [20000, 50000];

/** hard = false: restas de 3 cifras con reserva · hard = true: el vuelto de un billete grande, o los minutos entre dos horas. */
export const arriba: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const [a, b] = until(() => [int(rand, 312, 979), int(rand, 123, 879)], ([x, y]) => isUp(x, y) && x - y > 120 && y % 100 >= 25 && y % 100 <= 78 && x % 10 !== 0 && y % 10 !== 0);
    return { a, b, op: "−", answer: a - b, steps: arribaSteps(a, b), hint: [{ hl: `de ${b} a ${nextRound(b, 100)}` }, "y de ahí", { hl: `a ${a}` }], display: { parts: [String(a), { op: "−" }, String(b)] } };
  }
  if (rand() < 0.5) {
    const bill = pick(rand, BILLS), b = until(() => 10 * int(rand, bill === 20000 ? 1010 : 2010, (bill - 1200) / 10), (x) => x % 1000 >= 200 && x % 1000 <= 900 && x % 100 !== 0);
    return {
      a: bill, b, op: "→", answer: bill - b, steps: arribaSteps(bill, b, 1000), hint: [{ hl: `de ${fmt(b)} a ${fmt(nextRound(b, 1000))}` }, "y sigue"],
      display: { parts: [`$${fmt(b)}`], lead: `Pagas con $${fmt(bill)}`, ask: "¿Cuánto te dan de vuelto?" },
    };
  }
  const [from, to] = until(() => [5 * int(rand, 84, 228), 5 * int(rand, 96, 276)], ([x, y]) => {
    const h0 = nextRound(x, 60), h1 = Math.floor(y / 60) * 60;
    return x % 60 >= 20 && y % 60 !== 0 && h1 - h0 >= 60 && h1 - h0 <= 240;
  });
  return {
    a: from, b: to, op: "→", answer: to - from, steps: horaSteps(from, to), hint: [{ hl: `hasta las ${clock(nextRound(from, 60))}` }, "y sigue por horas"],
    display: { parts: [{ w: "de las" }, clock(from), { br: true }, { w: "a las" }, clock(to)], ask: "¿Cuántos minutos son?", unit: "min" },
  };
};

// ---------------------------------------------------------------- porcentaje de un porcentaje

/** 30% del 40% → 3 × 4 = 12 · = 12% · con un cinco: 25 × 60 = 1.500, sin dos ceros. */
export function pctpctSteps(p: number, q: number): string[] {
  const ans = r2((p * q) / 100);
  const how = p % 10 === 0 && q % 10 === 0 ? `${p / 10} × ${q / 10} = ${fmt(ans)}` : `${p} × ${q} = ${fmt(p * q)}, sin dos ceros`;
  return [how, `= ${fmt(ans)}%`];
}

/** 2.000 visitas, 40% y de esas 25% → 40% de 25% = 10% · 10% de 2.000 = 200. */
export function embudoSteps(n: number, p: number, q: number): string[] {
  const j = r2((p * q) / 100), ans = clean((n * p * q) / 1e4);
  return [`${p}% × ${q}% = ${fmt(j)}%`, `${fmt(j)}% de ${fmt(n)} = ${fmt(ans)}`, `= ${fmt(ans)}`];
}

export const PCTS = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90];
const FUNNELS: [string, string, string][] = [
  ["visitas", "agregan al carro", "pagan"], ["llamadas", "contestan", "compran"], ["postulantes", "pasan a entrevista", "quedan"], ["correos", "se abren", "responden"],
];

/** hard = false: p% del q% · hard = true: un embudo con personas (n, de esos p%, de esos q%). */
export const pctpct: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const [p, q] = until(() => [pick(rand, PCTS), pick(rand, PCTS)], ([x, y]) => (x % 10 === 0 || y % 10 === 0) && x * y >= 200);
    return {
      a: p, b: q, op: "→", answer: r2((p * q) / 100), comma: true, steps: pctpctSteps(p, q),
      hint: p % 10 === 0 && q % 10 === 0 ? [{ hl: `${p / 10} × ${q / 10}` }] : [{ hl: `${p} × ${q}` }, "y quita dos ceros"],
      display: { parts: [`${p}%`, { w: "del" }, `${q}%`], ask: "¿Cuánto es del total?", unit: "%" },
    };
  }
  const [n, p, q] = until(() => [pick(rand, [200, 400, 500, 1000, 2000, 3000, 5000, 8000, 10000]), pick(rand, PCTS), pick(rand, PCTS)], ([m, x, y]) => {
    const j = (x * y) / 100;
    return x % 10 === 0 && Number.isInteger(j) && j <= 30 && Number.isInteger(clean((m * j) / 100));
  });
  const [who, first, then] = pick(rand, FUNNELS), j = (p * q) / 100;
  return {
    a: n, b: p * 100 + q, op: "→", answer: clean((n * p * q) / 1e4), steps: embudoSteps(n, p, q), hint: [{ hl: `${p}% × ${q}% = ${fmt(j)}%` }],
    display: { parts: [fmt(n), { w: who }, { br: true }, `${p}%`, { w: first }], ask: `De esos, ${q}% ${then}. ¿Cuántos son?` },
  };
};

// ---------------------------------------------------------------- puntos base

/** 25 pb de 2.000 → 100 pb son 1%: 20 · 25 pb son 1/4 · = 5 */
export function pbSteps(pb: number, m: number): string[] {
  const one = clean(m / 100), ans = clean((m * pb) / 1e4), g = gcd(pb, 100), num = pb / g, den = 100 / g;
  const part = num === 1 ? `1/${den}: ${fmt(one)} ÷ ${den} = ${fmt(ans)}` : `${fmt(pb / 100)} veces: ${fmt(one)} × ${fmt(pb / 100)} = ${fmt(ans)}`;
  return [`100 puntos base son 1%: ${fmt(one)}`, `${pb} puntos son ${part}`, `= ${fmt(ans)} millones`];
}

/** De 4,75% a 5,25% → 5,25 − 4,75 = 0,5 · 0,5 × 100 = 50 */
export function tasaPbSteps(from: number, to: number): string[] {
  const d = r2(Math.abs(to - from)), sub = to > from ? `${fmt(to)} − ${fmt(from)}` : `${fmt(from)} − ${fmt(to)}`;
  return [`${sub} = ${fmt(d)}`, `${fmt(d)} × 100 = ${fmt(clean(d * 100))}`, `= ${fmt(clean(d * 100))} puntos base`];
}

export const PB_EASY = [10, 20, 25, 50];
export const PB_HARD = [5, 15, 30, 40, 60, 75, 125, 150];
export const PB_AMOUNTS = [200, 400, 500, 600, 800, 1000, 1200, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 20000];

/** hard = false: 10, 20, 25 o 50 puntos base de un monto · hard = true: otros puntos base, o cuántos hay entre dos tasas. */
export const pb: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (hard && rand() < 0.4) {
    const [from, to] = until(() => [int(rand, 8, 48) / 4, int(rand, 8, 48) / 4], ([x, y]) => x !== y && Math.abs(x - y) <= 1.5);
    const d = Math.abs(to - from);
    return {
      a: from, b: to, op: "→", answer: clean(d * 100), steps: tasaPbSteps(from, to), hint: [{ hl: to > from ? `${fmt(to)} − ${fmt(from)}` : `${fmt(from)} − ${fmt(to)}` }, "· 1% son 100"],
      display: { parts: [`${fmt(from)}%`, { op: "→" }, `${fmt(to)}%`], ask: `¿Cuántos puntos base ${to > from ? "sube" : "baja"}?`, lead: "Tasa de interés" },
    };
  }
  const p = pick(rand, hard ? PB_HARD : PB_EASY), m = pick(rand, PB_AMOUNTS);
  return {
    a: p, b: m, op: "%", answer: clean((m * p) / 1e4), comma: true, steps: pbSteps(p, m), hint: [{ hl: `1% = ${fmt(m / 100)}` }, "· son 100 puntos"],
    display: { parts: [String(p), { w: "puntos base" }, { br: true }, { w: "de" }, fmt(m), { w: "millones" }], ask: "¿Cuántos millones son?", unit: "millones" },
  };
};

// ---------------------------------------------------------------- por persona y al mes

/** Totales y cuántos son, con el nombre que queda al dividir. */
export const SCALES = [
  { total: "millones", t: 1e6, count: "mil", c: 1e3, left: "mil" },
  { total: "mil millones", t: 1e9, count: "millones de", c: 1e6, left: "mil" },
  { total: "millones", t: 1e6, count: "millones de", c: 1e6, left: "" },
] as const;

/** 3.600 millones ÷ 20 mil → 3.600 ÷ 20 = 180 · millones ÷ mil = mil: 180.000 · ÷ 12 = 15.000 */
export function percapSteps(x: number, n: number, k: number, month: boolean): string[] {
  const s = SCALES[k], q = clean(x / n), year = clean((x * s.t) / (n * s.c));
  const count = s.count.replace(" de", "");
  const names = s.left ? `${s.total} ÷ ${count} = mil: ${fmt(year)}` : "millones ÷ millones: se cancelan";
  return [`${fmt(x)} ÷ ${fmt(n)} = ${fmt(q)}`, names, ...(month ? [`${fmt(year)} ÷ 12 = ${fmt(clean(year / 12))}`] : []), `= ${fmt(month ? clean(year / 12) : year)}`];
}

const WHO = [["clientes", "cliente"], ["habitantes", "habitante"], ["personas", "persona"], ["empleados", "empleado"]];

/** hard = false: total del año por persona · hard = true: además, al mes. */
export const percap: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const k = hard ? int(rand, 0, 1) : rand() < 0.2 ? 2 : int(rand, 0, 1);
  const s = SCALES[k];
  const [x, n] = until(() => {
    const m = s.c === 1e3 ? pick(rand, [2, 3, 4, 5, 8, 12, 15, 20, 30, 40, 50, 60, 200, 300]) : pick(rand, [2, 3, 4, 5, 6, 8, 12, 15, 20]);
    const q = k === 2 ? pick(rand, [120, 150, 250, 300, 400, 600]) : hard ? pick(rand, [6, 12, 18, 24, 36, 48, 60, 72, 96, 120, 180, 240, 360]) : pick(rand, [4, 5, 6, 7, 8, 9, 12, 15, 18, 25, 30, 40, 60, 70, 80]);
    return [m * q, m];
  }, ([a]) => a <= 9600 && a >= 12);
  const year = clean((x * s.t) / (n * s.c)), [many, one] = pick(rand, k === 0 ? [WHO[0], WHO[3]] : WHO.slice(0, 3));
  return {
    a: x, b: n, op: "÷", answer: hard ? clean(year / 12) : year, steps: percapSteps(x, n, k, hard), hint: [{ hl: `${fmt(x)} ÷ ${fmt(n)}` }, s.left ? "y queda en mil" : "y se cancelan"],
    display: {
      parts: [`$${fmt(x)}`, { w: `${s.total} al año` }, { br: true }, fmt(n), { w: `${s.count} ${many}` }],
      ask: hard ? `¿Cuánto por ${one} al mes?` : `¿Cuánto por ${one} en el año?`,
    },
  };
};

// ---------------------------------------------------------------- velocidad media y trabajo en conjunto

const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
/** Ida a `a` y vuelta a `b` por el mismo camino: 60 y 40 → 48. */
export const meanSpeed = (a: number, b: number) => (2 * a * b) / (a + b);

/** Ida 60 y vuelta 40 → inventa 120 km: 2 h de ida y 3 h de vuelta · 240 km en 5 h · 240 ÷ 5 = 48 */
export function velmedSteps(a: number, b: number): string[] {
  const d = lcm(a, b), t = d / a + d / b;
  return [`con ${fmt(d)} km: ${d / a} h de ida y ${d / b} h de vuelta`, `${fmt(2 * d)} km en ${t} h: ${fmt(2 * d)} ÷ ${t} = ${fmt(clean((2 * d) / t))}`, `= ${fmt(meanSpeed(a, b))} km/h`];
}

/** Uno en 6 horas y otro en 3 → en 6 horas hacen 1 y 2 · 3 trabajos en 6 horas: 6 ÷ 3 = 2 */
export function juntosSteps(a: number, b: number): string[] {
  const d = lcm(a, b), t = d / a + d / b;
  return [`en ${d} horas hacen ${d / a} y ${d / b}`, `${t} trabajos en ${d} horas: ${d} ÷ ${t} = ${fmt(clean(d / t))}`, `= ${fmt(clean(d / t))} horas`];
}

const pairs = (xs: number[], ok: (a: number, b: number) => boolean) => xs.flatMap((a) => xs.filter((b) => a !== b && ok(a, b)).map((b): [number, number] => [a, b]));
export const SPEEDS = pairs([10, 12, 15, 20, 24, 30, 40, 45, 50, 60, 70, 75, 80, 90, 100, 120], (a, b) => {
  const d = lcm(a, b);
  return Number.isInteger(meanSpeed(a, b)) && Math.max(a, b) / Math.min(a, b) <= 4 && d <= 360 && d / a + d / b <= 10;
});
export const TEAMS = pairs([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30], (a, b) => {
  const d = lcm(a, b), t = d / a + d / b;
  return Number.isInteger(d / t) && d / t >= 2 && t <= 9;
});

/** hard = false: ida y vuelta a distinta velocidad · hard = true: dos que trabajan juntos. */
export const velmed: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const [a, b] = pick(rand, hard ? TEAMS : SPEEDS), d = lcm(a, b);
  if (hard) return {
    a, b, op: "/", answer: clean((a * b) / (a + b)), steps: juntosSteps(a, b), hint: [{ hl: `en ${d} horas` }, "¿cuántas cada uno?"],
    display: { parts: [{ w: "uno" }, String(a), { w: "horas," }, { w: "otro" }, String(b)], ask: "Juntos, ¿cuántas horas demoran?", unit: "horas", lead: "La misma tarea" },
  };
  return {
    a, b, op: "→", answer: meanSpeed(a, b), steps: velmedSteps(a, b), hint: [{ hl: `inventa ${d} km` }, `· ${d / a} h y ${d / b} h`],
    display: { parts: [{ w: "ida a" }, String(a), { br: true }, { w: "vuelta a" }, String(b)], ask: "Mismo camino: ¿velocidad media?", unit: "km/h" },
  };
};

// ---------------------------------------------------------------- tamaño de un mercado

/** Margen del mercado: 10%. Los datos de partida no son más exactos que eso. */
export const TOL_FERMI: Tol = { rel: 0.1 };
export interface Mercado { people: number; pct: number; times: number; price: number }

/** Redondea a una cifra, o a dos si parte con 1: 3,8 → 4 · 1,33 → 1,3 · 260 → 300. */
export function oneFig(x: number): number {
  const p = 10 ** Math.floor(Math.log10(x) + 1e-9), m = x / p;
  return clean((m < 2 ? Math.round(m * 10) / 10 : Math.round(m)) * p);
}

/** Lo que sale de cabeza: personas que compran (millones), gasto de cada una al año (miles) y el producto (mil millones). */
export function mercado({ people, pct, times, price }: Mercado) {
  const who = clean((people * pct) / 100), each = clean((times * price) / 1000);
  const w = oneFig(who), e = oneFig(each);
  return { who, each, w, e, approx: clean(w * e), exact: clean(who * each) };
}

/** 19 millones, 20%, 12 veces, $5.000 → 20% de 19 millones ≈ 4 millones · 12 × 5 mil = 60 mil al año · 4 millones × 60 mil = 240 mil millones */
export function fermiSteps(m: Mercado): string[] {
  const x = mercado(m);
  return [
    `${m.pct}% de ${fmt(m.people)} millones ${eq(x.who, x.w)} ${fmt(x.w)} millones`,
    m.times === 1 ? `cada una, ${fmt(x.each)} mil al año${x.each === x.e ? "" : ` ≈ ${fmt(x.e)} mil`}` : `${m.times} × ${fmt(m.price / 1000)} mil ${eq(x.each, x.e)} ${fmt(x.e)} mil al año cada una`,
    `${fmt(x.w)} millones × ${fmt(x.e)} mil = ${fmt(x.approx)} mil millones`,
    `= ${fmt(x.exact)} mil millones`,
  ];
}

export const fermiOk = (m: Mercado) => {
  const x = mercado(m);
  return Math.abs(x.approx / x.exact - 1) <= 0.085 && Number.isInteger(x.exact) && x.exact >= 10 && x.exact <= 5000;
};

/** hard = false: una compra al año · hard = true: varias al año. Los datos son inventados, para practicar la cadena. */
export const fermi: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const m = until((): Mercado => ({
    people: pick(rand, [2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 18, 19]), pct: pick(rand, [5, 10, 15, 20, 25, 30, 40, 50, 60]),
    times: hard ? pick(rand, [2, 4, 6, 12, 24, 50]) : 1, price: 1000 * pick(rand, hard ? [2, 3, 4, 5, 6, 8, 10, 15, 20, 30] : [20, 30, 40, 50, 60, 80, 120, 150, 200, 300]),
  }), fermiOk);
  const x = mercado(m);
  return {
    a: clean(m.people * 1000 + m.pct), b: m.times * m.price, op: "→", answer: x.exact, comma: true, tol: TOL_FERMI, ...(x.approx !== x.exact ? { approx: x.approx } : {}), steps: fermiSteps(m),
    hint: [{ hl: `${fmt(x.w)} millones` }, "×", { hl: `${fmt(x.e)} mil` }],
    display: {
      parts: [fmt(m.people), { w: "millones" }, { op: "×" }, `${m.pct}%`, { br: true }, { op: "×" }, ...(hard ? [String(m.times), { op: "×" }] : []), `$${fmt(m.price)}`],
      ask: hard ? "Personas, compran, veces, precio" : "Personas, compran, gasto al año", unit: "mil millones",
    },
  };
};

// ---------------------------------------------------------------- comparar fracciones en cruz

export type Frac = [number, number];
const fr = ([a, b]: Frac) => `${a}/${b}`;

/** 7/9 y 11/14 → 7 × 14 = 98 · 11 × 9 = 99 · 99 es más: gana 11/14 */
export function comparaSteps(x: Frac, y: Frac): string[] {
  const p = x[0] * y[1], q = y[0] * x[1], win = p > q ? x : y;
  return [`${fr(x)}: ${x[0]} × ${y[1]} = ${fmt(p)}`, `${fr(y)}: ${y[0]} × ${x[1]} = ${fmt(q)}`, `${fmt(Math.max(p, q))} es más`, `= ${fr(win)}`];
}

/** ¿Vale la pena? Parecidas, sin simplificar, y con la grande más grande arriba y abajo (si no, se ve sola). */
export function comparaOk(x: Frac, y: Frac): boolean {
  const u = x[0] / x[1], v = y[0] / y[1];
  return x[0] < y[0] && x[1] < y[1] && gcd(...x) === 1 && gcd(...y) === 1 && u !== v && Math.abs(u / v - 1) <= 0.1 && u >= 0.3 && u <= 0.93 && v <= 0.93;
}

/** hard = false: denominadores hasta 12 · hard = true: de 11 a 20. Se responde con botones; la posición no delata. */
export const compara: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5, lo = hard ? 11 : 3, hi = hard ? 20 : 12;
  const make = (): Frac => { const b = int(rand, lo, hi); return [int(rand, 1, b - 1), b]; };
  // la mitad de las veces gana la de números más grandes
  const bigWins = rand() < 0.5;
  const [s, l] = until((): [Frac, Frac] => [make(), make()], ([x, y]) => comparaOk(x, y) && y[0] / y[1] > x[0] / x[1] === bigWins && (!hard || Math.abs(x[0] * y[1] - y[0] * x[1]) >= 2));
  const [x, y] = rand() < 0.5 ? [s, l] : [l, s];
  return {
    a: x[0] * 100 + x[1], b: y[0] * 100 + y[1], op: "→", answer: x[0] * y[1] > y[0] * x[1] ? 0 : 1, keys: [fr(x), fr(y)], steps: comparaSteps(x, y),
    hint: [{ hl: `${x[0]} × ${y[1]}` }, "contra", { hl: `${y[0]} × ${x[1]}` }],
    display: { parts: [{ frac: [String(x[0]), String(x[1])] }, { w: "o" }, { frac: [String(y[0]), String(y[1])] }], ask: "¿Cuál es mayor?" },
  };
};

// ---------------------------------------------------------------- redondear en sentidos opuestos

export const TOL_SENTIDO: Tol = { rel: 0.05 };
const down = (n: number, u: number) => Math.floor(n / u) * u;
const up = (n: number, u: number) => Math.ceil(n / u) * u;
/** A mitad de camino entre dos redondos, donde el redondeo normal se equivoca más. */
const middling = (n: number, u: number) => { const f = (n % u) / u; return f >= 0.35 && f <= 0.65; };
/** ¿Sube el primero? Sube el que está más cerca de su redondo de arriba; si empatan, el menor. */
export const firstUp = (a: number, b: number, u: number) => (a % u === b % u ? a < b : a % u > b % u);
const err = (x: number, y: number) => Math.abs(x / y - 1);

/** 2.450 + 3.480 → uno baja y otro sube: 2.000 + 4.000 = 6.000 · = 5.930 */
export function sentidoSteps(xs: number[], ys: number[], op: "+" | "×" | "÷"): string[] {
  const apply = (v: number[]) => (op === "+" ? sum(v) : op === "×" ? v[0] * v[1] : v[0] / v[1]);
  const word = op === "÷" ? `los dos ${ys[0] > xs[0] ? "suben" : "bajan"}` : "uno sube y otro baja";
  const exact = apply(xs);
  return [`${word}: ${ys.map(fmt).join(" y ")}`, `${ys.map(fmt).join(` ${op} `)} = ${fmt(clean(apply(ys)))}`, `= ${fmt(r2(exact))}`];
}

/** hard = false: sumar dos o cuatro precios a mitad de camino · hard = true: × en sentidos opuestos, ÷ en el mismo sentido. */
export const sentido: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let xs: number[], ys: number[], op: "+" | "×" | "÷";
  if (!hard) {
    op = "+";
    [xs, ys] = until((): [number[], number[]] => {
      const n = rand() < 0.6 ? 2 : 4, v = Array.from({ length: n }, () => 10 * int(rand, 130, 960));
      // el que está más arriba sube y el otro baja, de a pares
      const w = v.map((x, k) => (k % 2 ? !firstUp(v[k - 1], x, 1000) : firstUp(x, v[k + 1], 1000)) ? up(x, 1000) : down(x, 1000));
      return [v, w];
    }, ([v, w]) => v.every((x) => middling(x, 1000) && x % 100 !== 0) && err(sum(w), sum(v)) <= 0.035);
  } else if (rand() < 0.55) {
    op = "×";
    [xs, ys] = until((): [number[], number[]] => {
      const v = [int(rand, 24, 86), int(rand, 24, 86)];
      return [v, firstUp(v[0], v[1], 10) ? [up(v[0], 10), down(v[1], 10)] : [down(v[0], 10), up(v[1], 10)]];
    }, ([v, w]) => v.every((x) => middling(x, 10)) && v[0] !== v[1] && err(w[0] * w[1], v[0] * v[1]) <= 0.035);
  } else {
    op = "÷";
    [xs, ys] = until((): [number[], number[]] => {
      const v = [int(rand, 135, 860), int(rand, 24, 86)], f = rand() < 0.5 ? up : down, u = v[0] > 500 ? 50 : 10;
      return [v, [f(v[0], u), f(v[1], 10)]];
    }, ([v, w]) => middling(v[1], 10) && w[0] !== v[0] && Number.isInteger(w[0] / w[1]) && w[0] / w[1] >= 3 && err(w[0] / w[1], v[0] / v[1]) <= 0.035);
  }
  const exact = op === "+" ? sum(xs) : op === "×" ? xs[0] * xs[1] : r2(xs[0] / xs[1]);
  const approx = op === "+" ? sum(ys) : op === "×" ? ys[0] * ys[1] : ys[0] / ys[1];
  const parts: PromptPart[] = xs.flatMap((x, k): PromptPart[] => [...(k === 2 ? [{ br: true as const }] : []), ...(k ? [{ op }] : []), fmt(x)]);
  const hint: HintPart[] = [{ hl: ys.slice(0, 2).map(fmt).join(` ${op} `) }, ...(ys.length > 2 ? ["y sigue de a pares"] : [])];
  const p: Problem = {
    a: xs[0], b: xs.length > 2 ? sum(xs.slice(1)) : xs[1], op, answer: exact, tol: TOL_SENTIDO, steps: sentidoSteps(xs, ys, op), hint,
    ...(approx !== exact ? { approx } : {}), ...(op === "÷" ? { comma: true } : {}), display: { parts, ask: "Más o menos, ¿cuánto es?" },
  };
  return p;
};

/** Se responde con botones y hay que ver las dos fracciones: no entra a De oído ni a Bajo presión. */
export const DIARIAS_KEYED = ["compara"];

/** Generadores por id de técnica del catálogo (generators.ts los suma a GENERATORS). */
export const DIARIAS_GENERATORS: Record<string, Generator> = {
  "sum.contar-hacia-arriba": arriba,
  "pru.porcentaje-de-un-porcentaje": pctpct,
  "mag.puntos-base-sobre-montos-grandes": pb,
  "mag.per-capita-y-por-unidad": percap,
  "pru.velocidad-media-armonica": velmed,
  "est.problemas-de-fermi": fermi,
  "div.comparar-fracciones-en-cruz": compara,
  "est.redondeo-compensado": sentido,
};
