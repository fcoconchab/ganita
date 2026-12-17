import { describe, expect, it } from "vitest";
import {
  FACTOR_DIVISORS, FRAC_EASY, FRAC_HARD, MAG_BILLION, MAG_BILLON, MAG_D, MAG_K, MAG_M, MAG_Q, VAR_BASES, VAR_PCTS,
  answerText, div, factorDivSteps, frac, fracPct, fracSteps, fracValid, mag, magDivSteps, magMulSteps, pct, pctSteps,
  shortDivSteps, variation, varSteps, type Problem,
} from "../src/core/generators";
import { fmt } from "../src/core/facts";
import { rng } from "../src/core/session";
import { chainValues, num } from "./expr";

/** Toda igualdad de cuentas en los pasos cuadra, y el último paso es "= respuesta" (con su unidad, si tiene). */
function checkSteps(p: Problem, unit = "") {
  const last = p.steps[p.steps.length - 1];
  expect(last, p.steps.join(" / ")).toBe(`= ${fmt(p.answer)}${unit}`);
  for (const s of p.steps) {
    const vals = chainValues(s);
    if (vals) for (const v of vals) expect(v, s).toBeCloseTo(vals[0], 9);
  }
}

/** Lo que el teclado puede escribir: cifras y a lo más una coma, 9 caracteres. */
const typeable = (x: number) => /^\d{1,7}(,\d)?$/.test(answerText(x));

describe("división corta", () => {
  it("ejemplo de la lección", () => {
    expect(shortDivSteps(1794, 6)).toEqual(["17 ÷ 6 → 2, sobran 5", "59 ÷ 6 → 9, sobran 5", "54 ÷ 6 → 9", "= 299"]);
  });
  it("para todo cociente de 112 a 999 y divisor de 3 a 9: los cocientes parciales forman el resultado y los restos se arrastran bien", () => {
    for (let d = 3; d <= 9; d++) {
      for (let q = 112; q <= 999; q++) {
        const n = q * d, s = shortDivSteps(n, d);
        const parts = s.slice(0, -1).map((x) => x.match(/^(\d+) ÷ (\d) → (\d)(?:, sobran? (\d))?$/)!);
        expect(parts.every(Boolean), s.join(" / ")).toBe(true);
        expect(Number(parts.map((m) => m[3]).join(""))).toBe(q);
        parts.forEach((m, k) => {
          const [cur, dd, qq, r] = [+m[1], +m[2], +m[3], +(m[4] ?? 0)];
          expect(qq * dd + r).toBe(cur);
          expect(r).toBeLessThan(dd);
          if (k > 0) expect(cur).toBe(+(parts[k - 1][4] ?? 0) * 10 + Number(String(n)[String(n).length - parts.length + k]));
        });
        expect(s[s.length - 1]).toBe(`= ${fmt(q)}`);
      }
    }
  });
  it("por factores: cada divisor del catálogo, cada cociente", () => {
    for (const [d, [f1, f2]] of Object.entries(FACTOR_DIVISORS)) {
      expect(f1 * f2).toBe(Number(d));
      expect(f2).toBeLessThanOrEqual(9);
      for (let q = 12; q <= 39; q++) {
        const n = q * Number(d);
        checkSteps({ a: n, b: +d, op: "÷", answer: q, steps: factorDivSteps(n, +d), hint: ["x"] });
      }
    }
    expect(factorDivSteps(784, 56)).toEqual(["56 = 7 × 8", "784 ÷ 7 = 112", "112 ÷ 8 = 14", "= 14"]);
  });
  it("el generador: 4 cifras ÷ 1 con restos (truco) y ÷ 2 cifras por factores (regla)", () => {
    const r = rng(21);
    for (let i = 0; i < 300; i++) {
      const e = div(r, { hard: false });
      expect(e.b).toBeLessThan(10);
      expect(e.a).toBeGreaterThanOrEqual(1000);
      expect(e.a / e.b).toBe(e.answer);
      expect(e.steps.some((s) => s.includes("sobra"))).toBe(true);
      const h = div(r, { hard: true });
      expect(FACTOR_DIVISORS[h.b]).toBeDefined();
      expect(h.a / h.b).toBe(h.answer);
    }
  });
});

describe("fracción ↔ %", () => {
  it("todas las fracciones posibles: redondeo a un decimal y pasos que cuadran", () => {
    for (const d of [...FRAC_EASY, ...FRAC_HARD]) {
      for (let n = 1; n < d; n++) {
        if (!fracValid(n, d)) continue;
        const exact = (n / d) * 100;
        const a = fracPct(n, d);
        expect(Math.abs(a - exact)).toBeLessThanOrEqual(0.05 + 1e-9);
        expect(typeable(a)).toBe(true);
        const s = fracSteps(n, d);
        checkSteps({ a: n, b: d, op: "/", answer: a, steps: s, hint: ["x"] }, "%");
        // "n × ancla ≈ resultado": el producto de la ancla escrita, redondeado, da la respuesta
        // y quien hace la cuenta con la ancla escrita (2 decimales) llega a la misma respuesta
        const approx = s.find((x) => x.includes("≈"));
        if (approx) {
          const times = approx.match(/^(\d+) × ([\d,]+)… ≈ ([\d,]+)$/);
          const minus = approx.match(/^100 − ([\d,]+)… ≈ ([\d,]+)$/);
          const est = times ? +times[1] * num(times[2]) : 100 - num(minus![1]);
          expect(Math.round(Math.round(est * 1e4) / 1e3) / 10, approx).toBe(num((times ?? minus)!.at(-1)!));
        }
        const anchorLine = s[0].match(/^1\/(\d+) = ([\d,]+)…%$/);
        if (anchorLine) expect(Math.abs(num(anchorLine[2]) - 100 / d)).toBeLessThan(0.005);
      }
    }
    expect(fracSteps(7, 25)).toEqual(["× 4 arriba y abajo: 28/100", "= 28%"]);
    expect(fracSteps(3, 8)).toEqual(["1/8 = 12,5%", "3 × 12,5 = 37,5", "= 37,5%"]);
    expect(fracSteps(2, 3)).toEqual(["1/3 = 33,33…%", "100 − 33,33… ≈ 66,7", "= 66,7%"]);
    expect(fracSteps(5, 6)).toEqual(["1/6 = 16,67…%", "100 − 16,67… ≈ 83,3", "= 83,3%"]);
    expect(fracSteps(5, 12)).toEqual(["1/12 = 8,33…%", "5 × 8,33… ≈ 41,7", "= 41,7%"]);
  });
  it("el generador: fracciones irreducibles; exactas en el truco", () => {
    const r = rng(22);
    for (let i = 0; i < 300; i++) {
      const e = frac(r, { hard: false });
      expect(FRAC_EASY).toContain(e.b);
      expect(fracValid(e.a, e.b)).toBe(true);
      expect(e.answer).toBeCloseTo((e.a / e.b) * 100, 9);
      expect(e.comma).toBe(true);
      const h = frac(r, { hard: true });
      expect(FRAC_HARD).toContain(h.b);
      expect(fracValid(h.a, h.b)).toBe(true);
    }
  });
});

describe("bloques de 10%, 5% y 1%", () => {
  it("ejemplos de la lección", () => {
    expect(pctSteps(15, 84)).toEqual(["10% de 84 = 8,4", "5% = mitad de 8,4 = 4,2", "8,4 + 4,2", "= 12,6"]);
    expect(pctSteps(34, 150)).toEqual(["10% de 150 = 15", "1% de 150 = 1,5", "3 × 15 + 4 × 1,5", "= 51"]);
  });
  it("todos los casos del rango: el camino da la respuesta exacta y se escribe con a lo más un decimal", () => {
    for (const p of [5, 15, 20, 25, 30, 35, 45]) {
      for (let n = 24; n <= 480; n += 2) {
        const ans = (p * n) / 100;
        expect(typeable(ans), `${p}% de ${n}`).toBe(true);
        const s = pctSteps(p, n);
        checkSteps({ a: p, b: n, op: "%", answer: ans, steps: s, hint: ["x"] });
        const sum = s[s.length - 2];
        const v = sum.includes("+") ? sum.split(" + ").map(num).reduce((x, y) => x + y, 0) : null;
        if (v !== null) expect(Math.round(v * 100) / 100).toBe(ans);
      }
    }
    for (let p = 11; p <= 44; p++) {
      if (p % 10 === 0 || p % 10 > 4) continue;
      for (let n = 30; n <= 900; n += 10) {
        const ans = (p * n) / 100;
        expect(typeable(ans), `${p}% de ${n}`).toBe(true);
        const s = pctSteps(p, n);
        checkSteps({ a: p, b: n, op: "%", answer: ans, steps: s, hint: ["x"] });
        const vals = chainValues(`${s[s.length - 2]} = ${fmt(ans)}`);
        expect(vals![0]).toBeCloseTo(ans, 9);
      }
    }
  });
  it("el generador separa 10% y 5% (truco) de 10% y 1% (regla)", () => {
    const r = rng(23);
    for (let i = 0; i < 300; i++) {
      const e = pct(r, { hard: false });
      expect(e.a % 5).toBe(0);
      expect(e.b % 2).toBe(0);
      expect(e.answer).toBeCloseTo((e.a * e.b) / 100, 9);
      const h = pct(r, { hard: true });
      // regla (10% y 1%) o, desde el 3b·2, sobre 50% por complemento
      if (h.a > 50) expect(h.steps[0]).toBe(`100% − ${h.a}% = ${100 - h.a}%`);
      else expect([1, 2, 3, 4]).toContain(h.a % 10);
      expect(h.answer).toBeCloseTo((h.a * h.b) / 100, 9);
      expect(h.b % 10).toBe(0);
      expect(typeable(h.answer)).toBe(true);
    }
  });
});

describe("variación porcentual", () => {
  it("ejemplos de la lección", () => {
    expect(varSteps(80, 92)).toEqual(["cambio: 92 − 80 = 12", "12 ÷ 80 = 0,15", "= 15%"]);
    expect(varSteps(80, 68)).toEqual(["cambio: 80 − 68 = 12", "12 ÷ 80 = 0,15", "= 15%"]);
  });
  it("todas las combinaciones válidas de base y %: subidas y bajadas", () => {
    let count = 0;
    for (const b of VAR_BASES) {
      for (const p of VAR_PCTS) {
        const c = (b * p) / 100;
        if (!Number.isInteger(c)) continue;
        for (const to of [b + c, b - c]) {
          const s = varSteps(b, to);
          checkSteps({ a: b, b: to, op: "→", answer: p, steps: s, hint: ["x"] }, "%");
          expect(Math.abs(to - b) / b).toBeCloseTo(p / 100, 12);
          expect(typeable(p)).toBe(true);
          count++;
        }
      }
    }
    expect(count).toBeGreaterThan(150);
  });
  it("el generador: subidas (truco) y bajadas (regla), siempre contra la base", () => {
    const r = rng(24);
    for (let i = 0; i < 300; i++) {
      const u = variation(r, { hard: false });
      expect(u.b).toBeGreaterThan(u.a);
      expect(u.display?.ask).toContain("sube");
      expect(((u.b - u.a) / u.a) * 100).toBeCloseTo(u.answer, 9);
      const d = variation(r, { hard: true });
      expect(d.b).toBeLessThan(d.a);
      expect(d.b).toBeGreaterThan(0);
      expect(d.display?.ask).toContain("baja");
      expect(((d.a - d.b) / d.a) * 100).toBeCloseTo(d.answer, 9);
    }
  });
});

describe("ceros y magnitudes", () => {
  it("ejemplos de la lección", () => {
    expect(magMulSteps(3.2, 4500)).toEqual(["3,2 × 4,5 = 14,4", "millones × mil = mil millones", "14,4 mil millones", "= 14.400 millones"]);
    expect(magDivSteps(18000, 3.6)).toEqual(["18.000 ÷ 3,6 = 5.000", "millones ÷ millones: se cancelan", "= 5.000"]);
  });
  it("todas las combinaciones: respuestas enteras y caminos que cuadran", () => {
    for (const m of MAG_M) for (const k of MAG_K) {
      const ans = Math.round(m * k * 100) / 100;
      expect(Number.isInteger(ans), `${m} × ${k}`).toBe(true);
      expect(ans * 1e6).toBeCloseTo(m * 1e6 * k, 0);
      const s = magMulSteps(m, k);
      checkSteps({ a: m * 1e6, b: k, op: "×", answer: ans, steps: s, hint: ["x"] }, " millones");
      if (k >= 1000) expect(num(s[2].replace(" mil millones", "")) * 1000).toBeCloseTo(ans, 6);
    }
    for (const d of MAG_D) for (const q of MAG_Q) {
      const a = Math.round(q * d * 100) / 100;
      expect(typeable(a), `${q} × ${d}`).toBe(true);
      checkSteps({ a, b: d, op: "÷", answer: q, steps: magDivSteps(a, d), hint: ["x"] });
    }
    for (const x of MAG_BILLION) expect(Number.isInteger(x * 1000)).toBe(true);
    for (const x of MAG_BILLON) expect(String(Math.round(x * 1e6)).length).toBeLessThanOrEqual(7);
  });
  it("el generador: la respuesta en millones es el total dividido por un millón", () => {
    const r = rng(25);
    const asks = new Set<string>();
    for (let i = 0; i < 400; i++) {
      for (const p of [mag(r, { hard: false }), mag(r, { hard: true })]) {
        asks.add(p.display!.ask!);
        if (p.display!.ask === "¿Cuánto al año?") {
          // anualizar (3b·3): ×52 = ×50 + ×2 y ×365 = ×400 − ×35, exacto en pesos
          expect([52, 365]).toContain(p.b);
          expect(p.answer).toBe(p.a * p.b);
          expect(p.b === 52 ? p.a * 50 + p.a * 2 : p.a * 400 - p.a * 35).toBe(p.answer);
          checkSteps(p, "");
          continue;
        }
        // decimales como enteros: hasta 2 decimales (21,28); el resto, a lo más 1
        const dec = p.op === "×" && !p.display!.unit;
        expect(dec ? /^\d{1,3}(,\d{1,2})?$/.test(answerText(p.answer)) : typeable(p.answer), answerText(p.answer)).toBe(true);
        if (p.display!.unit === "millones") {
          const total = p.op === "×" ? p.a * p.b : p.a; // billion y billón guardan el total en a
          expect(total / 1e6, JSON.stringify(p.display)).toBeCloseTo(p.answer, 6);
        } else if (p.op === "×") {
          // decimales como enteros (3b·2): 5,6 × 3,8 = 21,28
          expect(p.a * p.b).toBeCloseTo(p.answer, 9);
          expect(p.steps[0]).toBe(`${Math.round(p.a * 10)} × ${Math.round(p.b * 10)} = ${fmt(Math.round(p.a * 10) * Math.round(p.b * 10))}`);
        } else {
          expect(p.a / p.b).toBeCloseTo(p.answer, 9);
        }
        checkSteps(p, p.display!.unit ? ` ${p.display!.unit}` : "");
      }
    }
    expect(asks).toEqual(new Set(["¿Cuántos millones?", "¿Cuánto da?", "¿Cuántos millones de dólares?", "¿Cuánto al año?"]));
  });
});
