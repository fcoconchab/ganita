import { describe, expect, it } from "vitest";
import { fmt } from "../src/core/facts";
import {
  DSQ_EASY, DSQ_FIVE, diffSquares, diffSquaresParts, diffSquaresSteps, nikhilam, nikhilamParts, nikhilamSteps, nikhilamValid,
} from "../src/core/generators";
import { rng } from "../src/core/session";
import { chainValues } from "./expr";

/** Cada paso que es una igualdad de cuentas se recalcula; el último es "= respuesta". */
function checkChains(steps: string[], answer: number) {
  expect(steps[steps.length - 1], steps.join(" / ")).toBe(`= ${fmt(answer)}`);
  for (const s of steps.slice(0, -1)) {
    const vals = chainValues(s);
    if (vals) for (const v of vals) expect(v, s).toBe(vals[0]);
  }
}

describe("base cercana (Nikhilam)", () => {
  it("ejemplos de la lección", () => {
    expect(nikhilamSteps(97, 96)).toEqual(["faltan 3 y 4 para 100", "97 − 4 = 93", "3 × 4 = 12", "93 | 12", "= 9.312"]);
    expect(nikhilamSteps(104, 107)).toEqual(["sobran 4 y 7 sobre 100", "104 + 7 = 111", "4 × 7 = 28", "111 | 28", "= 11.128"]);
    expect(nikhilamSteps(98, 97)).toEqual(["faltan 2 y 3 para 100", "98 − 3 = 95", "2 × 3 = 06", "95 | 06", "= 9.506"]);
    expect([97 * 96, 104 * 107, 98 * 97]).toEqual([9312, 11128, 9506]);
  });

  it("el método da el producto para cada par de 91 a 99 y de 101 a 109", () => {
    let n = 0;
    for (const [lo, hi] of [[91, 99], [101, 109]]) {
      for (let a = lo; a <= hi; a++) {
        for (let b = lo; b <= hi; b++) {
          const { da, db, left, right, answer } = nikhilamParts(a, b);
          expect(nikhilamValid(a, b)).toBe(true);
          // en cruz da lo mismo desde cualquiera de los dos lados
          expect(a + db).toBe(b + da);
          expect(left).toBe(100 + da + db);
          // la derecha cabe en 2 cifras: no hay que llevar
          expect(right).toBeGreaterThanOrEqual(1);
          expect(right).toBeLessThanOrEqual(81);
          expect(answer).toBe(a * b);
          const steps = nikhilamSteps(a, b);
          checkChains(steps, a * b);
          // "93 | 12" pegado es el resultado
          const [l, r] = steps[3].split(" | ");
          expect(r).toHaveLength(2);
          expect(Number(l.replace(/\./g, "")) * 100 + Number(r)).toBe(a * b);
          n++;
        }
      }
    }
    expect(n).toBe(162);
    expect([nikhilamValid(97, 103), nikhilamValid(100, 97), nikhilamValid(89, 95)]).toEqual([false, false, false]);
  });

  it("el generador separa bajo 100 (truco) y sobre 100 (regla)", () => {
    const r = rng(17);
    for (let i = 0; i < 300; i++) {
      const s = nikhilam(r, { hard: false });
      expect(s.a <= 99 && s.b <= 99 && nikhilamValid(s.a, s.b), `${s.a}×${s.b}`).toBe(true);
      expect(s.answer).toBe(s.a * s.b);
      expect(s.op).toBe("×");
      checkChains(s.steps, s.answer);
      const h = nikhilam(r, { hard: true });
      expect(h.a >= 101 && h.b >= 101 && nikhilamValid(h.a, h.b), `${h.a}×${h.b}`).toBe(true);
      expect(h.answer).toBe(h.a * h.b);
      checkChains(h.steps, h.answer);
    }
  });

  it("la ayuda muestra la cuenta en cruz y el producto de las distancias", () => {
    const r = rng(3);
    for (let i = 0; i < 100; i++) {
      const p = nikhilam(r);
      const { da, db, left } = nikhilamParts(p.a, p.b);
      const cross = (p.hint[0] as { hl: string }).hl;
      expect(cross).toBe(`${p.a} ${db < 0 ? "−" : "+"} ${Math.abs(db)}`);
      expect(p.a + db).toBe(left);
      expect(p.hint[2]).toBe(`${Math.abs(da)} × ${Math.abs(db)}`);
    }
  });
});

describe("diferencia de cuadrados", () => {
  it("ejemplos de la lección", () => {
    expect(diffSquaresSteps(47, 53)).toEqual(["centro 50, distancia 3", "50² = 2.500", "3² = 9", "2.500 − 9", "= 2.491"]);
    expect(diffSquaresSteps(63, 67)).toEqual(["centro 65, distancia 2", "65² = 4.225", "2² = 4", "4.225 − 4", "= 4.221"]);
    expect(diffSquaresSteps(103, 97)).toEqual(["centro 100, distancia 3", "100² = 10.000", "3² = 9", "10.000 − 9", "= 9.991"]);
    expect(diffSquaresSteps(67, 73).at(-1)).toBe("= 4.891");
    expect([47 * 53, 63 * 67, 97 * 103, 67 * 73]).toEqual([2491, 4221, 9991, 4891]);
  });

  it("el método da el producto para cada centro y distancia que se puede generar", () => {
    const cases: [number, number][] = [];
    for (const c of DSQ_EASY) for (let d = 1; d <= 9; d++) cases.push([c, d]);
    for (const c of DSQ_FIVE) for (let d = 1; d <= 4; d++) cases.push([c, d]);
    for (let d = 1; d <= 9; d++) cases.push([100, d]);
    for (const [c, d] of cases) {
      for (const [a, b] of [[c - d, c + d], [c + d, c - d]]) {
        const p = diffSquaresParts(a, b);
        expect([p.c, p.d]).toEqual([c, d]);
        expect(p.answer).toBe(a * b);
        const steps = diffSquaresSteps(a, b);
        checkChains(steps, a * b);
        // el penúltimo paso "2.500 − 9" es la resta que da el resultado
        expect(chainValues(`${steps[3]} = ${fmt(a * b)}`)).not.toBeNull();
      }
    }
    expect(cases.length).toBe(72 + 36 + 9);
  });

  it("los centros terminados en 5 son cuadrados de la lección del 1a: decena por la siguiente, y 25", () => {
    for (const c of DSQ_FIVE) {
      const t = (c - 5) / 10;
      expect(t * (t + 1) * 100 + 25).toBe(c * c);
    }
  });

  it("el generador: truco con centro redondo, regla con centro en 5 o 100", () => {
    const r = rng(23);
    let hundred = 0;
    for (let i = 0; i < 300; i++) {
      const s = diffSquares(r, { hard: false });
      const ps = diffSquaresParts(s.a, s.b);
      expect(DSQ_EASY).toContain(ps.c);
      expect(ps.d).toBeGreaterThanOrEqual(1);
      expect(ps.d).toBeLessThanOrEqual(9);
      expect(s.answer).toBe(s.a * s.b);
      checkChains(s.steps, s.answer);
      const h = diffSquares(r, { hard: true });
      const ph = diffSquaresParts(h.a, h.b);
      if (ph.c === 100) { hundred++; expect(ph.d).toBeLessThanOrEqual(9); } else { expect(DSQ_FIVE).toContain(ph.c); expect(ph.d).toBeLessThanOrEqual(4); }
      expect(h.answer).toBe(h.a * h.b);
      checkChains(h.steps, h.answer);
    }
    expect(hundred).toBeGreaterThan(30);
  });
});

describe("Védico I: lo que dicen las palabras y los visuales", () => {
  it("Nikhilam: el esquema y el cuadrado de 100 × 100", () => {
    expect([100 - 97, 100 - 96, 97 - 4, 96 - 3, 100 - 3 - 4, 3 * 4]).toEqual([3, 4, 93, 93, 93, 12]);
    expect([100 * 100, 3 * 100, 4 * 100, 10000 - 300 - 400, 9300 + 12]).toEqual([10000, 300, 400, 9300, 9312]);
    // el área que queda es 97 × 96 y la esquina se quitó dos veces
    expect(10000 - 3 * 100 - 4 * 100 + 3 * 4).toBe(97 * 96);
    // escala 2,4: la franja de 3 y la de 4 se dibujan a 7,2 y 9,6 px
    expect([100 * 2.4, Math.round(3 * 2.4 * 10) / 10, Math.round(4 * 2.4 * 10) / 10]).toEqual([240, 7.2, 9.6]);
    // la regla: sobre 100 y la derecha con dos cifras
    expect([104 + 7, 107 + 4, 4 * 7, 111 * 100 + 28, 98 - 3, 2 * 3, 95 * 100 + 6]).toEqual([111, 111, 28, 11128, 95, 6, 9506]);
    // el sutra "todos de 9, el último de 10" da lo que le falta a 97 para 100
    expect([9 - 9, 10 - 7]).toEqual([0, 3]);
  });

  it("diferencia de cuadrados: la recta, el rectángulo que se arma y la regla", () => {
    expect([50 - 47, 53 - 50, 50 * 50, 3 * 3, 2500 - 9, 47 * 53]).toEqual([3, 3, 2500, 9, 2491, 2491]);
    // el bloque de 47 × 50 más la franja de 47 × 3 girada es el cuadrado de 50 menos la esquina de 3 × 3
    expect(47 * 50 + 47 * 3).toBe(47 * 53);
    expect(47 * 50 + 3 * 47 + 3 * 3).toBe(50 * 50);
    // la franja (188 × 12 px, centro 94, 6) gira y su centro llega a 194, 118: el hueco de 3 × 3 queda arriba a la derecha
    const u = 4, W = 47 * u, T = 3 * u;
    const [dx, dy] = [W + T / 2 - W / 2, 2 * T + W / 2 - T / 2];
    expect([dx, dy]).toEqual([100, 112]);
    expect([W / 2 + dx, T / 2 + dy]).toEqual([194, 118]);
    // girada mide 12 de ancho y 188 de alto: ocupa x 188 a 200 e y 24 a 212
    expect([194 - T / 2, 194 + T / 2, 118 - W / 2, 118 + W / 2]).toEqual([188, 200, 24, 212]);
    expect(T + 50 * u).toBe(212);
    // regla: centro en 5 con la lección del 1a, y centro 100
    expect([(63 + 67) / 2, 6 * 7, 65 * 65, 4225 - 4, 63 * 67]).toEqual([65, 42, 4225, 4221, 4221]);
    expect([(97 + 103) / 2, 100 * 100 - 9, 97 * 103]).toEqual([100, 9991, 9991]);
    // recta: 44 → x 20 y 56 → x 320
    const x = (v: number) => 20 + (v - 44) * 25;
    expect([x(44), x(47), x(50), x(53), x(56)]).toEqual([20, 95, 170, 245, 320]);
  });
});
