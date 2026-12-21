import { describe, expect, it } from "vitest";
import {
  ESTIMAR_GENERATORS, NEAR, TOL_AJUSTE, TOL_COTAS, TOL_DOS, ajuste, ajuste2, ajuste2Steps, ajusteSteps, boundValue, casi, casiRedondo, casiSteps,
  cotas, cotasSteps, dos, dosSteps, isNear, middle, pctOff, twoFigures, type Near,
} from "../src/core/estimar";
import { withinTol } from "../src/core/generators";
import { rng } from "../src/core/session";
import { EZ } from "../src/content/lessons/visualsEstimar";
import { COMPARE } from "../src/content/learn";
import { chainValues, num } from "./expr";

const last = (steps: string[]) => num(steps[steps.length - 1].replace(/^= /, ""));
/** Cada "a = b" escrita en los pasos cuadra. */
function stepsAddUp(steps: string[]) {
  for (const s of steps) {
    const vals = chainValues(s.replace(/^[^:]*: /, ""));
    if (vals) for (const v of vals) expect(v, s).toBeCloseTo(vals[0], 6);
  }
}
const near = (n: number) => NEAR.find((x) => x.n === n)!;
const rel = (x: number, y: number) => Math.abs(x / y - 1);

describe("estimar: generadores", () => {
  it("cada problema: el último paso es la respuesta exacta, los pasos cuadran, con margen y pregunta", () => {
    for (const g of Object.values(ESTIMAR_GENERATORS)) for (const hard of [false, true]) {
      const rand = rng(hard ? 71 : 17);
      for (let i = 0; i < 500; i++) {
        const p = g(rand, { hard });
        expect(last(p.steps), p.steps.join(" | ")).toBeCloseTo(p.answer, 9);
        expect(p.answer).toBeGreaterThan(0);
        expect(p.answer).toBeLessThan(1e7); // cabe en 7 cifras
        expect(p.tol?.rel).toBeGreaterThan(0);
        expect(p.display?.ask).toBeTruthy();
        stepsAddUp(p.steps);
        if (p.op === "×") expect(p.answer).toBe(p.a * p.b);
        if (p.op === "÷") expect(Math.abs(p.answer - p.a / p.b)).toBeLessThanOrEqual(0.005 + 1e-9);
      }
    }
    expect(Object.keys(ESTIMAR_GENERATORS)).toHaveLength(4);
  });
});

describe("dos cifras", () => {
  it("redondea a dos cifras y cuenta los ceros", () => {
    expect(twoFigures(158)).toEqual({ m: 16, zeros: 1, value: 160 });
    expect(twoFigures(4870)).toEqual({ m: 49, zeros: 2, value: 4900 });
    expect(twoFigures(997)).toEqual({ m: 10, zeros: 2, value: 1000 });
    expect(dosSteps(158, 371)).toEqual(["158 → 160 · 371 → 370", "16 × 37 = 592", "con 2 ceros: ≈ 59.200", "= 58.618"]);
  });
  it("lo peor con dos cifras es menos de 5% (105 → 110) y con una es 33% (150 → 200)", () => {
    let two = 0, one = 0, twoAt = 0, oneAt = 0;
    for (let n = 100; n < 1000; n++) {
      const e2 = rel(twoFigures(n).value, n), e1 = rel(Math.round(n / 100) * 100, n);
      if (e2 > two) { two = e2; twoAt = n; }
      if (e1 > one) { one = e1; oneAt = n; }
    }
    expect([twoAt, oneAt]).toEqual([105, 150]);
    expect(two).toBeLessThan(0.05);
    expect(Math.round(one * 100)).toBe(33);
  });
  it("el método siempre pasa con aire (4% de 5%) y una multiplicación es de a lo más 25 × 99", () => {
    for (const hard of [false, true]) {
      const rand = rng(hard ? 5 : 6);
      for (let i = 0; i < 1500; i++) {
        const p = dos(rand, { hard });
        const x = twoFigures(p.a), y = twoFigures(p.b);
        expect(rel(x.value * y.value, p.answer)).toBeLessThanOrEqual(0.04);
        expect(withinTol(x.value * y.value, p.answer, TOL_DOS)).toBe(true);
        expect(Math.min(x.m, y.m)).toBeLessThanOrEqual(25);
        expect(p.parts![0].value).toBe(x.m * y.m);
        // un cero de más o de menos nunca pasa
        expect(withinTol(x.value * y.value * 10, p.answer, TOL_DOS)).toBe(false);
      }
    }
  });
});

describe("corregir el redondeo", () => {
  it("la distancia se mide contra el redondo, de 2 a 6%, en % que se dicen fácil", () => {
    expect(pctOff(48, 50)).toBe(-4);
    expect(pctOff(205, 200)).toBe(2.5);
    expect(new Set(NEAR.map((x) => x.n)).size).toBe(NEAR.length);
    for (const x of NEAR) {
      expect(x.round * (1 + x.pct / 100)).toBeCloseTo(x.n, 9);
      expect(Math.abs(x.pct)).toBeGreaterThanOrEqual(2);
      expect(Math.abs(x.pct)).toBeLessThanOrEqual(6);
    }
    expect([isNear(48), isNear(205), isNear(73), isNear(371)]).toEqual([true, true, false, false]);
  });
  it("con un redondeo sale exacto; sin corregir no alcanza a pasar", () => {
    expect(ajusteSteps(48, 50, 73)).toEqual(["48 es 50 menos 4%", "50 × 73 = 3.650", "4% de 3.650 = 146", "3.650 − 146", "= 3.504"]);
    const rand = rng(8);
    for (let i = 0; i < 1500; i++) {
      const p = ajuste(rand, { hard: false });
      const x = near(p.a), prod = x.round * p.b;
      expect(prod * (1 + x.pct / 100)).toBeCloseTo(p.answer, 6);
      expect(withinTol(prod, p.answer, TOL_AJUSTE), `${p.a} × ${p.b}`).toBe(false);
    }
  });
  it("con dos redondeos se suman los %: queda a menos de 0,4%, y sin corregir no pasa", () => {
    expect(ajuste2Steps(near(48), near(205))).toEqual([
      "48 es 50 menos 4%", "205 es 200 más 2,5%", "50 × 200 = 10.000", "−4% y +2,5% → −1,5%", "10.000 − 150 = 9.850", "= 9.840",
    ]);
    const rand = rng(9);
    for (let i = 0; i < 1500; i++) {
      const p = ajuste(rand, { hard: true });
      const r = ajuste2(near(p.a), near(p.b));
      expect(rel(r.approx, p.answer), `${p.a} × ${p.b}`).toBeLessThan(0.0045);
      expect(withinTol(r.approx, p.answer, TOL_AJUSTE)).toBe(true);
      expect(withinTol(r.prod, p.answer, TOL_AJUSTE), `${p.a} × ${p.b}`).toBe(false);
    }
  });
});

describe("dividir por casi redondo", () => {
  it("el resultado va al revés del divisor: a menos de 0,4%, y sin corregir (o corrigiendo al revés) no pasa", () => {
    expect(casiSteps(4500, near(48))).toEqual(["48 es 50 menos 4%", "4.500 ÷ 50 = 90", "al revés: +4% → 3,6", "90 + 3,6 = 93,6", "= 93,75"]);
    expect(casiSteps(7000, near(102))).toEqual(["102 es 100 más 2%", "7.000 ÷ 100 = 70", "al revés: −2% → 1,4", "70 − 1,4 = 68,6", "= 68,63"]);
    for (const hard of [false, true]) {
      const rand = rng(hard ? 10 : 11);
      for (let i = 0; i < 1500; i++) {
        const p = casiRedondo(rand, { hard });
        const x: Near = near(p.b), r = casi(p.a, x);
        expect(x.pct > 0).toBe(hard);
        expect(rel(r.approx, p.answer), `${p.a} ÷ ${p.b}`).toBeLessThan(0.0045);
        expect(withinTol(r.approx, p.answer, TOL_AJUSTE)).toBe(true);
        expect(withinTol(r.q, p.answer, TOL_AJUSTE), `${p.a} ÷ ${p.b}`).toBe(false);
        expect(withinTol(r.q * (1 + x.pct / 100), p.answer, TOL_AJUSTE)).toBe(false);
      }
    }
  });
});

describe("entre dos cotas", () => {
  it("el medio en ceros queda a 6,1% o menos de la raíz exacta, y el promedio simple no pasa", () => {
    expect(cotasSteps({ c: 2, z: 3 }, { c: 4, z: 5 })).toEqual(["cifras: 2 y 4 → 3", "ceros: 3 y 5 → 4", "≈ 30.000", "= 28.284"]);
    expect(cotasSteps({ c: 2, z: 3 }, { c: 4, z: 4 })).toEqual(["cifras: 2 y 4 → 3", "ceros: 3 y 4 suman 7, impar", "saca uno: 6, la mitad es 3", "3.000 × 3 = 9.000", "= 8.944"]);
    for (const hard of [false, true]) {
      const rand = rng(hard ? 12 : 13);
      for (let i = 0; i < 1500; i++) {
        const p = cotas(rand, { hard });
        const z = (n: number) => String(n).length - 1;
        const lo = { c: p.a / 10 ** z(p.a), z: z(p.a) }, hi = { c: p.b / 10 ** z(p.b), z: z(p.b) };
        expect(boundValue(lo)).toBeLessThan(boundValue(hi));
        const m = middle(lo, hi);
        expect(m.odd).toBe(hard);
        expect(rel(m.approx, Math.sqrt(p.a * p.b)), `${p.a} y ${p.b}`).toBeLessThan(0.0611);
        expect(withinTol(m.approx, p.answer, TOL_COTAS)).toBe(true);
        expect(withinTol((p.a + p.b) / 2, p.answer, TOL_COTAS), `${p.a} y ${p.b}`).toBe(false);
      }
    }
  });
});

describe("lo que dicen los textos y los visuales de Estimar", () => {
  it("dos cifras", () => {
    const d = EZ.dos, z = EZ.zeros;
    expect([d.a * d.b, 160 * 370, 200 * 400]).toEqual([d.exact, d.two, d.one]);
    expect([Math.round(rel(d.two, d.exact) * 100), Math.round(rel(d.one, d.exact) * 100)]).toEqual([1, 36]);
    for (const [from, to, pct] of [EZ.worst.one, EZ.worst.two]) expect(Math.round((to / from - 1) * 100)).toBe(pct);
    expect([twoFigures(z.a).m, twoFigures(z.b).m, z.x * z.y, twoFigures(z.a).zeros + twoFigures(z.b).zeros]).toEqual([z.x, z.y, z.prod, z.zeros]);
    expect(z.prod * 10 ** z.zeros).toBe(z.approx);
    expect(z.a * z.b).toBe(1037310);
    expect(rel(z.approx, z.a * z.b)).toBeLessThan(0.01);
  });
  it("corregir el redondeo", () => {
    const f = EZ.fix, t = EZ.two;
    expect([f.round * f.b, (f.pct * f.prod) / 100, f.prod - f.cut, f.n * f.b]).toEqual([f.prod, f.cut, f.exact, f.exact]);
    expect((2 / 50) * 100).toBe(f.pct);
    expect(Math.round((2 / 48) * 1000) / 10).toBe(f.wrongPct);
    expect([t.p + t.q, (1.5 * t.prod) / 100, t.prod - t.fix, 48 * 205]).toEqual([t.net, t.fix, t.approx, t.exact]);
    expect(Math.round(rel(t.approx, t.exact) * 1000) / 10).toBe(0.1);
    // Compara rutas: 95.000 a menos de 0,1% de 95.060
    expect(rel(95000, 196 * 485)).toBeLessThan(0.001);
  });
  it("dividir por casi redondo", () => {
    const d = EZ.div, e = EZ.div2;
    expect([d.a / d.round, (d.q * d.pct) / 100, d.q + d.up, d.a / d.n]).toEqual([d.q, d.up, d.approx, d.exact]);
    expect([d.gone * d.q, d.freed / d.n, d.q + d.each]).toEqual([d.freed, d.each, d.exact]);
    expect([e.a / e.round, (e.q * e.pct) / 100, e.q - e.down]).toEqual([e.q, e.down, e.approx]);
    expect(e.a / e.n).toBeCloseTo(e.exact, 2);
    expect(Math.round(rel(d.approx, d.exact) * 1000) / 10).toBe(0.2);
  });
  it("entre dos cotas", () => {
    const m = EZ.mid;
    expect(Math.sqrt(m.lo * m.hi)).toBe(m.mid);
    expect([(m.lo + m.hi) / 2, m.mid / m.lo, m.hi / m.mid]).toEqual([m.avg, 10, 10]);
    expect([Math.round(m.avg / m.lo - 0.01), Math.round(m.hi / m.avg)]).toEqual([m.avgLo, m.avgHi]);
    expect(Math.sqrt(10)).toBeCloseTo(3.16, 2);
    expect([28000 ** 2, 29000 ** 2, 2000 * 400000]).toEqual([784e6, 841e6, 800e6]);
    expect(Math.round(rel(30000, 28284) * 100)).toBe(6);
  });
});

describe("lo que se muestra como resultado del método", () => {
  it("approx es el número del penúltimo paso y siempre pasa el margen", () => {
    for (const g of Object.values(ESTIMAR_GENERATORS)) for (const hard of [false, true]) {
      const rand = rng(hard ? 5 : 9);
      for (let i = 0; i < 300; i++) {
        const p = g(rand, { hard });
        if (p.approx === undefined) { expect(p.op).toBe("×"); expect(hard).toBe(false); continue; } // corregir un solo redondeo da el exacto
        const prev = p.steps[p.steps.length - 2];
        expect(num(prev.slice(Math.max(prev.lastIndexOf("="), prev.lastIndexOf("≈")) + 2)), prev).toBeCloseTo(p.approx, 9);
        expect(withinTol(p.approx, p.answer, p.tol!), p.steps.join(" | ")).toBe(true);
      }
    }
  });
  it("Compara rutas: el ≈ de cada lección sale de su generador de pasos", () => {
    for (const id of ["dos", "ajuste", "casi", "cotas"]) {
      const c = COMPARE[id], prev = c.fast.steps[c.fast.steps.length - 2];
      expect(num(prev.slice(Math.max(prev.lastIndexOf("="), prev.lastIndexOf("≈")) + 2)), id).toBe(c.approx);
    }
  });
});
