import { afterEach, describe, expect, it } from "vitest";
import catalog from "../src/content/techniques.json";
import { ARSENAL_OF, COMPARE, META, TAUGHT_IN } from "../src/content/learn";
import { ANCLAS_LESSON_IDS, LESSONS } from "../src/content/lessons";
import { ANCLAS_VISUALS } from "../src/content/lessons/visualsAnclas";
import {
  ANCLAS_GENERATORS, BIN_THREE, BIN_TWO, HALVES, LADDER, NEAR, TOL_BIN, TOL_DOS, TOL_REC, ancla, anclaSteps, binom, binomSteps, dobleSteps, dosdiez, dosdiezSteps, inLadder, interp, interpSteps,
  lerp, nearUnit, pairs, pot2, pot2Steps, pow2, recip, recipSteps, terms, trios, ufSplit, ufusd, ufusdSteps, unit, usdufSteps,
} from "../src/core/anclas";
import { withinTol, type Problem } from "../src/core/generators";
import { DEFAULT_RATES, setRates, ufInDollars } from "../src/core/indicadores";
import { phraseOf } from "../src/core/palabras";
import { rng } from "../src/core/session";
import { CHAIN, chainValues } from "./expr";

afterEach(() => setRates(DEFAULT_RATES));

const N = 2000;
function each(g: (r: () => number, o?: { hard?: boolean }) => Problem, f: (p: Problem, hard: boolean) => void, n = N) {
  for (const hard of [false, true]) {
    const r = rng(hard ? 41 : 19);
    for (let k = 0; k < n; k++) f(g(r, { hard }), hard);
  }
}
const num = (s: string) => Number(s.replace(/%/g, "").replace(/\./g, "").replace(",", "."));
const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
const pr = (p: Problem) => (p.display?.parts ?? []).map((x) => (typeof x === "string" ? x : "w" in x ? x.w : "")).join(" ");
function checkSteps(id: string, p: Problem) {
  for (const s of p.steps) for (const m of s.matchAll(CHAIN)) {
    const v = chainValues(m[0])!;
    for (const x of v) expect(near(x, v[0]), `${id}: ${s}`).toBe(true);
  }
  expect(near(num(p.steps[p.steps.length - 1].slice(2)), p.answer), `${id}: ${p.steps.join(" · ")} y no ${p.answer}`).toBe(true);
}

describe("anclas y crecimiento: todas", () => {
  it("cada igualdad de los pasos es correcta y el último paso es la respuesta", () => {
    for (const [id, g] of Object.entries(ANCLAS_GENERATORS)) {
      each(g, (p) => {
        checkSteps(id, p);
        if (!Number.isInteger(p.answer)) expect(p.comma, id).toBe(true);
        if (p.op === "×") expect(p.answer).toBe(p.a * p.b);
        // el camino llega a un valor que la app acepta
        if (p.approx !== undefined) expect(withinTol(p.approx, p.answer, p.tol), `${id} ${pr(p)}: ${p.approx} vs ${p.answer}`).toBe(true);
        expect(p.answer).toBeGreaterThan(0);
      });
    }
  });
  it("hay de sobra para un jefe de 10 sin repetir, y cada mitad alcanza para la guiada", () => {
    for (const [id, g] of Object.entries(ANCLAS_GENERATORS)) {
      const r = rng(3), seen = new Set<string>(), key = (p: Problem) => `${p.a}${p.op}${p.b}`;
      for (let k = 0; k < 400; k++) seen.add(key(g(r)));
      expect(seen.size, id).toBeGreaterThanOrEqual(38);
      for (const hard of [false, true]) {
        const half = new Set<string>();
        for (let k = 0; k < 150; k++) half.add(key(g(r, { hard })));
        expect(half.size, `${id} ${hard}`).toBeGreaterThanOrEqual(12);
      }
    }
  });
  it("las 7 lecciones tienen ficha, comparación y sus tres dibujos", () => {
    expect(ANCLAS_LESSON_IDS.length).toBe(7);
    for (const id of ANCLAS_LESSON_IDS) {
      const l = LESSONS.find((x) => x.id === id)!;
      expect(ANCLAS_GENERATORS[l.techniqueId], id).toBeDefined();
      expect(META[id], id).toBeDefined();
      expect(COMPARE[id], id).toBeDefined();
      for (const k of ["hook", "why", "rule"]) expect(ANCLAS_VISUALS[`${id}-${k}`], `${id}-${k}`).toBeDefined();
    }
    expect(Object.keys(ANCLAS_VISUALS).length).toBe(21);
  });
});

describe("por 12 y por 75", () => {
  it("un cuarto menos y dos ceros; diez y dos", () => {
    expect(anclaSteps(24, 75)).toEqual(["24 ÷ 4 = 6", "24 − 6 = 18", "18 × 100", "= 1.800"]);
    expect(anclaSteps(18, 75)).toEqual(["18 ÷ 4 = 4,5", "18 − 4,5 = 13,5", "13,5 × 100", "= 1.350"]);
    expect(anclaSteps(35, 12)).toEqual(["35 × 10 = 350", "35 × 2 = 70", "350 + 70", "= 420"]);
    expect([45000 * 12, 450000 + 90000]).toEqual([540000, 540000]);
    each(ancla, (p, hard) => { if (p.b === 75) expect(Number.isInteger(p.a / 4), String(p.a)).toBe(!hard); });
  });
});

describe("recíprocos", () => {
  it("las mitades y los vecinos de 100 llegan al real; con varios pedazos, dentro del margen", () => {
    expect(HALVES.map(unit)).toEqual([8.33, 7.14, 6.25, 5.56]);
    expect([6, 7, 8, 9].map(unit)).toEqual([16.67, 14.29, 12.5, 11.11]);
    for (const n of Object.keys(NEAR).map(Number)) {
      const u = nearUnit(n);
      expect(Math.abs(u.prod - 100)).toBeLessThanOrEqual(5);
      expect(Math.abs(u.got - 100 / n), String(n)).toBeLessThan(0.02);
      for (let k = 1; k <= 8; k++) expect(withinTol(k * u.got, (100 * k) / n, TOL_REC), `${k}/${n}`).toBe(true);
    }
    expect(nearUnit(17)).toMatchObject({ k: 6, prod: 102, fix: 0.12, got: 5.88 });
    expect(recipSteps(5, 16)).toEqual(["1/16 es la mitad de 1/8", "12,5 ÷ 2 = 6,25", "5 × 6,25 = 31,25", "= 31,25%"]);
    expect(unit(15)).toBe(6.67);
    each(recip, (p) => { expect(p.a).toBeLessThan(p.b); expect(p.b).toBeGreaterThan(10); });
  });
});

describe("potencias de 2", () => {
  it("del 2⁵ al 2²⁰, desde 32, 256 y 1.024", () => {
    for (let n = 5; n <= 20; n++) expect(num(pot2Steps(n).pop()!.slice(2))).toBe(2 ** n);
    expect(pot2Steps(13)).toEqual(["10 dobles son 1.024", "faltan 3: × 8", "8 × 1.000 = 8.000", "8 × 24 = 192", "8.000 + 192", "= 8.192"]);
    expect([pow2(5), pow2(8), pow2(10), 32 * 4, 256 * 2]).toEqual([32, 256, 1024, 128, 512]);
    expect(dobleSteps(15, 5)).toEqual(["5 dobles = × 32", "15 × 32 = 480", "= 480"]);
    each(pot2, (p) => expect(p.answer).toBe(p.op === "^" ? 2 ** p.b : p.a * 2 ** p.b));
  });
});

describe("2¹⁰ ≈ 10³", () => {
  it("cada 10 dobles, tres ceros: el redondo queda corto en menos de 10%", () => {
    expect(LADDER.map((l) => inLadder(l.at))).toEqual([1.02, 1.05, 1.07, 1.1]);
    expect(LADDER.map((l) => Math.round((2 ** l.at / l.value - 1) * 1000) / 10)).toEqual([2.4, 4.9, 7.4, 10]);
    expect(dosdiezSteps(35)).toEqual(["30 dobles ≈ mil millones", "quedan 5: × 32", "≈ 32 mil millones", "= 34,36"]);
    each(dosdiez, (p, hard) => {
      if (hard) expect(Math.round(Math.log2(p.b / p.a)), `${p.a} → ${p.b}`).toBe(p.answer);
      else { expect(p.approx!).toBeLessThan(p.answer); expect(withinTol(p.approx!, 2 ** p.b / LADDER.filter((l) => l.at <= p.b).pop()!.value, TOL_DOS)).toBe(true); }
    });
    expect(Math.round(Math.log2(2e6 / 500))).toBe(12);
  });
  it("se dice como potencia", () => {
    expect(phraseOf({ a: 2, b: 35, op: "^", display: { parts: [{ pow: ["2", "35"] }], ask: "¿Cuántos miles de millones, más o menos?" } }))
      .toBe("Dos elevado a treinta y cinco. ¿Cuántos miles de millones, más o menos?");
  });
});

describe("interpolar", () => {
  it("la parte del camino que avanzas es la parte del alto que subes", () => {
    expect(interpSteps(5, 4.6, 10, 5.2, 7, "%")).toEqual(["avanza 2 de 5", "sube: 5,2 − 4,6 = 0,6", "0,6 × 2 ÷ 5 = 0,24", "4,6 + 0,24", "= 4,84%"]);
    expect(interpSteps(2, 5, 10, 4.2, 8, "%")).toEqual(["avanza 6 de 8, o sea 3/4", "baja: 5 − 4,2 = 0,8", "0,8 × 3 ÷ 4 = 0,6", "5 − 0,6", "= 4,4%"]);
    expect(lerp(25, 5, 36, 6, 30)).toBe(5.45);
    expect(Math.round(Math.sqrt(30) * 100) / 100).toBe(5.48);
    each(interp, (p) => {
      const v = p.display!.parts.filter((x): x is string => typeof x === "string").map((x) => num(x.replace(/ (UF|m²)$/, "")));
      const ys = p.display!.unit === "%" || pr(p).includes("m²") ? [v[1], v[3]] : v;
      expect(p.answer).toBeGreaterThan(Math.min(...ys));
      expect(p.answer).toBeLessThan(Math.max(...ys));
      if (p.display!.unit !== "%") expect(Number.isInteger(p.answer), pr(p)).toBe(true);
    });
  });
});

describe("crecimiento compuesto por parejas", () => {
  it("años, parejas y tríos quedan a menos de medio punto", () => {
    expect(terms(5, 10)).toEqual([50, 11.25, 1.5]);
    expect([4, 5, 6, 8, 10].map((n) => [pairs(n), trios(n)])).toEqual([[6, 4], [10, 10], [15, 20], [28, 56], [45, 120]]);
    expect(Math.round((1.05 ** 10 - 1) * 1e4) / 100).toBe(62.89);
    expect(Math.round((1.05 ** 5 - 1) * 1e4) / 100).toBe(27.63);
    expect(binomSteps(5, 10, true)).toEqual(["10 × 5 = 50", "45 parejas: 45 × 0,25 ≈ 11,3", "120 tríos: 120 × 0,0125 = 1,5", "50 + 11,3 + 1,5 = 62,8", "= 62,89%"]);
    for (const [x, n] of BIN_TWO) { const [a, b] = terms(x, n); expect(withinTol(a + b, ((1 + x / 100) ** n - 1) * 100, TOL_BIN), `${x} ${n}`).toBe(true); }
    // lo que dice la regla: hasta 35% basta con las parejas
    for (const [x, n] of BIN_THREE) expect(x * n, `${x} ${n}`).toBeGreaterThan(35);
    for (const [x, n] of BIN_THREE) expect(BIN_TWO.some(([a, b]) => a === x && b === n)).toBe(false);
    each(binom, () => undefined, 1);
  });
});

describe("UF a dólares", () => {
  it("con cualquier UF y dólar del rango, el cociente llega dentro del 1%", () => {
    for (const uf of [35000, 38750, 41558.04, 49900]) for (const d of [700, 850, 1023.86, 1300]) {
      setRates({ ...DEFAULT_RATES, uf: { value: uf, date: "2026-12-16" }, dolar: { value: d, date: "2026-12-16" } });
      each(ufusd, (p) => {
        checkSteps("ufusd", p);
        const got = num(p.steps[p.steps.length - 2].slice(2));
        expect(withinTol(got, p.answer, p.tol), `${uf} ${d}: ${p.steps.join(" · ")}`).toBe(true);
      }, 150);
    }
  });
  it("los ejemplos de la lección, con los valores del 16-12-2026", () => {
    const { uf, dolar } = DEFAULT_RATES;
    expect(ufInDollars(DEFAULT_RATES)).toBe(40.6);
    expect(ufSplit(40.6)).toEqual({ base: 40, rest: 0.6 });
    expect(Math.round(35 * uf.value)).toBe(1454531);
    expect(ufusdSteps(35, uf.value, dolar.value)).toEqual(["1 UF ≈ US$ 40,6", "35 × 40 = 1.400", "35 × 0,6 = 21", "≈ 1.421", "= 1.420,6"]);
    expect(usdufSteps(2000, uf.value, dolar.value)).toEqual(["1 UF ≈ US$ 40,6", "40,6 × 40 = 1.624", "sobran 376 ≈ 9,3 UF", "≈ 49,3", "= 49,3"]);
    expect([3500 * 40, 3500 * 0.6]).toEqual([140000, 2100]);
  });
});

describe("técnicas que se aprenden en otra lección", () => {
  it("existen, no tienen lección propia ni están en el Arsenal, y llevan a una lección que existe", () => {
    const own = new Set(LESSONS.map((l) => l.techniqueId));
    expect(Object.keys(TAUGHT_IN).length).toBe(18);
    for (const [id, x] of Object.entries(TAUGHT_IN)) {
      expect(catalog.techniques.some((t) => t.id === id), id).toBe(true);
      expect(own.has(id), id).toBe(false);
      expect(ARSENAL_OF[id], id).toBeUndefined();
      expect(LESSONS.some((l) => l.id === x.lesson), x.lesson).toBe(true);
      expect(x.note.length).toBeGreaterThan(10);
      expect(x.note).not.toContain("—");
    }
  });
});
