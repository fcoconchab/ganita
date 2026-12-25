// Hito 3 · Mundo real · Chile: generadores, pasos, margen, valores del día y las cuentas de textos y visuales.
import { afterEach, describe, expect, it } from "vitest";
import {
  CHILE_GENERATORS, INF, TOL_PROPINA, RATE_EASY, RATE_HARD, annualOf, dolarPesos, ivaAdd, ivaAddSteps, ivaOut, ivaOutSteps, nominalOf, nominalSteps,
  pesosToUfSteps, pesosToUsdSteps, propina, rateSteps, realNominal, realOf, realSteps, tasaAnual, tipSteps, ufParts, ufPesos,
  ufToPesosSteps, ufToUsdSteps, usdParts, usdToPesosSteps,
} from "../src/core/chile";
import { tolText, typedNumber, withinTol } from "../src/core/generators";
import {
  DEFAULT_RATES, DOLAR_RANGE, UF_RANGE, chileDay, dolarAnchor, parseMindicador, parseSerie, parseStored, ratesStatus,
  setRates, shouldRefresh, ufAnchor, ufInDollars, type Rates,
} from "../src/core/indicadores";
import { rng } from "../src/core/session";
import { offText } from "../src/ui/Drill";
import { UF_DIC_2026 } from "../src/content/lessons/visualsChile";
import { CHAIN, chainValues, evalExpr } from "./expr";

const near = (x: number, y: number, eps = 1e-6) => expect(Math.abs(x - y), `${x} vs ${y}`).toBeLessThan(eps);

/** Cada igualdad "a = b" dentro de los pasos (menos la última línea "= resultado") es correcta. */
function checkSteps(steps: string[], answer: number, unitPct = false) {
  for (const line of steps.slice(0, -1)) {
    for (const m of line.matchAll(CHAIN)) {
      const v = chainValues(m[0]);
      if (!v) continue;
      v.forEach((x) => expect(Math.abs(x - v[0]), `${line}`).toBeLessThan(1e-9 * Math.max(1, Math.abs(v[0]))));
    }
  }
  const last = steps[steps.length - 1];
  expect(last.startsWith("= ")).toBe(true);
  const v = evalExpr(last.slice(2).replace(/%$/, ""));
  near(v, answer, 1e-9 * Math.max(1, Math.abs(answer)));
  if (unitPct) expect(last.endsWith("%")).toBe(true);
}

/** Valores posibles: toda la grilla de UF y dólar del rango probado. */
const UFS = Array.from({ length: 31 }, (_, k) => UF_RANGE[0] + k * 500 + 37.41);
const DOLARES = Array.from({ length: 61 }, (_, k) => DOLAR_RANGE[0] + k * 10 + 3.86);

afterEach(() => setRates(DEFAULT_RATES));

describe("margen de respuesta", () => {
  it("relativo, absoluto y exacto", () => {
    expect(withinTol(1456000, 1454531, { rel: 0.01 })).toBe(true);
    expect(withinTol(1470000, 1454531, { rel: 0.01 })).toBe(false); // 1,06%
    expect(withinTol(3.8, 3.85, { abs: 0.1 })).toBe(true);
    expect(withinTol(3.7, 3.85, { abs: 0.1 })).toBe(false);
    expect(withinTol(12.75, 12.68, { abs: 0.1 })).toBe(true);
    expect(withinTol(44982, 44982)).toBe(true);
    expect(withinTol(44983, 44982)).toBe(false);
    expect(withinTol(NaN, 1, { rel: 1 })).toBe(false);
  });
  it("lo tecleado y cómo se dice", () => {
    expect([typedNumber("1456000"), typedNumber("60,1"), typedNumber("")]).toEqual([1456000, 60.1, NaN]);
    expect(tolText({ rel: 0.01 })).toBe("± 1%");
    expect(tolText({ rel: 0.005 })).toBe("± 0,5%");
    expect(tolText({ abs: 0.1 })).toBe("± 0,1 puntos");
    expect(tolText({ abs: 0.01 }, "")).toBe("± 0,01");
    expect(offText(1456000, 1454531, { rel: 0.01 })).toBe("a 0,1%");
    expect(offText(1454531, 1454531, { rel: 0.01 })).toBe("exacto");
    expect(offText(3.8, 3.85, { abs: 0.1 })).toBe("a 0,05 puntos");
  });
});

describe("valores del día", () => {
  it("lee mindicador y descarta lo que no sirve", () => {
    const j = { uf: { valor: 41558.04, fecha: "2026-12-16T03:00:00.000Z" }, dolar: { valor: 1023.86, fecha: "2026-12-16T03:00:00.000Z" } };
    const r = parseMindicador(j, 5)!;
    expect(r.uf).toEqual({ value: 41558.04, date: "2026-12-16" });
    expect(r.dolar.date).toBe("2026-12-16");
    expect(r.source).toBe("vivo");
    expect(parseMindicador({ uf: { valor: 0, fecha: "2026-12-16" }, dolar: j.dolar }, 5)).toBeNull();
    expect(parseMindicador({ uf: j.uf, dolar: { valor: 99999, fecha: "2026-12-16" } }, 5)).toBeNull(); // fuera de rango
    expect(parseMindicador("<html>", 5)).toBeNull();
  });
  it("el día de Chile: medianoche en invierno (UTC−4) y en verano (UTC−3)", () => {
    expect(chileDay("2026-12-16T03:00:00.000Z")).toBe("2026-12-16");
    expect(chileDay("2026-06-16T04:00:00.000Z")).toBe("2026-06-16");
  });
  it("la serie del dólar queda del más antiguo al más nuevo", () => {
    const s = parseSerie({ serie: [{ fecha: "2026-12-16T03:00:00.000Z", valor: 1023.86 }, { fecha: "2026-12-15T03:00:00.000Z", valor: 1030.7 }, { fecha: "x", valor: 1 }] });
    expect(s.map((q) => q.date)).toEqual(["2026-12-15", "2026-12-16"]);
  });
  it("lo guardado vuelve como guardado; lo roto, a los valores de la app", () => {
    const r: Rates = { ...DEFAULT_RATES, fetchedAt: 123, source: "vivo" };
    expect(parseStored(JSON.stringify(r))!.source).toBe("guardado");
    expect(parseStored("{roto")).toBeNull();
    expect(parseStored(null)).toBeNull();
  });
  it("estado en una línea y cuándo volver a bajar", () => {
    const t = new Date(2026, 11, 16, 9, 12).getTime();
    expect(ratesStatus(DEFAULT_RATES, t).label).toBe("Valores de ejemplo del 16 dic · se actualizan con conexión");
    expect(ratesStatus({ ...DEFAULT_RATES, fetchedAt: t, source: "vivo" }, t).label).toBe("Al día · bajados hoy a las 9:12");
    const old: Rates = { ...DEFAULT_RATES, uf: { value: 41542, date: "2026-12-14" }, dolar: { value: 1031.2, date: "2026-12-14" }, fetchedAt: t - 2 * 86400000, source: "guardado" };
    expect(ratesStatus(old, t, true).label).toBe("Sin conexión · valores del 14 dic");
    expect(ratesStatus(old, t).stale).toBe(false);
    expect(ratesStatus(old, t + 5 * 86400000).stale).toBe(true);
    expect(shouldRefresh(DEFAULT_RATES, t)).toBe(true);
    expect(shouldRefresh({ ...DEFAULT_RATES, fetchedAt: t }, t + 3600000)).toBe(false);
  });
  it("anclas del día: UF 41.600 = 40.000 + 1.600, dólar 1.025 = 1.000 + 25 (2,5%), 1 UF ≈ US$ 40,6", () => {
    expect(ufAnchor(41558.04)).toEqual({ anchor: 41600, base: 40000, rest: 1600 });
    expect(dolarAnchor(1023.86)).toEqual({ anchor: 1025, base: 1000, rest: 25, pct: 2.5 });
    expect(dolarAnchor(950)).toEqual({ anchor: 950, base: 1000, rest: -50, pct: -5 });
    expect(ufInDollars(DEFAULT_RATES)).toBe(40.6);
    for (const uf of UFS) { const a = ufAnchor(uf); expect(a.base + a.rest).toBe(a.anchor); expect(Math.abs(a.anchor - uf)).toBeLessThanOrEqual(50); }
    for (const d of DOLARES) { const a = dolarAnchor(d); expect(a.base + a.rest).toBe(a.anchor); expect(Math.abs(a.anchor - d)).toBeLessThanOrEqual(2.5); }
  });
});

describe("generadores de Mundo real", () => {
  it("agregar IVA: + 20% − 1% exacto para todo neto en centenas", () => {
    for (let neto = 1100; neto <= 99900; neto += 100) {
      const st = ivaAddSteps(neto);
      checkSteps(st, (neto * 119) / 100);
      expect(neto + neto / 5 - neto / 100).toBe((neto * 119) / 100);
    }
  });
  it("sacar el IVA: múltiplos de 119 exactos; el resto, − 16% a menos de 0,5%", () => {
    for (let k = 1; k <= 9; k++) for (const z of [100, 1000]) { const b = k * 119 * z; checkSteps(ivaOutSteps(b), b / 1.19); }
    for (let b = 5000; b <= 299900; b += 100) {
      if (b % 119 === 0) continue;
      const st = ivaOutSteps(b);
      checkSteps(st, Math.round(b / 1.19));
      const approx = b - Math.round(b * 0.16);
      expect(withinTol(approx, Math.round(b / 1.19), { rel: 0.005 })).toBe(true);
      expect(Math.abs(approx / (b / 1.19) - 1)).toBeLessThan(0.0006); // 0,04% más el redondeo
    }
  });
  it("propina: los pasos llegan y redondear a la centena hacia arriba cabe en el margen", () => {
    for (const n of [2, 3, 4, 5, 6, 7, 8]) for (let c = 6000; c <= 250000; c += 700) {
      const each = (c * 1.1) / n;
      checkSteps(tipSteps(c, n), Math.round(each));
      expect(withinTol(Math.ceil(each / 100) * 100, Math.round(each), TOL_PROPINA)).toBe(true);
    }
  });
  it("UF → pesos: el ancla queda a menos de 0,2% en todo el rango; pesos → UF también", () => {
    for (const uf of UFS) for (let k = 2; k <= 90; k++) {
      const st = ufToPesosSteps(k, uf);
      checkSteps(st, Math.round(k * uf));
      const approx = ufParts(k, uf).reduce((s, p) => s + p.value, 0);
      expect(approx).toBe(k * ufAnchor(uf).anchor);
      expect(withinTol(approx, Math.round(k * uf), { rel: 0.002 })).toBe(true);
    }
    for (const uf of UFS) for (let p = 100000; p <= 4000000; p += 70000) checkSteps(pesosToUfSteps(p, uf), Math.round((p / uf) * 10) / 10);
  });
  it("dólar ↔ pesos: el ancla y la resta del % quedan a menos de 1% en todo el rango", () => {
    for (const d of DOLARES) {
      for (const usd of [20, 35, 85, 150, 990, 1200, 2000]) {
        checkSteps(usdToPesosSteps(usd, d), Math.round(usd * d));
        const a = dolarAnchor(d);
        const approx = usdParts(usd, d).reduce((s, p, k) => s + (k === 1 && a.rest < 0 ? -p.value : p.value), 0);
        expect(approx).toBe(usd * a.anchor);
        expect(withinTol(approx, usd * d, { rel: 0.004 })).toBe(true);
      }
      for (let p = 50000; p <= 3000000; p += 90000) {
        checkSteps(pesosToUsdSteps(p, d), Math.round((p / d) * 10) / 10);
        const a = dolarAnchor(d);
        const approx = (p / a.base) * (1 - a.pct / 100);
        expect(withinTol(approx, p / d, { rel: 0.01 })).toBe(true);
      }
      for (const k of [3, 18, 60]) checkSteps(ufToUsdSteps(k, DEFAULT_RATES.uf.value, d), Math.round(((k * DEFAULT_RATES.uf.value) / d) * 10) / 10);
    }
  });
  it("mensual → anual: 12m + 66m² queda a menos de 0,1 punto en todas las tasas que se preguntan", () => {
    for (const m of [...RATE_EASY, ...RATE_HARD]) {
      checkSteps(rateSteps(m), annualOf(m), true);
      expect(Math.abs(12 * m + (66 * m * m) / 100 - annualOf(m))).toBeLessThan(0.1);
    }
    expect([annualOf(1), annualOf(0.4)]).toEqual([12.68, 4.91]);
  });
  it("real y nominal: resta y un poco menos a menos de 0,1 punto; UF + x exacta", () => {
    for (const inf of INF) for (let n = 5; n <= 14; n += 0.5) {
      if (n - inf < 1) continue;
      checkSteps(realSteps(n, inf), realOf(n, inf), true);
      const d = n - inf;
      expect(Math.abs(d - (d * inf) / 100 - realOf(n, inf))).toBeLessThan(0.1);
    }
    for (const inf of INF) for (let x = 1; x <= 5; x += 0.5) {
      checkSteps(nominalSteps(x, inf), nominalOf(x, inf), true);
      near(nominalOf(x, inf), ((1 + x / 100) * (1 + inf / 100) - 1) * 100, 0.0051);
    }
  });
  it("cada problema trae contexto, margen donde corresponde y pasos que llegan a su respuesta", () => {
    for (const uf of [36000, 41558.04, 49000]) for (const d of [750, 1023.86, 1280]) {
      setRates({ ...DEFAULT_RATES, uf: { value: uf, date: "2026-12-16" }, dolar: { value: d, date: "2026-12-16" } });
      for (const [id, g] of Object.entries(CHILE_GENERATORS)) {
        const r = rng(11);
        for (let i = 0; i < 60; i++) {
          for (const hard of [false, true]) {
            const p = g(r, { hard });
            expect(p.display?.lead, id).toBeTruthy();
            expect(p.display?.ask, id).toBeTruthy();
            expect(Number.isFinite(p.answer) && p.answer > 0, id).toBe(true);
            if (id !== "chi.agregar-iva-19" && !(id === "chi.sacar-el-iva" && !hard)) expect(p.tol, id).toBeDefined();
            const last = p.steps[p.steps.length - 1];
            near(evalExpr(last.slice(2).replace(/%$/, "")), p.answer, 1e-9 * Math.max(1, p.answer));
            for (const pt of p.parts ?? []) expect(Number.isInteger(pt.value) && String(pt.value).length <= 9, `${id} ${pt.label}`).toBe(true);
            expect(String(Math.round(p.answer)).length).toBeLessThanOrEqual(10);
          }
        }
      }
    }
  });
  it("los generadores leen el valor vigente", () => {
    setRates({ ...DEFAULT_RATES, uf: { value: 40000, date: "2027-01-01" } });
    const p = ufPesos(rng(3), { hard: false });
    expect(p.answer).toBe(p.a * 40000);
    void [ivaAdd, ivaOut, propina, dolarPesos, tasaAnual, realNominal];
  });
});

describe("textos y visuales de las lecciones de Chile", () => {
  it("lo que dicen las palabras", () => {
    // agregar IVA
    expect([50000 / 5, 50000 / 100, 50000 + 10000 - 500, 50000 * 1.19]).toEqual([10000, 500, 59500, 59500]);
    expect([37800 / 5, 37800 / 100, 37800 + 7560 - 378]).toEqual([7560, 378, 44982]);
    near(37800 * 1.19, 44982);
    // sacar el IVA: 19 de 119 ≈ 16%; restar 19% deja 48.195; el atajo queda a 0,04%
    expect(Math.round((19 / 119) * 1000) / 10).toBe(16);
    near(59500 * 0.81, 48195);
    expect([59500 / 10, 59500 / 20, 59500 / 100, 5950 + 2975 + 595, 59500 - 9520]).toEqual([5950, 2975, 595, 9520, 49980]);
    expect(Math.round((1 - 49980 / 50000) * 10000) / 100).toBe(0.04);
    expect([3 * 119, 300 * 119, 300 * 100]).toEqual([357, 35700, 30000]);
    // propina
    expect([84000 / 10, 84000 + 8400, 92400 / 4, 84000 / 4, 21000 + 2100]).toEqual([8400, 92400, 23100, 21000, 23100]);
    near(187400 * 1.1, 206140);
    expect([6 * 34000, 206140 - 204000, Math.round(2140 / 6), Math.round(206140 / 6)]).toEqual([204000, 2140, 357, 34357]);
    expect(withinTol(34400, 34357, { rel: 0.01 })).toBe(true);
    // UF
    expect([35 * 40000, 35 * 1600, 1400000 + 56000, Math.round(35 * 41558.04)]).toEqual([1400000, 56000, 1456000, 1454531]);
    expect(Math.round((1456000 / (35 * 41558.04) - 1) * 1000) / 10).toBe(0.1);
    expect(Math.round(UF_DIC_2026[15] - UF_DIC_2026[14])).toBe(8);
    expect((UF_DIC_2026[30] - UF_DIC_2026[0]) / UF_DIC_2026[0]).toBeGreaterThan(0.001); // un mes mueve más que el ancla
    expect(UF_DIC_2026[15]).toBe(41558.04);
    expect([41600 * 60, 2500000 - 2496000]).toEqual([2496000, 4000]);
    expect(Math.round((4000 / 41600) * 10) / 10).toBe(0.1);
    expect(Math.round((2500000 / 41558.04) * 100) / 100).toBe(60.16);
    // dólar
    expect([1200 * 1000, 1200 * 25, 1200000 + 30000, Math.round(1200 * 1023.86)]).toEqual([1200000, 30000, 1230000, 1228632]);
    expect([500000 / 1000, 500 * 0.025, 500 - 12.5]).toEqual([500, 12.5, 487.5]);
    expect(Math.round((500000 / 1023.86) * 10) / 10).toBe(488.3);
    expect(Math.abs(1 / 1.025 - 0.975) / (1 / 1.025)).toBeLessThan(0.001); // restar en vez de dividir: menos de 0,1%
    near(18 * 40.6, 730.8);
    // mensual → anual
    expect([12 * 11 / 2, 12 * 1]).toEqual([66, 12]);
    near((66 * 1 * 1) / 100, 0.66);
    near(12 * 0.4, 4.8);
    near(0.4 * 0.4, 0.16);
    expect(Math.round(66 * 0.16) / 100).toBe(0.11);
    // real y nominal
    expect(realOf(8, 4)).toBe(3.85);
    near(8 - 4 - (4 * 4) / 100, 3.84);
    expect(Math.round((108 / 1.04) * 100) / 100).toBe(103.85);
    expect(Math.round((4 / 1.04) * 100) / 100).toBe(3.85);
    near(4 + 3.5 + (4 * 3.5) / 100, 7.64);
    expect(nominalOf(4, 3.5)).toBe(7.64);
    // triángulo de 66 pares: 11 + 10 + … + 1
    expect(Array.from({ length: 11 }, (_, k) => k + 1).reduce((a, b) => a + b)).toBe(66);
  });
});
