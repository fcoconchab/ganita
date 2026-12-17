import { describe, expect, it } from "vitest";
import { fmt } from "../src/core/facts";
import { PAPER_GOAL, PAPER_KINDS, PAPER_PROTOCOL, PAPER_ROUND, paperColSteps, paperKey, paperMedian, paperMultSteps, paperProblem, paperRound } from "../src/core/papel";
import { rng } from "../src/core/session";
import type { LogEntry } from "../src/core/storage";
import { chainValues } from "./expr";

describe("Papel rápido", () => {
  it("ejemplos: 4.736 × 58 por partes y la columna acumulada", () => {
    expect(paperMultSteps(4736, 58)).toEqual(["4.736 × 50 = 236.800", "4.736 × 8 = 37.888", "236.800 + 37.888", "= 274.688"]);
    expect(paperColSteps([1200, 3400, 560])).toEqual(["1.200 + 3.400 = 4.600", "4.600 + 560 = 5.160", "= 5.160"]);
  });

  it("cada tipo: tamaño correcto, pasos que cuadran y el último paso es la respuesta", () => {
    for (const k of PAPER_KINDS) {
      const rand = rng(40 + k.id.length);
      for (let i = 0; i < 300; i++) {
        const p = paperProblem(k.id, rand);
        expect(p.steps[p.steps.length - 1]).toBe(`= ${fmt(p.answer)}`);
        for (const s of p.steps) {
          const v = chainValues(s);
          if (v) for (const x of v) expect(x, s).toBeCloseTo(v[0], 9);
        }
        expect(Number.isInteger(p.answer)).toBe(true);
        if (k.id === "mult") { expect(p.a).toBeGreaterThanOrEqual(1000); expect(p.a).toBeLessThan(10_000); expect(p.b).toBeGreaterThan(10); expect(p.b).toBeLessThan(100); expect(p.answer).toBe(p.a * p.b); }
        if (k.id === "col") expect(p.display!.parts.filter((x) => typeof x === "string").length).toBe(5);
        if (k.id === "div") { expect(p.a).toBeGreaterThanOrEqual(10_000); expect(p.a).toBeLessThan(100_000); expect(p.answer * p.b).toBe(p.a); }
      }
    }
  });

  it("la vuelta: 8 cuentas, 3 multiplicaciones, 3 columnas y 2 divisiones, sin el mismo tipo seguido", () => {
    const r = paperRound(rng(1));
    expect(r.length).toBe(PAPER_ROUND);
    expect(r.filter((x) => x.kind === "mult").length).toBe(3);
    expect(r.filter((x) => x.kind === "col").length).toBe(3);
    expect(r.filter((x) => x.kind === "div").length).toBe(2);
    for (let k = 1; k < r.length; k++) expect(r[k].kind).not.toBe(r[k - 1].kind);
  });

  it("registro aparte: la mediana mira solo los aciertos de papel de ese tipo", () => {
    const e = (key: string, ms: number, ok = true, mode: LogEntry["mode"] = "papel"): LogEntry => ({ at: 1, key, a: 0, b: 0, ms, ok, mode });
    const log = [e(paperKey("mult"), 30_000), e(paperKey("mult"), 50_000), e(paperKey("mult"), 20_000, false), e(paperKey("col"), 9_000), e(paperKey("mult"), 1_000, true, "review")];
    expect(paperMedian(log, "mult")).toBe(40_000);
    expect(paperMedian(log, "col")).toBe(9_000);
    expect(paperMedian(log, "div")).toBeNull();
    expect(PAPER_GOAL.mult).toBe(40_000);
    expect(PAPER_PROTOCOL.length).toBe(5);
  });
});
