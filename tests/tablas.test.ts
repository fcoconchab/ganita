import { describe, expect, it } from "vitest";
import catalog from "../src/content/techniques.json";
import { COMPARE, LESSON_OF_TIER, META, TREES } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { factsOfTier, strategyFor, strategyResult, tierOf } from "../src/core/facts";
import { GENERATORS, fromTwenty, teens, teensParts, teensSteps } from "../src/core/generators";
import { rng } from "../src/core/session";

const ALL: [number, number][] = [];
for (let t = 11; t <= 19; t++) for (let d = 2; d <= 9; d++) ALL.push([t, d]);

/** "70 + 28" o "140 − 7" → valor */
const evalLine = (s: string) => {
  const m = s.replace(/\./g, "").match(/^(\d+) ([+−]) (\d+)$/)!;
  return m[2] === "+" ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]);
};

describe("tablas del 11 al 19 (A2)", () => {
  it("decena + unidades y desde 20 llegan al resultado en los 72 hechos", () => {
    expect(ALL).toHaveLength(72);
    for (const [t, d] of ALL) {
      const s = teensSteps(t, d);
      expect(s[s.length - 1], `${t}×${d}`).toBe(`= ${t * d}`);
      expect(evalLine(s[2]), `${t}×${d}`).toBe(t * d);
      const [p1, p2] = teensParts(t, d);
      expect(s[0]).toBe(`${p1.label} = ${p1.value}`);
      expect(s[1]).toBe(`${p2.label} = ${p2.value}`);
      expect(fromTwenty(t) ? p1.value - p2.value : p1.value + p2.value).toBe(t * d);
    }
  });

  it("decena + unidades nunca lleva en las unidades; desde 20 pide préstamo en 64 de 72", () => {
    let borrows = 0;
    for (const [t, d] of ALL) {
      expect((10 * d) % 10).toBe(0); // el primer sumando termina en 0: las unidades se copian
      if (((20 - t) * d) % 10 !== 0) borrows++;
    }
    expect(borrows).toBe(64);
    // por eso desde 20 solo con 18 y 19: lo que falta es 2 o 1
    expect([11, 12, 13, 14, 15, 16, 17].some(fromTwenty)).toBe(false);
    expect([18, 19].every(fromTwenty)).toBe(true);
  });

  it("el generador: fácil del 11 al 17, difícil 18 y 19, y sin `hard` los 72 hechos", () => {
    const r = rng(7);
    const seen = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const p = teens(r);
      expect(p.answer).toBe(p.a * p.b);
      expect(p.a).toBeGreaterThanOrEqual(11);
      expect(p.a).toBeLessThanOrEqual(19);
      expect(p.b).toBeGreaterThanOrEqual(2);
      expect(p.b).toBeLessThanOrEqual(9);
      seen.add(`${p.a}×${p.b}`);
    }
    expect(seen.size).toBe(72);
    for (let i = 0; i < 200; i++) {
      expect(teens(r, { hard: false }).a).toBeLessThanOrEqual(17);
      expect(teens(r, { hard: true }).a).toBeGreaterThanOrEqual(18);
    }
    expect(GENERATORS["fun.tablas-del-11-al-19"]).toBe(teens);
  });

  it("el respaldo del Arsenal: desde 20 para 18 y 19, decena + unidades para el resto", () => {
    for (const f of factsOfTier("A2")) {
      const t = Math.max(f.a, f.b);
      const s = strategyFor(f.a, f.b);
      expect(s.name).toBe(t >= 18 ? "Desde 20" : "Decena + unidades");
      expect(strategyResult(s)).toBe(f.answer);
    }
    expect(strategyFor(7, 19).steps).toEqual(["19 × 7 = 20 × 7 − 1 × 7", "= 140 − 7", "= 133"]);
    expect(strategyFor(7, 18).steps).toEqual(["18 × 7 = 20 × 7 − 2 × 7", "= 140 − 14", "= 126"]);
    expect(tierOf("A2").description).toContain("desde 20");
  });

  it("la lección está en el tramo 1, primera de la ruta, y el Arsenal A2 apunta a ella", () => {
    const l = LESSONS[0];
    expect(l.id).toBe("a2");
    expect(META.a2.tramo).toBe(1);
    expect(LESSON_OF_TIER.A2).toBe("a2");
    expect(l.targetMs).toBe(tierOf("A2").targetMs);
    expect(catalog.techniques.find((t) => t.id === l.techniqueId)!.example).toContain("14×7 = 98");
    expect(TREES.mult.some((r) => r.lesson === "a2" && r.ex === "17 × 8 = 136")).toBe(true);
    expect(COMPARE.a2.answer).toBe(19 * 7);
  });

  it("lo que dicen las palabras y los visuales", () => {
    // gancho y por qué: 14 = 10 + 4, rejilla de 14 × 7 = 98 casillas, corte en la columna 10
    expect([10 + 4, 10 * 7, 4 * 7, 70 + 28, 14 * 7]).toEqual([14, 70, 28, 98, 98]);
    expect([14 * 20, 7 * 20, 10 * 20, 10 * 7 + 4 * 7]).toEqual([280, 140, 200, 98]);
    // regla: rejilla de 20 × 7 a 14 px, sobra la columna 20
    expect([20 * 14, 7 * 14, 19 * 14, 20 * 7, 1 * 7, 140 - 7, 19 * 7]).toEqual([280, 98, 266, 140, 7, 133, 133]);
    expect([20 - 18, 2 * 7, 140 - 14, 18 * 7]).toEqual([2, 14, 126, 126]);
    expect([10 * 8, 7 * 8, 80 + 56, 17 * 8]).toEqual([80, 56, 136, 136]);
    // comparación: 19 × 7 con la distributiva es 70 + 63
    expect([9 * 7, 70 + 63]).toEqual([63, 133]);
  });
});
