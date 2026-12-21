import { describe, expect, it } from "vitest";
import {
  SCENES, SCENE_BY_ID, sig3, TALK_SCENES, TALK_TURNS, answerWithUnit, judge, reaction, scenesFor, spoken, talkKey, talkLast, talkLastIds, talkRound, verdictOk,
  CLOSE,
} from "../src/core/conversa";
import { tirExact } from "../src/core/finanzas";
import { cleanLogEntry, type LogEntry } from "../src/core/storage";
import { isCalibrationEntry } from "../src/core/timing";
import { feminine, spokenText } from "../src/core/palabras";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

/** Saca los números de un texto escrito en español de Chile: "4.200" → 4200 · "1,8" → 1.8 */
const nums = (t: string) => [...t.matchAll(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(/\./g, "").replace(",", ".")));

describe("conversación: escenas", () => {
  it("8 escenas con ids únicos, 3 preguntas cada una", () => {
    expect(SCENES.length).toBe(8);
    expect(new Set(SCENES.map((s) => s.id)).size).toBe(8);
    const rand = rng(1);
    for (const s of SCENES) for (let k = 0; k < 40; k++) expect(s.make(rand)).toHaveLength(TALK_TURNS);
  });

  it("cada pregunta se dice sin cifras ni signos y cada respuesta es positiva y con pocos decimales", () => {
    const rand = rng(7);
    for (const s of SCENES) {
      for (let k = 0; k < 200; k++) {
        for (const t of s.make(rand)) {
          const say = spoken(t.text);
          expect(say, t.text).not.toMatch(/[\d$%×÷]/);
          expect(t.answer).toBeGreaterThan(0);
          expect(Math.round(t.answer * 100) / 100).toBe(t.answer);
          expect(t.steps.length).toBeGreaterThan(0);
          expect(t.text).not.toMatch(/—/);
          // la reacción también se dice sin cifras
          for (const v of ["exact", "close", "zeros", "bad", "skip"] as const) expect(spoken(reaction(v, t))).not.toMatch(/[\d$%]/);
        }
      }
    }
    for (const c of CLOSE) expect(spoken(c)).toBe(c);
  });

  it("ventas: facturación, margen y crecimiento recalculados desde el texto", () => {
    const rand = rng(3);
    for (let k = 0; k < 100; k++) {
      const [a, b, c] = SCENE_BY_ID.ventas.make(rand);
      const [u, p] = nums(a.text);
      const R = (u * p) / 1e6;
      expect(a.answer).toBeCloseTo(R, 1);
      expect(b.answer).toBeCloseTo((R * nums(b.text)[0]) / 100, 1);
      expect(c.answer).toBeCloseTo(R * (1 + nums(c.text)[0] / 100), 1);
    }
  });

  it("presupuesto: el recorte deja el gasto sobre el presupuesto", () => {
    const rand = rng(4);
    for (let k = 0; k < 200; k++) {
      const [a, b, c] = SCENE_BY_ID.presupuesto.make(rand);
      const [B, S] = nums(a.text);
      expect(a.answer).toBeCloseTo(((S - B) / B) * 100, 6);
      expect(b.answer).toBeCloseTo(S * (1 - nums(b.text)[0] / 100), 1);
      expect(c.answer).toBeCloseTo(b.answer - B, 1);
      expect(c.answer).toBeGreaterThan(0);
    }
  });

  it("café, fondo, directorio, planilla, proveedor y negociación", () => {
    const rand = rng(5);
    for (let k = 0; k < 100; k++) {
      const [c1, c2, c3] = SCENE_BY_ID.cafe.make(rand);
      const [P, kk] = nums(c1.text);
      expect(c1.answer).toBeCloseTo(P / kk, 1);
      expect(c2.answer).toBeCloseTo(c1.answer * nums(c2.text)[0], 1);
      expect(c3.answer).toBeCloseTo(c2.answer * 30, 1);

      const [f1, f2, f3] = SCENE_BY_ID.fondo.make(rand);
      const [buy, sell] = nums(f1.text);
      expect(f1.answer).toBeCloseTo(sell / buy, 6);
      expect(f2.answer).toBeCloseTo(tirExact(f1.answer, nums(f2.text)[0]), 6);
      expect(f3.answer).toBeCloseTo((sell * nums(f3.text)[0]) / 100, 1);

      const [d1, d2, d3] = SCENE_BY_ID.directorio.make(rand);
      const [v0, v1] = nums(d1.text);
      expect(d1.answer).toBeCloseTo(((v1 - v0) / v0) * 100, 6);
      expect(d2.answer).toBeCloseTo(v1 * (1 + d1.answer / 100), 1);
      expect(Math.abs(d3.answer - 72 / d1.answer)).toBeLessThanOrEqual(0.051);

      const [p1, p2, p3] = SCENE_BY_ID.planilla.make(rand);
      const [n, s] = nums(p1.text);
      expect(p1.answer).toBeCloseTo(n * s, 1);
      expect(p2.answer).toBeCloseTo(p1.answer * (1 + nums(p2.text)[0] / 100), 1);
      expect(p3.answer).toBeCloseTo(p2.answer * 12, 1);

      const [q1, q2, q3] = SCENE_BY_ID.proveedor.make(rand);
      const [usd, fx] = nums(q1.text);
      expect(q1.answer).toBeCloseTo((usd * fx) / 1e6, 1);
      expect(q2.answer).toBeCloseTo(q1.answer * 1.19, 1);
      expect(q3.answer).toBeCloseTo(q2.answer / nums(q3.text)[0], 1);

      const [n1, n2, n3] = SCENE_BY_ID.negociacion.make(rand);
      const [L, d] = nums(n1.text);
      expect(n1.answer).toBeCloseTo(L * (1 - d / 100), 1);
      expect(n2.answer).toBeCloseTo(n1.answer - nums(n2.text)[0], 1);
      expect(n2.answer).toBeGreaterThan(0);
      expect(Math.abs(n3.answer - (n2.answer / n1.answer) * 100)).toBeLessThanOrEqual(0.051);
    }
  });

  it("ejemplos de la ficha", () => {
    const t = { text: "", unit: "millones", scale: 1e6, answer: 14.7, tol: { rel: 0.05 }, steps: ["x"] };
    expect(answerWithUnit(t)).toBe("14,7 millones");
    expect(answerWithUnit({ answer: 24.6, unit: "%" })).toBe("24,6%");
    expect(spoken(reaction("close", t))).toBe("Bien, son catorce coma siete millones.");
    expect(reaction("bad", { ...t, answer: 155.25 })).toBe("No, la cuenta da unos 155 millones.");
    expect(reaction("close", { ...t, answer: 13.57 })).toBe("Bien, son unos 13,6 millones.");
    expect(reaction("skip", { ...t, answer: 3.39 })).toBe("La cuenta da 3,39 millones.");
    expect(reaction("close", { ...t, answer: 84000 })).toBe("Bien, son 84.000 millones.");
    expect(spokenText("Vendimos 4.200 unidades a $3.500 cada una.")).toBe("Vendimos cuatro mil doscientas unidades a tres mil quinientos pesos cada una.");
    expect(spokenText("Somos 21 personas.")).toBe("Somos veintiuna personas.");
    expect(spokenText("Son 201 cuotas.")).toBe("Son doscientas una cuotas.");
    expect(feminine("un millón")).toBe("un millón");
  });
});

describe("conversación: respuesta", () => {
  const t = { text: "", unit: "millones", scale: 1e6, answer: 14.7, tol: { rel: 0.05 }, steps: [] };
  it("3 cifras significativas", () => {
    expect([sig3(155.25), sig3(13.57), sig3(3.39), sig3(556.96), sig3(131250), sig3(0.6)]).toEqual([155, 13.6, 3.39, 557, 131000, 0.6]);
  });
  it("vale en millones o la cifra entera, con ±5%", () => {
    expect(judge(14.7, t)).toBe("exact");
    expect(judge(14_700_000, t)).toBe("exact");
    expect(judge(15, t)).toBe("close");
    expect(judge(15_000_000, t)).toBe("close");
    expect(judge(15.5, t)).toBe("bad");
    expect(judge(147, t)).toBe("zeros");
    expect(judge(null, t)).toBe("skip");
    expect(verdictOk("close")).toBe(true);
    expect(verdictOk("zeros")).toBe(false);
  });
  it("en % el margen es de 1 punto", () => {
    const p = { text: "", unit: "%", answer: 17.6, tol: { abs: 1 }, steps: [] };
    expect(judge(18, p)).toBe("close");
    expect(judge(17.5, p)).toBe("exact");
    expect(judge(19, p)).toBe("bad");
  });
});

describe("conversación: ronda y registro", () => {
  it("las escenas con MOIC y regla del 72 piden esas lecciones", () => {
    expect(scenesFor(() => false).map((s) => s.id)).not.toContain("fondo");
    expect(scenesFor(() => false).map((s) => s.id)).not.toContain("directorio");
    expect(scenesFor(() => true)).toHaveLength(8);
  });

  it("ronda de 3 escenas distintas que evita las de la ronda anterior", () => {
    const rand = rng(9);
    const all = scenesFor(() => true);
    for (let k = 0; k < 50; k++) {
      const last = ["ventas", "cafe", "planilla"];
      const r = talkRound(all, rand, last);
      expect(r).toHaveLength(TALK_SCENES);
      expect(new Set(r.map((x) => x.scene.id)).size).toBe(3);
      for (const x of r) expect(last).not.toContain(x.scene.id);
    }
  });

  it("última ronda y sus escenas, desde el registro", () => {
    const e = (key: string, a = 0, b = 0, answer?: number): LogEntry => ({ at: 1, key, a, b, ms: 1, ok: true, mode: "conversa", ...(answer ? { answer } : {}) });
    const log = [e(talkKey("cafe", 0)), e("cv", 5, 4, 9), e(talkKey("ventas", 0)), e(talkKey("ventas", 2)), e(talkKey("fondo", 1)), e(talkKey("planilla", 0)), e("cv", 7, 6, 9)];
    expect(talkLast(log)).toEqual({ ok: 7, onTime: 6, total: 9 });
    expect(talkLastIds(log).sort()).toEqual(["fondo", "planilla", "ventas"]);
    expect(talkLast([])).toBeNull();
  });

  it("no toca repasos ni calibración y el registro acepta el modo", () => {
    const entry = { at: 1, key: talkKey("ventas", 0), a: 0, b: 0, ms: 4000, ok: true, mode: "conversa" };
    expect(cleanLogEntry(entry)).not.toBeNull();
    expect(isCalibrationEntry(entry as LogEntry)).toBe(false);
    expect(talkKey("ventas", 0).startsWith("s:")).toBe(false);
  });
});
