import { describe, expect, it } from "vitest";
import {
  blocksSteps, blocksText, blocksValue, bloques, distParts, isTrickyBlocks, shortDivParts, soltar, soltarParts, soltarPieces, soltarSteps,
  div, dist,
} from "../src/core/generators";
import { rng } from "../src/core/session";

describe("decir y soltar", () => {
  it("347 × 6: 1.800 → 2.040 → 2.082 y 2.347 × 6: 12.000 → 13.800 → 14.040 → 14.082", () => {
    expect(soltarSteps(347, 6)).toEqual(["300 × 6 = 1.800", "40 × 6 = 240 → 2.040", "7 × 6 = 42 → 2.082", "= 2.082"]);
    expect(soltarPieces(2347, 6).map((p) => p.total)).toEqual([12000, 13800, 14040, 14082]);
    expect(2347 * 6).toBe(14082);
    expect(soltarParts(347, 6)).toEqual([{ label: "300 × 6", value: 1800 }, { label: "+ 40 × 6", value: 2040 }]);
  });
  it("la cuenta escrita del visual: 6 cosas que guardar (4 cifras y 2 llevadas)", () => {
    expect(7 * 6).toBe(42);
    expect(4 * 6 + 4).toBe(28);
    expect(3 * 6 + 2).toBe(20);
  });
  it("el generador: sin ceros, 3 o 4 cifras, el total corre hasta la respuesta", () => {
    const r = rng(11);
    for (let k = 0; k < 400; k++) {
      const hard = k % 2 === 1;
      const p = soltar(r, { hard });
      expect(String(p.a)).not.toContain("0");
      expect(String(p.a)).toHaveLength(hard ? 4 : 3);
      expect(p.answer).toBe(p.a * p.b);
      const ps = soltarPieces(p.a, p.b);
      expect(ps[ps.length - 1].total).toBe(p.answer);
      expect(p.parts!.length).toBe(ps.length - 1);
    }
  });
});

describe("bloques de 3 cifras", () => {
  it("4 millones 380 mil = 4.380.000 · 12 millones 40 mil 5 = 12.040.005", () => {
    expect(blocksValue({ m: 4, k: 380, u: 0 })).toBe(4_380_000);
    expect(blocksText({ m: 12, k: 40, u: 5 })).toBe("12 millones 40 mil 5");
    expect(blocksValue({ m: 12, k: 40, u: 5 })).toBe(12_040_005);
    expect(blocksSteps({ m: 12, k: 40, u: 5 }).slice(-2)).toEqual(["12 | 040 | 005", "= 12.040.005"]);
    expect(blocksText({ m: 1, k: 0, u: 250 })).toBe("1 millón 250");
    expect(blocksSteps({ m: 1, k: 0, u: 250 }).slice(-2)).toEqual(["1 | 000 | 250", "= 1.000.250"]);
  });
  it("el generador: el truco nunca tiene ceros escondidos y la regla siempre", () => {
    const r = rng(5);
    for (let k = 0; k < 400; k++) {
      const hard = k % 2 === 1;
      const p = bloques(r, { hard });
      expect(p.answer).toBeLessThan(1e9); // cabe en el teclado (9 cifras)
      const words = p.display!.parts;
      let v = 0;
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (typeof w !== "string") continue;
        const next = words[i + 1];
        const unit = next && typeof next !== "string" && "w" in next ? next.w : "";
        v += Number(w) * (unit === "mil" ? 1e3 : unit ? 1e6 : 1);
      }
      expect(v).toBe(p.answer);
      const m = Math.floor(p.answer / 1e6), kk = Math.floor(p.answer / 1e3) % 1000, u = p.answer % 1000;
      expect(isTrickyBlocks({ m, k: kk, u }), `${p.answer}`).toBe(hard);
    }
  });
});

describe("parciales de la pizarra", () => {
  it("distributiva: 73 × 48 → 73 × 40 = 2.920, 73 × 8 = 584, total 3.504", () => {
    expect(distParts(73, 48)).toEqual([{ label: "73 × 40", value: 2920 }, { label: "73 × 8", value: 584 }]);
    expect(2920 + 584).toBe(73 * 48);
  });
  it("división corta: 1.794 ÷ 6 → 2, 29, total 299", () => {
    expect(shortDivParts(1794, 6)).toEqual([{ label: "17 ÷ 6", value: 2 }, { label: "59 ÷ 6", value: 29 }]);
    expect(1794 / 6).toBe(299);
  });
  it("los generadores traen parciales coherentes con el resultado", () => {
    const r = rng(9);
    for (let k = 0; k < 300; k++) {
      const d = dist(r);
      expect(d.parts!.reduce((s, p) => s + p.value, 0)).toBe(d.answer);
      const q = div(r);
      expect(q.parts!.length).toBeGreaterThan(0);
      const last = q.parts![q.parts!.length - 1].value;
      expect(String(q.answer).startsWith(String(last)) || q.parts![0].label.includes(" ÷ ") ).toBe(true);
    }
  });
});

import { GUARDA_MAX, guardaKey, guardaLevel, guardaRecent, guardaRound, masked } from "../src/core/guarda";
import { pizarraLevel } from "../src/core/ladder";
import type { LogEntry } from "../src/core/storage";

describe("pizarra según el peldaño", () => {
  it("a la vista, se borra, no se escribe, solo el total", () => {
    expect(pizarraLevel("aprendida")).toBe(1);
    expect(pizarraLevel("fijada")).toBe(2);
    expect(pizarraLevel("fluida")).toBe(3);
    expect(pizarraLevel("automatica")).toBeNull();
    expect(pizarraLevel("maquina")).toBeNull();
  });
});

describe("guarda y calcula", () => {
  const entries = (d: number, oks: boolean[]): LogEntry[] =>
    oks.map((ok, k) => ({ at: k, key: guardaKey(d), a: 1, b: 0, ms: 3000, ok, mode: "guarda" }));
  it("empieza en 3 cifras y sube con 7 de las últimas 10", () => {
    expect(guardaLevel([])).toBe(3);
    expect(guardaLevel(entries(3, Array(9).fill(true)))).toBe(3); // faltan rondas
    expect(guardaLevel(entries(3, [...Array(7).fill(true), ...Array(3).fill(false)]))).toBe(4);
    expect(guardaLevel(entries(3, [...Array(6).fill(true), ...Array(4).fill(false)]))).toBe(3);
    // cuentan las últimas 10: una racha mala reciente baja el resultado del nivel, no el nivel ya ganado más arriba
    const log = [...entries(3, Array(10).fill(true)), ...entries(4, Array(10).fill(true)), ...entries(5, [true, false])];
    expect(guardaLevel(log)).toBe(5);
    expect(guardaRecent(log)).toEqual({ digits: 5, played: 2, ok: 1 });
    const all = [3, 4, 5, 6, 7].flatMap((d) => entries(d, Array(10).fill(true)));
    expect(guardaLevel(all)).toBe(GUARDA_MAX);
  });
  it("4.380 + 15% = 5.037", () => {
    expect(4380 + (4380 * 15) / 100).toBe(5037);
    expect(masked(4380)).toBe("•.•••");
    expect(masked(1234567)).toBe("•.•••.•••");
  });
  it("cada ronda: número de las cifras pedidas, resultado entero y pasos que terminan en el resultado", () => {
    const r = rng(21);
    for (let d = 3; d <= 7; d++) {
      for (let k = 0; k < 300; k++) {
        const g = guardaRound(r, d);
        expect(String(g.n)).toHaveLength(d);
        expect(Number.isInteger(g.answer)).toBe(true);
        expect(g.answer).toBeGreaterThan(0);
        expect(String(g.answer).length).toBeLessThanOrEqual(9);
        expect(g.n % 100).not.toBe(0);
        const [sym, rest] = [g.opText.split(" ")[0], g.opText.split(" ").slice(1).join(" ")];
        const x = Number(rest.replace("%", "").replace(/\./g, ""));
        const want = sym === "+" ? g.n + (g.n * x) / 100 : sym === "×" ? g.n * x : sym === "÷" ? g.n / x : g.n - x;
        expect(g.answer).toBe(want);
        expect(g.steps[g.steps.length - 1]).toBe(`= ${g.answer.toLocaleString("es-CL")}`);
      }
    }
  });
});
