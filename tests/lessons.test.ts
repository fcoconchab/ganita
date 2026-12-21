import { describe, expect, it } from "vitest";
import catalog from "../src/content/techniques.json";
import { LESSONS } from "../src/content/lessons";
import { VISUALS } from "../src/content/lessons/visuals";
import { GENERATORS } from "../src/core/generators";
import { rng } from "../src/core/session";
import { CHAIN, chainValues } from "./expr";

const texts = (l: (typeof LESSONS)[number]) => [l.title, l.subtitle, ...l.steps.flatMap((s) => [s.title, s.body])];

describe("lecciones", () => {
  it("tienen los 6 pasos en orden, generador, técnica del catálogo y visuales", () => {
    const ids = new Set(catalog.techniques.map((t) => t.id));
    for (const l of LESSONS) {
      expect(l.steps.map((s) => s.type)).toEqual(["hook", "why", "rule", "guided", "practice", "boss"]);
      expect(ids.has(l.techniqueId), l.techniqueId).toBe(true);
      expect(GENERATORS[l.techniqueId], l.techniqueId).toBeDefined();
      for (const s of l.steps) if ("visual" in s) expect(VISUALS[s.visual], s.visual).toBeDefined();
      const g = l.steps[3];
      if (g.type === "guided" && g.hard) expect(g.hard.length).toBe(g.count);
    }
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  });

  it("cada igualdad escrita en los textos es correcta", () => {
    let checked = 0;
    for (const l of LESSONS) {
      for (const t of texts(l)) {
        for (const m of t.matchAll(CHAIN)) {
          const vals = chainValues(m[0])!;
          for (const v of vals) expect(v, `${l.id}: ${m[0]}`).toBe(vals[0]);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(7); // evita que el patrón deje de encontrar igualdades
  });

  it("las afirmaciones en palabras también cuadran", () => {
    // ×5, ×25, ×125
    expect([48 / 4, 48 * 25, 48 * 5, 48 * 125]).toEqual([12, 1200, 240, 6000]);
    expect([100 / 4, 10 / 2, 1000 / 8]).toEqual([25, 5, 125]);
    expect([37 % 4 !== 0, 3700 / 2, 1850 / 2, 37 * 25]).toEqual([true, 1850, 925, 925]);
    // ×9, ×99
    expect([73 - 1, 100 - 73, 73 * 99, 7300 - 73]).toEqual([72, 27, 7227, 7227]);
    expect(7227 - 7200).toBe(27);
    expect([95 * 99, 95 - 1, 100 - 95]).toEqual([9405, 94, 5]);
    // cuadrados terminados en 5
    expect([6 * 7, 65 ** 2, 60 * 60 + 2 * 60 * 5 + 25, 60 * 70]).toEqual([42, 4225, 4225, 4200]);
    expect([11 * 12, 115 ** 2, 19 * 20, 195 ** 2]).toEqual([132, 13225, 380, 38025]);
  });

  it("métodos generales: lo que dicen las palabras y los visuales", () => {
    // compensación: 386 está a 14 de 400; la recta va de 543 a 943 y vuelve a 929
    expect([400 - 386, 543 + 400, 943 - 14, 543 + 386]).toEqual([14, 943, 929, 929]);
    expect([783 - 300, 483 - 9, 783 - 309, 483 + 3, 783 - 297]).toEqual([483, 474, 474, 486, 486]);
    // en la recta ampliada (915 a 960 → x 207,5 a 320), 943 y 929 quedan donde se dibujan
    const zoom = (v: number) => 207.5 + (v - 915) * 2.5;
    expect([zoom(943), zoom(929)]).toEqual([277.5, 242.5]);
    // complemento: columnas 9 9 10 y 9 9 9
    expect([9 - 3, 9 - 8, 10 - 4, 1000 - 384]).toEqual([6, 1, 6, 616]);
    expect([999 - 384, 615 + 1, 999 + 1]).toEqual([615, 616, 1000]);
    expect([9 - 4, 10 - 7, 1000 - 470]).toEqual([5, 3, 530]);
    expect([9 - 3, 9 - 7, 10 - 4, 10000 - 3740]).toEqual([6, 2, 6, 6260]);
    // distributiva: 86 × 7 y el rectángulo a escala de 64 × 42
    expect([80 * 7, 6 * 7, 560 + 42, 86 * 7]).toEqual([560, 42, 602, 602]);
    expect([64 * 40, 64 * 2, 2560 + 128, 64 * 42, 64 * 4]).toEqual([2560, 128, 2688, 2688, 256]);
    expect(Math.abs(560 - 600)).toBeLessThan(50); // "unos 600"
  });

  it("base de casos: lo que dicen las palabras y los visuales", () => {
    // división: 17 centenas, 59 decenas, 54 unidades
    expect([Math.floor(17 / 6), 17 % 6, 5 * 10 + 9, Math.floor(59 / 6), 59 % 6, 5 * 10 + 4, 54 / 6, 1794 / 6]).toEqual([2, 5, 59, 9, 5, 54, 9, 299]);
    expect([7 * 8, 784 / 7, 112 / 8, 784 / 56]).toEqual([56, 112, 14, 14]);
    // fracción ↔ %: mitades de 100, octavos, anclas redondeadas a un decimal
    expect([100 / 2, 50 / 2, 25 / 2, 100 / 8, 3 * 12.5]).toEqual([50, 25, 12.5, 12.5, 37.5]);
    const r1 = (x: number) => Math.round(x * 10) / 10;
    expect([2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((d) => r1(100 / d))).toEqual([50, 33.3, 25, 20, 16.7, 14.3, 12.5, 11.1, 10, 8.3]);
    expect([(7 * 4) / 100, r1(200 / 3)]).toEqual([0.28, 66.7]);
    // bloques: 84 en 10 bloques de 8,4
    const near = (xs: number[], ys: number[]) => xs.forEach((x, k) => expect(x).toBeCloseTo(ys[k], 9));
    near([84 / 10, 8.4 / 2, 8.4 + 4.2, 0.15 * 84], [8.4, 4.2, 12.6, 12.6]);
    near([150 / 10, 150 / 100, 3 * 15, 4 * 1.5, 45 + 6, 0.34 * 150], [15, 1.5, 45, 6, 51, 51]);
    // variación: marcas de 10% sobre 80; la trampa de la base
    expect([92 - 80, 80 / 10, 12 / 8, 12 / 80, 80 - 68]).toEqual([12, 8, 1.5, 0.15, 12]);
    expect(Math.round((12 / 92) * 100)).toBe(13);
    expect(Math.round(80 * 1.15 * 0.85 * 100) / 100).not.toBe(80);
    // magnitudes: números y nombres por separado
    expect([Math.round(3.2 * 4.5 * 10) / 10, 3.2e6 * 4500, 14.4e9 / 1e6]).toEqual([14.4, 1.44e10, 14400]);
    expect([18000 / 3.6, 18000e6 / 3.6e6, 2.5e9 / 1e6, 1e12 / 1e6]).toEqual([5000, 5000, 2500, 1e6]);
  });

  it("textos en español de Chile: sin guiones largos y miles con punto", () => {
    for (const l of LESSONS) {
      for (const t of texts(l)) {
        expect(t, t).not.toMatch(/—/);
        // miles con punto; los años (1900 a 2099) van sin punto
        for (const m of t.matchAll(/(?<![\d,.])\d{4,}(?![\d,])/g)) {
          const n = Number(m[0]);
          expect(m[0].length === 4 && n >= 1900 && n <= 2099, `${m[0]} en: ${t}`).toBe(true);
        }
      }
    }
  });

  it("cada paso con problemas tiene suficientes problemas distintos", () => {
    for (const l of LESSONS) {
      const g = GENERATORS[l.techniqueId];
      const r = rng(5);
      const seen = new Set<string>();
      for (let i = 0; i < 400; i++) { const p = g(r); seen.add(`${p.a}${p.op}${p.b}`); }
      const max = Math.max(...l.steps.map((s) => ("count" in s ? s.count : 0)));
      expect(seen.size, l.id).toBeGreaterThanOrEqual(max + 5);
    }
  });
});
