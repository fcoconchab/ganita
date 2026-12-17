import { describe, expect, it } from "vitest";
import {
  ANNUAL_MULTS, ANNUAL_PAIRS, annualizedSteps,
  BE_PCT, CAGR_YEARS, GRID_MOIC, GRID_YEARS, MOIC_HARD, R72_EASY, R72_HARD, RULE_K, TOL_ANOS, TOL_CAGR, TOL_TIR,
  beSalesSteps, beUnitsSteps, breakEven, cagr, cagrExact, cagrSteps, gridRows, gridTir, highK, moicSteps, moicTir,
  r72Steps, regla72, tirByGrid, tirExact, yearsExact,
} from "../src/core/finanzas";
import { withinTol } from "../src/core/generators";
import { rng } from "../src/core/session";
import { CAGR_COLS, GRID, K_EXACT, R72_COLS } from "../src/content/lessons/visualsFinanzas";
import { evalExpr } from "./expr";

/** "= 9,01 años" → 9.01 · "= 12,25%" → 12.25 · "= 6.000 unidades" → 6000 · "= 75 millones" → 75 */
const last = (steps: string[]) => evalExpr(steps[steps.length - 1].replace(/^= /, "").replace(/( años| unidades| millones|%|x)$/, ""));
const kExact = (r: number) => (r * Math.log(2)) / Math.log(1 + r / 100);

describe("regla del 72", () => {
  it("72, 114 y 144 quedan dentro del 3% en todas las tasas que se preguntan (3% a 12%)", () => {
    for (const r of R72_EASY) for (const m of [2, 3, 4]) {
      expect(withinTol(RULE_K[m] / r, yearsExact(r, m), TOL_ANOS), `${r}% ×${m}`).toBe(true);
    }
  });
  it("sobre 15%: 72 sale del margen y 72 + (r − 8) ÷ 3 queda a menos de 0,2%", () => {
    for (const r of R72_HARD) {
      expect(Number.isInteger(highK(r)), String(r)).toBe(true);
      expect(withinTol(72 / r, yearsExact(r, 2), TOL_ANOS), `72 al ${r}%`).toBe(false);
      expect(Math.abs(highK(r) / r / yearsExact(r, 2) - 1)).toBeLessThan(0.002);
      expect(Math.abs(highK(r) - kExact(r))).toBeLessThan(0.25);
    }
  });
  it("los pasos llegan a la respuesta y el generador cubre ambos casos", () => {
    expect(r72Steps(8, 2)).toEqual(["×2 → 72", "72 ÷ 8 = 9", "= 9,01 años"]);
    expect(r72Steps(20, 2)).toEqual(["sobre 15%: 72 + (20 − 8) ÷ 3 = 76", "76 ÷ 20 = 3,8", "= 3,8 años"]);
    const rand = rng(3);
    for (let i = 0; i < 300; i++) {
      const p = regla72(rand);
      expect(last(p.steps)).toBeCloseTo(p.answer, 9);
      expect(p.tol).toEqual(TOL_ANOS);
      expect(p.display?.lead).toBeTruthy();
    }
  });
});

describe("CAGR por múltiplo", () => {
  it("42, 72, 114 y 144 ÷ años quedan a menos de medio punto, siempre bajo 15% al año", () => {
    for (const [m, ns] of Object.entries(CAGR_YEARS)) for (const n of ns) {
      const mult = Number(m);
      expect(withinTol(RULE_K[mult] / n, cagrExact(mult, n), TOL_CAGR), `×${m} en ${n}`).toBe(true);
      expect(cagrExact(mult, n)).toBeLessThan(15);
    }
  });
  it("42 es el número de ×1,5 y 144 es 2 × 72", () => {
    expect(Math.abs((8 * Math.log(1.5)) / Math.log(1.08) - 42)).toBeLessThan(0.2);
    expect(2 * 72).toBe(144);
  });
  it("pasos y generador", () => {
    expect(cagrSteps(2, 6)).toEqual(["×2 → 72", "72 ÷ 6 = 12", "= 12,25%"]);
    const rand = rng(4);
    for (let i = 0; i < 300; i++) {
      const p = cagr(rand);
      expect(last(p.steps)).toBeCloseTo(p.answer, 9);
      // anualizar (3b·4): el % sale exacto del cuadrado o del cubo; el resto, con la regla
      if (ANNUAL_MULTS.includes(p.a)) expect((1 + p.answer / 100) ** p.b).toBeCloseTo(p.a, 9);
      else expect(withinTol(RULE_K[p.a] / p.b, p.answer, p.tol)).toBe(true);
    }
  });
  it("anualizar: 44% en 2 años son 20% al año, no 22%; los cuadrados y cubos de la tabla son exactos", () => {
    expect(annualizedSteps(1.44, 2, 20)).toEqual(["+44% → ×1,44", "1,2 × 1,2 = 1,44", "= 20%"]);
    expect(annualizedSteps(1.331, 3, 10)).toEqual(["+33,1% → ×1,331", "1,1 × 1,1 × 1,1 = 1,331", "= 10%"]);
    for (const [m, n, r] of ANNUAL_PAIRS) {
      expect((1 + r / 100) ** n).toBeCloseTo(m, 9);
      expect(cagrExact(m, n)).toBe(r);
      expect((m - 1) * 100 / n).toBeGreaterThan(r); // dividir el total por los años siempre se pasa
    }
    const rand = rng(9);
    let seen = 0;
    for (let i = 0; i < 400; i++) {
      const p = cagr(rand);
      if (!ANNUAL_MULTS.includes(p.a)) continue;
      seen++;
      expect(p.display?.ask).toBe("¿Cuánto al año?");
    }
    expect(seen).toBeGreaterThan(40);
  });
});

describe("MOIC a TIR", () => {
  it("la grilla coincide con la investigación (exactos a 1 decimal)", () => {
    const table = GRID_MOIC.map((m) => GRID_YEARS.map((n) => tirExact(m, n)));
    expect(table).toEqual([[14.5, 10.7, 8.4], [26, 18.9, 14.9], [35.7, 25.7, 20.1], [44.2, 31.6, 24.6]]);
    expect(GRID.map(([, vs]) => vs)).toEqual(GRID_MOIC.map((m) => GRID_YEARS.map((n) => gridTir(m, n))));
  });
  it("la grilla redondeada y la recta entre filas quedan a menos de 1 punto", () => {
    for (const m of [...GRID_MOIC, ...MOIC_HARD]) for (const n of GRID_YEARS) {
      expect(withinTol(tirByGrid(m, n), tirExact(m, n), TOL_TIR), `${m}x en ${n}`).toBe(true);
    }
    expect(gridRows(1.8)).toEqual([1.5, 2]);
  });
  it("la regla falla en plazos cortos: 2x en 3 años 24 vs 26; 3x en 3 años 38 vs 44,2", () => {
    expect([72 / 3, tirExact(2, 3)]).toEqual([24, 26]);
    expect([114 / 3, tirExact(3, 3)]).toEqual([38, 44.2]);
    expect(Math.round((44.2 - 38) * 10) / 10).toBe(6.2);
    expect(Math.round(kExact(20) * 10) / 10).toBe(76);
    expect(Math.round(kExact(26) * 10) / 10).toBe(78);
  });
  it("1,8x en 4 años: 11 + 0,6 × 8 = 15,8 (exacto 15,8%)", () => {
    expect(moicSteps(1.8, 4)).toEqual(["1,5x = 11% · 2x = 19%", "1,8x está a 0,6 del camino", "11 + 0,6 × 8 = 15,8", "= 15,8%"]);
    expect(tirExact(1.8, 4)).toBe(15.8);
  });
  it("generador", () => {
    const rand = rng(5);
    for (let i = 0; i < 300; i++) {
      const p = moicTir(rand);
      expect(last(p.steps)).toBeCloseTo(p.answer, 9);
      expect(withinTol(tirByGrid(p.a, p.b), p.answer, p.tol)).toBe(true);
    }
  });
});

describe("punto de equilibrio", () => {
  it("unidades y ventas exactas, con fijos en millones enteros", () => {
    expect(beUnitsSteps(12, 5000, 3000)).toEqual(["5.000 − 3.000 = 2.000 por unidad", "12 millones ÷ 2.000", "= 6.000 unidades"]);
    expect(beSalesSteps(30, 40)).toEqual(["÷ 40% = × 2,5", "30 × 2,5 = 75", "= 75 millones"]);
    expect([12e6 / 2000, 5000 - 3000, 30 / 0.4]).toEqual([6000, 2000, 75]);
    const rand = rng(6);
    for (let i = 0; i < 500; i++) {
      const p = breakEven(rand);
      expect(Number.isInteger(p.answer)).toBe(true);
      expect(p.tol).toBeUndefined();
      if (p.op === "÷") expect((p.a * 1e6) / p.b).toBe(p.answer);
      else expect((p.a * 100) / p.b).toBe(p.answer);
      expect(last(p.steps)).toBe(p.answer);
    }
  });
  it("los multiplicadores de dividir por un % están bien", () => {
    const val = (t: string) => (t.startsWith("×") ? Number(t.slice(2).replace(",", ".")) : 10 / Number(t.split(" ")[1]));
    for (const [pct, t] of Object.entries(BE_PCT)) expect(val(t)).toBeCloseTo(100 / Number(pct), 9);
  });
});

describe("visuales", () => {
  it("columnas, constantes y textos", () => {
    expect(R72_COLS).toEqual(Array.from({ length: 10 }, (_, k) => Math.round(100 * 1.08 ** k)));
    expect(CAGR_COLS).toEqual(Array.from({ length: 7 }, (_, k) => Math.round(100 * 2 ** (k / 6))));
    for (const [r, k] of K_EXACT) expect(Math.round(kExact(r) * 10) / 10, `${r}%`).toBe(k);
    // regla del 72: 72 ÷ 8 = 9 (9,01) · 114 ÷ 8 = 14,25 (14,27) · 144 ÷ 8 = 18 · 76 ÷ 20 = 3,8 · con 72, 3,6
    expect([72 / 8, yearsExact(8, 2), 114 / 8, yearsExact(8, 3), 144 / 8, 76 / 20, yearsExact(20, 2), 72 / 20]).toEqual([9, 9.01, 14.25, 14.27, 18, 3.8, 3.8, 3.6]);
    for (const d of [2, 3, 4, 6, 8, 9, 12]) expect(Number.isInteger(72 / d)).toBe(true);
    // CAGR: 72 ÷ 6 = 12 (12,25) · 114 ÷ 10 = 11,4 (11,61) · 42 ÷ 5 = 8,4 (8,45)
    expect([72 / 6, cagrExact(2, 6), 114 / 10, cagrExact(3, 10), 42 / 5, cagrExact(1.5, 5)]).toEqual([12, 12.25, 11.4, 11.61, 8.4, 8.45]);
    // el número para duplicar va de 70 (tasas chicas) a 72 cerca de 8%
    expect([Math.round(kExact(2)), Math.round(kExact(8))]).toEqual([70, 72]);
  });
});
