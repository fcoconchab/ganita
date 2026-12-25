import { half, whole } from "../src/core/forma";
import { describe, expect, it } from "vitest";
import { fmt } from "../src/core/facts";
import {
  cross, crossColumns, crossParts, crossSteps, plainThree, smallSquareLine, sq2, sq2Steps, sq3, sq3Parts, sq3Steps, sq4, sq4Parts, sq4Steps, upDown,
} from "../src/core/grandes";
import { GENERATORS, type Problem } from "../src/core/generators";
import { rng } from "../src/core/session";
import { rowApplies } from "../src/core/route";
import { TREES } from "../src/content/learn";
import { CHAIN, chainValues } from "./expr";

/** Cada igualdad de cuentas dentro de los pasos se recalcula; el último paso es "= respuesta". */
function checkSteps(steps: string[], answer: number) {
  expect(steps[steps.length - 1], steps.join(" / ")).toBe(`= ${fmt(answer)}`);
  let n = 0;
  for (const s of steps.slice(0, -1)) {
    for (const m of s.matchAll(CHAIN)) {
      const v = chainValues(m[0]);
      if (!v) continue;
      v.forEach((x) => expect(x, `${s}`).toBe(v[0]));
      n++;
    }
  }
  return n;
}

/** Los parciales de la pizarra: el producto redondo más la sobra al cuadrado da el total. */
const partsAdd = (p: Problem) => {
  const ps = p.parts!;
  expect(ps[0].value + ps[ps.length - 1].value).toBe(p.answer);
};

describe("arriba-abajo", () => {
  it("n² = (n − d)(n + d) + d² con el redondo más cercano, para todo n de 11 a 9.999", () => {
    for (let n = 11; n <= 9999; n++) {
      for (const base of [10, 100, 1000]) {
        if (n < base) continue;
        const u = upDown(n, base);
        expect(u.round % base).toBe(0);
        expect(u.d).toBeLessThanOrEqual(base / 2);
        expect(Math.abs(u.other - n)).toBe(u.d);
        expect(u.prod + u.d2).toBe(n * n);
      }
    }
  });

  it("la sobra al cuadrado, como se saca de cabeza", () => {
    expect(smallSquareLine(3)).toBe("3² = 9");
    expect(smallSquareLine(14)).toBe("14² = 196");
    expect(smallSquareLine(47)).toBe("47²: 50 × 44 + 9 = 2.209");
    expect(smallSquareLine(38)).toBe("38²: 40 × 36 + 4 = 1.444");
    expect(smallSquareLine(45)).toBe("45² = 2.025 · 4 × 5 = 20, pega 25");
    expect(smallSquareLine(30)).toBe("30² = 900");
    for (let d = 1; d <= 99; d++) {
      const line = smallSquareLine(d);
      expect(line.includes(`= ${fmt(d * d)}`), line).toBe(true);
      for (const m of line.matchAll(CHAIN)) { const v = chainValues(m[0]); if (v) v.forEach((x) => expect(x, line).toBe(v[0])); }
    }
    expect([4 * 5 * 100 + 25]).toEqual([45 * 45]);
  });
});

describe("cuadrados de 2 cifras", () => {
  it("ejemplos de la lección", () => {
    expect(sq2Steps(48)).toEqual(["48 + 2 = 50", "48 − 2 = 46", "50 × 46 = 2.300", "2² = 4", "2.300 + 4", "= 2.304"]);
    expect(sq2Steps(47)).toEqual(["47 + 3 = 50", "47 − 3 = 44", "50 × 44 = 2.200", "3² = 9", "2.200 + 9", "= 2.209"]);
    expect(sq2Steps(64)).toEqual(["64 − 4 = 60", "64 + 4 = 68", "60 × 68 = 4.080", "4² = 16", "4.080 + 16", "= 4.096"]);
    expect([48 ** 2, 50 * 46 + 4, 64 ** 2, 60 * 68 + 16, 87 ** 2, 90 * 84 + 9, 6 * 7]).toEqual([2304, 2304, 4096, 4096, 7569, 7569, 42]);
  });
  it("todo cuadrado del 11 al 99 que no termina en 0 ni 5: pasos correctos; truco a 1 o 2, regla a 3 o 4", () => {
    for (let n = 11; n <= 99; n++) {
      if (n % 5 === 0) continue;
      expect(checkSteps(sq2Steps(n), n * n)).toBeGreaterThan(0);
    }
    const r = rng(1);
    for (let k = 0; k < 400; k++) {
      const e = sq2(r, { hard: false }), h = sq2(r, { hard: true });
      expect(upDown(e.a, 10).d).toBeLessThanOrEqual(2);
      expect([3, 4]).toContain(upDown(h.a, 10).d);
      for (const p of [e, h]) {
        expect(p.op).toBe("²");
        expect(p.a % 5).not.toBe(0);
        expect(p.answer).toBe(p.a * p.a);
      }
    }
  });
});

describe("cuadrados de 3 cifras", () => {
  it("ejemplos de la lección", () => {
    expect(sq3Steps(297)).toEqual(["297 + 3 = 300", "297 − 3 = 294", "300 × 294 = 88.200", "3² = 9", "88.200 + 9", "= 88.209"]);
    expect(sq3Steps(314)).toEqual(["314 − 14 = 300", "314 + 14 = 328", "300 × 328 = 98.400", "14² = 196", "98.400 + 196", "= 98.596"]);
    expect(sq3Steps(347)).toEqual(["347 − 47 = 300", "347 + 47 = 394", "300 × 394 = 118.200", "47²: 50 × 44 + 9 = 2.209", "118.200 + 2.209", "= 120.409"]);
    expect(sq3Steps(962)[2]).toBe("1.000 × 924 = 924.000");
    expect([297 ** 2, 3 * 294, 314 ** 2, 3 * 328, 347 ** 2, 962 ** 2, 1000 * 924 + 38 ** 2]).toEqual([88209, 882, 98596, 984, 120409, 925444, 925444]);
    expect(sq3Parts(314)).toEqual([{ label: "300 × 328", value: 98400 }, { label: "14²", value: 196 }]);
  });
  it("todo cuadrado del 101 al 999 que no termina en 0 ni 5: pasos y parciales correctos", () => {
    for (let n = 101; n <= 999; n++) {
      if (n % 5 === 0) continue;
      checkSteps(sq3Steps(n), n * n);
      const ps = sq3Parts(n);
      expect(ps[0].value + ps[1].value).toBe(n * n);
    }
  });
  it("truco: sobra de 1 a 19 · regla: de 21 a 49", () => {
    const r = rng(2);
    for (let k = 0; k < 400; k++) {
      const e = sq3(r, { hard: false }), h = sq3(r, { hard: true });
      expect(upDown(e.a, 100).d).toBeLessThanOrEqual(19);
      const dh = upDown(h.a, 100).d;
      expect(dh >= 21 && dh <= 49).toBe(true);
      for (const p of [e, h]) {
        expect(p.a >= 101 && p.a <= 999 && p.a % 5 !== 0).toBe(true);
        partsAdd(p);
      }
    }
  });
});

describe("cuadrados de 4 cifras", () => {
  it("ejemplos de la lección", () => {
    expect(sq4Steps(4013)).toEqual(["4.013 − 13 = 4.000", "4.013 + 13 = 4.026", "4.000 × 4.026 = 16.104.000", "13² = 169", "16.104.000 + 169", "= 16.104.169"]);
    expect(sq4Steps(2347)).toEqual([
      "2.347 − 347 = 2.000", "2.347 + 347 = 2.694", "2.000 × 2.694 = 5.388.000",
      "347²: 300 × 394 = 118.200", "47²: 50 × 44 + 9 = 2.209", "118.200 + 2.209 = 120.409",
      "5.388.000 + 120.409", "= 5.508.409",
    ]);
    expect(sq4Steps(2847).slice(0, 3)).toEqual(["2.847 + 153 = 3.000", "2.847 − 153 = 2.694", "3.000 × 2.694 = 8.082.000"]);
    expect([4013 ** 2, 4 * 4026, 2347 ** 2, 2847 ** 2, 3 * 2694, 153 ** 2, 100 * 206 + 53 ** 2, 8082000 + 23409]).toEqual([16104169, 16104, 5508409, 8105409, 8082, 23409, 23409, 8105409]);
    expect([2087 ** 2, 2000 * 2174 + 87 ** 2]).toEqual([4355569, 4355569]);
    expect(sq4Parts(2347).map((p) => p.value)).toEqual([5388000, 118200, 2209, 120409]);
  });
  it("todo cuadrado del 1.001 al 9.999 que no termina en 0 ni 5: pasos y parciales correctos", () => {
    for (let n = 1001; n <= 9999; n++) {
      if (n % 5 === 0) continue;
      checkSteps(sq4Steps(n), n * n);
      const ps = sq4Parts(n);
      expect(ps[0].value + ps[ps.length - 1].value).toBe(n * n);
      if (ps.length === 4) expect(ps[1].value + ps[2].value).toBe(ps[3].value);
      // el resultado cabe en el teclado (9 cifras)
      expect(String(n * n).length).toBeLessThanOrEqual(9);
    }
  });
  it("truco: sobra de 2 cifras (1 a 99) · regla: de 3 cifras (101 a 499)", () => {
    const r = rng(3);
    for (let k = 0; k < 400; k++) {
      const e = sq4(r, { hard: false }), h = sq4(r, { hard: true });
      expect(upDown(e.a, 1000).d).toBeLessThanOrEqual(99);
      const dh = upDown(h.a, 1000).d;
      expect(dh >= 101 && dh <= 499).toBe(true);
      expect(h.parts!.length).toBe(4);
      for (const p of [e, h]) {
        expect(p.a >= 1001 && p.a <= 9999 && p.a % 5 !== 0).toBe(true);
        partsAdd(p);
      }
    }
  });
});

describe("multiplicación cruzada", () => {
  it("ejemplos de la lección", () => {
    expect(crossSteps(63, 86)).toEqual(["6 × 8 = 48", "6 × 6 + 3 × 8 = 60 → 540", "3 × 6 = 18 → 5.418", "= 5.418"]);
    expect(crossColumns(847, 326).map((c) => c.value)).toEqual([24, 28, 77, 38, 42]);
    expect(crossColumns(847, 326).map((c) => c.total)).toEqual([24, 268, 2757, 27608, 276122]);
    expect(crossSteps(847, 326)[2]).toBe("8 × 6 + 4 × 2 + 7 × 3 = 77 → 2.757");
    expect(crossParts(847, 326)).toEqual([
      { label: "8×3", value: 24 }, { label: "8×2 + 4×3", value: 28 }, { label: "8×6 + 4×2 + 7×3", value: 77 }, { label: "4×6 + 7×2", value: 38 },
    ]);
    // la grilla de 63 × 86 y los bloques de la ruta larga
    expect([60 * 80, 60 * 6, 3 * 80, 360 + 240, 4800 + 600 + 18, 63 * 86]).toEqual([4800, 360, 240, 600, 5418, 5418]);
    expect([800 * 326, 47 * 326, 260800 + 15322, 847 * 326]).toEqual([260800, 15322, 276122, 276122]);
    // la grilla de 3 × 3 de la regla
    expect([8 * 3, 8 * 2, 8 * 6, 4 * 3, 4 * 2, 4 * 6, 7 * 3, 7 * 2, 7 * 6]).toEqual([24, 16, 48, 12, 8, 24, 21, 14, 42]);
  });
  it("el total que se lleva da el producto para todo 2 × 2 y una muestra grande de 3 × 3", () => {
    for (let a = 10; a <= 99; a++) for (let b = 10; b <= 99; b++) {
      const cs = crossColumns(a, b);
      expect(cs.length).toBe(3);
      expect(cs[cs.length - 1].total).toBe(a * b);
    }
    const r = rng(4);
    for (let k = 0; k < 20000; k++) {
      const a = 100 + Math.floor(r() * 900), b = 100 + Math.floor(r() * 900);
      const cs = crossColumns(a, b);
      expect(cs.length).toBe(5);
      expect(cs.map((c) => c.value).reduce((s, v, i) => s + v * 10 ** (4 - i), 0)).toBe(a * b);
      expect(cs[4].total).toBe(a * b);
    }
  });
  it("sin hard siempre da 3 × 3 sin atajos; hard = false da 2 × 2 (la guiada)", () => {
    const r = rng(5);
    for (let k = 0; k < 500; k++) {
      const p = cross(r), e = cross(r, { hard: false }), h = cross(r, { hard: true });
      for (const q of [p, h]) {
        expect(q.a >= 100 && q.a <= 999 && q.b >= 100 && q.b <= 999).toBe(true);
        expect(plainThree(q.a, q.b)).toBe(true);
        expect(q.parts!.length).toBe(4);
        checkSteps(q.steps, q.answer);
        expect(q.answer).toBe(q.a * q.b);
      }
      expect(e.a < 100 && e.b < 100).toBe(true);
      checkSteps(e.steps, e.answer);
    }
  });
});

describe("Grandes ligas en Elige la ruta", () => {
  it("cada problema cae en su fila y en ninguna anterior del árbol de ×", () => {
    const r = rng(6);
    const rows = TREES.mult;
    for (const [id, tech] of [["sq2", "pot.arriba-abajo-n-d-n-d-d"], ["sq3", "pot.cuadrados-de-3-y-4-digitos"], ["sq4", "pot.cuadrados-de-4-digitos"], ["cruz", "mul.multiplicacion-cruzada-urdhva-tiryagbhyam"]] as const) {
      for (let k = 0; k < 300; k++) {
        const p = GENERATORS[tech](r);
        const first = rows.findIndex((row) => row.lesson && rowApplies(row, p, id));
        // cerca de 50, 100, 500 o 1.000 hay un atajo más corto (hito C·4)
        const short = p.op === "²" && (half(p.a) ? "cua50" : whole(p.a) ? "cua100" : null);
        expect(rows[first].lesson, `${id}: ${p.a} ${p.op} ${p.b}`).toBe(short || id);
      }
    }
  });
});

describe("lo que muestran los visuales", () => {
  it("tarjetas de la regla, muñecas rusas y parciales de 2.847²", () => {
    // cuadrados de 2 cifras: 64² baja 4, 87² sube 3
    expect([60 * 68, 4 ** 2, 4080 + 16, 90 * 84, 3 ** 2, 7560 + 9]).toEqual([4080, 16, 4096, 7560, 9, 7569]);
    // cuadrados de 3 cifras: 347² y 962²
    expect([300 * 394, 50 * 44 + 9, 118200 + 2209, 1000 * 924, 40 * 36 + 4, 924000 + 1444]).toEqual([118200, 2209, 120409, 924000, 1444, 925444]);
    expect([347 - 47, 347 + 47, 962 + 38, 962 - 38]).toEqual([300, 394, 1000, 924]);
    // 4.013²: baja 13 a 4.000, sube 13 a 4.026
    expect([4013 - 13, 4013 + 13, 4 * 4026, 16104 * 1000 + 169]).toEqual([4000, 4026, 16104, 16104169]);
    // muñecas rusas de 2.347²
    expect([2000 * 2694, 300 * 394, 50 * 44 + 9, 118200 + 2209, 5388000 + 120409]).toEqual([5388000, 118200, 2209, 120409, 5508409]);
    // 2.847²: sube 153 a 3.000 y baja a 2.694; 153² = 100 × 206 + 53²
    expect([2847 + 153, 2847 - 153, 3000 * 2694, 100 * 206, 53 ** 2, 20600 + 2809, 8082000 + 23409]).toEqual([3000, 2694, 8082000, 20600, 2809, 23409, 8105409]);
  });
});
