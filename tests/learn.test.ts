import { describe, expect, it } from "vitest";
import { fmt } from "../src/core/facts";
import { CONFUSES, COMPARE, META, MUNDO, TRAMOS, TREES, exampleOf, longRouteOf } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { MONTHS, WEEK, decode } from "../src/core/memoria";
import { PASS } from "../src/core/verificar";
import { CHAIN, chainValues, evalExpr } from "./expr";

const IDS = LESSONS.map((l) => l.id);

/** Valor del lado derecho de "… = 37,5%", "= 14.400 millones", "= 67". */
const rhs = (s: string) => evalExpr(s.replace(/^= /, "").split(" = ").pop()!.replace(/ (años|unidades|más volumen|km\/h)$/, ""));

/** "12 millones 40 mil 5" → 12.040.005 */
function blocksOf(t: string) {
  let v = 0;
  for (const m of t.matchAll(/(\d+)(?: (millones|millón|mil))?/g)) v += Number(m[1]) * (m[2] === "mil" ? 1e3 : m[2] ? 1e6 : 1);
  return v;
}

/** Evalúa un ejemplo de los árboles: cuentas, cuadrados, variación y raíces. */
function checkExample(ex: string) {
  const [l, r] = ex.split(" = ");
  let left: number;
  let m: RegExpMatchArray | null;
  // fechas (5·2): el día de la semana con el calendario de JavaScript
  if ((m = l.match(/^(\d+) de ([a-z]+) de (\d{4})$/))) {
    const js = new Date(Number(m[3]), MONTHS.indexOf(m[2] as (typeof MONTHS)[number]), Number(m[1])).getDay();
    expect(r).toBe(WEEK[(js + 6) % 7].toLowerCase());
    return;
  }
  // código fonético (5·2): palabras que guardan un número
  if (/^[A-ZÁÉÍÓÚÑ][a-záéíóúñü]+( [A-ZÁÉÍÓÚÑ][a-záéíóúñü]+)*$/.test(l)) {
    expect(Number(l.split(" ").map(decode).join(""))).toBe(evalExpr(r));
    return;
  }
  if ((m = l.match(/^([\d.]+)²$/))) left = Number(m[1].replace(/\./g, "")) ** 2;
  else if ((m = l.match(/^de (\S+) a (\S+)$/))) left = ((evalExpr(m[2]) - evalExpr(m[1])) / evalExpr(m[1]));
  else if (/ (millones|millón|mil)( |$)/.test(l) && !/[×÷+−]/.test(l)) left = blocksOf(l);
  else if ((m = l.match(/^∛(\S+)$/))) left = Math.round(evalExpr(m[1]) ** (1 / 3));
  else if ((m = l.match(/^⁵√(\S+)$/))) left = Math.round(evalExpr(m[1]) ** (1 / 5));
  else if ((m = l.match(/^√(\S+)$/))) left = Math.sqrt(evalExpr(m[1]));
  else if ((m = l.match(/^(\d)\/7$/))) left = Math.round((Number(m[1]) / 7) * 10000) / 10000; // séptimos, a 2 decimales del %
  // Mundo real: tasa compuesta y real (Fisher), redondeadas a 2 decimales del %
  else if ((m = l.match(/^(\S+)% mensual$/))) left = Math.round(((1 + evalExpr(m[1]) / 100) ** 12 - 1) * 10000) / 10000;
  else if ((m = l.match(/^(\S+)% con inflación de (\S+)%$/))) left = Math.round(((1 + evalExpr(m[1]) / 100) / (1 + evalExpr(m[2]) / 100) - 1) * 10000) / 10000;
  // Finanzas y casos: años para duplicar, CAGR por múltiplo y TIR de un MOIC (exactos, redondeados como en la app)
  else if ((m = l.match(/^(\S+)% para duplicar$/))) left = Math.round((Math.log(2) / Math.log(1 + evalExpr(m[1]) / 100)) * 100) / 100;
  else if ((m = l.match(/^×(\S+) en (\S+) años$/))) left = Math.round((evalExpr(m[1]) ** (1 / evalExpr(m[2])) - 1) * 10000) / 10000;
  else if ((m = l.match(/^(\S+)x en (\S+) años$/))) left = Math.round((evalExpr(m[1]) ** (1 / evalExpr(m[2])) - 1) * 1000) / 1000;
  // Márgenes y decisiones (3b·3): total desde un %, meta en pesos, mezcla y volumen para empatar un descuento
  else if ((m = l.match(/^(\S+)% son (\S+)$/))) left = (evalExpr(m[2]) * 100) / evalExpr(m[1]);
  else if ((m = l.match(/^(\S+) con meta (\S+)%$/))) left = evalExpr(m[1]) * (1 + evalExpr(m[2]) / 100);
  else if ((m = l.match(/^(\S+)% al (\S+)% y (\S+)% al (\S+)%$/))) left = (evalExpr(m[1]) * evalExpr(m[2]) + evalExpr(m[3]) * evalExpr(m[4])) / 1e4;
  else if ((m = l.match(/^margen (\S+)% y descuento (\S+)%$/))) left = evalExpr(m[2]) / (evalExpr(m[1]) - evalExpr(m[2]));
  // Valorar (3b·4): valor hoy de un monto futuro, a 2 decimales
  else if ((m = l.match(/^(\S+) en (\S+) años al (\S+)%$/))) left = Math.round((evalExpr(m[1]) / (1 + evalExpr(m[3]) / 100) ** evalExpr(m[2])) * 100) / 100;
  // Estimar (6·1): el medio entre dos cotas es la raíz de su producto
  else if ((m = l.match(/^entre (\S+) y (\S+)$/))) left = Math.round(Math.sqrt(evalExpr(m[1]) * evalExpr(m[2])));
  else left = evalExpr(l);
  const right = evalExpr(r.replace(/ (años|unidades)$/, ""));
  if (l.startsWith("∛")) expect(left ** 3).toBe(evalExpr(l.slice(1)));
  if (l.startsWith("⁵√")) expect(left ** 5).toBe(evalExpr(l.slice(2)));
  expect(Number.isFinite(left)).toBe(true);
  expect(left).toBeCloseTo(right, 9);
}

describe("orden de Aprender", () => {
  it("cada lección tiene su ficha (tramo, operación, metas, origen)", () => {
    for (const id of IDS) {
      expect(META[id], id).toBeDefined();
      expect(META[id].goals.length).toBeGreaterThan(0);
      expect(META[id].tramo === 0 || META[id].tramo === MUNDO || TRAMOS.some((t) => t.n === META[id].tramo)).toBe(true);
    }
    expect(Object.keys(META).sort()).toEqual([...IDS].sort());
  });
  it("los pares confundibles existen y son simétricos", () => {
    for (const [id, cs] of Object.entries(CONFUSES)) {
      for (const c of cs) {
        expect(IDS).toContain(c);
        expect(CONFUSES[c], `${c} ↔ ${id}`).toContain(id);
      }
    }
  });
  it("el orden de la ruta sigue los tramos (shows después del 3, como se sugieren hoy)", () => {
    const tramos = LESSONS.map((l) => META[l.id].tramo).filter((t) => t > 0);
    expect(tramos).toEqual([...tramos].sort((a, b) => a - b));
  });
});

describe("¿Qué técnica uso?", () => {
  it("cada fila apunta a una lección existente (o es próximamente) y su ejemplo es correcto", () => {
    for (const [op, rows] of Object.entries(TREES)) {
      expect(rows.length, op).toBeGreaterThan(0);
      for (const r of rows) {
        if (r.lesson) expect(IDS).toContain(r.lesson);
        checkExample(r.ex);
      }
    }
  });
  it("cada lección aparece en algún árbol", () => {
    const inTrees = new Set(Object.values(TREES).flat().map((r) => r.lesson));
    for (const id of IDS) expect(inTrees.has(id), id).toBe(true);
  });
  it("la red de seguridad de × va al final", () => {
    expect(TREES.mult[TREES.mult.length - 1].lesson).toBe("dist");
  });
  it("47 × 43 = 2.021 (mismas decenas, unidades que suman 10): 4 × 5 = 20 y 7 × 3 = 21", () => {
    expect(47 * 43).toBe(2021);
    expect(4 * 5 * 100 + 7 * 3).toBe(2021);
  });
});

describe("Compara rutas", () => {
  it("cada lección tiene su comparación y las dos rutas llegan al resultado", () => {
    for (const id of IDS) {
      const c = COMPARE[id];
      expect(c, id).toBeDefined();
      const last = (r: string[]) => r[r.length - 1];
      if (c.answerWord) {
        expect(last(c.fast.steps), `${id} rápida`).toBe(`= ${c.answerWord}`);
        expect(last(c.slow.steps), `${id} larga`).toBe(`= ${c.answerWord}`);
        expect((c.answerWord === "no pasa" ? PASS : id === "compara" ? ["7/9", "11/14"] : id === "divi" ? ["4", "8", "9"] : WEEK)[c.answer].toLowerCase()).toBe(c.answerWord);
        continue;
      }
      const ans = c.unit === "%" ? c.answer / 100 : c.unit === " millones" ? c.answer * 1e6 : c.unit === " mil millones" ? c.answer * 1e9 : c.answer;
      expect(rhs(last(c.fast.steps)), `${id} rápida`).toBeCloseTo(ans, 9);
      expect(rhs(last(c.slow.steps)), `${id} larga`).toBeCloseTo(ans, 9);
    }
  });
  it("las cuentas escritas a mano en las rutas largas están bien", () => {
    for (const [id, c] of Object.entries(COMPARE)) {
      for (const line of c.slow.steps) {
        for (const m of line.matchAll(CHAIN)) {
          const v = chainValues(m[0]);
          if (!v) continue;
          v.forEach((x) => expect(x, `${id}: ${m[0]}`).toBeCloseTo(v[0], 9));
        }
        const p = line.match(/^(\d+)([³⁵]) = ([\d.]+)/);
        if (p) expect(Number(p[1]) ** (p[2] === "³" ? 3 : 5), `${id}: ${line}`).toBe(Number(p[3].replace(/\./g, "")));
      }
    }
  });
  it("el ejemplo de la ficha es el problema con su resultado", () => {
    expect(exampleOf("nik")).toBe("98 × 97 = 9.506");
    expect(exampleOf("frac")).toBe("3/8 = 37,5%");
    expect(exampleOf("var")).toBe("de 80 a 100 = 25%");
    expect(exampleOf("mag")).toBe("3,2 millones × 4.500 = 14.400 millones");
    // las de Estimar muestran adonde llega el método, no el exacto (los ≈ se verifican en estimar.test.ts)
    expect(exampleOf("dos")).toBe("158 × 371 ≈ 59.200");
    for (const id of IDS) if (COMPARE[id].approx === undefined && !COMPARE[id].example) checkExample(exampleOf(id));
  });
  it("ruta larga del repaso: 98 × 94 = 8.820 + 392 = 9.212", () => {
    const r = longRouteOf("nik", 98, 94)!;
    expect(r.steps).toEqual(["98 × 90 = 8.820", "98 × 4 = 392", "8.820 + 392"]);
    expect(8820 + 392).toBe(98 * 94);
    expect(longRouteOf("pct", 15, 240)).toBeNull();
    expect(fmt(9212)).toBe("9.212");
  });
});
