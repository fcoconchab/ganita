import { describe, expect, it } from "vitest";
import { fractionWords, intWords, numberWords, phraseOf, spokenText } from "../src/core/palabras";
import { GENERATORS } from "../src/core/generators";
import { LESSONS } from "../src/content/lessons";
import { VERIFICAR_LESSONS } from "../src/core/verificar";
import { DIARIAS_KEYED } from "../src/core/diarias";
import { FORMA_KEYED } from "../src/core/forma";
import { MAGICO_LESSONS } from "../src/core/magico";
import { FACTS } from "../src/core/facts";
import { rng } from "../src/core/session";

/** Lee de vuelta un entero escrito por intWords (para probar todo el rango sin una tabla a mano). */
function parseWords(s: string): number {
  const SMALL: Record<string, number> = {
    cero: 0, uno: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
    trece: 13, catorce: 14, quince: 15, "dieciséis": 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, "veintiún": 21,
    "veintidós": 22, "veintitrés": 23, veinticuatro: 24, veinticinco: 25, "veintiséis": 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
    treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200,
    trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900,
  };
  let total = 0, group = 0, small = 0;
  for (const w of s.split(" ")) {
    if (w === "y") continue;
    if (w in SMALL) small += SMALL[w];
    else if (w === "mil") { group += (small || 1) * 1000; small = 0; }
    else if (w === "millón" || w === "millones") { total += (group + small) * 1e6; group = 0; small = 0; }
    else if (w === "billón" || w === "billones") { total += (group + small) * 1e12; group = 0; small = 0; }
    else throw new Error(`palabra desconocida: ${w}`);
  }
  return total + group + small;
}

describe("números en palabras", () => {
  it("casos de español de Chile", () => {
    expect(intWords(0)).toBe("cero");
    expect(intWords(16)).toBe("dieciséis");
    expect(intWords(21)).toBe("veintiuno");
    expect(intWords(100)).toBe("cien");
    expect(intWords(101)).toBe("ciento uno");
    expect(intWords(1000)).toBe("mil");
    expect(intWords(21000)).toBe("veintiún mil");
    expect(intWords(101000)).toBe("ciento un mil");
    expect(intWords(1_000_000)).toBe("un millón");
    expect(intWords(4_380_000)).toBe("cuatro millones trescientos ochenta mil");
    expect(intWords(61_066_078)).toBe("sesenta y un millones sesenta y seis mil setenta y ocho");
    expect(intWords(1e9)).toBe("mil millones");
    expect(intWords(2.5e9)).toBe("dos mil quinientos millones");
    expect(intWords(1e12)).toBe("un billón");
    expect(intWords(21, true)).toBe("veintiún");
  });

  it("todo el rango de 0 a 2 millones vuelve a su número, y muestras grandes también", () => {
    for (let n = 0; n <= 2_000_000; n += n < 5000 ? 1 : 997) expect(parseWords(intWords(n))).toBe(n);
    const r = rng(3);
    for (let k = 0; k < 3000; k++) {
      const n = Math.floor(r() * 10 ** (1 + Math.floor(r() * 13)));
      expect(parseWords(intWords(n))).toBe(n);
    }
  });

  it("decimales con coma", () => {
    expect(numberWords(12.5)).toBe("doce coma cinco");
    expect(numberWords("0,05")).toBe("cero coma cero cinco");
    expect(numberWords("1,25")).toBe("uno coma veinticinco");
    expect(numberWords("4.380.000")).toBe("cuatro millones trescientos ochenta mil");
    expect(numberWords("−0,5")).toBe("menos cero coma cinco");
  });

  it("fracciones", () => {
    expect(fractionWords("1", "6")).toBe("un sexto");
    expect(fractionWords("3", "8")).toBe("tres octavos");
    expect(fractionWords("27", "50")).toBe("veintisiete sobre cincuenta");
  });

  it("textos con monedas, porcentajes y veces", () => {
    expect(spokenText("$83.200")).toBe("ochenta y tres mil doscientos pesos");
    expect(spokenText("$1")).toBe("un peso");
    expect(spokenText("US$ 225")).toBe("doscientos veinticinco dólares");
    expect(spokenText("US$ 21")).toBe("veintiún dólares");
    expect(spokenText("15%")).toBe("quince por ciento");
    expect(spokenText("+10%")).toBe("más diez por ciento");
    expect(spokenText("×1,5")).toBe("uno coma cinco veces");
    expect(spokenText("2,5x")).toBe("dos coma cinco veces");
    expect(spokenText("$40 millones")).toBe("cuarenta millones");
    expect(spokenText("$75", true)).toBe("setenta y cinco");
    expect(spokenText("¿Cuánto sube, en %?")).toBe("¿Cuánto sube, en porcentaje?");
  });
});

describe("enunciados como se dicen", () => {
  it("hechos y técnicas sin enunciado propio", () => {
    expect(phraseOf({ a: 7, b: 8, op: "×" })).toBe("siete por ocho");
    // "treinta y ocho por ciento veinticinco" sonaría a porcentaje
    expect(phraseOf({ a: 38, b: 125, op: "×" })).toBe("treinta y ocho multiplicado por ciento veinticinco");
    expect(phraseOf({ a: 3, b: 0, op: "÷", display: { parts: ["3", { w: "millones" }, { br: true }, { op: "×" }, "150"] } }))
      .toBe("Tres millones, multiplicado por ciento cincuenta.");
    expect(phraseOf({ a: 75, b: 75, op: "²" })).toBe("setenta y cinco al cuadrado");
    expect(phraseOf({ a: 7, b: 3, op: "^" })).toBe("siete al cubo");
    expect(phraseOf({ a: 1794, b: 6, op: "÷" })).toBe("mil setecientos noventa y cuatro dividido por seis");
    expect(phraseOf({ a: 1000, b: 384, op: "−" })).toBe("mil menos trescientos ochenta y cuatro");
  });

  it("enunciados con contexto", () => {
    expect(phraseOf({ a: 15, b: 84, op: "%", display: { parts: ["15%", { w: "de" }, "84"] } })).toBe("Quince por ciento de ochenta y cuatro.");
    expect(phraseOf({ a: 83200, b: 19, op: "%", display: { parts: ["$83.200", { op: "+" }, { w: "IVA" }], ask: "¿Total con IVA?", lead: "Precio neto" } }))
      .toBe("Precio neto. Ochenta y tres mil doscientos pesos más IVA. ¿Total con IVA?");
    expect(phraseOf({ a: 405224, b: 3, op: "√", display: { parts: [{ rad: "405.224", n: 3 }] } }))
      .toBe("Raíz cúbica de cuatrocientos cinco mil doscientos veinticuatro.");
    expect(phraseOf({ a: 0, b: 0, op: "→", display: { parts: ["61", { w: "millones" }, "66", { w: "mil" }, "78"], ask: "En cifras" } }))
      .toBe("Sesenta y un millones sesenta y seis mil setenta y ocho. En cifras.");
    expect(phraseOf({ a: 20, b: 2500, op: "÷", display: { parts: ["$12.500", { w: "precio" }, { br: true }, "$10.000", { w: "costo" }], ask: "¿Unidades para empatar?", lead: "Cafetería nueva · fijos $20 millones" } }))
      .toBe("Cafetería nueva, fijos veinte millones. Precio doce mil quinientos pesos, costo diez mil pesos. ¿Unidades para empatar?");
    expect(phraseOf({ a: 75, b: 25, op: "→", display: { parts: ["$75", { w: "y ahorra" }, "$25", { w: "al año" }], ask: "¿En cuántos años se paga?", unit: "años", lead: "Remodelar el local · en millones" } }))
      .toBe("Remodelar el local, en millones. Setenta y cinco y ahorra veinticinco al año. ¿En cuántos años se paga?");
  });

  it("todo generador y todo hecho se puede decir: sin cifras ni signos sueltos", () => {
    const r = rng(42);
    const bad = /[0-9$%×÷→=/+−]/;
    for (const l of LESSONS) {
      if (VERIFICAR_LESSONS.includes(l.id) || MAGICO_LESSONS.includes(l.id) || DIARIAS_KEYED.includes(l.id) || FORMA_KEYED.includes(l.id)) continue; // no entran a De oído: el enunciado hay que verlo
      const g = GENERATORS[l.techniqueId];
      for (let k = 0; k < 150; k++) {
        const p = g(r);
        const s = phraseOf(p);
        expect(s.length, l.id).toBeGreaterThan(4);
        expect(bad.test(s), `${l.id}: ${s}`).toBe(false);
        expect(/\bpor cien/.test(s) && !/multiplicado por cien/.test(s) && p.op === "×" && !p.display, `${l.id}: ${s}`).toBe(false);
      }
    }
    for (const f of FACTS) {
      const s = phraseOf(f.pow ? { a: f.a, b: f.b, op: "^" } : { a: f.a, b: f.b, op: "×" });
      expect(bad.test(s), s).toBe(false);
    }
  });
});
