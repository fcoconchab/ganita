// Mini casos (hito 3b·1): un tipo de contenido nuevo, `Caso`. Un enunciado con datos, de 3 a 5 pasos encadenados
// (cada uno es un problema con su respuesta y su margen) y una conclusión que se elige entre tres.
// Cada paso parte del resultado correcto del anterior, así un error no arrastra a los demás.
// Se califica entero: aprobado = todos los pasos bien y la conclusión correcta; además cuenta el tiempo total
// contra la meta y los errores de magnitud (dígitos bien, ceros mal). Todo se prueba en tests/mini-casos.test.ts.
import { fmt } from "./facts";
import { RULE_K, gridTir, tirExact } from "./finanzas";
import { EXACT, pctSteps, zerosOff, type PromptPart, type Problem, type Tol } from "./generators";
import type { LogEntry } from "./storage";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;

export interface CaseStep {
  /** qué se calcula: "Ventas al día" */
  title: string;
  /** la ecuación en palabras, con sus unidades (el chequeo de unidades antes de los números) */
  formula: string;
  problem: Problem;
}

export interface CaseFact {
  label: string;
  value: string;
}

export interface CaseRun {
  /** el enunciado, en una o dos frases */
  brief: string;
  facts: CaseFact[];
  steps: CaseStep[];
  conclusion: { options: string[]; correct: number };
}

export interface CaseDef {
  id: string;
  title: string;
  /** texto corto del ícono */
  icon: string;
  subtitle: string;
  /** lecciones que entrena: para ellas, Máquina pide además un caso aprobado */
  uses: string[];
  /** lección después de la cual se sugiere (Hoy lo ofrece cuando está aprendida; Aprender nunca bloquea) */
  after: string;
  /** meta de tiempo total, en ms */
  goalMs: number;
  /** cantidad de pasos (la misma en todas las versiones) */
  stepCount: number;
  make: (rand: () => number) => CaseRun;
}

/**
 * Clave del caso en el registro: el intento entero ("c:cafe"); cada paso va como "c:cafe:1".
 * Con papel (Papel rápido, 3b·2) va aparte: "cp:cafe". Esos no cuentan para Máquina, que mide lo mental.
 */
export const caseKey = (id: string, paper = false) => `${paper ? "cp" : "c"}:${id}`;
export const caseStepKey = (id: string, k: number, paper = false) => `${caseKey(id, paper)}:${k + 1}`;

/** Ordena las opciones con `rand` y dice dónde quedó la correcta (la primera de `opts`). */
function shuffle(rand: () => number, opts: string[]) {
  const order = opts.map((o, k) => ({ o, k, r: rand() })).sort((a, b) => a.r - b.r);
  return { options: order.map((x) => x.o), correct: order.findIndex((x) => x.k === 0) };
}

const problem = (answer: number, parts: PromptPart[], ask: string, steps: string[], extra: { unit?: string; tol?: Tol; lead: string }): Problem => ({
  a: answer, b: 0, op: "→", answer, steps, comma: true, hint: [],
  display: { parts, ask, lead: extra.lead, ...(extra.unit ? { unit: extra.unit } : {}) },
  // sin margen se responde igual con Listo: un caso no avisa cuántas cifras lleva la respuesta
  tol: extra.tol ?? EXACT,
});

/** Redondea a 2 cifras significativas: 10.950 → 11.000 · 7.300 → 7.300 */
export const twoSig = (x: number) => {
  const p = 10 ** (Math.floor(Math.log10(Math.abs(x))) - 1);
  return Math.round(x / p) * p;
};

// ---------------------------------------------------------------- cafetería

export const cafe: CaseDef = {
  id: "cafe", title: "Cadena de cafeterías", icon: "☕", subtitle: "Ventas, año, margen y por local", uses: ["mag", "pct", "div"], after: "pct",
  goalMs: 100_000, stepCount: 4,
  make(rand) {
    let L = 0, C = 0, P = 0, D = 0;
    do {
      L = pick(rand, [20, 25, 30, 40, 50, 60]);
      C = pick(rand, [200, 250, 300, 400, 500]);
      P = pick(rand, [2000, 2500, 3000, 3500, 4000]);
      D = (L * C * P) / 1e6;
    } while (!Number.isInteger(D));
    const M = pick(rand, [15, 20, 25]); // con 10%, la utilidad × 10 sería igual a las ventas y dos opciones se repetirían
    const A = D * 365;
    const Y = twoSig(A);
    const U = (Y * M) / 100;
    const per = r1(U / L);
    const sales = r1(Y / L);
    const mill = (x: number) => `${fmt(x)} millones`;
    const steps: CaseStep[] = [
      {
        title: "Ventas al día", formula: "locales × cafés por local × precio",
        problem: problem(D, [String(L), { op: "×" }, String(C), { op: "×" }, `$${fmt(P)}`], "¿Ventas al día?",
          [`${L} × ${C} = ${fmt(L * C)} cafés al día`, `${fmt(L * C)} × ${fmt(P)} = ${fmt(D * 1e6)}`, `= ${mill(D)}`], { unit: "millones", lead: "Paso 1 · Ventas al día" }),
      },
      {
        title: "Ventas al año", formula: "ventas al día × 365 días",
        problem: problem(A, [mill(D), { op: "×" }, "365"], "¿Ventas al año?",
          ["365 ≈ 360", `${fmt(D)} × 360 = ${fmt(D * 360)}`, `≈ ${mill(D * 360)}`, `= ${mill(A)}`], { unit: "millones", tol: { rel: 0.03 }, lead: "Paso 2 · Ventas al año" }),
      },
      {
        title: "Utilidad al año", formula: `margen × ventas al año (≈ $${mill(Y)})`,
        problem: problem(U, [`${M}%`, { w: "de" }, fmt(Y)], "¿Utilidad al año?", [...pctSteps(M, Y).slice(0, -1), `= ${mill(U)}`],
          { unit: "millones", lead: "Paso 3 · Utilidad" }),
      },
      {
        title: "Utilidad por local", formula: "utilidad al año ÷ locales",
        problem: problem(per, [mill(U), { op: "÷" }, String(L)], "¿Utilidad por local?",
          [`${fmt(U)} ÷ ${L} ${U / L === per ? "=" : "≈"} ${fmt(per)}`, `= ${mill(per)}`], { unit: "millones", tol: { rel: 0.02 }, lead: "Paso 4 · Por local" }),
      },
    ];
    const round = (x: number) => (x >= 10 ? Math.round(x) : x);
    return {
      brief: `Una cadena tiene ${L} locales. Cada uno vende ${C} cafés al día a $${fmt(P)}, con un margen de ${M}%. ¿Cuánto deja cada local al año?`,
      facts: [
        { label: "Locales", value: String(L) },
        { label: "Cafés al día por local", value: String(C) },
        { label: "Precio", value: `$${fmt(P)}` },
        { label: "Margen", value: `${M}%` },
      ],
      steps,
      conclusion: shuffle(rand, [
        `Cada local deja unos $${fmt(round(per))} millones al año`,
        `Cada local deja unos $${fmt(round(per * 10))} millones al año`,
        `Cada local deja unos $${fmt(round(sales))} millones al año`,
      ]),
    };
  },
};

// ---------------------------------------------------------------- lanzamiento

export const lanzamiento: CaseDef = {
  id: "lanza", title: "Lanzamiento de un producto", icon: "BE", subtitle: "Margen, equilibrio y participación", uses: ["be", "div"], after: "be",
  goalMs: 75_000, stepCount: 3,
  make(rand) {
    let m = 0, U = 0, F = 0, s = 0, Mk = 0;
    do {
      m = pick(rand, [2000, 2500, 3000, 4000, 5000, 6000]);
      U = int(rand, 4, 20) * 1000;
      F = (U * m) / 1e6;
      s = pick(rand, [2, 2.5, 4, 5, 8, 10, 12.5, 20]);
      Mk = (U * 100) / s;
    } while (!Number.isInteger(F) || Mk % 1000 !== 0);
    const P = m + int(rand, 4, 40) * 500;
    const Cv = P - m;
    const T = pick(rand, [5, 10, 15, 20, 25].filter((t) => Math.abs(t - s) >= 2));
    const ok = s <= T;
    const pc = (x: number) => fmt(x);
    const steps: CaseStep[] = [
      {
        title: "Lo que deja cada unidad", formula: "precio − costo variable",
        problem: problem(m, [`$${fmt(P)}`, { op: "−" }, `$${fmt(Cv)}`], "¿Cuánto deja cada unidad?", [`${fmt(P)} − ${fmt(Cv)}`, `= ${fmt(m)}`], { lead: "Paso 1 · Margen por unidad" }),
      },
      {
        title: "Unidades para empatar", formula: "costos fijos ÷ margen por unidad",
        problem: problem(U, [`${F} millones`, { op: "÷" }, fmt(m)], "¿Unidades para empatar?", [`${fmt(F)} millones ÷ ${fmt(m)}`, `= ${fmt(U)} unidades`], { lead: "Paso 2 · Equilibrio" }),
      },
      {
        title: "Participación necesaria", formula: "unidades para empatar ÷ mercado total",
        problem: problem(s, [fmt(U), { op: "÷" }, fmt(Mk)], "¿Qué % del mercado?", [`${fmt(U)} ÷ ${fmt(Mk)}`, `= ${pc(s)}%`], { unit: "%", lead: "Paso 3 · Participación" }),
      },
    ];
    return {
      brief: `Una empresa quiere lanzar un producto. Los fijos son $${F} millones al año, se vende a $${fmt(P)} y producir cada unidad cuesta $${fmt(Cv)}. El mercado compra ${fmt(Mk)} unidades al año y el plan apunta a ${T}% del mercado. ¿Conviene?`,
      facts: [
        { label: "Fijos al año", value: `$${F} millones` },
        { label: "Precio", value: `$${fmt(P)}` },
        { label: "Costo por unidad", value: `$${fmt(Cv)}` },
        { label: "Mercado al año", value: `${fmt(Mk)} u.` },
        { label: "Meta del plan", value: `${T}%` },
      ],
      steps,
      conclusion: shuffle(rand, [
        ok ? `Conviene: empata con ${pc(s)}% del mercado y el plan apunta a ${T}%` : `No conviene así: empata recién con ${pc(s)}% y el plan apunta a ${T}%`,
        ok ? `No conviene: empata recién con ${pc(s * 10)}% del mercado` : `Conviene: empata con ${pc(r1(s / 10))}% del mercado`,
        "Conviene: cada unidad deja plata, así que gana desde la primera venta",
      ]),
    };
  },
};

// ---------------------------------------------------------------- compra de empresa

export const compra: CaseDef = {
  id: "compra", title: "Compra de una empresa", icon: "LBO", subtitle: "EV, capital, salida, MOIC y TIR", uses: ["moic", "pct", "div"], after: "moic",
  goalMs: 120_000, stepCount: 5,
  make(rand) {
    let E = 0, k = 0, d = 0, Mo = 0, E2 = 0, EV = 0, eq = 0, exitEq = 0, Dx = 0, n = 0, H = 0, tir = 0;
    for (;;) {
      E = pick(rand, [20, 30, 40, 50, 60, 80, 100]);
      k = pick(rand, [6, 8, 10]);
      d = pick(rand, [50, 60, 70]);
      Mo = pick(rand, [2, 2.5, 3]);
      E2 = E * pick(rand, [1.5, 1.6, 2, 2.5]);
      n = pick(rand, [3, 4, 5]);
      EV = k * E;
      eq = (EV * (100 - d)) / 100;
      exitEq = Mo * eq;
      Dx = k * E2 - exitEq;
      tir = gridTir(Mo, n);
      const hs = [15, 20, 25, 30].filter((h) => Math.abs(h - tir) >= 3);
      if (!Number.isInteger(E2) || !Number.isInteger(eq) || !Number.isInteger(exitEq) || Dx < 0 || Dx > EV - eq || Dx % 10 !== 0 || !hs.length) continue;
      H = pick(rand, hs);
      break;
    }
    const ok = tir >= H;
    const simple = Math.round((100 * (Mo - 1)) / n);
    const steps: CaseStep[] = [
      {
        title: "Valor de la empresa (EV)", formula: "múltiplo × EBITDA",
        problem: problem(EV, [String(k), { op: "×" }, String(E)], "¿Cuánto vale la empresa?", [`${k} × ${E}`, `= ${fmt(EV)} millones`], { unit: "millones", lead: "Paso 1 · Precio de compra" }),
      },
      {
        title: "Capital que pone el fondo", formula: "EV × (100% − deuda)",
        problem: problem(eq, [`${100 - d}%`, { w: "de" }, fmt(EV)], "¿Capital que pones?", [...pctSteps(100 - d, EV).slice(0, -1), `= ${fmt(eq)} millones`], { unit: "millones", lead: "Paso 2 · Capital" }),
      },
      {
        title: "Capital al vender", formula: "múltiplo × EBITDA de salida − deuda que queda",
        problem: problem(exitEq, [String(k), { op: "×" }, String(E2), { op: "−" }, fmt(Dx)], "¿Capital al vender?", [`${k} × ${E2} = ${fmt(k * E2)}`, `${fmt(k * E2)} − ${fmt(Dx)}`, `= ${fmt(exitEq)} millones`], { unit: "millones", lead: "Paso 3 · Salida" }),
      },
      {
        title: "MOIC", formula: "capital al vender ÷ capital que pusiste",
        problem: problem(Mo, [fmt(exitEq), { op: "÷" }, fmt(eq)], "¿Cuántas veces el capital?", [`${fmt(exitEq)} ÷ ${fmt(eq)}`, `= ${fmt(Mo)}x`], { unit: "x", lead: "Paso 4 · MOIC" }),
      },
      {
        title: "TIR", formula: `MOIC en ${n} años → la grilla`,
        problem: problem(tirExact(Mo, n), [`${fmt(Mo)}x`, { w: "en" }, String(n), { w: "años" }], "¿TIR?", [`grilla: ${fmt(Mo)}x en ${n} años`, `≈ ${tir}%`, `= ${fmt(tirExact(Mo, n))}%`], { unit: "%", tol: { abs: 1 }, lead: "Paso 5 · TIR" }),
      },
    ];
    return {
      brief: `Un fondo compra una empresa con EBITDA de US$ ${E} millones a ${k} veces EBITDA, con ${d}% de deuda. En ${n} años el EBITDA llega a ${E2}, vende al mismo múltiplo y quedan ${fmt(Dx)} millones de deuda. El fondo exige ${H}% de TIR. ¿Pasa?`,
      facts: [
        { label: "EBITDA hoy", value: `US$ ${E} millones` },
        { label: "Múltiplo", value: `${k}x` },
        { label: "Deuda", value: `${d}%` },
        { label: `EBITDA en ${n} años`, value: `${E2} millones` },
        { label: "Deuda al vender", value: `${fmt(Dx)} millones` },
        { label: "TIR exigida", value: `${H}%` },
      ],
      steps,
      conclusion: shuffle(rand, [
        ok ? `Pasa: TIR de unos ${tir}% contra ${H}% exigido` : `No pasa: TIR de unos ${tir}% contra ${H}% exigido`,
        simple >= H ? `Pasa: gana ${fmt(Mo - 1)} veces y eso da ${simple}% al año` : `No pasa: gana ${fmt(Mo - 1)} veces y eso da ${simple}% al año`,
        `Pasa sobrado: multiplica ${fmt(Mo * 10)} veces el capital`,
      ]),
    };
  },
};

// ---------------------------------------------------------------- 3b·3: café más barato (elasticidad)

/** Pares (margen %, descuento %) del café: el volumen para empatar, d ÷ (m − d), sale exacto. */
export const LATTE_PAIRS: [number, number][] = [[50, 10], [30, 10], [60, 20], [40, 20], [60, 10], [35, 10], [70, 20]];

export const latte: CaseDef = {
  id: "latte", title: "Café más barato", icon: "−%", subtitle: "Margen, descuento y volumen para empatar", uses: ["elast", "pct"], after: "elast",
  goalMs: 90_000, stepCount: 4,
  make(rand) {
    let N = 0, P = 0, m = 0, d = 0, C = 0, P2 = 0, need = 0, v = 0, N2 = 0;
    for (;;) {
      N = pick(rand, [200, 300, 400, 500, 600]);
      P = pick(rand, [2000, 2500, 3000, 3500, 4000]);
      [m, d] = pick(rand, LATTE_PAIRS);
      C = (P * (100 - m)) / 100;
      P2 = (P * (100 - d)) / 100;
      need = r2((d / (m - d)) * 100);
      const vs = [10, 15, 20, 30, 40, 50, 60].filter((x) => Math.abs(x - need) >= 5);
      v = pick(rand, vs);
      N2 = (N * (100 + v)) / 100;
      if (C % 50 === 0 && P2 % 50 === 0 && Number.isInteger(N2)) break;
    }
    const m1 = P - C, m2 = P2 - C;
    const profit = N * m1, profit2 = N2 * m2;
    const ok = v >= need;
    const steps: CaseStep[] = [
      {
        title: "Margen por café hoy", formula: "precio − costo por café",
        problem: problem(m1, [`$${fmt(P)}`, { op: "−" }, `$${fmt(C)}`], "¿Cuánto deja cada café?", [`${fmt(P)} − ${fmt(C)}`, `= ${fmt(m1)}`], { lead: "Paso 1 · Margen hoy" }),
      },
      {
        title: "Margen con descuento", formula: `precio con ${d}% menos − costo`,
        problem: problem(m2, [`${100 - d}%`, { w: "de" }, `$${fmt(P)}`, { op: "−" }, `$${fmt(C)}`], "¿Cuánto deja ahora?",
          [`${100 - d}% de ${fmt(P)} = ${fmt(P2)}`, `${fmt(P2)} − ${fmt(C)}`, `= ${fmt(m2)}`], { lead: "Paso 2 · Margen con descuento" }),
      },
      {
        title: "Volumen para empatar", formula: "lo que se pierde por café ÷ lo que queda",
        problem: problem(need, [fmt(m1 - m2), { op: "÷" }, fmt(m2)], "¿Cuánto más volumen para empatar?",
          [`${fmt(m1 - m2)} ÷ ${fmt(m2)} = ${fmt(Math.round((need / 100) * 10000) / 10000)}`, `= ${fmt(need)}%`], { unit: "%", lead: "Paso 3 · Para empatar" }),
      },
      {
        title: "Utilidad al día con el piloto", formula: `cafés × (100% + ${v}%) × margen nuevo`,
        problem: problem(profit2, [fmt(N2), { op: "×" }, `$${fmt(m2)}`], "¿Utilidad al día?",
          [`${fmt(N)} × ${fmt(1 + v / 100)} = ${fmt(N2)} cafés`, `${fmt(N2)} × ${fmt(m2)}`, `= ${fmt(profit2)}`], { lead: "Paso 4 · Con el piloto" }),
      },
    ];
    return {
      brief: `Una cafetería vende ${N} lattes al día a $${fmt(P)}; cada uno cuesta $${fmt(C)}. Quiere bajar el precio ${d}%, y en un piloto el volumen subió ${v}%. Hoy gana $${fmt(profit)} al día. ¿Conviene?`,
      facts: [
        { label: "Lattes al día", value: String(N) },
        { label: "Precio", value: `$${fmt(P)}` },
        { label: "Costo por café", value: `$${fmt(C)}` },
        { label: "Descuento", value: `${d}%` },
        { label: "Volumen en el piloto", value: `+${v}%` },
        { label: "Utilidad hoy", value: `$${fmt(profit)} al día` },
      ],
      steps,
      conclusion: shuffle(rand, [
        ok ? `Conviene: hacía falta ${fmt(need)}% más de volumen y el piloto dio ${v}%` : `No conviene: hacía falta ${fmt(need)}% más de volumen y el piloto dio ${v}%`,
        ok ? `No conviene: cada café deja $${fmt(m1 - m2)} menos` : `Conviene: el piloto vende ${v}% más cafés`,
        ok ? `No conviene: hacía falta ${fmt(need * 10)}% más de volumen` : `Conviene: el precio baja solo ${d}%`,
      ]),
    };
  },
};

// ---------------------------------------------------------------- 3b·3: mezcla de una tienda

export const tienda: CaseDef = {
  id: "tienda", title: "Mezcla de una tienda", icon: "Σ%", subtitle: "Total desde un %, mezcla y puntos", uses: ["tot", "mezcla", "var"], after: "mezcla",
  goalMs: 100_000, stepCount: 4,
  make(rand) {
    let V = 0, s = 0, mA = 0, mR = 0, A = 0, m1 = 0, m2 = 0, extra = 0;
    const s2Of = (x: number) => x + 10;
    for (;;) {
      V = pick(rand, [80, 120, 140, 160, 200, 240, 300, 400]);
      s = pick(rand, [20, 25, 30, 40]);
      mA = pick(rand, [40, 45, 50, 60]);
      mR = pick(rand, [15, 20, 25, 30]);
      A = (V * s) / 100;
      const g = mA - mR;
      m1 = r2(mR + (s * g) / 100);
      m2 = r2(mR + (s2Of(s) * g) / 100);
      extra = r2(((m2 - m1) * V) / 100);
      if (Number.isInteger(A) && decimals1(m1) && decimals1(m2) && decimals1(extra) && g >= 15) break;
    }
    const s2 = s2Of(s), pp = Math.round((m2 - m1) * 10) / 10;
    const steps: CaseStep[] = [
      {
        title: "Ventas totales", formula: "ventas de accesorios ÷ su %",
        problem: problem(V, [`${s}%`, { w: "son" }, `$${fmt(A)}`, { w: "millones" }], "¿Ventas totales?",
          totSteps(s, A), { unit: "millones", lead: "Paso 1 · Total desde un %" }),
      },
      {
        title: "Margen total hoy", formula: "margen de ropa + peso de accesorios × la diferencia",
        problem: problem(m1, [`${s}%`, { w: "al" }, `${mA}%`, { br: true }, `${100 - s}%`, { w: "al" }, `${mR}%`], "¿Margen total?",
          mixLine(s, mA, mR), { unit: "%", lead: "Paso 2 · Mezcla hoy" }),
      },
      {
        title: "Margen con el plan", formula: `lo mismo, con accesorios en ${s2}%`,
        problem: problem(m2, [`${s2}%`, { w: "al" }, `${mA}%`, { br: true }, `${100 - s2}%`, { w: "al" }, `${mR}%`], "¿Margen total?",
          mixLine(s2, mA, mR), { unit: "%", lead: "Paso 3 · Mezcla con el plan" }),
      },
      {
        title: "Utilidad extra al año", formula: "puntos de margen × ventas",
        problem: problem(extra, [`${fmt(pp)}`, { w: "puntos de" }, `$${fmt(V)}`, { w: "millones" }], "¿Utilidad extra?",
          [`${fmt(m2)} − ${fmt(m1)} = ${fmt(pp)} puntos`, `${fmt(pp)}% de ${fmt(V)} = ${fmt(extra)}`, `= ${fmt(extra)} millones`], { unit: "millones", lead: "Paso 4 · Lo que se gana" }),
      },
    ];
    const rel = r1(((m2 - m1) / m1) * 100);
    return {
      brief: `Una tienda vende ropa y accesorios. Los accesorios venden $${fmt(A)} millones al año, ${s}% del total, con margen de ${mA}%; la ropa deja ${mR}%. El plan sube los accesorios a ${s2}% de las ventas, con las mismas ventas totales. ¿Cuánto gana?`,
      facts: [
        { label: "Accesorios", value: `$${fmt(A)} millones` },
        { label: "Peso de accesorios", value: `${s}% → ${s2}%` },
        { label: "Margen accesorios", value: `${mA}%` },
        { label: "Margen ropa", value: `${mR}%` },
      ],
      steps,
      conclusion: shuffle(rand, [
        `El margen sube ${fmt(pp)} puntos (${fmt(rel)}% más): unos $${fmt(extra)} millones al año`,
        `El margen sube ${fmt(rel)} puntos: unos $${fmt(r1((rel * V) / 100))} millones al año`,
        `El margen queda en ${fmt((mA + mR) / 2)}%, el promedio de ${mA}% y ${mR}%`,
      ]),
    };
  },
};

// ---------------------------------------------------------------- 3b·3: mercado de gimnasios (Fermi por demanda y por oferta)

export const gimnasio: CaseDef = {
  id: "gym", title: "Mercado de gimnasios", icon: "≈", subtitle: "Por demanda y por oferta, y que cuadren", uses: ["mag", "pct"], after: "mag",
  goalMs: 100_000, stepCount: 4,
  make(rand) {
    let Pm = 0, pen = 0, socios = 0, G = 0, S = 0, oferta = 0;
    for (;;) {
      Pm = pick(rand, [2, 4, 5, 6, 8]);
      pen = pick(rand, [5, 6, 8, 10, 12]);
      socios = Pm * pen * 10; // miles: 6 millones × 8% = 480 mil
      G = pick(rand, [100, 150, 200, 250, 300, 400, 500, 600]);
      S = pick(rand, [800, 1000, 1200, 1500, 2000]);
      oferta = (G * S) / 1000;
      const gap = Math.abs(oferta - socios) / socios;
      if (gap <= 0.2 && Number.isInteger(oferta)) break;
    }
    const cuota = pick(rand, [20, 25, 30, 35, 40]); // miles de pesos al mes
    const month = socios * cuota; // millones de pesos al mes
    const year = month * 12;
    const yearMM = year / 1000; // miles de millones
    const steps: CaseStep[] = [
      {
        title: "Socios, por demanda", formula: "personas × % que va a un gimnasio",
        problem: problem(socios, [`${Pm}`, { w: "millones" }, { op: "×" }, `${pen}%`], "¿Cuántos socios?",
          [`${pen}% de ${Pm} millones = ${fmt(r2((Pm * pen) / 100))} millones`, `= ${fmt(socios)} mil`], { unit: "mil", lead: "Paso 1 · Demanda" }),
      },
      {
        title: "Socios, por oferta", formula: "gimnasios × socios por gimnasio",
        problem: problem(oferta, [fmt(G), { op: "×" }, fmt(S)], "¿Cuántos socios?",
          [`${fmt(G)} × ${fmt(S)} = ${fmt(G * S)}`, `= ${fmt(oferta)} mil`], { unit: "mil", lead: "Paso 2 · Oferta, para triangular" }),
      },
      {
        title: "Mercado al mes", formula: "socios (demanda) × cuota mensual",
        problem: problem(month, [`${fmt(socios)} mil`, { op: "×" }, `$${cuota} mil`], "¿Millones al mes?",
          [`${fmt(socios)} × ${cuota} = ${fmt(month)}`, "mil × mil = millón", `= ${fmt(month)} millones`], { unit: "millones", lead: "Paso 3 · Al mes" }),
      },
      {
        title: "Mercado al año", formula: "al mes × 12",
        problem: problem(year, [`${fmt(month)} millones`, { op: "×" }, "12"], "¿Millones al año?",
          [`${fmt(month)} × 10 = ${fmt(month * 10)}`, `${fmt(month)} × 2 = ${fmt(month * 2)}`, `= ${fmt(year)} millones`], { unit: "millones", lead: "Paso 4 · Al año" }),
      },
    ];
    const mm = (x: number) => (x >= 10 ? fmt(Math.round(x)) : fmt(Math.round(x * 10) / 10));
    return {
      brief: `Un cliente quiere entrar al negocio de gimnasios en una ciudad de ${Pm} millones de personas (cifras de ejemplo). ¿De qué tamaño es el mercado? Estímalo por demanda y revísalo por oferta.`,
      facts: [
        { label: "Población", value: `${Pm} millones` },
        { label: "Va a un gimnasio", value: `${pen}%` },
        { label: "Gimnasios", value: fmt(G) },
        { label: "Socios por gimnasio", value: fmt(S) },
        { label: "Cuota mensual", value: `$${cuota} mil` },
      ],
      steps,
      conclusion: shuffle(rand, [
        `Cuadran (${fmt(socios)} mil contra ${fmt(oferta)} mil socios): unos $${mm(yearMM)} mil millones al año`,
        `Cuadran: unos $${mm(r2(yearMM / 10))} mil millones al año`,
        `No cuadran: oferta y demanda tendrían que dar el mismo número`,
      ]),
    };
  },
};

// ---------------------------------------------------------------- 3b·3: licitación (valor esperado y EBITDA)

export const licitacion: CaseDef = {
  id: "licita", title: "Licitación", icon: "VE", subtitle: "EBITDA, probabilidad y valor esperado", uses: ["ve", "pct"], after: "ve",
  goalMs: 90_000, stepCount: 4,
  make(rand) {
    let M = 0, e = 0, gx = 0, p1 = 0, p2 = 0, c = 0, E = 0, q = 0, VE = 0, ratio = 0;
    for (;;) {
      M = pick(rand, [400, 500, 600, 800, 1000, 1200]);
      e = pick(rand, [10, 15, 20, 25, 30]);
      gx = pick(rand, [5, 10, 15]);
      p1 = pick(rand, [40, 50, 60, 75, 80]);
      p2 = pick(rand, [20, 25, 40, 50, 60]);
      c = pick(rand, [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60]);
      E = (M * e) / 100;
      q = r2((p1 * p2) / 100);
      VE = r2((q * E) / 100);
      ratio = r2(VE / c);
      if (Number.isInteger(E) && Number.isInteger((M * gx) / 100) && decimals1(q) && decimals1(VE) && Math.abs(ratio - 1) >= 0.2 && decimals2(VE / c)) break;
    }
    const gastos = (M * gx) / 100, directos = M - E - gastos;
    const ok = ratio >= 1;
    const steps: CaseStep[] = [
      {
        title: "EBITDA del contrato", formula: "ingresos − costos directos − gastos",
        problem: problem(E, [fmt(M), { op: "−" }, fmt(directos), { op: "−" }, fmt(gastos)], "¿EBITDA?",
          [`${fmt(M)} − ${fmt(directos)} = ${fmt(M - directos)}`, `${fmt(M - directos)} − ${fmt(gastos)}`, `= ${fmt(E)} millones`], { unit: "millones", lead: "Paso 1 · EBITDA" }),
      },
      {
        title: "Probabilidad de ganar", formula: "pasar el filtro × ganar la final",
        problem: problem(q, [`${p1}%`, { op: "×" }, `${p2}%`], "¿Probabilidad de ganar?", [`${p1}% × ${p2}%`, `= ${fmt(q)}%`], { unit: "%", lead: "Paso 2 · \"Y\" multiplica" }),
      },
      {
        title: "Valor esperado", formula: "probabilidad × EBITDA",
        problem: problem(VE, [`${fmt(q)}%`, { w: "de" }, fmt(E)], "¿Valor esperado?", [`${fmt(q)}% de ${fmt(E)} = ${fmt(VE)}`, `= ${fmt(VE)} millones`], { unit: "millones", lead: "Paso 3 · Valor esperado" }),
      },
      {
        title: "Veces que cubre el costo", formula: "valor esperado ÷ costo de la propuesta",
        problem: problem(ratio, [fmt(VE), { op: "÷" }, fmt(c)], "¿Cuántas veces?", [`${fmt(VE)} ÷ ${fmt(c)}`, `= ${fmt(ratio)}`], { unit: "veces", lead: "Paso 4 · Contra el costo" }),
      },
    ];
    return {
      brief: `Tu empresa puede postular a un contrato de $${fmt(M)} millones. Hay ${p1}% de pasar el filtro y, en la final, ${p2}% de ganar. Preparar la propuesta cuesta $${fmt(c)} millones. ¿Postulas?`,
      facts: [
        { label: "Ingresos del contrato", value: `$${fmt(M)} millones` },
        { label: "Costos directos", value: `$${fmt(directos)} millones` },
        { label: "Gastos", value: `$${fmt(gastos)} millones` },
        { label: "Pasar el filtro", value: `${p1}%` },
        { label: "Ganar la final", value: `${p2}%` },
        { label: "Costo de postular", value: `$${fmt(c)} millones` },
      ],
      steps,
      conclusion: shuffle(rand, [
        ok ? `Postula: el valor esperado ($${fmt(VE)} millones) cubre ${fmt(ratio)} veces el costo` : `No postules: el valor esperado ($${fmt(VE)} millones) no cubre el costo de $${fmt(c)} millones`,
        ok ? `No postules: solo hay ${fmt(q)}% de ganar` : `Postula: el contrato deja $${fmt(E)} millones y postular cuesta $${fmt(c)}`,
        ok ? `Postula: el valor esperado es $${fmt(r2(VE * 10))} millones` : `No postules: hay ${100 - p1}% de quedar fuera en el filtro`,
      ]),
    };
  },
};

/** ¿A lo más 1 o 2 decimales? */
const decimals1 = (x: number) => Math.abs(Math.round(x * 10) - x * 10) < 1e-6;
const decimals2 = (x: number) => Math.abs(Math.round(x * 100) - x * 100) < 1e-6;

/** Total desde un %: con 10, 20, 25, 40 o 50% se multiplica; si no, por el 1%. */
function totSteps(p: number, part: number): string[] {
  const K: Record<number, number> = { 10: 10, 20: 5, 25: 4, 40: 2.5, 50: 2 };
  const t = Math.round(((part * 100) / p) * 100) / 100;
  if (K[p]) return [`÷ ${p}% = × ${fmt(K[p])}`, `${fmt(part)} × ${fmt(K[p])} = ${fmt(t)}`, `= ${fmt(t)} millones`];
  const one = Math.round((part / p) * 10000) / 10000;
  return [`${fmt(part)} ÷ ${p} = ${fmt(one)} → el 1%`, `${fmt(one)} × 100 = ${fmt(t)}`, `= ${fmt(t)} millones`];
}

/** Mezcla de dos líneas: parte del menor y suma el peso del mayor por la diferencia. */
function mixLine(sHi: number, mHi: number, mLo: number): string[] {
  const g = mHi - mLo, x = Math.round(sHi * g) / 100, ans = Math.round((mLo + x) * 100) / 100;
  return [`parte del menor: ${mLo}%`, `${sHi}% de ${g} = ${fmt(x)}`, `${mLo} + ${fmt(x)} = ${fmt(ans)}`, `= ${fmt(ans)}%`];
}

/** Los mini casos, en el orden en que se sugieren. */
export const CASES: CaseDef[] = [cafe, lanzamiento, compra, latte, tienda, gimnasio, licitacion];
export const CASE_BY_ID: Record<string, CaseDef> = Object.fromEntries(CASES.map((c) => [c.id, c]));

// ---------------------------------------------------------------- calificación

export interface StepResult {
  ok: boolean;
  ms: number;
  answer: number;
  typed?: number;
  skipped?: boolean;
}

export interface CaseGrade {
  stepsOk: number;
  total: number;
  ms: number;
  /** pasos con dígitos bien y ceros mal */
  zeros: number;
  conclusionOk: boolean;
  passed: boolean;
  underGoal: boolean;
}

export function gradeCase(steps: StepResult[], conclusionOk: boolean, goalMs: number): CaseGrade {
  const stepsOk = steps.filter((s) => s.ok).length;
  const ms = steps.reduce((t, s) => t + s.ms, 0);
  const zeros = steps.filter((s) => !s.ok && !s.skipped && s.typed !== undefined && zerosOff(s.typed, s.answer)).length;
  const passed = stepsOk === steps.length && conclusionOk;
  return { stepsOk, total: steps.length, ms, zeros, conclusionOk, passed, underGoal: passed && ms <= goalMs };
}

/** Intentos enteros de un caso en el registro (los pasos sueltos no cuentan). */
const attempts = (log: LogEntry[], id: string, paper = false) => log.filter((e) => e.key === caseKey(id, paper) && e.mode === "caso");

export const casePassed = (log: LogEntry[], id: string) => attempts(log, id).some((e) => e.ok);

/** Mejor tiempo aprobado (de cabeza o, con `paper`, con papel), o null. */
export function bestCaseMs(log: LogEntry[], id: string, paper = false): number | null {
  const ok = attempts(log, id, paper).filter((e) => e.ok).map((e) => e.ms);
  return ok.length ? Math.min(...ok) : null;
}

/** Casos que entrenan una lección. */
export const casesUsing = (lessonId: string) => CASES.filter((c) => c.uses.includes(lessonId));

/**
 * Para Máquina: undefined si ningún caso usa la lección (no se exige);
 * si no, true cuando alguno de esos casos está aprobado.
 */
export function caseOkFor(log: LogEntry[], lessonId: string): boolean | undefined {
  const cs = casesUsing(lessonId);
  if (!cs.length) return undefined;
  return cs.some((c) => casePassed(log, c.id));
}

/** Tiempo como se dice: 95.000 ms → "1:35". */
export const clock = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Mini caso del día: entre los casos cuya lección `after` está aprendida, primero los que nunca se aprobaron,
 * y entre ellos rota por día. null si ninguno está listo.
 */
export function caseOfDay(learned: (lessonId: string) => boolean, log: LogEntry[], dayIndex: number): CaseDef | null {
  const ready = CASES.filter((c) => learned(c.after));
  if (!ready.length) return null;
  const fresh = ready.filter((c) => !casePassed(log, c.id));
  const pool = fresh.length ? fresh : ready;
  return pool[((dayIndex % pool.length) + pool.length) % pool.length];
}

/** Lo que la regla del 72 diría para un MOIC (×2 o ×3): sirve para mostrar por qué se usa la grilla. */
export const ruleTir = (moic: number, n: number) => (RULE_K[moic] ? RULE_K[moic] / n : NaN);
