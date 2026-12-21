import { describe, expect, it } from "vitest";
import { FACTS, factStrategy, factsOfTier, tierOf } from "../src/core/facts";
import { GENERATORS } from "../src/core/generators";
import { LESSONS } from "../src/content/lessons";
import { rng } from "../src/core/session";
import { EAR_ROUND, earRecent, earRound, earVsRead, guardaPhrase, type EarDeps } from "../src/core/oido";
import { guardaKey, guardaLevel, guardaRound } from "../src/core/guarda";
import {
  CEIL, FLOOR, PRESSURE_LIVES, factorText, limitMs, nextFactor, pickPressure, pressureBest, pressureKey, pressureReady, pressureStart, pressureStep,
  type PressureDeps,
} from "../src/core/presion";
import { isCalibrationEntry } from "../src/core/timing";
import { cleanLogEntry, type LogEntry } from "../src/core/storage";
import { aggregateSkills } from "../src/core/daily";

const byId = (id: string) => LESSONS.find((l) => l.id === id)!;
const steps = (f: (typeof FACTS)[number]) => factStrategy(f.pow ? f : { a: f.a, b: f.b }).steps;

const earDeps = (lessons: string[]): EarDeps => ({
  facts: factsOfTier("A1"), lessons,
  generate: (id, r) => GENERATORS[byId(id).techniqueId](r),
  title: (id) => byId(id).title,
  factSteps: steps,
});

describe("De oído", () => {
  it("la ronda tiene 10, con 5 técnicas intercaladas y nunca dos seguidas de la misma", () => {
    const r = rng(5);
    for (let k = 0; k < 50; k++) {
      const q = earRound(earDeps(["x11", "pct", "nik", "iva"]), r);
      expect(q).toHaveLength(EAR_ROUND);
      const skills = q.filter((x) => x.lesson);
      expect(skills).toHaveLength(5);
      const lessonsInOrder = q.map((x) => x.lesson).filter(Boolean);
      for (let i = 1; i < lessonsInOrder.length; i++) expect(lessonsInOrder[i]).not.toBe(lessonsInOrder[i - 1]);
      // intercaladas: nunca más de 2 técnicas seguidas
      for (let i = 2; i < q.length; i++) expect(!!q[i].lesson && !!q[i - 1].lesson && !!q[i - 2].lesson).toBe(false);
      for (const x of q) {
        expect(x.key.startsWith("o:")).toBe(true);
        expect(x.phrase.length).toBeGreaterThan(4);
        expect(/\d/.test(x.phrase)).toBe(false);
      }
    }
  });

  it("sin técnicas aprendidas son 10 hechos, cada uno con su respuesta", () => {
    const q = earRound(earDeps([]), rng(1));
    expect(q.every((x) => !x.lesson)).toBe(true);
    for (const x of q) expect(x.answer).toBe(x.a * x.b);
  });

  it("Guarda de oído dice la cifra y la operación", () => {
    const r = rng(9);
    for (let d = 3; d <= 7; d++) {
      for (let k = 0; k < 40; k++) {
        const g = guardaRound(r, d);
        const s = guardaPhrase(g);
        expect(/\d/.test(s)).toBe(false);
        expect(s).toMatch(/^[A-ZÁÉÍÓÚ].*\. (Más|Por|Dividido|Menos) .*\.$/);
      }
    }
    expect(guardaPhrase({ n: 4380, digits: 4, op: "pct", opText: "+ 15%", answer: 5037, steps: [] }))
      .toBe("Cuatro mil trescientos ochenta. Más quince por ciento.");
    expect(guardaPhrase({ n: 61250, digits: 5, op: "sub", opText: "− 2.500", answer: 58750, steps: [] }))
      .toBe("Sesenta y un mil doscientos cincuenta. Menos dos mil quinientos.");
  });

  it("Guarda de oído tiene su nivel aparte del visual", () => {
    const at = 1;
    const ear: LogEntry[] = Array.from({ length: 10 }, () => ({ at, key: guardaKey(3, true), a: 0, b: 0, ms: 3000, ok: true, mode: "oido" }));
    expect(guardaLevel(ear, true)).toBe(4);
    expect(guardaLevel(ear)).toBe(3);
    const seen: LogEntry[] = Array.from({ length: 10 }, () => ({ at, key: guardaKey(3), a: 0, b: 0, ms: 3000, ok: true, mode: "guarda" }));
    expect(guardaLevel(seen)).toBe(4);
    expect(guardaLevel(seen, true)).toBe(3);
  });

  it("compara de oído con leyendo en los mismos hechos", () => {
    const log: LogEntry[] = [];
    for (let k = 0; k < 6; k++) {
      log.push({ at: k, key: "o:f:7x8", a: 7, b: 8, ms: 2400, ok: true, mode: "oido" });
      log.push({ at: k, key: "f:7x8", a: 7, b: 8, ms: 1600, ok: true, mode: "review" });
    }
    expect(earVsRead(log)).toEqual({ ear: 2400, read: 1600, n: 6 });
    expect(earVsRead(log.slice(0, 4))).toBeNull();
    expect(earRecent(log)).toEqual({ ok: 6, played: 6 });
  });
});

describe("Bajo presión", () => {
  it("la barra: 2× la meta, −7% por acierto, +10% por error, entre 0,7× y 2,5×", () => {
    let f = pressureStart().factor;
    expect(limitMs(1500, f)).toBe(3000);
    for (let k = 0; k < 10; k++) f = nextFactor(f, true);
    expect(limitMs(1500, f)).toBe(1452); // 3 s × 0,93¹⁰ = 1,452 s
    let g = 2;
    let n = 0;
    while (g > FLOOR) { g = nextFactor(g, true); n++; }
    expect(n).toBe(15); // 2 × 0,93¹⁵ < 0,7: piso a los 15 aciertos
    expect(nextFactor(FLOOR, true)).toBe(FLOOR);
    expect(nextFactor(CEIL, false)).toBe(CEIL);
    expect(nextFactor(1, false)).toBeCloseTo(1.1);
    expect(factorText(0.968)).toBe("1,0×");
  });

  it("3 vidas: puntaje, vidas y racha", () => {
    let s = pressureStart();
    expect(s.lives).toBe(PRESSURE_LIVES);
    for (const ok of [true, true, true, false, true, false, true, true, false]) s = pressureStep(s, ok);
    expect(s).toMatchObject({ score: 6, lives: 0, streak: 0, bestStreak: 3 });
  });

  it("elige sin repetir las últimas 6 y en Todo mezcla técnicas sin dos seguidas de la misma", () => {
    const deps: PressureDeps = {
      set: "todo", facts: factsOfTier("A1"), factGoal: (f) => tierOf(f.tier).targetMs, lessons: ["x11", "x5", "dist"],
      generate: (id, r) => GENERATORS[byId(id).techniqueId](r), lessonGoal: (id) => byId(id).targetMs, factSteps: steps,
    };
    const r = rng(3);
    const recent: string[] = [];
    let skills = 0;
    let prevLesson = "";
    for (let k = 0; k < 400; k++) {
      const it = pickPressure(deps, r, recent);
      expect(recent.slice(-6)).not.toContain(it.key);
      const isFact = it.key.startsWith("pr:f:");
      if (!isFact) {
        skills++;
        const lesson = it.key.split(":")[1];
        if (recent.length && !recent[recent.length - 1].startsWith("pr:f:")) expect(lesson).not.toBe(prevLesson);
        prevLesson = lesson;
        expect(it.goalMs).toBe(byId(lesson).targetMs);
      } else expect(it.answer).toBe(it.a * it.b);
      recent.push(it.key);
    }
    expect(skills).toBeGreaterThan(150);
    expect(skills).toBeLessThan(250);
    const tablas = pickPressure({ ...deps, set: "tablas" }, r, []);
    expect(tablas.key.startsWith("pr:f:")).toBe(true);
    expect(tablas.goalMs).toBe(1500);
  });

  it("récord por conjunto y cuándo se puede jugar", () => {
    const log: LogEntry[] = [
      { at: 1, key: pressureKey("tablas"), a: 12, b: 0, ms: 60000, ok: true, mode: "presion" },
      { at: 2, key: pressureKey("tablas"), a: 18, b: 0, ms: 60000, ok: true, mode: "presion" },
      { at: 3, key: pressureKey("todo"), a: 7, b: 0, ms: 60000, ok: true, mode: "presion" },
    ];
    expect(pressureBest(log, "tablas")).toBe(18);
    expect(pressureBest(log, "todo")).toBe(7);
    expect(pressureBest([], "todo")).toBeNull();
    expect(pressureReady("tablas", 36, 0)).toBe(true);
    expect(pressureReady("todo", 36, 0)).toBe(false);
  });
});

describe("los modos no tocan repasos ni calibración", () => {
  it("las claves o: y pr: no cuentan para calibrar ni para el repaso de técnicas", () => {
    const log: LogEntry[] = [
      { at: 1, key: "o:f:7x8", a: 7, b: 8, ms: 900, ok: true, mode: "oido" },
      { at: 1, key: "pr:f:7x8", a: 7, b: 8, ms: 900, ok: true, mode: "presion" },
    ];
    expect(log.filter(isCalibrationEntry)).toHaveLength(0);
    expect(Object.keys(aggregateSkills([{ key: "o:x11", ok: true, ms: 1 }, { key: "pr:x11:12:11", ok: true, ms: 1 }]))).toHaveLength(0);
  });

  it("el registro guardado acepta los modos nuevos", () => {
    expect(cleanLogEntry({ at: 1, key: "go:4", a: 1, b: 0, ms: 10, ok: true, mode: "oido" })?.mode).toBe("oido");
    expect(cleanLogEntry({ at: 1, key: "pr:tablas", a: 9, b: 0, ms: 10, ok: true, mode: "presion" })?.mode).toBe("presion");
  });
});

describe("voz: clip mudo para iOS", () => {
  it("es un WAV PCM válido de 0,05 s en silencio", async () => {
    const { silentWav } = await import("../src/ui/voz");
    const b = silentWav();
    const v = new DataView(b.buffer);
    const tag = (at: number) => String.fromCharCode(...b.slice(at, at + 4));
    expect([tag(0), tag(8), tag(12), tag(36)]).toEqual(["RIFF", "WAVE", "fmt ", "data"]);
    expect(v.getUint32(4, true)).toBe(b.length - 8);
    expect(v.getUint16(20, true)).toBe(1); // PCM
    const rate = v.getUint32(24, true), n = v.getUint32(40, true);
    expect(n / rate).toBeCloseTo(0.05, 5);
    expect(b.slice(44).every((x) => x === 128)).toBe(true);
  });
});
