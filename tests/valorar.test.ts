import { describe, expect, it } from "vitest";
import {
  ANN10, FACT10, TOL_PV, VALORAR_GENERATORS, annuityExact, annuitySteps, equityOf, evPatrimonio, evSteps, lifeMonths, ltvCacSteps, ltvOf,
  payback, paybackSteps, perShareSteps, presente, pvExact, pvSteps,
} from "../src/core/valorar";
import { withinTol } from "../src/core/generators";
import { rng } from "../src/core/session";
import { VZ } from "../src/content/lessons/visualsValorar";
import { chainValues, num } from "./expr";

/** "= 4 años" → 4 · "= 620,92" → 620.92 */
const last = (steps: string[]) => num(steps[steps.length - 1].replace(/^= /, "").replace(/ (años|millones)$/, ""));
const decimals = (x: number, d: number) => Math.abs(Math.round(x * 10 ** d) - x * 10 ** d) < 1e-6;

/** Toda igualdad "a = b" escrita en un paso cuadra (las que el evaluador entiende). */
function stepsAddUp(steps: string[]) {
  for (const s of steps) {
    const body = s.replace(/^[^:]*: /, "").replace(/ → .*$/, "");
    const vals = chainValues(body);
    if (vals) for (const v of vals) expect(v, s).toBeCloseTo(vals[0], 6);
  }
}

const GENS = [payback, presente, evPatrimonio];

describe("valorar: generadores", () => {
  it("cada problema: respuesta = último paso, a lo más 2 decimales, pasos que cuadran, con enunciado", () => {
    for (const g of GENS) for (const hard of [false, true]) {
      const rand = rng(hard ? 43 : 19);
      for (let i = 0; i < 400; i++) {
        const p = g(rand, { hard });
        expect(last(p.steps), p.steps.join(" | ")).toBeCloseTo(p.answer, 9);
        expect(decimals(p.answer, 2), String(p.answer)).toBe(true);
        expect(p.answer).toBeGreaterThan(0);
        stepsAddUp(p.steps);
        expect(p.display?.ask).toBeTruthy();
        expect(p.display?.lead).toBeTruthy();
      }
    }
    expect(Object.keys(VALORAR_GENERATORS)).toHaveLength(3);
  });

  it("payback: inversión ÷ flujo; con flujo parejo es contar cuántos flujos caben", () => {
    expect(paybackSteps(600, 150)).toEqual(["600 ÷ 150 = 4", "= 4 años"]);
    const rand = rng(3);
    for (let i = 0; i < 300; i++) {
      const p = payback(rand, { hard: false });
      expect(p.answer * p.b).toBeCloseTo(p.a, 9);
      // sumar año a año: después de ⌈n⌉ años ya se pagó, antes no
      expect(Math.ceil(p.answer) * p.b).toBeGreaterThanOrEqual(p.a);
      expect((Math.ceil(p.answer) - 1) * p.b).toBeLessThan(p.a);
    }
  });

  it("LTV/CAC: vida = 100 ÷ fuga, LTV = margen × vida (igual a margen ÷ fuga), y la razón", () => {
    expect(lifeMonths(5)).toBe(20);
    expect(ltvOf(20, 5)).toBe(400);
    expect(ltvCacSteps(20, 5, 100)).toEqual(["100 ÷ 5 = 20 → meses de vida", "20 × 20 = 400 → LTV", "400 ÷ 100 = 4 → LTV/CAC", "= 4"]);
    // del catálogo: margen 12.000 al mes y fuga 4% → 300.000
    expect(ltvOf(12000, 4)).toBe(300000);
    // vida promedio con fuga constante c: suma de (1 − c)^t, t ≥ 0 = 1 ÷ c
    let life = 0;
    for (let t = 0; t < 5000; t++) life += 0.95 ** t;
    expect(life).toBeCloseTo(20, 6);
    const rand = rng(7);
    for (let i = 0; i < 300; i++) {
      const p = payback(rand, { hard: true });
      const m = Math.floor(p.a / 100), c = p.a % 100;
      expect(p.answer).toBeCloseTo(ltvOf(m, c) / p.b, 9);
      expect(Number.isInteger(p.b)).toBe(true);
    }
  });

  it("traer al presente: los factores ancla quedan a menos de 1,2% del exacto y la respuesta del ancla cae en el margen", () => {
    for (const [n, f] of Object.entries(FACT10)) {
      const exact = 1 / 1.1 ** Number(n);
      expect(Math.abs(f - exact) / exact, `año ${n}`).toBeLessThan(0.012);
      expect(f).toBeCloseTo(Math.round(exact * 100) / 100, 9);
    }
    for (const [n, k] of Object.entries(ANN10)) {
      let s = 0;
      for (let t = 1; t <= Number(n); t++) s += 1 / 1.1 ** t;
      expect(k).toBeCloseTo(Math.round(s * 100) / 100, 9);
    }
    expect(1.1 ** 5).toBeCloseTo(1.61051, 9);
    expect(pvExact(1000, 5)).toBe(620.92);
    expect(pvSteps(1000, 5)).toEqual(["5 años al 10% → × 0,62", "1.000 × 0,62 = 620", "= 620,92"]);
    expect(annuityExact(100, 5)).toBe(379.08);
    expect(annuitySteps(100, 5)).toEqual(["flujo por 5 años al 10% → × 3,79", "100 × 3,79 = 379", "= 379,08"]);
    // a los 7 años vale la mitad: la regla del 72 (72 ÷ 10 ≈ 7)
    expect(FACT10[7]).toBeCloseTo(0.5, 1);
    for (const hard of [false, true]) {
      const rand = rng(hard ? 11 : 13);
      for (let i = 0; i < 300; i++) {
        const p = presente(rand, { hard });
        const anchor = hard ? p.a * ANN10[p.b] : p.a * FACT10[p.b];
        expect(withinTol(anchor, p.answer, TOL_PV), `${p.a} en ${p.b}`).toBe(true);
        expect(p.tol).toEqual(TOL_PV);
      }
    }
  });

  it("de EV a patrimonio: la deuda resta, la caja suma, y ÷ acciones", () => {
    expect(evSteps(8, 50, 120, 20)).toEqual(["8 × 50 = 400 → EV", "400 − 120 + 20 = 300 → patrimonio", "= 300"]);
    expect(perShareSteps(8, 50, 120, 20, 20)).toEqual(["8 × 50 = 400 → EV", "400 − 120 + 20 = 300 → patrimonio", "300 ÷ 20 = 15 → por acción", "= 15"]);
    // restar la deuda neta da lo mismo
    expect(equityOf(8, 50, 120, 20)).toBe(8 * 50 - (120 - 20));
    for (const hard of [false, true]) {
      const rand = rng(hard ? 21 : 23);
      for (let i = 0; i < 300; i++) {
        const p = evPatrimonio(rand, { hard });
        const mult = Math.floor(p.a / 1000), ebitda = p.a % 1000, debt = Math.floor(p.b / 1000), cash = p.b % 1000;
        const eq = equityOf(mult, ebitda, debt, cash);
        expect(eq).toBeGreaterThan(0);
        if (!hard) expect(p.answer).toBe(eq);
        else expect(decimals(p.answer, 1)).toBe(true);
      }
    }
  });

  it("los visuales muestran cuentas correctas", () => {
    const { pb, ltv, pv, ladder, anchors, ann, ev, house, offer } = VZ;
    expect(pb.inv / pb.flow).toBe(pb.years);
    expect(lifeMonths(ltv.churn)).toBe(ltv.life);
    expect(ltv.margin * ltv.life).toBe(ltv.ltv);
    expect(ltv.ltv / ltv.cac).toBe(ltv.ratio);
    expect(ltv.cac / ltv.margin).toBe(ltv.cacMonths);
    expect(pv.amount * pv.factor).toBeCloseTo(pv.today, 9);
    expect(FACT10[pv.n]).toBe(pv.factor);
    ladder.forEach((v, k) => expect(v).toBe(Math.round(1000 / 1.1 ** k)));
    for (const [y, f] of anchors) expect(FACT10[y]).toBe(f);
    expect(ANN10[ann.n]).toBe(ann.k);
    expect(ann.flow * ann.k).toBeCloseTo(ann.today, 9);
    expect(ev.mult * ev.ebitda).toBe(ev.ev);
    expect(equityOf(ev.mult, ev.ebitda, ev.debt, ev.cash)).toBe(ev.equity);
    expect(ev.equity / ev.shares).toBe(ev.px);
    expect(house.house - house.loan).toBe(house.mine);
    expect(house.mine + house.saved).toBe(house.total);
    expect(offer.offer - offer.market).toBe(offer.gap);
    expect((offer.gap / offer.market) * 100).toBe(offer.premium);
  });
});
