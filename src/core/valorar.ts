// Generadores de "Valorar" (hito 3b·4): payback y LTV/CAC, traer al presente con factores ancla al 10%,
// y el puente de EV a patrimonio (y por acción). Payback y el puente son exactos; traer al presente se
// responde con margen de 2%, porque los factores ancla tienen 2 decimales. Todo se prueba en tests/valorar.test.ts.
import { fmt } from "./facts";
import type { Generator, PromptPart, Tol } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r2 = (x: number) => Math.round(x * 100) / 100;
const r4 = (x: number) => Math.round(x * 10000) / 10000;
/** ¿Tiene a lo más `d` decimales? */
const decimals = (x: number, d: number) => Math.abs(Math.round(x * 10 ** d) - x * 10 ** d) < 1e-6;

// ---------------------------------------------------------------- payback y LTV/CAC

/** Años para recuperar la inversión con un flujo parejo. */
export const paybackYears = (inv: number, flow: number) => r4(inv / flow);

/** 600 y 150 al año → 600 ÷ 150 = 4 · = 4 años */
export function paybackSteps(inv: number, flow: number): string[] {
  const n = paybackYears(inv, flow);
  return [`${fmt(inv)} ÷ ${fmt(flow)} = ${fmt(n)}`, `= ${fmt(n)} años`];
}

/** Meses que dura un cliente en promedio si se va el c% cada mes: 100 ÷ c. */
export const lifeMonths = (churn: number) => r4(100 / churn);
/** LTV: lo que deja un cliente en toda su vida = margen mensual × meses de vida. */
export const ltvOf = (margin: number, churn: number) => r2(margin * lifeMonths(churn));

/** Margen 20 al mes, fuga 5%, CAC 100 → 100 ÷ 5 = 20 → meses de vida · 20 × 20 = 400 → LTV · 400 ÷ 100 = 4 → LTV/CAC · = 4 */
export function ltvCacSteps(margin: number, churn: number, cac: number): string[] {
  const life = lifeMonths(churn), ltv = ltvOf(margin, churn), k = r4(ltv / cac);
  return [`100 ÷ ${fmt(churn)} = ${fmt(life)} → meses de vida`, `${fmt(margin)} × ${fmt(life)} = ${fmt(ltv)} → LTV`, `${fmt(ltv)} ÷ ${fmt(cac)} = ${fmt(k)} → LTV/CAC`, `= ${fmt(k)}`];
}

export const PB_FLOW = [20, 25, 40, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300];
export const PB_YEARS = [1.5, 2, 2.5, 3, 4, 5, 6, 8];
export const LTV_MARGIN = [5, 8, 10, 12, 15, 20, 25, 30, 40];
export const LTV_CHURN = [2, 4, 5, 10, 20, 25];
export const LTV_RATIO = [1.5, 2, 2.5, 3, 4, 5, 6];

const PB_LEAD = ["Paneles solares", "Máquina nueva", "Software de inventario", "Camión eléctrico", "Remodelar el local", "Robot de bodega"];
const LTV_LEAD = ["App de delivery", "Gimnasio", "Plan de celular", "Software por suscripción", "Club de vinos", "Plataforma de cursos"];

/** hard = false: inversión ÷ flujo anual · hard = true: LTV/CAC (vida = 100 ÷ fuga mensual). */
export const payback: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    let flow = 0, n = 0, inv = 0;
    do {
      flow = pick(rand, PB_FLOW);
      n = pick(rand, PB_YEARS);
      inv = flow * n;
    } while (!Number.isInteger(inv));
    return {
      a: inv, b: flow, op: "→", answer: n, comma: true, steps: paybackSteps(inv, flow),
      hint: [{ hl: `${fmt(inv)} ÷ ${fmt(flow)}` }],
      display: { parts: [`$${fmt(inv)}`, { w: "y ahorra" }, `$${fmt(flow)}`, { w: "al año" }], ask: "¿En cuántos años se paga?", unit: "años", lead: `${pick(rand, PB_LEAD)} · en millones` },
    };
  }
  let m = 0, c = 0, k = 0, cac = 0;
  do {
    m = pick(rand, LTV_MARGIN);
    c = pick(rand, LTV_CHURN);
    k = pick(rand, LTV_RATIO);
    cac = ltvOf(m, c) / k;
  } while (!Number.isInteger(cac) || cac < 10);
  return {
    a: m * 100 + c, b: cac, op: "→", answer: k, comma: true, steps: ltvCacSteps(m, c, cac),
    hint: [{ hl: `vida: 100 ÷ ${c}` }, "·", `× ${m}`, "·", `÷ ${cac}`],
    display: {
      parts: [{ w: "margen" }, `$${m} mil`, { w: "al mes" }, { br: true }, { w: "fuga" }, `${c}%`, { w: "al mes" }, { br: true }, { w: "CAC" }, `$${cac} mil`],
      ask: "¿LTV ÷ CAC?", unit: "veces", lead: pick(rand, LTV_LEAD),
    },
  };
};

// ---------------------------------------------------------------- traer al presente

/** Margen de traer al presente: 2% (el ancla con 2 decimales queda a menos de 1,2%). */
export const TOL_PV: Tol = { rel: 0.02 };

/** Factores ancla al 10%: lo que vale hoy $1 que llega en n años (1 ÷ 1,1ⁿ, a 2 decimales). */
export const FACT10: Record<number, number> = { 1: 0.91, 2: 0.83, 3: 0.75, 4: 0.68, 5: 0.62, 6: 0.56, 7: 0.51, 8: 0.47, 10: 0.39 };
/** Un flujo igual cada año por n años, al 10%: la suma de los factores (a 2 decimales). */
export const ANN10: Record<number, number> = { 2: 1.74, 3: 2.49, 4: 3.17, 5: 3.79, 10: 6.14 };

export const pvExact = (amount: number, n: number, r = 10) => r2(amount / (1 + r / 100) ** n);
export const annuityExact = (flow: number, n: number, r = 10) => {
  let s = 0;
  for (let t = 1; t <= n; t++) s += flow / (1 + r / 100) ** t;
  return r2(s);
};

const yrs = (n: number) => `${n} ${n === 1 ? "año" : "años"}`;

/** $1.000 en 5 años → 5 años al 10% → × 0,62 · 1.000 × 0,62 = 620 · = 620,92 */
export function pvSteps(amount: number, n: number): string[] {
  const f = FACT10[n];
  return [`${yrs(n)} al 10% → × ${fmt(f)}`, `${fmt(amount)} × ${fmt(f)} = ${fmt(r2(amount * f))}`, `= ${fmt(pvExact(amount, n))}`];
}

/** 100 al año por 5 años → 5 años al 10% → × 3,79 · 100 × 3,79 = 379 · = 379,08 */
export function annuitySteps(flow: number, n: number): string[] {
  const k = ANN10[n];
  return [`flujo por ${yrs(n)} al 10% → × ${fmt(k)}`, `${fmt(flow)} × ${fmt(k)} = ${fmt(r2(flow * k))}`, `= ${fmt(annuityExact(flow, n))}`];
}

export const PV_AMOUNT = [100, 200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 5000];
export const ANN_FLOW = [10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300];

const PV_LEAD = ["Pago comprometido", "Herencia", "Bono que vence", "Venta a plazo", "Premio en cuotas", "Indemnización"];
const ANN_LEAD = ["Ahorro de una máquina", "Arriendo de una bodega", "Contrato de mantención", "Licencia de software", "Royalty de una marca"];

/** hard = false: un monto en n años × su factor · hard = true: un flujo igual por n años × la suma de factores. */
export const presente: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  if (!hard) {
    const amount = pick(rand, PV_AMOUNT);
    const n = Number(pick(rand, Object.keys(FACT10)));
    return {
      a: amount, b: n, op: "→", answer: pvExact(amount, n), tol: TOL_PV, comma: true, steps: pvSteps(amount, n),
      hint: [{ hl: `${yrs(n)} → × ${fmt(FACT10[n])}` }],
      display: { parts: [`$${fmt(amount)}`, { w: "en" }, String(n), { w: n === 1 ? "año" : "años" }], ask: "¿Cuánto vale hoy, al 10%?", unit: "millones", lead: `${pick(rand, PV_LEAD)} · en millones` },
    };
  }
  const flow = pick(rand, ANN_FLOW);
  const n = Number(pick(rand, Object.keys(ANN10)));
  return {
    a: flow, b: n, op: "→", answer: annuityExact(flow, n), tol: TOL_PV, comma: true, steps: annuitySteps(flow, n),
    hint: [{ hl: `${n} años → × ${fmt(ANN10[n])}` }],
    display: { parts: [`$${fmt(flow)}`, { w: "al año por" }, String(n), { w: "años" }], ask: "¿Cuánto vale hoy, al 10%?", unit: "millones", lead: `${pick(rand, ANN_LEAD)} · en millones` },
  };
};

// ---------------------------------------------------------------- de EV a patrimonio

export const evOf = (mult: number, ebitda: number) => mult * ebitda;
export const equityOf = (mult: number, ebitda: number, debt: number, cash: number) => evOf(mult, ebitda) - debt + cash;

/** 8 × 50, deuda 120, caja 20 → 8 × 50 = 400 → EV · 400 − 120 + 20 = 300 → patrimonio · = 300 */
export function evSteps(mult: number, ebitda: number, debt: number, cash: number): string[] {
  const ev = evOf(mult, ebitda), eq = equityOf(mult, ebitda, debt, cash);
  return [`${mult} × ${fmt(ebitda)} = ${fmt(ev)} → EV`, `${fmt(ev)} − ${fmt(debt)} + ${fmt(cash)} = ${fmt(eq)} → patrimonio`, `= ${fmt(eq)}`];
}

/** … y ÷ acciones: 300 ÷ 20 = 15 → por acción · = 15 */
export function perShareSteps(mult: number, ebitda: number, debt: number, cash: number, shares: number): string[] {
  const eq = equityOf(mult, ebitda, debt, cash), px = r2(eq / shares);
  return [...evSteps(mult, ebitda, debt, cash).slice(0, 2), `${fmt(eq)} ÷ ${fmt(shares)} = ${fmt(px)} → por acción`, `= ${fmt(px)}`];
}

export const EV_MULT = [4, 5, 6, 7, 8, 10, 12];
export const EV_SHARES = [5, 10, 20, 25, 40, 50, 100];
const EV_LEAD = ["Cadena de farmacias", "Viña", "Empresa de software", "Salmonera", "Clínica", "Cadena de gimnasios", "Empresa de buses"];

/** hard = false: patrimonio (EV − deuda + caja) · hard = true: además ÷ acciones, el precio por acción. En millones. */
export const evPatrimonio: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let mult = 0, ebitda = 0, debt = 0, cash = 0, shares = 0, eq = 0;
  do {
    mult = pick(rand, EV_MULT);
    ebitda = 5 * int(rand, 4, 40);
    debt = 10 * int(rand, 1, Math.max(1, Math.floor((mult * ebitda * 0.6) / 10)));
    cash = 5 * int(rand, 1, 10);
    eq = equityOf(mult, ebitda, debt, cash);
    shares = pick(rand, EV_SHARES);
  } while (eq <= 0 || (hard && (!decimals(eq / shares, 1) || eq / shares < 1)));
  const parts: PromptPart[] = [{ w: "EBITDA" }, `$${fmt(ebitda)}`, { op: "×" }, String(mult), { br: true }, { w: "deuda" }, `$${fmt(debt)}`, { w: "· caja" }, `$${fmt(cash)}`];
  const lead = `${pick(rand, EV_LEAD)} · en millones`;
  if (!hard) {
    return {
      a: mult * 1000 + ebitda, b: debt * 1000 + cash, op: "→", answer: eq, comma: true, steps: evSteps(mult, ebitda, debt, cash),
      hint: [{ hl: `${mult} × ${fmt(ebitda)}` }, "·", "− deuda + caja"],
      display: { parts, ask: "¿Cuánto vale el patrimonio?", unit: "millones", lead },
    };
  }
  return {
    a: mult * 1000 + ebitda, b: debt * 1000 + cash, op: "→", answer: r2(eq / shares), comma: true, steps: perShareSteps(mult, ebitda, debt, cash, shares),
    hint: [{ hl: `${mult} × ${fmt(ebitda)} − ${fmt(debt)} + ${fmt(cash)}` }, "·", `÷ ${shares}`],
    display: { parts: [...parts, { br: true }, { w: "acciones" }, `${shares} millones`], ask: "¿Precio por acción?", lead },
  };
};

export const VALORAR_GENERATORS: Record<string, Generator> = {
  "fin.payback": payback,
  "fin.factores-de-descuento-ancla": presente,
  "fin.puente-ev-patrimonio": evPatrimonio,
};
