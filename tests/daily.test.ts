import { describe, expect, it } from "vitest";
import { BONUS_MAX, aggregateSkills, bonusSkills, buildDaily, hasRepeats, interleave, separate, skillKey, skillSlots } from "../src/core/daily";
import { CONFUSES } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { DAY } from "../src/core/srs";
import { SESSION_LENGTHS, emptyProgress } from "../src/core/storage";

const T0 = Date.UTC(2026, 9, 20, 12);
const L = [{ id: "x11", techniqueId: "mul.x11-y-x101" }];

describe("sesión diaria con habilidades", () => {
  it("sin lecciones completadas: solo hechos", () => {
    const q = buildDaily(emptyProgress(), L, T0, 1);
    expect(q).toHaveLength(25);
    expect(q.every((x) => x.key.startsWith("f:"))).toBe(true);
  });
  it("con ×11 aprendido y vencido: agrega 3 problemas intercalados", () => {
    const p = emptyProgress();
    p.lessons.x11 = { completedAt: T0 - DAY, bestBoss: 10 };
    const q = buildDaily(p, L, T0, 1);
    const s = q.filter((x) => x.key === skillKey("x11"));
    expect(s).toHaveLength(3);
    expect(q).toHaveLength(25);
    s.forEach((x) => expect(x.answer).toBe(x.a * 11));
    expect(q[0].key).not.toBe("s:x11");
  });
  it("las habilidades con enunciado propio llevan su enunciado y su coma al repaso", () => {
    const p = emptyProgress();
    p.lessons.pct = { completedAt: T0 - DAY, bestBoss: 10 };
    p.lessons.comp = { completedAt: T0 - DAY, bestBoss: 10 };
    const q = buildDaily(p, [{ id: "pct", techniqueId: "fin.bloques-de-10-5-y-1" }, { id: "comp", techniqueId: "sum.compensacion" }], T0, 3);
    const pct = q.filter((x) => x.key === "s:pct");
    expect(pct).toHaveLength(3);
    pct.forEach((x) => {
      expect(x.comma).toBe(true);
      expect(x.display?.parts[0]).toBe(`${x.a}%`);
      expect(x.answer).toBeCloseTo((x.a * x.b) / 100, 9);
    });
    q.filter((x) => x.key === "s:comp").forEach((x) => {
      expect(x.display).toBeUndefined();
      expect(x.answer).toBe(x.op === "+" ? x.a + x.b : x.a - x.b);
    });
  });
  it("habilidad no vencida no aparece", () => {
    const p = emptyProgress();
    p.lessons.x11 = { completedAt: T0, bestBoss: 10 };
    p.items["s:x11"] = { interval: 3, ease: 2.5, due: T0 + 2 * DAY, reps: 2, lapses: 0, history: [] };
    expect(buildDaily(p, L, T0, 1).some((x) => x.key === "s:x11")).toBe(false);
  });
  it("agrega resultados por habilidad", () => {
    const a = aggregateSkills([
      { key: "s:x11", ok: true, ms: 3000 },
      { key: "f:7x8", ok: false, ms: 1 },
      { key: "s:x11", ok: false, ms: 5000 },
      { key: "s:x11", ok: true, ms: 4000 },
    ]);
    expect(a["s:x11"]).toEqual({ ok: false, ms: 4000 });
    // un reintento correcto no borra el error ni entra a la mediana
    const b = aggregateSkills([{ key: "s:x11", ok: false, ms: 5000 }, { key: "s:x11", ok: true, ms: 800, retry: true }]);
    expect(b["s:x11"]).toEqual({ ok: false, ms: 5000 });
    expect(a["f:7x8"]).toBeUndefined();
  });
});

describe("intercalado y pares confundibles (hito D)", () => {
  const k = (s: string) => s.split("").map((key) => ({ key }));
  it("intercala: nunca dos seguidas de la misma, si se puede", () => {
    const out = interleave(k("aaabbbccc"));
    expect(hasRepeats(out)).toBe(false);
    expect(out.map((x) => x.key).sort().join("")).toBe("aaabbbccc");
    expect(hasRepeats(interleave(k("aaab")))).toBe(true); // imposible separar 3 de 4
    expect(interleave(k("aaab")).map((x) => x.key).join("")).toBe("abaa");
  });
  it("separar arregla choques sin perder preguntas", () => {
    const out = separate(k("xaaxyz"));
    expect(hasRepeats(out)).toBe(false);
    expect(out).toHaveLength(6);
  });
  it("con varias técnicas vencidas, la sesión nunca pone dos seguidas de la misma", () => {
    const p = emptyProgress();
    for (const l of LESSONS) p.lessons[l.id] = { completedAt: T0 - DAY, bestBoss: 10 };
    for (let seed = 1; seed <= 20; seed++) {
      const q = buildDaily(p, LESSONS, T0, seed, CONFUSES);
      expect(hasRepeats(q), `semilla ${seed}`).toBe(false);
      // todas vencidas: no hay pares extra (todas se califican)
      expect(q.some((x) => x.bonus)).toBe(false);
      for (const l of LESSONS.slice(0, skillSlots(25))) expect(q.filter((x) => x.key === skillKey(l.id))).toHaveLength(3);
    }
  });
  it("la sesión dura lo que promete Ajustes, aunque haya muchas técnicas vencidas", () => {
    const p = emptyProgress();
    for (const l of LESSONS) p.lessons[l.id] = { completedAt: T0 - DAY, bestBoss: 10 };
    for (const length of SESSION_LENGTHS) {
      p.settings.sessionLength = length;
      const q = buildDaily(p, LESSONS, T0, 3, CONFUSES);
      expect(q, `largo ${length}`).toHaveLength(length);
      expect(new Set(q.filter((x) => x.key.startsWith("s:")).map((x) => x.key)).size).toBe(skillSlots(length));
      expect(q.some((x) => x.key.startsWith("f:"))).toBe(true);
    }
    expect(SESSION_LENGTHS.map(skillSlots)).toEqual([2, 3, 5, 10]);
  });
  it("si no caben todas, entran las más atrasadas", () => {
    const p = emptyProgress();
    LESSONS.slice(0, 12).forEach((l, i) => {
      p.lessons[l.id] = { completedAt: T0 - 30 * DAY, bestBoss: 10 };
      p.items[skillKey(l.id)] = { interval: 3, ease: 2.5, due: T0 - (i + 1) * DAY, reps: 2, lapses: 0, history: [] };
    });
    const q = buildDaily(p, LESSONS, T0, 3, CONFUSES);
    const got = new Set(q.filter((x) => x.key.startsWith("s:")).map((x) => x.key));
    expect([...got].sort()).toEqual(LESSONS.slice(7, 12).map((l) => skillKey(l.id)).sort());
    expect(q.some((x) => x.bonus)).toBe(false);
  });
  it("una técnica vencida trae una pregunta de su par aprendido, que no se califica", () => {
    const p = emptyProgress();
    p.lessons.nik = { completedAt: T0 - DAY, bestBoss: 10 };
    p.lessons.dsq = { completedAt: T0 - DAY, bestBoss: 10 };
    p.items["s:dsq"] = { interval: 3, ease: 2.5, due: T0 + 2 * DAY, reps: 2, lapses: 0, history: [] };
    const q = buildDaily(p, LESSONS, T0, 5, CONFUSES);
    expect(q.filter((x) => x.key === "s:nik" && !x.bonus)).toHaveLength(3);
    const extra = q.filter((x) => x.bonus);
    expect(extra).toHaveLength(1);
    expect(extra[0].key).toBe("s:dsq");
    expect(extra[0].answer).toBe(extra[0].a * extra[0].b);
    expect(hasRepeats(q)).toBe(false);
    const agg = aggregateSkills([{ key: "s:dsq", ok: false, ms: 9000, bonus: true }, { key: "s:nik", ok: true, ms: 3000 }]);
    expect(agg["s:dsq"]).toBeUndefined();
  });
  it("máximo BONUS_MAX pares por sesión y solo de técnicas aprendidas", () => {
    const p = emptyProgress();
    for (const id of ["x11", "x9", "nik", "dsq", "pct", "var"]) p.lessons[id] = { completedAt: T0 - DAY, bestBoss: 10 };
    for (const id of ["x9", "dsq", "var"]) p.items[`s:${id}`] = { interval: 3, ease: 2.5, due: T0 + 2 * DAY, reps: 2, lapses: 0, history: [] };
    const due = LESSONS.filter((l) => ["x11", "nik", "pct"].includes(l.id));
    const b = bonusSkills(p, LESSONS, due, CONFUSES);
    expect(b.length).toBe(BONUS_MAX);
    expect(b.map((l) => l.id)).toEqual(["x9", "var"]); // en el orden de la ruta: ×11 y % antes que Nikhilam
  });
});
