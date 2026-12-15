import { describe, expect, it } from "vitest";
import catalog from "../src/content/techniques.json";

// Técnicas agregadas para el hito 3b (Casos y matemática financiera).
// Cada ejemplo del catálogo se recalcula acá.
const NUEVAS = [
  "fin.variacion-porcentual",
  "fin.puntos-porcentuales-vs-porcentaje",
  "fin.promedio-ponderado-por-mezcla",
  "fin.punto-de-equilibrio",
  "fin.payback",
  "fin.cagr-por-multiplo",
  "est.control-del-error",
];

const cagr = (m: number, n: number) => (Math.pow(m, 1 / n) - 1) * 100;
const r2 = (x: number) => Math.round(x * 100) / 100;

describe("catálogo: técnicas de casos y finanzas", () => {
  it("existen, sin guiones largos y con ids únicos", () => {
    const ids = catalog.techniques.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of NUEVAS) {
      const t = catalog.techniques.find((x) => x.id === id);
      expect(t, id).toBeDefined();
      expect(`${t!.name} ${t!.summary} ${t!.example}`).not.toContain("—");
    }
  });

  it("variación porcentual y puntos porcentuales", () => {
    expect((92 - 80) / 80).toBeCloseTo(0.15);
    expect((68 - 80) / 80).toBeCloseTo(-0.15);
    expect(25 - 20).toBe(5);
    expect((25 - 20) / 20).toBeCloseTo(0.25);
  });

  it("promedio ponderado por mezcla", () => {
    expect(0.7 * 30 + 0.3 * 10).toBeCloseTo(24);
    expect(10 + 0.7 * 20).toBeCloseTo(24);
  });

  it("punto de equilibrio y payback", () => {
    const fijos = 12_000_000;
    const unidades = fijos / (5000 - 3000);
    expect(unidades).toBe(6000);
    expect(unidades * 5000).toBe(30_000_000);
    expect(fijos / 0.4).toBeCloseTo(30_000_000);
    expect(500 / 80).toBe(6.25);
    expect(0.25 * 12).toBe(3); // 0,25 años = 3 meses
  });

  it("CAGR por múltiplo: la regla y el valor real del ejemplo", () => {
    expect(72 / 5).toBeCloseTo(14.4);
    expect(r2(cagr(2, 5))).toBe(14.87);
    expect(114 / 10).toBeCloseTo(11.4);
    expect(r2(cagr(3, 10))).toBe(11.61);
    // 42 es el equivalente de 72 para 1,5 veces: 72 × ln 1,5 / ln 2 ≈ 42,1
    expect(Math.round((72 * Math.log(1.5)) / Math.log(2))).toBe(42);
    // "Subestima sobre 10%": con 5 años la regla queda bajo el real
    expect(72 / 5).toBeLessThan(cagr(2, 5));
  });

  it("control del error al redondear", () => {
    const subida = (50 / 48 - 1) * 100;
    const bajada = (1 - 200 / 205) * 100;
    expect(subida.toFixed(1)).toBe("4.2");
    expect(bajada.toFixed(1)).toBe("2.4");
    expect((4.2 - 2.4).toFixed(1)).toBe("1.8");
    expect(10000 - 180).toBe(9820);
    expect(48 * 205).toBe(9840);
  });
});
