import { describe, expect, it } from "vitest";
import { COMPARE, META } from "../src/content/learn";
import { CORTAS_LESSON_IDS, LESSONS } from "../src/content/lessons";
import { CORTAS_VISUALS } from "../src/content/lessons/visualsCortas";
import {
  BACK, BACK_DOWN, BACK_UP, CHANGES, CORTAS_GENERATORS, MARKUPS, MEDIUM, PERP, POINT_PAIRS, SMALL, backPct, gordon, gordonSteps, growth, growthFix, isTurn, lineal,
  linealSteps, llegaSteps, marginOf, markup, markupSteps, pe, pePriceSteps, peSteps, perYear, precioSteps, puntos, puntosSteps, raizap, raizapSteps, rootGuess, rootOk,
  sucesivos, sucesivosSteps, twoChanges, volver, volverSteps, vuelta, vueltaSteps,
} from "../src/core/cortas";
import { withinTol, zerosOff, type Problem } from "../src/core/generators";
import { rng } from "../src/core/session";
import { CHAIN, chainValues } from "./expr";

const N = 3000;
function each(g: (r: () => number, o?: { hard?: boolean }) => Problem, f: (p: Problem, hard: boolean) => void) {
  for (const hard of [false, true]) {
    const r = rng(hard ? 91 : 19);
    for (let k = 0; k < N; k++) f(g(r, { hard }), hard);
  }
}
const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
const num = (s: string) => Number(s.replace(/[$%+]/g, "").replace("−", "-").replace(/\./g, "").replace(",", "."));
/** Las cifras del enunciado, leídas de lo que se ve en pantalla. */
const shown = (p: Problem) => p.display!.parts.filter((x): x is string => typeof x === "string").map(num);
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;

describe("finanzas cortas y estimación: todas", () => {
  it("cada igualdad de los pasos es correcta y el último paso es la respuesta", () => {
    for (const [id, g] of Object.entries(CORTAS_GENERATORS)) {
      each(g, (p) => {
        for (const s of p.steps) for (const m of s.matchAll(CHAIN)) {
          const v = chainValues(m[0])!;
          for (const x of v) expect(near(x, v[0]), `${id}: ${s}`).toBe(true);
        }
        const last = num(p.steps[p.steps.length - 1].replace(/^= /, "").replace(/ (puntos|veces|millones)$/, ""));
        expect(near(last, p.answer), `${id}: ${p.steps.join(" · ")} y no ${p.answer}`).toBe(true);
        expect(p.answer).toBeGreaterThan(0);
        expect(near(p.answer * 1000, Math.round(p.answer * 1000), 1e-6), `${id}: ${p.answer}`).toBe(true);
        if (!Number.isInteger(p.answer)) expect(p.comma, id).toBe(true);
        // adonde llega el método siempre se acepta
        if (p.approx !== undefined) expect(withinTol(p.approx, p.answer, p.tol), `${id}: ${p.approx} vs ${p.answer}`).toBe(true);
      });
    }
  });
  it("hay de sobra para un jefe de 10 sin repetir", () => {
    for (const [id, g] of Object.entries(CORTAS_GENERATORS)) {
      const r = rng(3), seen = new Set<string>();
      for (let k = 0; k < 200; k++) { const p = g(r); seen.add(`${p.a}${p.op}${p.b}`); }
      expect(seen.size, id).toBeGreaterThanOrEqual(18);
    }
  });
  it("las 9 lecciones tienen ficha, comparación y sus tres dibujos", () => {
    expect(CORTAS_LESSON_IDS.length).toBe(9);
    for (const id of CORTAS_LESSON_IDS) {
      const l = LESSONS.find((x) => x.id === id)!;
      expect(CORTAS_GENERATORS[l.techniqueId], id).toBeDefined();
      expect(META[id], id).toBeDefined();
      expect(COMPARE[id], id).toBeDefined();
      for (const k of ["hook", "why", "rule"]) expect(CORTAS_VISUALS[`${id}-${k}`], `${id}-${k}`).toBeDefined();
    }
    expect(Object.keys(CORTAS_VISUALS).length).toBe(27);
  });
});

describe("dar vuelta un %", () => {
  it("la respuesta es p% de n, y solo salen los que conviene dar vuelta", () => {
    each(vuelta, (p) => {
      const [x, n] = shown(p);
      expect(near(p.answer, (x * n) / 100)).toBe(true);
      expect(isTurn(x, n), `${x}% de ${n}`).toBe(true);
    });
    expect(vueltaSteps(16, 25)).toEqual(["16% de 25 = 25% de 16", "un cuarto: 16 ÷ 4 = 4", "= 4"]);
    expect(vueltaSteps(12, 75)).toEqual(["12% de 75 = 75% de 12", "tres cuartos: 12 ÷ 4 × 3 = 9", "= 9"]);
    expect(vueltaSteps(12, 250)[1]).toBe("250% es 2,5 veces: 2,5 × 12 = 30");
    expect([isTurn(20, 25), isTurn(25, 50), isTurn(16, 240)]).toEqual([false, false, false]);
    expect([16 * 25, 400 / 100]).toEqual([400, 4]); // los cuadritos del dibujo
  });
});

describe("puntos o %", () => {
  it("la palabra de la pregunta decide la cuenta", () => {
    each(puntos, (p, hard) => {
      const [x, y] = shown(p), text = p.display!.ask! + JSON.stringify(p.display!.parts);
      const inPoints = /puntos/.test(text);
      const want = hard ? (inPoints ? x + y : x * (1 + y / 100)) : inPoints ? Math.abs(y - x) : (100 * Math.abs(y - x)) / x;
      expect(near(p.answer, r2(want)), `${text}: ${p.answer}`).toBe(true);
      expect(p.answer).toBeLessThanOrEqual(100);
      if (!hard) expect(p.display!.unit).toBe(inPoints ? "puntos" : "%");
    });
    for (const [a, b] of POINT_PAIRS) expect(near(r1((100 * Math.abs(b - a)) / a), (100 * Math.abs(b - a)) / a), `${a} → ${b}`).toBe(true);
    expect(puntosSteps(20, 25, true)).toEqual(["25 − 20 = 5 puntos", "5 ÷ 20 = 0,25", "= 25%"]);
    expect(puntosSteps(25, 20, false)).toEqual(["25 − 20 = 5", "= 5 puntos"]);
    expect([llegaSteps(20, 10, true).at(-1), llegaSteps(20, 10, false).at(-1)]).toEqual(["= 22%", "= 30%"]);
  });
});

describe("dos cambios seguidos", () => {
  it("a + b + ab es multiplicar los factores; el signo lo dice la pregunta", () => {
    for (const a of CHANGES.flatMap((x) => [x, -x])) for (const b of CHANGES.flatMap((x) => [x, -x])) {
      expect(near(twoChanges(a, b), r2(((1 + a / 100) * (1 + b / 100) - 1) * 100)), `${a} ${b}`).toBe(true);
    }
    each(sucesivos, (p, hard) => {
      const [a, b] = shown(p), t = ((1 + a / 100) * (1 + b / 100) - 1) * 100;
      expect(near(p.answer, Math.abs(t), 1e-6)).toBe(true);
      expect(p.display!.ask).toBe(t > 0 ? "¿Cuánto sube en total, en %?" : "¿Cuánto baja en total, en %?");
      expect(!hard).toBe(a > 0 && b > 0);
      if (/Descuento/.test(p.display!.lead!)) expect(a < 0 && b < 0).toBe(true);
    });
    expect(sucesivosSteps(20, 10)).toEqual(["20 + 10 = 30", "20% de 10 = 2, se suma", "30 + 2 = 32", "= 32%"]);
    expect(sucesivosSteps(20, -20)).toEqual(["+20 y −20 → 0", "20% de 20 = 4, se resta", "0 y −4 → −4", "= 4%"]);
    expect(sucesivosSteps(-30, -20)).toEqual(["baja 30 + 20 = 50", "30% de 20 = 6, se devuelve", "50 − 6 = 44", "= 44%"]);
    // las columnas y el cuadrado del dibujo: 100 → 120 → 132
    expect([100 * 1.2, 120 * 1.1, 100 + 20 + 10 + 2].map(r2)).toEqual([120, 132, 132]);
  });
});

describe("volver al punto de partida", () => {
  it("el cambio y su vuelta se cancelan", () => {
    for (const a of BACK_UP) expect(near((1 + a / 100) * (1 - backPct(a) / 100), 1), `${a}`).toBe(true);
    for (const a of BACK_DOWN) expect(near((1 - a / 100) * (1 + backPct(-a) / 100), 1), `−${a}`).toBe(true);
    // de 1/n a 1/(n + 1): lo que dice la lección con cuartos y quintos, tercios y cuartos
    for (const n of [2, 3, 4, 5, 10]) expect(near(backPct(100 / n), 100 / (n + 1))).toBe(true);
    each(volver, (p, hard) => {
      const x = shown(p)[0];
      expect(near(p.answer, r1(backPct(hard ? -x : x)))).toBe(true);
      expect(withinTol(x, p.answer, p.tol), `repetir ${x} no puede pasar`).toBe(false);
      expect(p.display!.ask).toMatch(hard ? /sube/ : /baja/);
    });
    expect(volverSteps(25)).toEqual(["100 queda en 125", "sobran 25, medidos en 125", "25 ÷ 125 = 0,2", "= 20%"]);
    expect([10, 20, 50, 80].map((x) => r1(backPct(-x)))).toEqual([11.1, 25, 100, 400]); // la tabla del dibujo
  });
});

describe("markup y margen", () => {
  it("el margen va sobre el precio, y el precio deja justo ese margen", () => {
    for (const k of MARKUPS) expect(near(marginOf(k), (100 * k) / (100 + k))).toBe(true);
    each(markup, (p, hard) => {
      const x = shown(p)[0];
      if (!hard) {
        expect(near(p.answer, r1((100 * x) / (100 + x)))).toBe(true);
        expect(withinTol(x, p.answer, p.tol)).toBe(false);
        return;
      }
      const m = Number(/margen de (\d+)%/.exec(p.display!.ask!)![1]);
      expect(near((p.answer - x) / p.answer, m / 100), `${x} al ${m}%: ${p.answer}`).toBe(true);
      expect(Number.isInteger(x) && Number.isInteger(p.answer)).toBe(true);
    });
    expect(markupSteps(25)).toEqual(["costo 100, precio 125", "25 ÷ 125 = 0,2", "= 20%"]);
    expect(precioSteps(6000, 40)).toEqual(["el costo es 60% del precio: 3/5", "6.000 ÷ 3 = 2.000", "2.000 × 5 = 10.000", "= 10.000"]);
    expect(precioSteps(6000, 50)).toEqual(["el costo es 50% del precio: 1/2", "6.000 × 2 = 12.000", "= 12.000"]);
    // el error típico de la lección
    expect([6000 * 1.4, r1((2400 / 8400) * 100)]).toEqual([8400, 28.6]);
  });
});

describe("P/E y renta para siempre", () => {
  it("rendimiento = 100 ÷ P/E, y de vuelta", () => {
    each(pe, (p) => {
      const xs = shown(p), want = xs.length === 2 ? (100 * xs[1]) / xs[0] : 100 / xs[0];
      expect(near(p.answer, r2(want))).toBe(true);
    });
    expect(peSteps(20, true).at(-1)).toBe("= 5%");
    expect(peSteps(8, false).at(-1)).toBe("= 12,5 veces");
    expect(pePriceSteps(3000, 150)).toEqual(["P/E: 3.000 ÷ 150 = 20", "100 ÷ 20 = 5", "= 5%"]);
    expect([8, 10, 12.5, 20, 25, 40].map((x) => 100 / x)).toEqual([12.5, 10, 8, 5, 4, 2.5]); // la tabla del dibujo
  });
  it("el valor es la suma de todos los flujos traídos a hoy", () => {
    const pv = (f: number, r: number, g: number) => {
      let t = 0;
      for (let k = 1; k <= 4000; k++) t += (f * (1 + g / 100) ** (k - 1)) / (1 + r / 100) ** k;
      return t;
    };
    expect(pv(100, 5, 0)).toBeCloseTo(2000, 4);
    expect(pv(100, 4, 0)).toBeCloseTo(2500, 4);
    expect(pv(100, 8, 3)).toBeCloseTo(2000, 4);
    for (const [s, m] of Object.entries(PERP)) expect(near(100 / Number(s), m)).toBe(true);
    each(gordon, (p, hard) => {
      const [f, r] = shown(p), g = hard ? Number(/crece (\d+)%/.exec(p.display!.ask!)![1]) : 0;
      expect(near(p.answer, (100 * f) / (r - g), 1e-6), `${f} al ${r}% crece ${g}%`).toBe(true);
      expect(r).toBeGreaterThan(g);
      if (hard) expect(p.display!.parts).toContainEqual({ w: "el próximo año" });
    });
    expect(gordonSteps(100, 8, 3)).toEqual(["8% − 3% = 5%", "veces: 100 ÷ 5 = 20", "100 × 20 = 2.000", "= 2.000 millones"]);
    // la ruta larga de la ficha: años 1 a 3
    expect([100 / 1.08, 103 / 1.08 ** 2, 106.09 / 1.08 ** 3].map(r1)).toEqual([92.6, 88.3, 84.2]);
    expect([r2(1.08 ** 2 * 100) / 100, Math.round(1.08 ** 3 * 1e4) / 1e4]).toEqual([1.1664, 1.2597]);
  });
});

describe("raíz cuadrada aproximada", () => {
  it("repartir lo que sobra queda a menos de 0,8%; decir la raíz vecina no pasa", () => {
    each(raizap, (p, hard) => {
      const { r, d, approx } = rootGuess(p.a), real = Math.sqrt(p.a);
      expect(rootOk(p.a), `${p.a}`).toBe(true);
      expect(near(p.answer, real, 0.0006)).toBe(true);
      expect(Math.abs(approx / real - 1)).toBeLessThan(0.008);
      expect(withinTol(r, p.answer, p.tol), `√${p.a} no es ${r}`).toBe(false);
      expect(zerosOff(approx, p.answer, p.tol)).toBe(false);
      if (!hard) expect(d).toBeGreaterThan(0);
    });
    expect(raizapSteps(39)).toEqual(["6 × 6 = 36, sobran 3", "3 ÷ 12 = 0,25", "6 + 0,25 = 6,25", "= 6,245"]);
    expect(raizapSteps(60)).toEqual(["8 × 8 = 64, faltan 4", "4 ÷ 16 = 0,25", "8 − 0,25 = 7,75", "= 7,746"]);
    expect(rootGuess(252)).toMatchObject({ r: 16, d: -4, fix: 0.125, approx: 15.875 });
    expect(Math.round(Math.sqrt(252) * 1e4) / 1e4).toBe(15.8745);
    expect([6.2 ** 2, 6.3 ** 2, 6.25 ** 2].map((x) => Math.round(x * 1e4) / 1e4)).toEqual([38.44, 39.69, 39.0625]);
  });
});

describe("crecer poco, varios años", () => {
  it("hasta 10% basta con multiplicar; de 12 a 24% hay que corregir y alcanza", () => {
    expect(SMALL.length + BACK.length).toBeGreaterThan(30);
    expect(MEDIUM.length).toBeGreaterThanOrEqual(18);
    for (const [x, n] of SMALL) expect(growth(x, n) - x * n, `${x} por ${n}`).toBeLessThan(0.5);
    for (const [x, n] of MEDIUM) {
      const s = x * n, real = growth(x, n);
      expect(real - s, `${x} por ${n}`).toBeGreaterThan(0.5);
      expect(Math.abs(s + growthFix(s) - real), `${x} por ${n}`).toBeLessThan(0.5);
    }
    for (const [t, n] of BACK) expect(Math.abs(t / n - perYear(t, n))).toBeLessThan(0.3);
    each(lineal, (p, hard) => {
      const [x, n] = shown(p);
      const back = p.op === "÷";
      expect(near(p.answer, r2(back ? perYear(x, n) : growth(x, n)))).toBe(true);
      if (hard) expect(withinTol(x * n, p.answer, p.tol), `${x} por ${n} sin corregir`).toBe(false);
    });
    expect(linealSteps(2, 5, false)).toEqual(["5 × 2 = 10", "≈ 10%, lo demás es muy chico", "= 10,41%"]);
    expect(linealSteps(3, 5, true)).toEqual(["5 × 3 = 15", "15% de 15 = 2,25, la mitad ≈ 1,1", "15 + 1,1 = 16,1", "= 15,93%"]);
    expect([r2(growth(5, 2)), r2(perYear(6, 2))]).toEqual([10.25, 2.96]);
    // la ruta larga de la ficha
    const c = [1.03, 1.0609, 1.0927, 1.1255, 1.1593];
    c.forEach((v, k) => expect(near(v, 1.03 ** (k + 1), 0.00006)).toBe(true));
  });
});

describe("las fichas de Aprender", () => {
  it("los ejemplos con palabras cuadran", () => {
    expect([COMPARE.sucesivos.example, twoChanges(30, -20)]).toEqual(["+30% y luego −20% → +4%", 4]);
    expect([COMPARE.volver.example, backPct(-20)]).toEqual(["cae 20% → sube 25%", 25]);
    expect([COMPARE.markup.example, r2(6000 / 0.6)]).toEqual(["6.000 ÷ 0,6 = 10.000", 10000]);
    expect([COMPARE.pe.example, 100 / 12.5]).toEqual(["P/E 12,5 → 8%", 8]);
    expect([COMPARE.gordon.example, r2(100 / 0.05)]).toEqual(["100 ÷ (8% − 3%) = 2.000", 2000]);
  });
});
