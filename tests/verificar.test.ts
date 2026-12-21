import { describe, expect, it } from "vitest";
import {
  FAR, PASS, VERIFICAR_GENERATORS, VERIFICAR_LESSONS, alternate, cast11, cast9, digitsOf, escondido, escondidoSteps, filtro, filtroSteps, hiddenProblem,
  hideable, line11, line9, missing, nueve, nueveSteps, once, onceSteps, oneFigure, randomFactors, swapped, validFactor, withHole,
} from "../src/core/verificar";
import { GENERATORS } from "../src/core/generators";
import { HIDDEN_SHOW, showGoal, showMeta, showUnit } from "../src/core/shows";
import { rng } from "../src/core/session";
import { VERIFICAR_LESSON_IDS } from "../src/content/lessons";
import { VZ } from "../src/content/lessons/visualsVerificar";
import { num } from "./expr";

/** Evalúa sumas, restas y × de una cifra o dos, con resultado que puede ser negativo: "2 − 4 = −2 → 9". */
const calc = (s: string) => {
  const t = s.trim().split(" ");
  let v = Number(t[0]);
  for (let k = 1; k < t.length; k += 2) { const x = Number(t[k + 1]); v = t[k] === "+" ? v + x : t[k] === "−" ? v - x : v * x; }
  return v;
};
const signed = (s: string) => Number(s.replace("−", "-"));
/** Cada "cuenta = total → resto" de un paso cuadra con el módulo. */
function checkLine(line: string, mod: number) {
  const total = line.match(/^([\d.]+): suman (\d+)(?: → (\d))?$/);
  if (total) {
    const s = digitsOf(num(total[1])).reduce((x, y) => x + y, 0);
    expect(s, line).toBe(Number(total[2]));
    expect(s % 9, line).toBe(Number(total[3] ?? total[2]));
    return true;
  }
  const m = line.replace(/^[^:]*: |^se ven /, "").match(/^([\d +−×]+?) = (−?\d+)(?: → (\d+))?$/);
  if (!m) return false;
  expect(calc(m[1]), line).toBe(signed(m[2]));
  if (m[3]) expect((((signed(m[2]) % mod) + mod) % mod), line).toBe(Number(m[3]));
  else { expect(signed(m[2]), line).toBeGreaterThanOrEqual(0); expect(signed(m[2]), line).toBeLessThan(mod); }
  return true;
}

describe("descartar alternativas", () => {
  it("4 alternativas distintas: dos caen solo por tamaño, una solo por la última cifra y queda la correcta", () => {
    for (const hard of [false, true]) {
      const r = rng(hard ? 3 : 4);
      const pos = [0, 0, 0, 0];
      for (let i = 0; i < 1500; i++) {
        const p = filtro(r, { hard }), c = p.a * p.b;
        const o = p.keys!.map(num);
        expect(new Set(o).size).toBe(4);
        expect(o[p.answer]).toBe(c);
        pos[p.answer]++;
        const far = o.filter((x) => Math.abs(x / c - 1) > FAR), end = o.filter((x) => x % 10 !== c % 10);
        expect(far).toHaveLength(2);
        expect(end).toHaveLength(1);
        far.forEach((x) => expect(x % 10).toBe(c % 10));
        // la estimación separa: las lejanas quedan claramente más lejos que la correcta
        const est = oneFigure(p.a) * oneFigure(p.b);
        expect(Math.abs(est / c - 1)).toBeLessThanOrEqual(0.12);
        far.forEach((x) => expect(Math.abs(x / est - 1), `${p.a}×${p.b} ${x}`).toBeGreaterThan(0.25));
        expect(p.steps[4]).toBe(`= ${p.keys![p.answer]}`);
        expect(num(p.steps[0].match(/= ([\d.]+)$/)![1])).toBe(est);
        expect(p.steps[1].match(/\d[\d.]*/g)!.map(num).sort()).toEqual([...far].sort());
        expect(p.steps[3].match(/\d[\d.]*/g)!.map(num)).toEqual(end);
      }
      pos.forEach((n) => expect(n).toBeGreaterThan(280)); // la posición no delata
    }
  });
  it("los ejemplos de la lección", () => {
    expect(filtroSteps(387, 42, [16258, 1624, 16254, 162544])).toEqual(["400 × 40 = 16.000", "por tamaño, fuera 1.624 y 162.544", "7 × 2 = 14: termina en 4", "por la última cifra, fuera 16.258", "= 16.254"]);
    const z = VZ.pick, w = VZ.close;
    expect([z.a * z.b, w.a * w.b, oneFigure(z.a) * oneFigure(z.b), oneFigure(w.a) * oneFigure(w.b)]).toEqual([z.c, w.c, z.est, w.est]);
    expect([...z.size, ...w.size].every((x, k) => Math.abs(x / (k < 2 ? z.c : w.c) - 1) > FAR && x % 10 === 4)).toBe(true);
    for (const [a, b, v] of VZ.split.rows) expect(a * b).toBe(v);
    expect(VZ.split.rows.reduce((s, r) => s + r[2], 0)).toBe(VZ.split.total);
  });
});

describe("pruebas del 9 y del 11", () => {
  it("suma de cifras y suma alternada dejan el resto de dividir por 9 y por 11", () => {
    const r = rng(8);
    for (let i = 0; i < 4000; i++) {
      const n = 10 + Math.floor(r() * 999990);
      expect(digitsOf(n).reduce((s, x) => s + x, 0) % 9).toBe(cast9(n));
      expect(((alternate(n) % 11) + 11) % 11).toBe(cast11(n));
      expect(checkLine(line9(n), 9), line9(n)).toBe(true);
      expect(checkLine(line11(n), 11), line11(n)).toBe(true);
    }
  });
  it("el veredicto es el de la cuenta: pasa si y solo si el resultado propuesto es el correcto", () => {
    for (const [g, mod, stepsOf] of [[nueve, 9, nueveSteps], [once, 11, onceSteps]] as const) {
      const r = rng(mod);
      let pass = 0, n = 0, moved = 0;
      for (let i = 0; i < 3000; i++) {
        const p = g(r, { hard: true });
        const claim = num(p.display!.parts[p.display!.parts.length - 1] as string);
        expect(p.keys).toEqual([...PASS]);
        expect(p.answer === 0, `${p.a} × ${p.b} = ${claim}`).toBe(claim === p.a * p.b);
        expect(claim % mod === (p.a * p.b) % mod).toBe(p.answer === 0);
        expect(String(claim).length).toBe(String(p.a * p.b).length);
        expect(p.steps).toEqual(stepsOf(p.a, p.b, claim));
        expect(p.steps[5]).toBe(`= ${PASS[p.answer].toLowerCase()}`);
        p.steps.slice(0, 4).forEach((s) => expect(checkLine(s, mod), s).toBe(true));
        n++; pass += p.answer === 0 ? 1 : 0;
        if (p.answer && cast9(claim) === cast9(p.a * p.b)) moved++; // lo que la del 9 no ve
      }
      expect(pass / n).toBeGreaterThan(0.45);
      expect(pass / n).toBeLessThan(0.55);
      if (mod === 9) expect(moved).toBe(0); else expect(moved).toBeGreaterThan(n * 0.25);
    }
  });
  it("cifras cambiadas de lugar: la del 9 no las ve nunca, la del 11 siempre", () => {
    const r = rng(2);
    for (let i = 0; i < 3000; i++) {
      const c = 100 + Math.floor(r() * 900000), s = swapped(c, r);
      if (s === null) continue;
      expect(s).not.toBe(c);
      expect(cast9(s)).toBe(cast9(c));
      expect(cast11(s)).not.toBe(cast11(c));
    }
  });
  it("lo que deja un número solo", () => {
    for (const [g, mod] of [[nueve, 9], [once, 11]] as const) {
      const r = rng(mod);
      for (let i = 0; i < 500; i++) { const p = g(r, { hard: false }); expect(p.answer).toBe(p.a % mod); expect(checkLine(p.steps[0], mod)).toBe(true); expect(p.steps[1]).toBe(`= ${p.answer}`); }
    }
  });
  it("los ejemplos de las lecciones y los visuales", () => {
    const n = VZ.nine, e = VZ.eleven;
    expect([n.a * n.b, cast9(n.good), cast9(n.bad), cast9(n.swap), cast9(n.a), cast9(n.b)]).toEqual([n.good, n.need, n.got, n.need, 2, 6]);
    expect(nueveSteps(263, 546, 148598)).toEqual(["263: 2 + 6 + 3 = 11 → 2", "546: 5 + 4 + 6 = 15 → 6", "2 × 6 = 12 → 3", "148.598: suman 35 → 8", "3 y 8: no calza", "= no pasa"]);
    expect([e.a * e.b, cast11(e.a), cast11(e.b), cast11(e.good), cast11(e.bad)]).toEqual([e.good, e.ra, e.rb, e.need, e.badGot]);
    expect([digitsOf(1596), digitsOf(1569)].map((d) => d.reduce((s, x) => s + x, 0))).toEqual([21, 21]);
    expect(onceSteps(42, 38, 1569)).toEqual(["42: 2 − 4 = −2 → 9", "38: 8 − 3 = 5", "9 × 5 = 45 → 1", "1.569: 9 − 6 + 5 − 1 = 7", "1 y 7: no calza", "= no pasa"]);
    expect([200 - 2 * 99, 60 - 6 * 9, 100 - 9 * 11, 11 * 91 - 1000, 263 - 2 - 6 - 3 + 11]).toEqual([2, 6, 1, 1, 263]);
    expect([263 * 500, 263 * 46, 131500 + 12098]).toEqual([131500, 12098, 143598]);
    // juntas dejan pasar 1 error de cada 99: los múltiplos de 99
    let slip = 0;
    for (let d = 1; d <= 9900; d++) if (d % 9 === 0 && d % 11 === 0) slip++;
    expect(slip / 9900).toBeCloseTo(1 / 99, 9);
  });
});

describe("el dígito escondido", () => {
  it("para todo producto de 2 × 2 cifras y toda cifra tapada distinta de 0, el método da la cifra", () => {
    for (let a = 10; a <= 99; a++) for (let b = a; b <= 99; b++) {
      const c = a * b, d = digitsOf(c);
      for (const k of hideable(c)) {
        const seen = d.reduce((s, x, i) => (i === k ? s : s + x), 0) % 9;
        expect(missing(c % 9, seen), `${a}×${b} ${k}`).toBe(d[k]);
        const s = escondidoSteps(a, b, k);
        expect(s[s.length - 1]).toBe(`= ${d[k]}`);
      }
    }
  });
  it("el generador nunca tapa un 0, muestra un solo hueco y no cambia las otras cifras", () => {
    const r = rng(6);
    for (let i = 0; i < 1500; i++) {
      const p = escondido(r), c = p.a * p.b;
      const shown = p.display!.parts[p.display!.parts.length - 1] as string;
      expect(p.answer).toBeGreaterThan(0);
      expect(shown.split("?")).toHaveLength(2);
      expect(num(shown.replace("?", String(p.answer)))).toBe(c);
      expect(p.steps[5]).toBe(`= ${p.answer}`);
      p.steps.slice(0, 4).forEach((s) => expect(checkLine(s, 9), s).toBe(true));
      const over = p.steps[4].match(/: (\d) \+ 9 − (\d) = (\d)$/);
      if (over) expect(Number(over[1]) + 9 - Number(over[2])).toBe(Number(over[3]));
    }
  });
  it("los ejemplos de la lección", () => {
    for (const z of [VZ.hole, VZ.over, VZ.full]) { expect(z.a * z.b).toBe(z.c); expect(hiddenProblem(z.a, z.b, z.k).answer).toBe(z.x); }
    expect(withHole(143598, 2)).toBe("14?.598");
    expect([withHole(2784, 1), withHole(3901, 1)]).toEqual(["2.?84", "3.?01"]);
    expect(escondidoSteps(29, 96, 1).slice(3)).toEqual(["se ven 2 + 8 + 4 = 14 → 5", "te pasaste: 3 + 9 − 5 = 7", "= 7"]);
    expect(escondidoSteps(47, 83, 1).slice(3)).toEqual(["se ven 3 + 0 + 1 = 4", "no falta nada: es un 9", "= 9"]);
    expect(escondidoSteps(263, 546, 2).slice(3)).toEqual(["se ven 1 + 4 + 5 + 9 + 8 = 27 → 0", "de 0 a 3 faltan 3", "= 3"]);
  });
  it("el show: factores de 3 cifras, meta y nombre", () => {
    const r = rng(1);
    for (let i = 0; i < 300; i++) { const f = randomFactors(r); f.forEach((n) => { expect(validFactor(n)).toBe(true); expect(n % 10).not.toBe(0); }); expect(hideable(f[0] * f[1]).length).toBeGreaterThan(0); }
    expect([showGoal("escondido"), showMeta("escondido"), showUnit("escondido")]).toEqual([10000, HIDDEN_SHOW, "dígito"]);
    expect(GENERATORS[HIDDEN_SHOW.techniqueId]).toBe(escondido);
  });
  it("las 4 lecciones quedan fuera de De oído y Bajo presión", () => {
    expect(VERIFICAR_LESSONS).toEqual(VERIFICAR_LESSON_IDS);
    expect(Object.keys(VERIFICAR_GENERATORS)).toHaveLength(4);
  });
});
