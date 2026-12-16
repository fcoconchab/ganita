import { describe, expect, it } from "vitest";
import catalog from "../src/content/techniques.json";
import doc from "../docs/CASOS.md?raw";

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
  "mag.anualizar",
  "fin.ltv-cac",
  "fin.factores-de-descuento-ancla",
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
    // y más en plazos cortos: ×2 en 3 años, ×3 en 3 años
    expect(72 / 3).toBe(24);
    expect(cagr(2, 3).toFixed(1)).toBe("26.0");
    expect(114 / 3).toBe(38);
    expect(cagr(3, 3).toFixed(1)).toBe("44.2");
  });

  it("control del error al redondear", () => {
    const subida = (50 / 48 - 1) * 100;
    const bajada = (1 - 200 / 205) * 100;
    expect(subida.toFixed(1)).toBe("4.2");
    expect(bajada.toFixed(1)).toBe("2.4");
    expect((4.2 - 2.4).toFixed(1)).toBe("1.8");
    expect(10000 - 180).toBe(9820); // restar porcentajes: se queda corto
    expect(48 * 205).toBe(9840);
    // dividir por el factor neto da el exacto
    const factor = (50 / 48) * (200 / 205);
    expect(factor.toFixed(4)).toBe("1.0163");
    expect(Math.round(10000 / factor)).toBe(9840);
    // o restar e y sumar e²
    const e = factor - 1;
    expect(Math.round(10000 * (1 - e + e * e))).toBe(9840);
  });

  it("anualizar", () => {
    expect(2500 * 52).toBe(2500 * 50 + 2500 * 2);
    expect(2500 * 52).toBe(130_000);
    expect(35 * 400 - 35 * 35).toBe(35 * 365);
    expect(35 * 365).toBe(12_775);
  });

  it("LTV y LTV/CAC", () => {
    const margenMensual = 20_000 * 0.6;
    expect(margenMensual).toBe(12_000);
    expect(margenMensual / 0.04).toBeCloseTo(300_000);
    expect(300_000 / 100_000).toBe(3);
  });

  it("factores de descuento ancla", () => {
    expect(r2(1.1 ** 5)).toBe(1.61);
    expect(r2(1.1 ** 10)).toBe(2.59);
    expect(r2(1.05 ** 10)).toBe(1.63);
    expect(Math.round(1.08 ** 9 * 10) / 10).toBe(2);
    expect(Math.round(1000 / 1.61)).toBe(621);
    expect(r2(1000 / 1.1 ** 5)).toBe(620.92);
  });

  it("docs/CASOS.md: mini caso de ejemplo y textos", () => {
    const ventasDia = 40 * 300 * 2500;
    expect(ventasDia).toBe(30_000_000);
    const anual = ventasDia * 365;
    expect(anual).toBe(10_950_000_000); // ≈ $11.000 millones
    expect(11_000 * 0.2).toBe(2_200);
    expect(2_200 / 40).toBe(55);
    // otras cifras de la tabla
    expect(816 * 25).toBe(20_400);
    expect(1794 / 6).toBe(299);
    expect(64 * 42).toBe(2688);
    expect(r2((1.01 ** 12 - 1) * 100)).toBe(12.68);
    expect(100 / (0.08 - 0.03)).toBeCloseTo(2000);
    expect(r2(((1.14 ** (1 / 3)) - 1) * 100)).toBe(4.46);
    expect(doc).not.toContain("—");
  });
});

describe("correcciones del catálogo (investigación del 16-12)", () => {
  it("reglas del 72: sobre 15% se aleja", () => {
    expect(72 / 24).toBe(3);
    expect((Math.log(2) / Math.log(1.24)).toFixed(1)).toBe("3.2");
    // entre 6% y 10% sigue precisa
    expect((Math.log(2) / Math.log(1.08)).toFixed(2)).toBe("9.01");
  });

  it("dos cifras significativas: error típico y máximo", () => {
    // error relativo de redondear a s cifras, sobre una grilla logarítmica de 1 a 10
    const rel = (x: number, s: number) => {
      const p = Math.pow(10, Math.floor(Math.log10(x)) - s + 1);
      return Math.abs(Math.round(x / p) * p - x) / x;
    };
    const N = 200_000;
    const xs = Array.from({ length: N }, (_, i) => Math.pow(10, (i + 0.5) / N));
    const rms = (s: number) => Math.sqrt(xs.reduce((a, x) => a + rel(x, s) ** 2, 0) / N);
    const max = (s: number) => xs.reduce((m, x) => Math.max(m, rel(x, s)), 0);
    expect(Math.round(rms(1) * 100)).toBe(13); // ~13% típico
    expect(Math.round(max(1) * 100)).toBe(33); // hasta 33%
    expect(Math.round(rms(2) * 1000) / 10).toBe(1.3); // ~1,3% típico
    expect(Math.round(max(2) * 100)).toBe(5); // hasta 5%
    expect(158 * 371).toBe(58618);
  });

  it("prueba del 9: no detecta un cero de más", () => {
    expect(1234 % 9).toBe(12340 % 9);
  });

  it("CASOS: 5% por 10 años", () => {
    expect(((1.05 ** 10 - 1) * 100).toFixed(2)).toBe("62.89");
  });
});
