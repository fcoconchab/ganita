import { describe, expect, it } from "vitest";
import {
  answerText, comp, compSteps, complement, complementSteps, dist, distSteps, problemId, roundOf, type Problem,
} from "../src/core/generators";
import { fmt } from "../src/core/facts";
import { rng } from "../src/core/session";
import { chainValues, evalExpr, num } from "./expr";

/**
 * Cada paso que es una igualdad de cuentas se recalcula, y el último es "= respuesta".
 * Una cuenta suelta (943 − 14) que va justo antes del final debe dar la respuesta.
 */
function checkSteps(p: Problem) {
  const last = p.steps[p.steps.length - 1];
  expect(last, p.steps.join(" / ")).toBe(`= ${fmt(p.answer)}`);
  for (const s of p.steps.slice(0, -1)) {
    const vals = chainValues(s);
    if (vals) for (const v of vals) expect(v, s).toBe(vals[0]);
  }
  const before = p.steps[p.steps.length - 2];
  if (!before.includes("=") && /\d/.test(before) && !/queda/.test(before)) expect(evalExpr(before), before).toBe(p.answer);
}

describe("formato de respuestas", () => {
  it("fmt y answerText usan punto de miles y coma decimal", () => {
    expect([fmt(1234), fmt(1234.5), fmt(12.5), fmt(-1500)]).toEqual(["1.234", "1.234,5", "12,5", "-1.500"]);
    expect([answerText(1234), answerText(12.5), answerText(0.5)]).toEqual(["1234", "12,5", "0,5"]);
    expect(num("1.234,5")).toBe(1234.5);
  });
  it("el id de un problema con × no cambia (registro de las lecciones del 1a)", () => {
    expect(problemId({ a: 72, b: 11, op: "×" })).toBe("72×11");
    expect(problemId({ a: 65, b: 65, op: "²" })).toBe("65²");
    expect(problemId({ a: 543, b: 386, op: "+" })).toBe("543+386");
  });
});

describe("compensación", () => {
  it("ejemplos de la lección", () => {
    expect(compSteps(543, "+", 386)).toEqual(["386 = 400 − 14", "543 + 400 = 943", "943 − 14", "= 929"]);
    expect(compSteps(783, "−", 309)).toEqual(["309 = 300 + 9", "783 − 300 = 483", "483 − 9", "= 474"]);
    expect(compSteps(783, "−", 297)).toEqual(["297 = 300 − 3", "783 − 300 = 483", "483 + 3", "= 486"]);
    expect(roundOf(386)).toEqual({ r: 400, d: -14 });
  });
  it("todos los casos que puede generar: el redondeo es la centena más cercana y el camino cuadra", () => {
    for (let b = 81; b <= 819; b++) {
      const { r, d } = roundOf(b);
      if (Math.abs(d) > 19 || d === 0) continue;
      expect(r % 100).toBe(0);
      expect(r + d).toBe(b);
      for (const a of [b + 120, 989]) {
        for (const op of ["+", "−"] as const) {
          const ans = op === "+" ? a + b : a - b;
          checkSteps({ a, b, op, answer: ans, steps: compSteps(a, op, b), hint: ["x"] });
        }
      }
    }
  });
  it("el generador separa sumas (truco) y restas (regla), con respuestas positivas", () => {
    const r = rng(11);
    for (let i = 0; i < 300; i++) {
      const s = comp(r, { hard: false });
      expect(s.op).toBe("+");
      expect(s.answer).toBe(s.a + s.b);
      expect(((s.a % 10) + (s.b % 10)) >= 10, `${s.a}+${s.b}`).toBe(true); // sin la técnica habría que llevar
      expect(roundOf(s.b).d).toBeLessThan(0);
      checkSteps(s);
      const h = comp(r, { hard: true });
      expect(h.op).toBe("−");
      expect(h.answer).toBe(h.a - h.b);
      expect(h.answer).toBeGreaterThanOrEqual(100);
      expect(Math.abs(roundOf(h.b).d)).toBeLessThanOrEqual(19);
      checkSteps(h);
    }
  });
});

describe("complemento", () => {
  it("ejemplos de la lección", () => {
    expect(complementSteps(1000, 384)).toEqual(["9 − 3 = 6", "9 − 8 = 1", "10 − 4 = 6", "= 616"]);
    expect(complementSteps(1000, 470)).toEqual(["9 − 4 = 5", "10 − 7 = 3", "el 0 final queda", "= 530"]);
    expect(complementSteps(10000, 3740)).toEqual(["9 − 3 = 6", "9 − 7 = 2", "10 − 4 = 6", "el 0 final queda", "= 6.260"]);
    expect(complementSteps(10000, 3700)).toEqual(["9 − 3 = 6", "10 − 7 = 3", "los 2 ceros finales quedan", "= 6.300"]);
  });
  it("para todo número de 1 a 9.999: las cifras del camino forman la respuesta", () => {
    for (const power of [1000, 10000]) {
      for (let n = 1; n < power; n++) {
        const s = complementSteps(power, n);
        const digits = s.filter((x) => / = /.test(x)).map((x) => x.split(" = ")[1]).join("");
        const zeros = s.some((x) => x.startsWith("el 0")) ? 1 : Number(s.find((x) => x.startsWith("los "))?.split(" ")[1] ?? 0);
        expect(Number(digits + "0".repeat(zeros)), `${power} − ${n}`).toBe(power - n);
        for (const x of s.slice(0, -1)) { const v = chainValues(x); if (v) expect(v[1]).toBe(v[0]); }
        expect(s[s.length - 1]).toBe(`= ${fmt(power - n)}`);
      }
    }
  });
  it("el generador: 1.000 − 3 cifras (truco) y ceros finales o vuelto de 10.000 (regla)", () => {
    const r = rng(12);
    let ten = 0, zero = 0;
    for (let i = 0; i < 300; i++) {
      const e = complement(r, { hard: false });
      expect([e.a, e.op, e.answer]).toEqual([1000, "−", 1000 - e.b]);
      expect(e.b % 10).not.toBe(0);
      expect(e.answer).toBeGreaterThanOrEqual(101);
      const h = complement(r, { hard: true });
      expect(h.answer).toBe(h.a - h.b);
      expect(h.b % 100).not.toBe(0);
      if (h.a === 10000) { ten++; expect(h.b).toBeGreaterThanOrEqual(1001); } else { zero++; expect(h.b % 10).toBe(0); }
    }
    expect(ten).toBeGreaterThan(100);
    expect(zero).toBeGreaterThan(60);
  });
});

describe("distributiva de izquierda a derecha", () => {
  it("ejemplos de la lección", () => {
    expect(distSteps(86, 7)).toEqual(["80 × 7 = 560", "6 × 7 = 42", "560 + 42", "= 602"]);
    expect(distSteps(64, 42)).toEqual(["64 × 40 = 2.560", "64 × 2 = 128", "2.560 + 128", "= 2.688"]);
  });
  it("todos los casos del rango", () => {
    for (let a = 13; a <= 98; a++) {
      if (a % 10 === 0) continue;
      for (let b = 3; b <= 9; b++) checkSteps({ a, b, op: "×", answer: a * b, steps: distSteps(a, b), hint: ["x"] });
      for (const b of [21, 22, 23, 31, 32, 33, 41, 42, 43, 51, 52, 53]) checkSteps({ a, b, op: "×", answer: a * b, steps: distSteps(a, b), hint: ["x"] });
    }
  });
  it("el generador separa 2 × 1 (truco) y 2 × 2 (regla)", () => {
    const r = rng(13);
    for (let i = 0; i < 300; i++) {
      const e = dist(r, { hard: false });
      expect(e.b).toBeLessThan(10);
      expect(e.answer).toBe(e.a * e.b);
      const h = dist(r, { hard: true });
      expect(h.b).toBeGreaterThanOrEqual(21);
      expect(h.b % 10).toBeGreaterThanOrEqual(1);
      expect(h.b % 10).toBeLessThanOrEqual(3);
      expect(h.answer).toBe(h.a * h.b);
    }
  });
});
