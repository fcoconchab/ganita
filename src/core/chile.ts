// Generadores de Mundo real · Chile (hito 3): IVA, propina, UF, dólar y tasas.
// Cada problema trae un contexto ("Arriendo", "Cena para 6") y, en las conversiones, un margen:
// se acepta la respuesta cercana y se muestra el exacto. UF y dólar salen del valor vigente (currentRates).
// Todos los pasos se prueban en tests/chile.test.ts sobre el rango completo de valores posibles.
import { fmt } from "./facts";
import type { Generator, PromptPart, Problem, Tol } from "./generators";
import { currentRates, dolarAnchor, ufAnchor, ufInDollars } from "./indicadores";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const peso = (n: number) => `$${fmt(n)}`;
/** Porcentaje con coma y sin ceros de más: 0,16 · 3,5 · 12 */
const pc = (x: number) => fmt(r2(x));

export const TOL_PLATA: Tol = { rel: 0.01 };
export const TOL_IVA: Tol = { rel: 0.005 };
export const TOL_TASA: Tol = { abs: 0.1 };
/** Propina: 1%, o redondear a la centena aunque la cuota sea chica. */
export const TOL_PROPINA: Tol = { rel: 0.01, abs: 100 };

// ---------------------------------------------------------------- agregar IVA

/** 20% y 1% del neto (los parciales de la Pizarra). */
export const ivaAddParts = (neto: number) => [
  { label: "20%", value: neto / 5 },
  { label: "1%", value: neto / 100 },
];

/** Neto $37.800 → 20% = 7.560 · 1% = 378 · 37.800 + 7.560 − 378 · = 44.982 */
export function ivaAddSteps(neto: number): string[] {
  const [v20, v1] = ivaAddParts(neto).map((p) => p.value);
  return [`20% de ${fmt(neto)} = ${fmt(v20)}`, `1% de ${fmt(neto)} = ${fmt(v1)}`, `${fmt(neto)} + ${fmt(v20)} − ${fmt(v1)}`, `= ${fmt((neto * 119) / 100)}`];
}

const IVA_ADD_LEAD = ["Factura", "Cotización", "Presupuesto", "Precio neto", "Boleta de servicio"];

/** hard = false: neto en miles redondos (24.000) · hard = true: neto en centenas (37.800). La respuesta es exacta. */
export const ivaAdd: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const neto = hard ? (() => { let n = 0; do n = int(rand, 11, 999) * 100; while (n % 1000 === 0); return n; })() : int(rand, 2, 99) * 1000;
  return {
    a: neto, b: 19, op: "%", answer: (neto * 119) / 100, steps: ivaAddSteps(neto), parts: ivaAddParts(neto),
    hint: [{ hl: `+ 20%` }, "·", "− 1%"],
    display: { parts: [peso(neto), { op: "+" }, { w: "IVA" }], ask: "¿Total con IVA?", lead: pick(rand, IVA_ADD_LEAD) },
  };
};

// ---------------------------------------------------------------- sacar el IVA

/** 16% por bloques: 10% + 5% + 1%, redondeado al peso. */
export const sixteen = (bruto: number) => Math.round(bruto * 0.16);

/**
 * Bruto múltiplo de 119 (truco): 35.700 = 357 × 100 → 300 × 100 = 30.000.
 * Bruto cualquiera (regla): 84.300 − 16% ≈ 70.812, exacto 70.840.
 */
export function ivaOutSteps(bruto: number): string[] {
  const neto = Math.round(bruto / 1.19);
  if (bruto % 119 === 0) {
    const m = bruto / 119;
    const head = Number(String(m).replace(/0+$/, ""));
    return [`${fmt(head * 119)} = ${head} × 119`, `${fmt(bruto)} = ${fmt(m)} × 119`, `neto = ${fmt(m)} × 100`, `= ${fmt(neto)}`];
  }
  const s = sixteen(bruto);
  return [`16% de ${fmt(bruto)} ≈ ${fmt(s)}`, `${fmt(bruto)} − ${fmt(s)}`, `≈ ${fmt(bruto - s)}`, `= ${fmt(neto)}`];
}

const IVA_OUT_LEAD = ["Boleta", "Precio en vitrina", "Total pagado", "Compra en el súper", "Cuenta de la luz"];

/**
 * hard = false: bruto = k × 119 con k = 1 a 9 seguido de ceros (23.800, 357.000), neto exacto.
 * hard = true: bruto cualquiera en centenas, se resta el 16% (margen 0,5%).
 */
export const ivaOut: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const bruto = hard ? (() => { let b = 0; do b = int(rand, 50, 2999) * 100; while (b % 119 === 0); return b; })() : int(rand, 1, 9) * 119 * pick(rand, [100, 1000]);
  return {
    a: bruto, b: 119, op: "÷", answer: Math.round(bruto / 1.19), steps: ivaOutSteps(bruto), tol: TOL_IVA,
    ...(hard ? { parts: [{ label: "16%", value: sixteen(bruto) }] } : {}),
    hint: hard ? [{ hl: "− 16%" }, "·", "10% + 5% + 1%"] : [{ hl: "119 → 100" }],
    display: { parts: [peso(bruto)], ask: "¿Neto, sin IVA?", lead: pick(rand, IVA_OUT_LEAD) },
  };
};

// ---------------------------------------------------------------- propina y cuenta dividida

export const tipTotal = (cuenta: number) => (cuenta * 11) / 10;

/** $84.000 + 10% para 4: 10% = 8.400 · 84.000 + 8.400 = 92.400 · 92.400 ÷ 4 = 23.100 */
export function tipSteps(cuenta: number, n: number): string[] {
  const t = tipTotal(cuenta);
  const each = t / n;
  const exact = Number.isInteger(each);
  return [`10% de ${fmt(cuenta)} = ${fmt(cuenta / 10)}`, `${fmt(cuenta)} + ${fmt(cuenta / 10)} = ${fmt(t)}`, exact ? `${fmt(t)} ÷ ${n}` : `${fmt(t)} ÷ ${n} ≈ ${fmt(Math.round(each))}`, `= ${fmt(Math.round(each))}`];
}

/**
 * hard = false: la cuenta se divide justo (cuenta = n × miles) · hard = true: no da justo, se redondea.
 * Siempre con margen de 1%: redondear hacia arriba a la centena también vale.
 */
export const propina: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  let n: number, cuenta: number;
  if (!hard) {
    n = int(rand, 2, 6);
    cuenta = n * int(rand, 6, 40) * 1000;
  } else {
    n = pick(rand, [3, 4, 6, 7, 8]); // entre 5 siempre da justo: 110 es múltiplo de 5
    do cuenta = int(rand, 300, 2500) * 100; while ((tipTotal(cuenta) / n) % 1 === 0);
  }
  const lead = pick(rand, ["Cena", "Almuerzo", "Once", "Asado en un restorán", "Cumpleaños"]);
  return {
    a: cuenta, b: n, op: "÷", answer: Math.round(tipTotal(cuenta) / n), steps: tipSteps(cuenta, n), tol: TOL_PROPINA,
    parts: [{ label: "con 10%", value: tipTotal(cuenta) }],
    hint: [{ hl: `+ 10%` }, "·", `÷ ${n}`],
    display: { parts: [peso(cuenta), { op: "+" }, "10%", { br: true }, { w: "entre" }, String(n)], ask: "¿Cuánto pone cada uno?", lead: `${lead} para ${n}` },
  };
};

// ---------------------------------------------------------------- UF ↔ pesos

/** 18 UF con UF ≈ 41.600 = 40.000 + 1.600: 18 × 40.000 = 720.000 · 18 × 1.600 = 28.800 */
export function ufParts(k: number, uf: number) {
  const { base, rest } = ufAnchor(uf);
  return [
    { label: `${fmt(k)} × ${fmt(base)}`, value: k * base },
    ...(rest ? [{ label: `${fmt(k)} × ${fmt(rest)}`, value: k * rest }] : []),
  ];
}

export function ufToPesosSteps(k: number, uf: number): string[] {
  const { anchor } = ufAnchor(uf);
  const ps = ufParts(k, uf);
  return [`UF ≈ ${fmt(anchor)}`, ...ps.map((p) => `${p.label} = ${fmt(p.value)}`), ...(ps.length > 1 ? [`≈ ${fmt(k * anchor)}`] : []), `= ${fmt(Math.round(k * uf))}`];
}

/** $2.500.000 con UF ≈ 41.600: 41.600 × 60 = 2.496.000 · sobran 4.000 ≈ 0,1 UF · = 60,2 */
export function pesosToUfSteps(pesos: number, uf: number): string[] {
  const { anchor } = ufAnchor(uf);
  const q = Math.floor(pesos / anchor);
  const rest = pesos - q * anchor;
  return [
    `UF ≈ ${fmt(anchor)}`,
    `${fmt(anchor)} × ${fmt(q)} = ${fmt(anchor * q)}`,
    rest ? `sobran ${fmt(rest)} ≈ ${fmt(r1(rest / anchor))} UF` : "justo",
    `= ${fmt(r1(pesos / uf))}`,
  ];
}

const UF_LEAD: { lead: string; lo: number; hi: number }[] = [
  { lead: "Arriendo", lo: 12, hi: 45 },
  { lead: "Gastos comunes", lo: 2, hi: 9 },
  { lead: "Plan de isapre", lo: 2, hi: 8 },
  { lead: "Seguro del auto", lo: 2, hi: 6 },
  { lead: "Honorarios", lo: 10, hi: 90 },
];

/** hard = false: UF → pesos (k entre 2 y 90) · hard = true: pesos → UF, a un decimal. Margen 1%. */
export const ufPesos: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const uf = currentRates().uf.value;
  if (!hard) {
    const c = pick(rand, UF_LEAD);
    const k = int(rand, c.lo, c.hi);
    const ps = ufParts(k, uf);
    return {
      a: k, b: 0, op: "→", answer: Math.round(k * uf), steps: ufToPesosSteps(k, uf), tol: TOL_PLATA, comma: true, parts: ps,
      hint: [{ hl: `UF ≈ ${fmt(ufAnchor(uf).anchor)}` }, "·", ps.map((p) => p.label).join(" + ")],
      display: { parts: [String(k), { w: "UF" }], ask: "¿En pesos?", lead: c.lead },
    };
  }
  const pesos = int(rand, 10, 400) * 10000;
  return {
    a: pesos, b: 1, op: "→", answer: r1(pesos / uf), steps: pesosToUfSteps(pesos, uf), tol: TOL_PLATA, comma: true,
    hint: [{ hl: `÷ ${fmt(ufAnchor(uf).anchor)}` }, "·", "¿cuántas veces cabe?"],
    display: { parts: [peso(pesos)], ask: "¿Cuántas UF?", unit: "UF", lead: pick(rand, ["Pie del depto", "Ahorro", "Bono", "Sueldo", "Deuda"]) },
  };
};

// ---------------------------------------------------------------- dólar ↔ pesos

/** US$ 1.200 con dólar ≈ 1.025 = 1.000 + 25: 1.200 × 1.000 = 1.200.000 · 1.200 × 25 = 30.000 */
export function usdParts(usd: number, d: number) {
  const { base, rest } = dolarAnchor(d);
  return [
    { label: `${fmt(usd)} × ${fmt(base)}`, value: usd * base },
    ...(rest ? [{ label: `${fmt(usd)} × ${fmt(Math.abs(rest))}${rest < 0 ? " (se resta)" : ""}`, value: usd * Math.abs(rest) }] : []),
  ];
}

export function usdToPesosSteps(usd: number, d: number): string[] {
  const { anchor, base, rest } = dolarAnchor(d);
  const ps = usdParts(usd, d);
  return [
    rest ? `dólar ≈ ${fmt(anchor)} = ${fmt(base)} ${rest > 0 ? "+" : "−"} ${fmt(Math.abs(rest))}` : `dólar ≈ ${fmt(anchor)}`,
    ...ps.map((p) => `${p.label.replace(" (se resta)", "")} = ${fmt(p.value)}`),
    ...(ps.length > 1 ? [`≈ ${fmt(usd * anchor)}`] : []),
    `= ${fmt(Math.round(usd * d))}`,
  ];
}

/** $500.000 con dólar ≈ 1.025 (2,5% sobre 1.000): 500.000 ÷ 1.000 = 500 · − 2,5% = − 12,5 · ≈ 487,5 */
export function pesosToUsdSteps(pesos: number, d: number): string[] {
  const { anchor, base, rest, pct } = dolarAnchor(d);
  const head = pesos / base;
  const adj = (r2(head) * pct) / 100;
  const eq = (x: number) => (Math.abs(x - r2(x)) < 1e-9 ? "=" : "≈");
  return [
    rest ? `dólar ≈ ${fmt(anchor)}: ${pc(Math.abs(pct))}% ${rest > 0 ? "sobre" : "bajo"} ${fmt(base)}` : `dólar ≈ ${fmt(anchor)}`,
    `${fmt(pesos)} ÷ ${fmt(base)} ${eq(head)} ${fmt(r2(head))}`,
    ...(rest ? [`${pc(Math.abs(pct))}% de ${fmt(r2(head))} ${eq(adj)} ${fmt(r2(Math.abs(adj)))}`, `≈ ${fmt(r1(r2(head) - adj))}`] : []),
    `= ${fmt(r1(pesos / d))}`,
  ];
}

/** 18 UF en dólares: 1 UF ≈ US$ 40,6 · 18 × 40,6 ≈ 730,8 · = 730,6 */
export function ufToUsdSteps(k: number, uf: number, d: number): string[] {
  const q = ufInDollars({ uf: { value: uf, date: "" }, dolar: { value: d, date: "" } });
  return [`1 UF ≈ US$ ${fmt(q)} hoy`, `${fmt(k)} × ${fmt(q)} ≈ ${fmt(r1(k * q))}`, `= ${fmt(r1((k * uf) / d))}`];
}

const USD_LEAD = ["Compra en Amazon", "Hotel en Miami", "Pasaje", "Suscripción anual", "Notebook"];

/**
 * hard = false: dólares → pesos (US$ 20 a 2.000) · hard = true: pesos → dólares, o UF → dólares con el cociente del día.
 * A un decimal en dólares, margen 1%.
 */
export const dolarPesos: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const { uf: { value: uf }, dolar: { value: d } } = currentRates();
  if (!hard) {
    const usd = pick(rand, [int(rand, 2, 99) * 10, int(rand, 2, 20) * 100, int(rand, 21, 99) * 5]);
    const ps = usdParts(usd, d);
    return {
      a: usd, b: 0, op: "→", answer: Math.round(usd * d), steps: usdToPesosSteps(usd, d), tol: TOL_PLATA, comma: true, parts: ps,
      hint: [{ hl: `dólar ≈ ${fmt(dolarAnchor(d).anchor)}` }, "·", ps.map((p) => p.label.replace(" (se resta)", "")).join(dolarAnchor(d).rest < 0 ? " − " : " + ")],
      display: { parts: [`US$\u202f${fmt(usd)}`], ask: "¿En pesos?", lead: pick(rand, USD_LEAD) },
    };
  }
  if (rand() < 0.6) {
    const pesos = int(rand, 5, 300) * 10000;
    return {
      a: pesos, b: 1, op: "→", answer: r1(pesos / d), steps: pesosToUsdSteps(pesos, d), tol: TOL_PLATA, comma: true,
      hint: [{ hl: `÷ ${fmt(dolarAnchor(d).base)}` }, "·", `${dolarAnchor(d).rest > 0 ? "−" : "+"} ${pc(Math.abs(dolarAnchor(d).pct))}%`],
      display: { parts: [peso(pesos)], ask: "¿Cuántos dólares?", unit: "US$", lead: pick(rand, ["Ahorro", "Presupuesto del viaje", "Sueldo", "Precio en Chile"]) },
    };
  }
  const k = int(rand, 3, 60);
  return {
    a: k, b: 2, op: "→", answer: r1((k * uf) / d), steps: ufToUsdSteps(k, uf, d), tol: TOL_PLATA, comma: true,
    hint: [{ hl: `1 UF ≈ US$ ${fmt(ufInDollars(currentRates()))}` }],
    display: { parts: [String(k), { w: "UF" }], ask: "¿Cuántos dólares?", unit: "US$", lead: pick(rand, ["Arriendo para un extranjero", "Cotización en UF", "Honorarios"]) },
  };
};

// ---------------------------------------------------------------- tasa mensual ↔ anual

/** Anual compuesta exacta de una mensual m (en %), a 2 decimales. */
export const annualOf = (m: number) => r2(((1 + m / 100) ** 12 - 1) * 100);

/** 12m + 66m²: 1,2% mensual → 12 × 1,2 = 14,4 · 1,2 × 1,2 = 1,44 · 66 × 1,44 ÷ 100 ≈ 0,95 · ≈ 15,35 · = 15,39 */
export function rateSteps(m: number): string[] {
  const lin = r2(12 * m);
  const sq = r2(m * m);
  const corr = r2((66 * m * m) / 100);
  const eq = (exact: number, shown: number) => (Math.abs(exact - shown) < 1e-9 ? "=" : "≈");
  return [`12 × ${pc(m)} = ${pc(lin)}`, `${pc(m)} × ${pc(m)} ${eq(m * m, sq)} ${pc(sq)}`, `66 × ${pc(sq)} ÷ 100 ≈ ${pc(corr)}`, `≈ ${pc(lin + corr)}%`, `= ${pc(annualOf(m))}%`];
}

export const RATE_EASY = [0.5, 1, 1.2, 1.5];
export const RATE_HARD = [0.3, 0.35, 0.4, 0.45, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 1.1, 1.3, 1.4];

/** hard = false: 0,5%, 1%, 1,2% o 1,5% mensual · hard = true: depósitos y créditos de 0,3% a 1,4%, de a 0,05. Margen 0,1 punto. */
export const tasaAnual: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const m = pick(rand, hard ? RATE_HARD : RATE_EASY);
  const lead = m < 1 ? pick(rand, ["Depósito a plazo", "Cuenta de ahorro", "Fondo mutuo"]) : pick(rand, ["Crédito de consumo", "Tarjeta de crédito", "Avance en cuotas"]);
  return {
    a: m, b: 12, op: "→", answer: annualOf(m), steps: rateSteps(m), tol: TOL_TASA, comma: true,
    hint: [{ hl: `12 × ${pc(m)}` }, "·", "+ 66 × m²"],
    display: { parts: [`${pc(m)}%`, { w: "mensual" }], ask: "¿Cuánto al año?", unit: "%", lead },
  };
};

// ---------------------------------------------------------------- real y nominal

/** Real exacta (Fisher) en %, a 2 decimales: (1 + n) ÷ (1 + π) − 1. */
export const realOf = (n: number, inf: number) => r2(((1 + n / 100) / (1 + inf / 100) - 1) * 100);
/** Nominal de UF + x: (1 + x)(1 + π) − 1 = x + π + x·π (exacta). */
export const nominalOf = (x: number, inf: number) => r2(x + inf + (x * inf) / 100);

/** 8% con inflación 4%: 8 − 4 = 4 · 4 × 4 ÷ 100 = 0,16 · ≈ 3,84 · = 3,85 */
export function realSteps(n: number, inf: number): string[] {
  const d = r2(n - inf);
  const c = r2((d * inf) / 100);
  return [`${pc(n)} − ${pc(inf)} = ${pc(d)}`, `${pc(d)} × ${pc(inf)} ÷ 100 ≈ ${pc(c)}`, `≈ ${pc(r2(d - c))}%`, `= ${pc(realOf(n, inf))}%`];
}

/** UF + 4% con inflación 3,5%: 4 + 3,5 = 7,5 · 4 × 3,5 ÷ 100 = 0,14 · = 7,64 */
export function nominalSteps(x: number, inf: number): string[] {
  const c = (x * inf) / 100;
  return [`${pc(x)} + ${pc(inf)} = ${pc(x + inf)}`, `${pc(x)} × ${pc(inf)} ÷ 100 ${Math.abs(c - r2(c)) < 1e-9 ? "=" : "≈"} ${pc(c)}`, `= ${pc(nominalOf(x, inf))}%`];
}

export const INF = [2, 2.5, 3, 3.5, 4, 4.5, 5, 6];

/**
 * hard = false: nominal → real (nominal 5% a 14%, inflación 2% a 6%) · hard = true: UF + x → tasa en pesos.
 * Margen 0,1 punto.
 */
export const realNominal: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.5;
  const inf = pick(rand, INF);
  if (!hard) {
    let n = 0;
    do n = int(rand, 10, 28) / 2; while (n - inf < 1);
    const p: PromptPart[] = [`${pc(n)}%`, { w: "nominal" }, { br: true }, { w: "inflación" }, `${pc(inf)}%`];
    return {
      a: n, b: inf, op: "−", answer: realOf(n, inf), steps: realSteps(n, inf), tol: TOL_TASA, comma: true,
      hint: [{ hl: `${pc(n)} − ${pc(inf)}` }, "·", "y un poco menos"],
      display: { parts: p, ask: "¿Rentabilidad real?", unit: "%", lead: pick(rand, ["Depósito en pesos", "Fondo mutuo", "Bono en pesos", "Sueldo que sube"]) },
    };
  }
  const x = int(rand, 2, 10) / 2;
  const p: PromptPart[] = [{ w: "UF" }, { op: "+" }, `${pc(x)}%`, { br: true }, { w: "inflación" }, `${pc(inf)}%`];
  return {
    a: x, b: inf, op: "+", answer: nominalOf(x, inf), steps: nominalSteps(x, inf), tol: TOL_TASA, comma: true,
    hint: [{ hl: `${pc(x)} + ${pc(inf)}` }, "·", "y un poco más"],
    display: { parts: p, ask: "¿Tasa en pesos?", unit: "%", lead: pick(rand, ["Crédito hipotecario", "Depósito en UF", "Bono en UF"]) },
  };
};

export const CHILE_GENERATORS: Record<string, Generator> = {
  "chi.agregar-iva-19": ivaAdd,
  "chi.sacar-el-iva": ivaOut,
  "chi.propina-y-cuenta-dividida": propina,
  "chi.uf-pesos": ufPesos,
  "chi.pesos-dolares": dolarPesos,
  "fin.tasa-mensual-anual": tasaAnual,
  "fin.rentabilidad-real-fisher": realNominal,
};

/** Para tests: un problema con su texto plano. */
export const problemText = (p: Problem) => (p.display?.parts ?? []).map((x) => (typeof x === "string" ? x : "w" in x ? x.w : "op" in x ? x.op : "")).join(" ");
