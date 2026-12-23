import { describe, expect, it } from "vitest";
import { COMPARE, META } from "../src/content/learn";
import { FORMA_LESSON_IDS, LESSONS } from "../src/content/lessons";
import { FORMA_VISUALS } from "../src/content/lessons/visualsForma";
import {
  BASES, CUA100_ALL, CUA50_ALL, FACTORS, FORMA_GENERATORS, FORMA_KEYED, ROOT_ENDS, SORTED, WHEEL, base50, base50Steps, baseOf, carries, cua100, cua100Steps, cua50, cua50Steps,
  divi, diviLine, diviSteps, factorOrder, factores, factoresSteps, half, isFactors, isMisma, misma, mismaSteps, raiz2, raiz2Steps, sept7Steps, septSteps, septimos, seventh, whole,
} from "../src/core/forma";
import { withinTol, type Problem } from "../src/core/generators";
import { rng } from "../src/core/session";
import { CHAIN, chainValues } from "./expr";

const N = 2500;
function each(g: (r: () => number, o?: { hard?: boolean }) => Problem, f: (p: Problem, hard: boolean) => void) {
  for (const hard of [false, true]) {
    const r = rng(hard ? 41 : 19);
    for (let k = 0; k < N; k++) f(g(r, { hard }), hard);
  }
}
const num = (s: string) => Number(s.replace(/%/g, "").replace(/\./g, "").replace(",", "."));
const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;

describe("números con forma: todas", () => {
  it("cada igualdad de los pasos es correcta y el último paso es la respuesta", () => {
    for (const [id, g] of Object.entries(FORMA_GENERATORS)) {
      each(g, (p) => {
        for (const s of p.steps) for (const m of s.matchAll(CHAIN)) {
          const v = chainValues(m[0])!;
          for (const x of v) expect(near(x, v[0]), `${id}: ${s}`).toBe(true);
        }
        const end = p.steps[p.steps.length - 1];
        if (p.keys) expect(end, id).toBe(`= ${p.keys[p.answer]}`);
        else expect(near(num(end.slice(2)), p.answer), `${id}: ${p.steps.join(" · ")} y no ${p.answer}`).toBe(true);
        if (!Number.isInteger(p.answer)) expect(p.comma, id).toBe(true);
        if (p.op === "×") expect(p.answer).toBe(p.a * p.b);
        if (p.op === "²") expect(p.answer).toBe(p.a * p.a);
        for (const x of p.parts ?? []) expect(evaluate(x.label), x.label).toBe(x.value);
      });
    }
  });
  it("hay de sobra para un jefe de 10 sin repetir, y cada mitad alcanza para la guiada", () => {
    for (const [id, g] of Object.entries(FORMA_GENERATORS)) {
      const r = rng(3), seen = new Set<string>(), key = (p: Problem) => `${p.a}${p.op}${p.b}`;
      for (let k = 0; k < 250; k++) seen.add(key(g(r)));
      expect(seen.size, id).toBeGreaterThanOrEqual(38);
      for (const hard of [false, true]) {
        const half = new Set<string>();
        for (let k = 0; k < 100; k++) half.add(key(g(r, { hard })));
        expect(half.size, `${id} ${hard}`).toBeGreaterThanOrEqual(6);
      }
    }
  });
  it("las 8 lecciones tienen ficha, comparación y sus tres dibujos", () => {
    expect(FORMA_LESSON_IDS.length).toBe(8);
    for (const id of FORMA_LESSON_IDS) {
      const l = LESSONS.find((x) => x.id === id)!;
      expect(FORMA_GENERATORS[l.techniqueId], id).toBeDefined();
      expect(META[id], id).toBeDefined();
      expect(COMPARE[id], id).toBeDefined();
      for (const k of ["hook", "why", "rule"]) expect(FORMA_VISUALS[`${id}-${k}`], `${id}-${k}`).toBeDefined();
    }
    expect(Object.keys(FORMA_VISUALS).length).toBe(24);
    expect(FORMA_KEYED).toEqual(["divi"]);
  });
});

/** "1.234 × 50" */
const evaluate = (s: string) => s.split(" × ").map(num).reduce((x, y) => x * y, 1);

describe("factorizar", () => {
  it("parte en dos números de una cifra y elige el orden con menos reservas", () => {
    for (const f of FACTORS) {
      const pairs = [2, 3, 4, 5, 6, 7, 8, 9].filter((x) => f % x === 0 && f / x >= 2 && f / x <= 9);
      expect(pairs.length, String(f)).toBeGreaterThan(0);
      for (let a = 11; a < 500; a++) {
        const [x, y] = factorOrder(a, f);
        expect(x * y).toBe(f);
        expect(Math.min(...pairs.map((p) => carries(a * p, f / p)))).toBe(carries(a * x, y));
      }
    }
    expect([factorOrder(43, 21), factorOrder(37, 24), factorOrder(225, 28)]).toEqual([[7, 3], [6, 4], [4, 7]]);
    expect(factoresSteps(43, 21)).toEqual(["21 = 7 × 3", "43 × 7 = 301", "301 × 3 = 903", "= 903"]);
    expect([37 * 6, 222 * 4, 37 * 24, 225 * 4, 900 * 7, 225 * 28]).toEqual([222, 888, 888, 900, 6300, 6300]);
    each(factores, (p) => expect(isFactors(p.a, p.b)).toBe(true));
  });
});

describe("base 50, 200, 300, 500 o 1.000", () => {
  it("los dos del mismo lado: (a + b − base) × base + lo que sobra por lo que sobra", () => {
    each(base50, (p, hard) => {
      const z = baseOf(p.a, p.b)!;
      expect(hard ? BASES.slice(1) : [50]).toContain(z);
      expect((p.a + p.b - z) * z + (p.a - z) * (p.b - z)).toBe(p.a * p.b);
    });
    expect([baseOf(48, 53), baseOf(48, 47), baseOf(996, 993), baseOf(61, 68), baseOf(50, 48)]).toEqual([null, 50, 1000, null, null]);
    expect(base50Steps(48, 47)).toEqual(["faltan 2 y 3 para 50", "48 − 3 = 45", "45 × 50 = 2.250", "2 × 3 = 6", "2.250 + 6", "= 2.256"]);
    expect(base50Steps(1004, 1007)[1]).toBe("1.004 + 7 = 1.011");
    expect([204 * 207, 211 * 200, 996 * 993, 50 * 45]).toEqual([42228, 42200, 989028, 2250]);
  });
});

describe("mismas decenas", () => {
  it("(a + unidades) × decena + unidades × unidades", () => {
    each(misma, (p, hard) => {
      expect(isMisma(p.a, p.b)).toBe(true);
      const t = p.a - (p.a % 10);
      expect((p.a + (p.b % 10)) * t + (p.a % 10) * (p.b % 10)).toBe(p.answer);
      expect(t >= 60).toBe(hard);
    });
    expect(mismaSteps(61, 68)).toEqual(["61 + 8 = 69", "69 × 60 = 4.140", "1 × 8 = 8", "4.140 + 8", "= 4.148"]);
    expect([17 * 14, 21 * 10 + 28, 43 * 47, 50 * 40 + 21]).toEqual([238, 238, 2021, 2021]);
    expect([isMisma(61, 61), isMisma(60, 68), isMisma(61, 78), isMisma(6, 8)]).toEqual([false, false, false, false]);
  });
});

describe("cuadrados cerca de 50 y de 100", () => {
  it("las dos mitades pegadas dan el cuadrado, en todos los números de la lección", () => {
    const glue = (s: string, len: number) => { const [l, r] = s.split(" | ").map((x) => x.replace(/\./g, "")); expect(r.length).toBe(len); return Number(l + r); };
    for (const n of CUA50_ALL) expect(glue(cua50Steps(n)[3], half(n) === 50 ? 2 : 3), String(n)).toBe(n * n);
    for (const n of CUA100_ALL) {
      const s = cua100Steps(n)[3];
      if (s.includes("|")) expect(glue(s, whole(n) === 100 ? 2 : 3), String(n)).toBe(n * n);
      else expect(s.split(" + ").map(num).reduce((x, y) => x + y, 0), String(n)).toBe(n * n);
    }
    each(cua50, (p) => expect(CUA50_ALL).toContain(p.a));
    each(cua100, (p) => expect(CUA100_ALL).toContain(p.a));
    expect(cua50Steps(53)).toEqual(["53 = 50 + 3", "25 + 3 = 28", "3 × 3 = 09", "28 | 09", "= 2.809"]);
    expect(cua100Steps(97)).toEqual(["faltan 3 para 100", "97 − 3 = 94", "3 × 3 = 09", "94 | 09", "= 9.409"]);
    expect(cua100Steps(112)).toEqual(["sobran 12 sobre 100", "112 + 12 = 124", "12 × 12 = 144", "12.400 + 144", "= 12.544"]);
    expect(cua100Steps(101)[0]).toBe("sobra 1 sobre 100");
    expect([47 ** 2, 512 ** 2, 1007 ** 2, 2500 + 150 + 150 + 9]).toEqual([2209, 262144, 1014049, 2809]);
  });
});

describe("raíz de un cuadrado perfecto", () => {
  it("la decena, los dos finales y la comparación llevan a la raíz, de 21 a 199", () => {
    for (let r = 21; r < 200; r++) {
      if (r % 10 === 0) continue;
      const n = r * r, t = Math.floor(r / 10), front = Math.floor(n / 100), ends = ROOT_ENDS[n % 10];
      expect(t * t <= front && front < (t + 1) ** 2, String(r)).toBe(true);
      expect(ends).toContain(r % 10);
      if (ends.length === 2) expect(10 * t + ends[front < t * (t + 1) ? 0 : 1], String(r)).toBe(r);
    }
    each(raiz2, (p, hard) => { expect(p.answer ** 2).toBe(p.a); expect(String(p.answer).length).toBe(hard ? 3 : 2); });
    expect(raiz2Steps(5329)).toEqual(["7 × 7 = 49, y 8 × 8 se pasa: parte con 7", "termina en 9: 73 o 77", "7 × 8 = 56, y 53 es menos: el menor", "= 73"]);
    expect([73 ** 2, 77 ** 2, 75 ** 2, 123 ** 2, 12 * 12, 12 * 13]).toEqual([5329, 5929, 5625, 15129, 144, 156]);
    for (const [e, rs] of Object.entries(ROOT_ENDS)) for (let d = 1; d < 10; d++) expect((d * d) % 10 === Number(e)).toBe(rs.includes(d));
  });
});

describe("divisibilidad", () => {
  it("cada regla acierta siempre, y una sola de las tres opciones divide justo", () => {
    for (let n = 100; n < 10000; n++) for (const d of [3, 4, 6, 7, 8, 9, 11]) {
      if (d === 7 && n > 999) continue;
      const s = diviLine(n, d), ok = !/ no /.test(s) && !/, no$/.test(s);
      if (ok !== (n % d === 0)) expect.fail(`${n} por ${d}: ${s}`);
      const m = /= (\d+), (?:no )?está en la tabla/.exec(s);
      if (m && (Number(m[1]) % d === 0) !== (n % d === 0)) expect.fail(`${n} por ${d}: ${s}`);
    }
    const at = [0, 0, 0];
    each(divi, (p) => {
      const ds = p.keys!.map(Number);
      expect(ds.length).toBe(3);
      expect(ds.map((d) => p.a % d === 0)).toEqual([0, 1, 2].map((k) => k === p.answer));
      if (ds.includes(7)) expect(p.a).toBeLessThan(1000);
      at[p.answer]++;
    });
    for (const x of at) expect(x).toBeGreaterThan(N * 0.3); // la posición no delata
    expect(diviSteps(711, [4, 8, 9])).toEqual(["por 4: termina en 11, no se parte en 4", "por 8: termina en 711, no se parte en 8", "por 9: 7 + 1 + 1 = 9, está en la tabla del 9", "= 9"]);
    expect([711 / 9, 7 * 99 + 7, 9 + 1, 1848 / 11, 18 + 48, 371 / 7, 2 * 3 + 71]).toEqual([79, 700, 10, 168, 66, 53, 77]);
    // los ejemplos de la tabla de reglas
    expect([1316 / 4, 5120 / 8, 714 / 6, 7 + 1 + 4]).toEqual([329, 640, 119, 12]);
  });
});

describe("séptimos", () => {
  it("la rueda da las seis cifras de cada séptimo, y los restos dan la vuelta", () => {
    for (let k = 1; k <= 6; k++) expect(seventh(k)).toBe(String((k * 999999) / 7).padStart(6, "0"));
    expect(SORTED.join("")).toBe("124578");
    const rests: number[] = [];
    for (let r = 1, i = 0; i < 6; i++) { rests.push(r); expect(String(Math.floor((10 * r) / 7))).toBe(WHEEL[i]); r = (10 * r) % 7; }
    expect(rests).toEqual([1, 3, 2, 6, 4, 5]);
    each(septimos, (p, hard) => {
      expect(withinTol(p.answer, hard ? p.a / 7 : (100 * p.a) / 7, { abs: 0.0051 })).toBe(true);
      // cortar en vez de redondear también se acepta
      expect(withinTol(Math.floor((hard ? p.a / 7 : (100 * p.a) / 7) * 100) / 100, p.answer, p.tol)).toBe(true);
    });
    expect(septSteps(3)).toEqual(["en orden: 1, 2, 4, 5, 7, 8. La 3.ª es 4", "la rueda 142857 desde el 4: 0,428571…", "= 42,86%"]);
    expect(sept7Steps(23)).toEqual(["3 × 7 = 21, sobran 2", "2/7 parte con 2: 0,2857…", "= 3,29"]);
    expect(seventh(5)).toBe("714285");
  });
});
