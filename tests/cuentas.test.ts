import { describe, expect, it } from "vitest";
import { COMPARE, META } from "../src/content/learn";
import { CUENTAS_LESSON_IDS, LESSONS } from "../src/content/lessons";
import { CUENTAS_VISUALS } from "../src/content/lessons/visualsCuentas";
import {
  BASES, CUENTAS_GENERATORS, DOBLAR_FIVES, FIVES, HALF_TENS, base, baseAvgSteps, baseSumSteps, cancelSteps, cancela, casix, casixSteps, div35, div35Steps,
  div5, div5Steps, doblar, doblarSteps, isSuma10, izq, izqParts, izqSteps, lista, listParts, listaSteps, placeParts, splitOf, suma10, suma10Steps,
  upRound, x15, x15Steps, x1_5Steps,
} from "../src/core/cuentas";
import type { Problem, PromptPart } from "../src/core/generators";
import { rng } from "../src/core/session";
import { CHAIN, chainValues } from "./expr";

const N = 3000;
/** N problemas de cada dificultad. */
function each(g: (r: () => number, o?: { hard?: boolean }) => Problem, f: (p: Problem, hard: boolean) => void) {
  for (const hard of [false, true]) {
    const r = rng(hard ? 91 : 19);
    for (let k = 0; k < N; k++) f(g(r, { hard }), hard);
  }
}
/** Los números del enunciado, leídos de lo que se ve en pantalla. */
const shown = (p: Problem) => (p.display!.parts as PromptPart[]).filter((x): x is string => typeof x === "string").map((x) => Number(x.replace(/[$.]/g, "").replace(",", ".")));
const total = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

describe("cuentas de todos los días: todas", () => {
  it("cada igualdad de los pasos es correcta y el último paso es la respuesta", () => {
    for (const [id, g] of Object.entries(CUENTAS_GENERATORS)) {
      each(g, (p) => {
        for (const s of p.steps) for (const m of s.matchAll(CHAIN)) {
          const v = chainValues(m[0])!;
          for (const x of v) expect(near(x, v[0]), `${id}: ${s}`).toBe(true);
        }
        const last = Number(p.steps[p.steps.length - 1].replace("= ", "").replace(/\./g, "").replace(",", "."));
        expect(near(last, p.answer), `${id}: ${p.steps.join(" · ")} y no ${p.answer}`).toBe(true);
        expect(p.answer).toBeGreaterThan(0);
        // lo que se escribe en el teclado cabe y no tiene ruido decimal
        expect(near(p.answer * 1000, Math.round(p.answer * 1000)), `${id}: ${p.answer}`).toBe(true);
        if (!Number.isInteger(p.answer)) expect(p.comma, id).toBe(true);
      });
    }
  });
  it("sin mirar el enunciado escrito, a op b da la respuesta (así funcionan De oído y Elige la ruta)", () => {
    for (const [id, g] of Object.entries(CUENTAS_GENERATORS)) {
      each(g, (p) => {
        const v = p.op === "+" ? p.a + p.b : p.op === "−" ? p.a - p.b : p.op === "×" ? p.a * p.b : p.a / p.b;
        expect(near(v, p.answer), `${id}: ${p.a} ${p.op} ${p.b}`).toBe(true);
      });
    }
  });
  it("las 10 lecciones tienen ficha, comparación y sus tres dibujos", () => {
    expect(CUENTAS_LESSON_IDS.length).toBe(10);
    for (const id of CUENTAS_LESSON_IDS) {
      const l = LESSONS.find((x) => x.id === id)!;
      expect(CUENTAS_GENERATORS[l.techniqueId], id).toBeDefined();
      expect(META[id], id).toBeDefined();
      expect(COMPARE[id], id).toBeDefined();
      for (const k of ["hook", "why", "rule"]) expect(CUENTAS_VISUALS[`${id}-${k}`], `${id}-${k}`).toBeDefined();
    }
    expect(Object.keys(CUENTAS_VISUALS).length).toBe(30);
  });
});

describe("sumar y restar", () => {
  it("de izquierda a derecha: los parciales son lo que llevas en la cabeza", () => {
    expect(placeParts(283)).toEqual([200, 80, 3]);
    expect(placeParts(205)).toEqual([200, 5]);
    expect(izqSteps(564, "+", 283)).toEqual(["564 + 200 = 764", "764 + 80 = 844", "844 + 3 = 847", "= 847"]);
    expect(izqSteps(847, "−", 263)).toEqual(["847 − 200 = 647", "647 − 60 = 587", "587 − 3 = 584", "= 584"]);
    expect(izqParts(564, "+", 283).map((x) => x.value)).toEqual([764, 844]);
    each(izq, (p, hard) => {
      expect(p.op).toBe(hard ? "−" : "+");
      expect(total(placeParts(p.b))).toBe(p.b);
      // siempre hay que llevar o pedir prestado: si no, no hay nada que entrenar
      expect(hard ? p.a % 100 < p.b % 100 || p.a % 10 < p.b % 10 : (p.a % 100) + (p.b % 100) >= 100, `${p.a} ${p.op} ${p.b}`).toBe(true);
    });
  });
  it("parejas redondas: dos parejas cierran en 10 y no hay otra forma de armarlas", () => {
    expect(listaSteps([[37, 63], [18, 82]])).toEqual(["37 + 63 = 100", "18 + 82 = 100", "100 + 100", "= 200"]);
    expect(listaSteps([[36, 24], [47, 53]], 8)).toEqual(["36 + 24 = 60", "47 + 53 = 100", "60 + 100 + 8", "= 168"]);
    const seen = new Set<number>();
    each(lista, (p, hard) => {
      const xs = shown(p);
      expect(xs.length).toBe(hard ? 5 : 4);
      expect(total(xs)).toBe(p.answer);
      let pairs = 0;
      for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if ((xs[i] + xs[j]) % 10 === 0) pairs++;
      expect(pairs, xs.join(" + ")).toBe(2);
      seen.add(p.answer);
    });
    expect(seen.size).toBeGreaterThan(40); // que la respuesta no se adivine
  });
  it("una lista de 5 se parte en dos filas y la segunda empieza con el signo", () => {
    expect(listParts([1, 2, 3, 4])).toEqual(["1", { op: "+" }, "2", { op: "+" }, "3", { op: "+" }, "4"]);
    expect(listParts([1, 2, 3, 4, 5])).toEqual(["1", { op: "+" }, "2", { op: "+" }, "3", { br: true }, { op: "+" }, "4", { op: "+" }, "5"]);
    expect(listParts([1, 2, 3, 4, 5], "·")).toEqual(["1", { w: "·" }, "2", { w: "·" }, "3", { br: true }, "4", { w: "·" }, "5"]);
  });
  it("base de referencia: suma y promedio salen de las diferencias", () => {
    expect(baseSumSteps([48, 52, 47, 53, 54], 50)).toEqual(["5 × 50 = 250", "diferencias: −2, +2, −3, +3, +4 → +4", "250 + 4", "= 254"]);
    expect(baseAvgSteps([62, 58, 66, 66], 60)).toEqual(["base 60: +2, −2, +6, +6 → +12", "12 ÷ 4 = 3", "60 + 3", "= 63"]);
    each(base, (p, hard) => {
      const xs = shown(p);
      expect(hard ? total(xs) / xs.length : total(xs)).toBe(p.answer);
      expect(Number.isInteger(p.answer)).toBe(true);
      const b = BASES.find((x) => xs.every((v) => Math.abs(v - x) <= 7));
      expect(b, xs.join(", ")).toBeDefined();
      expect(p.display!.ask).toBe(hard ? "¿Cuál es el promedio?" : undefined);
    });
  });
});

describe("dividir", () => {
  it("÷5, ÷25 y ÷125: multiplicar y correr la coma", () => {
    for (const f of FIVES) expect(f.d * f.m).toBe(10 ** f.places);
    expect(div5Steps(632, 5)).toEqual(["632 × 2 = 1.264", "corre la coma 1 lugar", "= 126,4"]);
    expect(div5Steps(430, 25)).toEqual(["430 × 4 = 1.720", "corre la coma 2 lugares", "= 17,2"]);
    expect(div5Steps(440, 125)).toEqual(["440 × 8 = 3.520", "corre la coma 3 lugares", "= 3,52"]);
    const ds = new Set<number>();
    each(div5, (p, hard) => { ds.add(p.b); expect(p.b === 5).toBe(!hard); });
    expect([...ds].sort((a, b) => a - b)).toEqual([5, 25, 125]);
  });
  it("divisor terminado en 5: el doble deja el divisor en decenas", () => {
    expect(HALF_TENS.map((d) => 2 * d)).toEqual([30, 70, 90, 110]);
    expect(div35Steps(315, 35)).toEqual(["315 × 2 = 630", "35 × 2 = 70", "63 ÷ 7 = 9", "= 9"]);
    expect(div35Steps(371, 35)).toEqual(["371 × 2 = 742", "35 × 2 = 70", "74,2 ÷ 7 = 10,6", "= 10,6"]);
    each(div35, (p, hard) => {
      expect(HALF_TENS).toContain(p.b);
      expect(Number.isInteger(p.a)).toBe(true);
      expect(Number.isInteger(p.answer)).toBe(!hard);
    });
  });
  it("cancelar antes: el divisor cabe en uno, o se parte entre los dos", () => {
    expect(cancelSteps(48, 35, 12)).toEqual(["48 ÷ 12 = 4", "4 × 35", "= 140"]);
    expect(splitOf(36, 35, 28)).toEqual([4, 7]);
    expect(cancelSteps(36, 35, 28)).toEqual(["28 = 4 × 7", "36 ÷ 4 = 9", "35 ÷ 7 = 5", "9 × 5", "= 45"]);
    expect(splitOf(13, 11, 6)).toBeNull();
    each(cancela, (p, hard) => {
      const [a, b, c] = shown(p);
      expect((a * b) / c).toBe(p.answer);
      expect(a % c === 0).toBe(!hard);
      if (hard) { const [x, y] = splitOf(a, b, c)!; expect([x * y, a % x, b % y]).toEqual([c, 0, 0]); }
    });
  });
});

describe("multiplicar", () => {
  it("doblar y dividir: mientras el otro sea par y de dos cifras", () => {
    expect(doblarSteps(35, 14)).toEqual(["doble y mitad: 70 × 7", "= 490"]);
    expect(doblarSteps(35, 24)).toEqual(["doble y mitad: 70 × 12", "doble y mitad: 140 × 6", "= 840"]);
    each(doblar, (p, hard) => {
      const x = DOBLAR_FIVES.includes(p.a) ? p.a : p.b, y = p.answer / x;
      expect(DOBLAR_FIVES).toContain(x);
      expect(y % (hard ? 4 : 2)).toBe(0);
      expect(doblarSteps(x, y).length).toBe(hard ? 3 : 2);
    });
  });
  it("×15 y ×1,5: el número y su mitad", () => {
    expect(x15Steps(46)).toEqual(["46 × 10 = 460", "su mitad: 230", "460 + 230", "= 690"]);
    expect(x1_5Steps(84)).toEqual(["su mitad: 42", "84 + 42", "= 126"]);
    expect(near(0.15 * 46, 6.9) && near(4.6 + 2.3, 6.9)).toBe(true);
    each(x15, (p, hard) => { expect(p.b).toBe(hard ? 1.5 : 15); expect(Number.isInteger(p.answer)).toBe(true); });
  });
  it("casi redondo: sube y devuelve", () => {
    expect([upRound(89), upRound(48), upRound(298), upRound(4990), upRound(42), upRound(345)])
      .toEqual([{ r: 90, d: 1 }, { r: 50, d: 2 }, { r: 300, d: 2 }, { r: 5000, d: 10 }, null, null]);
    expect(casixSteps(37, 89)).toEqual(["37 × 90 = 3.330", "3.330 − 37", "= 3.293"]);
    expect(casixSteps(37, 48)).toEqual(["37 × 50 = 1.850", "37 × 2 = 74", "1.850 − 74", "= 1.776"]);
    expect(casixSteps(6, 4990)).toEqual(["6 × 5.000 = 30.000", "6 × 10 = 60", "30.000 − 60", "= 29.940"]);
    let prices = 0;
    each(casix, (p) => {
      const u = upRound(p.b)!;
      expect(p.a * u.r - p.a * u.d).toBe(p.answer);
      for (const x of p.parts ?? []) expect([p.a * u.r, p.a * u.d]).toContain(x.value);
      if (p.b > 100) { prices++; expect(shown(p)).toEqual([p.a, p.b]); }
    });
    expect(prices).toBeGreaterThan(N / 4);
  });
  it("mismas decenas que suman 10: la regla vale para todos los casos, de 11 × 19 a 199 × 191", () => {
    for (let t = 1; t <= 19; t++) for (let u = 1; u <= 9; u++) {
      const a = 10 * t + u, b = 10 * t + 10 - u;
      expect(100 * t * (t + 1) + u * (10 - u)).toBe(a * b);
      expect(isSuma10(a, b)).toBe(u !== 5);
    }
    expect(suma10Steps(43, 47)).toEqual(["4 × 5 = 20", "3 × 7 = 21", "pega: 20 | 21", "= 2.021"]);
    expect(suma10Steps(41, 49)).toEqual(["4 × 5 = 20", "1 × 9 = 09", "pega: 20 | 09", "= 2.009"]);
    expect(suma10Steps(112, 118)[2]).toBe("pega: 132 | 16");
    each(suma10, (p) => expect(isSuma10(p.a, p.b)).toBe(true));
  });
});

describe("lo que muestran los dibujos", () => {
  it("cuadra con las cuentas y con el tamaño a escala", () => {
    // sumar: 283 = 200 + 80 + 3 y la recta
    expect([564 + 200, 764 + 80, 844 + 3, 847 - 200, 647 - 60, 587 - 3]).toEqual([764, 844, 847, 647, 587, 584]);
    // base 50: lo que sobra de 52 y 53 rellena 48 y 47
    expect([52 - 50 - (50 - 48), 53 - 50 - (50 - 47), 54 - 50, 5 * 50 + 4]).toEqual([0, 0, 4, 48 + 52 + 47 + 53 + 54]);
    expect([62 + 58 + 66 + 66 - 240, 12 / 4, (62 + 58 + 66 + 66) / 4]).toEqual([12, 3, 63]);
    // 13 billetes de 10 y 26 de 5
    expect([13 * 10, 26 * 5, 9 * 35, 9 * 70]).toEqual([130, 130, 315, 630]);
    // rectángulos
    expect([35 * 14, 70 * 7, 46 * 10 + 46 * 5, 37 * 90 - 37]).toEqual([490, 490, 690, 37 * 89]);
    expect([40 * 47 + 40 * 3 + 7 * 3, 40 * 50 + 21]).toEqual([43 * 47, 43 * 47]);
    expect([35 * 24, 70 * 12, 140 * 6]).toEqual([840, 840, 840]);
  });
});
