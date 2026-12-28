import { describe, expect, it } from "vitest";
import {
  BOLETA_ROUND, BOLETA_SCENES, LEVELS, boletaKey, boletaLast, boletaLevel, boletaRound, clue, levelScore, pace, roundPairs, running, shortcut, upBy,
  type Boleta, type Via,
} from "../src/core/boleta";
import { LESSONS } from "../src/content/lessons";
import { rng } from "../src/core/session";
import { cleanLogEntry, type LogEntry } from "../src/core/storage";
import { isCalibrationEntry, logToCSV } from "../src/core/timing";
import { chainValues, num } from "./expr";

const VIAS: Via[] = ["v", "u"];
const many = (via: Via, n: number, seeds = 300) => Array.from({ length: seeds }, (_, s) => boletaRound(rng(s + n * 1000), n, via)).flat();
const make = (amounts: number[], unit = ""): Boleta => ({
  scene: "x", place: "X", unit, items: amounts.map((amount, k) => ({ name: `Línea ${k + 1}`, amount })), total: amounts.reduce((t, x) => t + x, 0),
});

describe("La boleta: las boletas", () => {
  it("cada lugar tiene líneas para el nivel más alto, sin nombres repetidos y que quepan", () => {
    for (const s of BOLETA_SCENES) {
      expect(s.items.length).toBeGreaterThanOrEqual(Math.max(...LEVELS));
      expect(new Set(s.items.map((i) => i[0])).size).toBe(s.items.length);
      for (const [name, lo, hi] of s.items) { expect(name.length).toBeLessThanOrEqual(17); expect(lo).toBeLessThan(hi); }
    }
  });
  it("una ronda: 5 lugares distintos, los montos pedidos, sin repetir ninguno y el total bien", () => {
    for (const via of VIAS) for (const n of LEVELS) for (let s = 0; s < 300; s++) {
      const r = boletaRound(rng(s), n, via);
      expect(r).toHaveLength(BOLETA_ROUND);
      expect(new Set(r.map((b) => b.scene)).size).toBe(BOLETA_ROUND);
      for (const b of r) {
        const xs = b.items.map((i) => i.amount);
        expect(xs).toHaveLength(n);
        expect(new Set(xs).size).toBe(n);
        expect(xs.every((x) => Number.isInteger(x) && x > 0)).toBe(true);
        const run = running(b);
        expect(run[0]).toBe(xs[0]);
        expect(run[n - 1]).toBe(b.total);
        expect(xs.reduce((t, x) => t + x, 0)).toBe(b.total);
      }
    }
  });
  it("los precios quedan cerca de su rango", () => {
    for (const via of VIAS) for (const n of LEVELS) for (const b of many(via, n, 60)) {
      const def = BOLETA_SCENES.find((s) => s.id === b.scene)!;
      const slack = b.unit ? 10 : 1000;
      for (const i of b.items) {
        const [, lo, hi] = def.items.find((x) => x[0] === i.name)!;
        expect(i.amount, i.name).toBeGreaterThanOrEqual(lo - slack);
        expect(i.amount, i.name).toBeLessThanOrEqual(hi + slack);
      }
    }
  });
  it("parte fácil: con 3 montos, de a 500 pesos o de a 10 millones", () => {
    for (const b of many("v", 3)) for (const i of b.items) expect(i.amount % (b.unit ? 10 : 500)).toBe(0);
  });
});

describe("La boleta: la ruta más corta", () => {
  it("cada paso es una igualdad verdadera y el último da el total", () => {
    const seen = new Set<string>();
    for (const via of VIAS) for (const n of LEVELS) for (const b of many(via, n)) {
      const s = shortcut(b, via);
      seen.add(`${via}:${s.lesson}`);
      if (!s.steps.length) { expect(via).toBe("u"); continue; }
      for (const st of s.steps) {
        if (!st.expr.includes("=")) { expect(num(st.expr)).toBeGreaterThan(0); continue; }
        const v = chainValues(st.expr);
        expect(v, st.expr).not.toBeNull();
        expect(Math.abs(v![0] - v![1]), st.expr).toBeLessThan(1e-6);
      }
      expect(num(s.steps[s.steps.length - 1].expr.split(" = ").pop()!)).toBe(b.total);
    }
    // salen las tres rutas con la boleta a la vista; de a un monto no se pueden buscar parejas
    expect([...seen].sort()).toEqual(["u:comp", "u:izq", "v:comp", "v:izq", "v:lista"]);
  });
  it("las rutas llevan a lecciones que existen", () => {
    for (const id of ["comp", "lista", "izq"]) expect(LESSONS.some((l) => l.id === id)).toBe(true);
  });
  it("ejemplos", () => {
    expect(shortcut(make([4990, 3490, 1900]), "v").steps.map((s) => s.expr)).toEqual(["5.000 + 3.500 + 2.000 = 10.500", "10 + 10 + 100 = 120", "10.500 − 120 = 10.380"]);
    expect(shortcut(make([4990, 3490, 2300, 1990]), "u").steps[1].expr).toBe("3 × 10 = 30");
    expect(shortcut(make([3200, 4500, 6800]), "v").steps.map((s) => s.expr)).toEqual(["3.200 + 6.800 = 10.000", "10.000 + 4.500 = 14.500"]);
    expect(shortcut(make([3200, 4500, 6400]), "v").steps.map((s) => s.expr)).toEqual(["3.000 + 4.000 + 6.000 = 13.000", "200 + 500 + 400 = 1.100", "13.000 + 1.100 = 14.100"]);
    expect(roundPairs(make([3000, 7000, 3200, 6800]))).toEqual([[2, 3]]); // los que ya son redondos no cuentan
    expect([upBy(3990, ""), upBy(3900, ""), upBy(3950, ""), upBy(48, "millones"), upBy(45, "millones")]).toEqual([10, 100, 0, 2, 0]);
  });
});

describe("La boleta: por qué no cuadra", () => {
  const b = make([4990, 3490, 2300]); // 10.780
  it("reconoce la línea que falta o sobra, los ceros, el redondeo, las cifras cambiadas y la reserva", () => {
    expect(clue(b, 10780)).toBe("");
    expect(clue(b, 10780 - 3490)).toBe("Falta justo una línea: Línea 2, 3.490.");
    expect(clue(b, 10780 + 2300)).toContain("Sobra justo una línea: Línea 3");
    expect(clue(b, 107800)).toBe("Dígitos bien, ceros mal.");
    expect(clue(b, 10800)).toContain("Te pasaste por 20");
    expect(clue(b, 10870)).toBe("Son las mismas cifras en otro orden.");
    expect(clue(b, 9780)).toBe("Faltan 1.000 justos: suele ser una reserva que se perdió.");
    expect(clue(b, 10880)).toBe("Sobran 100 justos: suele ser una reserva de más.");
    expect(clue(b, 10750)).toBe("Faltaron 30, menos del 1% del total.");
    expect(clue(b, 12000)).toBe("Sobraron 1.220.");
  });
});

describe("La boleta: nivel y registro", () => {
  const entry = (via: Via, n: number, ok: boolean, ms = 10_000, at = 1): LogEntry => ({ at, key: boletaKey(via, n), a: n, b: 0, answer: 9000, ms, ok, mode: "boleta" });
  const round = (via: Via, n: number, ok: number) => Array.from({ length: 5 }, (_, k) => entry(via, n, k < ok));
  it("sube con 4 de las últimas 5, y cada forma tiene su nivel", () => {
    expect(boletaLevel([], "v")).toBe(3);
    expect(boletaLevel(round("v", 3, 3), "v")).toBe(3);
    expect(boletaLevel(round("v", 3, 4), "v")).toBe(4);
    expect(boletaLevel(round("v", 3, 4), "u")).toBe(3);
    expect(boletaLevel(round("v", 6, 5), "v")).toBe(8); // quien parte más arriba no vuelve al comienzo
    expect(boletaLevel(round("v", 10, 5), "v")).toBe(10);
    expect(levelScore([...round("v", 3, 5), ...round("v", 3, 2)], "v", 3)).toEqual({ played: 5, ok: 2, passed: false });
  });
  it("el ritmo son segundos por monto, con 3 o más bien", () => {
    expect(pace(round("v", 5, 2), "v")).toBeNull();
    expect(pace(round("v", 5, 4), "v")).toBe(2000);
    expect(pace(round("v", 5, 4), "u")).toBeNull();
    expect(boletaLast([])).toBeNull();
    expect(boletaLast([...round("v", 3, 4), ...round("u", 3, 1)])).toEqual({ via: "u", n: 3 });
  });
  it("el registro la acepta y no ensucia la calibración de las tablas", () => {
    const e = entry("u", 5, true);
    expect(cleanLogEntry(JSON.parse(JSON.stringify(e)))).toEqual(e);
    expect(isCalibrationEntry(e)).toBe(false);
    expect(logToCSV([e])).toContain("b:u:5;;5;0;9000;1;10000;boleta");
  });
});
