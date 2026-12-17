import { describe, expect, it } from "vitest";
import {
  DECIDIR_GENERATORS, ELAST_PAIRS, TOT_EASY_K, breakEvenVolume, decimals, elastRevSteps, elastVolSteps, elasticidad, metaSteps,
  metaTarget, metaUmbral, mezcla, mix3Steps, mixSteps, mixValue, revenueAfter, totEasySteps, totHardSteps, totalDesdePct,
  valorEsperado, veAndSteps, veOrSteps,
} from "../src/core/decidir";
import { rng } from "../src/core/session";
import { ANNUAL_DAY, ANNUAL_WEEK, PP_PAIRS, annualSteps, ppSteps } from "../src/core/generators";
import { DZ } from "../src/content/lessons/visualsDecidir";
import { chainValues, evalExpr, num } from "./expr";

/** "= 940,8" → 940.8 · "= 24%" → 24 · "= 240 millones" → 240 · "= 25% más volumen" → 25 */
const last = (steps: string[]) => num(steps[steps.length - 1].replace(/^= /, "").replace(/(% más volumen| millones|%)$/, ""));

/** Toda igualdad "a = b" escrita en un paso cuadra (las que el evaluador entiende). */
function stepsAddUp(steps: string[]) {
  for (const s of steps) {
    const body = s.replace(/^[^:]*: /, "").replace(/ → .*$/, "");
    const vals = chainValues(body);
    if (vals) for (const v of vals) expect(v, s).toBeCloseTo(vals[0], 6);
  }
}

const GENS = [totalDesdePct, metaUmbral, mezcla, elasticidad, valorEsperado];

describe("márgenes y decisiones: generadores", () => {
  it("cada problema: respuesta = último paso, a lo más 2 decimales, pasos que cuadran, con enunciado", () => {
    for (const g of GENS) for (const hard of [false, true]) {
      const rand = rng(hard ? 41 : 17);
      for (let i = 0; i < 400; i++) {
        const p = g(rand, { hard });
        expect(last(p.steps), p.steps.join(" | ")).toBeCloseTo(p.answer, 9);
        expect(decimals(p.answer, 2), String(p.answer)).toBe(true);
        expect(p.answer).toBeGreaterThan(0);
        stepsAddUp(p.steps);
        expect(p.display?.ask).toBeTruthy();
        expect(p.display?.lead).toBeTruthy();
        expect(p.comma).toBe(true);
      }
    }
    expect(Object.keys(DECIDIR_GENERATORS)).toHaveLength(5);
  });

  it("total desde un %: multiplicar por el inverso o pasar por el 1% da lo mismo que parte ÷ %", () => {
    expect(totEasySteps(25, 42)).toEqual(["÷ 25% = × 4", "42 × 4 = 168", "= 168"]);
    expect(totHardSteps(35, 42)).toEqual(["42 ÷ 35 = 1,2 → el 1%", "1,2 × 100 = 120 → el 100%", "= 120"]);
    for (const [p, k] of Object.entries(TOT_EASY_K)) expect(100 / Number(p)).toBe(k);
    const rand = rng(5);
    for (let i = 0; i < 300; i++) {
      const p = totalDesdePct(rand);
      expect(p.answer).toBeCloseTo((p.b * 100) / p.a, 9);
      expect(Number.isInteger(p.b)).toBe(true);
    }
  });

  it("¿cumple la meta?: la meta en pesos, y nunca llega justo a ella", () => {
    expect(metaTarget(840, 12)).toBe(940.8);
    expect(metaSteps(840, 12, 950)).toEqual(["10% de 840 = 84", "1% de 840 = 8,4", "84 + 2 × 8,4", "meta en pesos: 100,8", "840 + 100,8 = 940,8", "llegó a 950: cumple", "= 940,8"]);
    expect(metaSteps(400, 10, 430).slice(0, 1)).toEqual(["10% de 400 = 40"]);
    // del inventario de docs/CASOS.md: creció 110 sobre 840 (13,1%) y la meta era 12%
    expect(Math.round((110 / 840) * 1000) / 10).toBe(13.1);
    const rand = rng(9);
    for (let i = 0; i < 300; i++) {
      const p = metaUmbral(rand);
      expect(p.b).not.toBe(p.answer);
      const cumple = p.steps.some((s) => s.endsWith(": cumple"));
      expect(cumple).toBe(p.b >= p.answer);
      // comparar contra la meta en pesos dice lo mismo que dividir: (llegó − base) ÷ base ≥ meta
      const m = Number(p.display!.lead!.match(/\+(\d+)%/)![1]);
      expect(cumple).toBe((p.b - p.a) / p.a >= m / 100);
    }
  });

  it("mezcla: partir del menor y sumar el peso del mayor por la diferencia = promedio ponderado", () => {
    expect(mixSteps(70, 30, 10)).toEqual(["parte del menor: 10%", "diferencia: 30 − 10 = 20 puntos", "70% de 20 = 14", "10 + 14 = 24", "= 24%"]);
    expect(mix3Steps([50, 30, 20], [40, 20, 10])).toEqual(["50% × 40 = 20", "30% × 20 = 6", "20% × 10 = 2", "20 + 6 + 2 = 28", "= 28%"]);
    for (const s of [20, 25, 30, 40, 60, 70, 75, 80]) for (const lo of [5, 10, 20]) for (const hi of [30, 45, 60]) {
      expect(last(mixSteps(s, hi, lo))).toBeCloseTo(mixValue([s, 100 - s], [hi, lo]), 9);
    }
  });

  it("elasticidad: d ÷ (m − d) deja la utilidad igual, y el ingreso es precio × volumen", () => {
    expect(elastVolSteps(50, 10)).toEqual(["queda: 50 − 10 = 40 por cada 100", "10 ÷ 40 = 0,25", "= 25% más volumen"]);
    for (const [m, d] of ELAST_PAIRS) {
      const v = breakEvenVolume(m, d);
      expect(decimals(v, 1), `${m}/${d}`).toBe(true);
      // utilidad por cada 100 unidades de hoy: 100 × m antes; (100 + v) × (m − d) después
      expect((100 + v) * (m - d)).toBeCloseTo(100 * m, 6);
    }
    // del inventario: margen 40%, descuento 10% → 33% más volumen
    expect(breakEvenVolume(40, 10)).toBe(33.33);
    expect(elastRevSteps(10, 1.5)).toEqual(["volumen: −1,5 × +10% = −15%", "1,1 × 0,85 = 0,935", "ingreso −6,5%", "= 93,5"]);
    expect(revenueAfter(-10, 2)).toBe(108);
  });

  it("valor esperado: \"y\" multiplica las probabilidades, \"o\" suma los escenarios", () => {
    expect(veAndSteps(60, 50, 800)).toEqual(["60% × 50% = 30%", "30% de 800 = 240", "= 240 millones"]);
    expect(veOrSteps(70, 300, 100)).toEqual(["70% × 300 = 210", "30% × 100 = 30", "210 + 30 = 240", "= 240 millones"]);
    expect(evalExpr("60% × 50% × 800")).toBe(240);
    const rand = rng(13);
    for (let i = 0; i < 200; i++) {
      const p = valorEsperado(rand, { hard: false });
      const p1 = Math.floor(p.a / 100), p2 = p.a % 100;
      expect(p.answer).toBeCloseTo((p1 / 100) * (p2 / 100) * p.b, 9);
    }
  });

  it("las cuentas de los visuales cuadran", () => {
    expect(DZ.tot.part / DZ.tot.pct).toBeCloseTo(DZ.tot.one, 9);
    expect(DZ.tot.one * 100).toBeCloseTo(DZ.tot.total, 9);
    expect(metaTarget(DZ.meta.base, DZ.meta.m)).toBe(DZ.meta.target);
    expect(DZ.meta.actual > DZ.meta.target).toBe(true);
    expect(mixValue(DZ.mix.shares, DZ.mix.margins)).toBe(DZ.mix.total);
    expect((DZ.mix.margins[0] + DZ.mix.margins[1]) / 2).toBe(DZ.mix.simple);
    expect(mixValue(DZ.mix3.shares, DZ.mix3.margins)).toBe(DZ.mix3.total);
    expect(100 * DZ.elast.m).toBe(DZ.elast.profit);
    expect(DZ.elast.units * (DZ.elast.m - DZ.elast.d)).toBe(DZ.elast.profit);
    expect((DZ.ve.p1 * DZ.ve.p2) / 100).toBe(DZ.ve.q);
    expect((DZ.ve.q * DZ.ve.prize) / 100).toBe(DZ.ve.value);
    expect((30 * 800) / 100).toBe(240);
    expect([0.7 * 300 + 0.3 * 100, 2400 * 0.15]).toEqual([240, 360]);
  });
});

describe("reglas nuevas del 3b·3 en lecciones que ya existían", () => {
  it("puntos vs %: la resta da puntos y el cambio relativo, % (con a lo más un decimal)", () => {
    expect(ppSteps(20, 25)).toEqual(["25 − 20 = 5 puntos", "5 ÷ 20 = 0,25", "= 25%"]);
    for (const [a, b] of PP_PAIRS) expect(decimals(((b - a) / a) * 100, 1), `${a} → ${b}`).toBe(true);
  });
  it("anualizar: ×52 = ×50 + ×2 y ×365 = ×400 − ×35, y caben en el teclado", () => {
    expect(annualSteps(2500, 52)).toEqual(["×52 = ×50 + ×2", "2.500 × 50 = 125.000", "2.500 × 2 = 5.000", "125.000 + 5.000 = 130.000", "= 130.000"]);
    for (const x of ANNUAL_WEEK) expect(x * 52).toBe(x * 50 + x * 2);
    for (const x of ANNUAL_DAY) {
      expect(x * 365).toBe(x * 400 - x * 35);
      expect(String(x * 365).length).toBeLessThanOrEqual(7);
    }
  });
});
