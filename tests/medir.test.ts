import { describe, expect, it } from "vitest";
import { CONFUSES } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { RUTAS, RUTA_BY_ID, routeIds } from "../src/content/rutas";
import { mergeProgress, parseBackup, toBackup } from "../src/core/backup";
import { buildDaily, skillKey, skillSlots, skillsDue } from "../src/core/daily";
import { FACT_BY_ID, factsOfTier, tierOf } from "../src/core/facts";
import { GENERATORS } from "../src/core/generators";
import { FIX_AT_ONCE, FIX_DAYS, lessonLadder, lessonPacing, okDaysOf, reviewSkill } from "../src/core/ladder";
import {
  NOT_MEASURED, REMEASURE_DAYS, SITTING, STOP_AFTER, applyVerdict, goesBack, isGiven, isShort, isVerdictEntry, measuredOf, shortMinutes, shouldStop,
  sittingMinutes, toMeasure, unconfirmed, verdictOf, type Verdict,
} from "../src/core/medir";
import { recordAnswer, type AnswerLike } from "../src/core/sesion";
import { rng } from "../src/core/session";
import { DAY, newItem, review } from "../src/core/srs";
import { emptyProgress, migrate, type Progress, type RouteGoal } from "../src/core/storage";

const T0 = new Date(2026, 11, 28, 20).getTime();
const L = (id: string) => LESSONS.find((l) => l.id === id)!;
const ok = (ms: number) => ({ ok: true, ms });
const give = (p: Progress, id: string, at = T0, v: Verdict = "sabida") => applyVerdict(p, L(id), v, v === "aprender" ? [{ ok: false, ms: 9000 }] : [ok(3000), ok(3000)], at);
const answer = (id: string, good: boolean, retry = false): AnswerLike => ({ key: skillKey(id), a: 1, b: 1, answer: 1, ok: good, ms: 4000, skipped: false, retry, mode: "review" });

describe("veredicto de una técnica", () => {
  const goal = 6000;
  it("un error la deja por aprender, aunque las otras salgan", () => {
    expect(verdictOf([{ ok: false, ms: 1000 }], goal)).toBe("aprender");
    expect(verdictOf([ok(1000), { ok: false, ms: 1000 }], goal)).toBe("aprender");
    expect(verdictOf([ok(7000), ok(7000), { ok: false, ms: 1000 }], goal)).toBe("aprender");
  });
  it("una sola bien no alcanza", () => expect(verdictOf([ok(1000)], goal)).toBeNull());
  it("dos bien: bajo la meta sabida, sobre el doble corta, entre medio una más", () => {
    expect(verdictOf([ok(5000), ok(7000)], goal)).toBe("sabida");
    expect(verdictOf([ok(6100), ok(6100)], goal)).toBeNull();
    expect(verdictOf([ok(12000), ok(12000)], goal)).toBeNull();
    expect(verdictOf([ok(12000), ok(12100)], goal)).toBe("corta");
  });
  it("la tercera decide con la vara de Fluida", () => {
    expect(verdictOf([ok(9000), ok(12000), ok(30000)], goal)).toBe("sabida");
    expect(verdictOf([ok(9000), ok(13000), ok(13000)], goal)).toBe("corta");
  });
  it("se corta con 5 seguidas falladas, no con 5 en total", () => {
    const r = (s: string) => [...s].map((c) => ({ ok: c === "1" }));
    expect(STOP_AFTER).toBe(5);
    expect(shouldStop(r("0000"))).toBe(false);
    expect(shouldStop(r("00000"))).toBe(true);
    expect(shouldStop(r("00100100"))).toBe(false);
    expect(shouldStop(r("1100000"))).toBe(true);
  });
});

describe("qué se mide", () => {
  it("nada que se responda con botones: adivinar pesa demasiado", () => {
    for (const l of LESSONS) {
      const rand = rng(11);
      const keyed = Array.from({ length: 60 }, (_, k) => GENERATORS[l.techniqueId](rand, { hard: k % 2 === 1 })).some((p) => !!p.keys);
      if (keyed) expect(NOT_MEASURED, l.id).toContain(l.id);
    }
    for (const id of NOT_MEASURED) expect(LESSONS.some((l) => l.id === id), id).toBe(true);
  });
  it("sigue el orden de la ruta, sin lo aprendido ni lo medido hace poco", () => {
    const route = RUTA_BY_ID.entrevista.ids;
    let p = emptyProgress(T0);
    expect(toMeasure(p, route, T0).slice(0, 4)).toEqual(["a2", "pct", "div", "comp"]);
    p = { ...p, lessons: { pct: { completedAt: T0, bestBoss: 9 } } };
    p = give(p, "div", T0, "aprender");
    expect(toMeasure(p, route, T0).slice(0, 2)).toEqual(["a2", "comp"]);
    expect(toMeasure(p, route, T0 + REMEASURE_DAYS * DAY)).toContain("div");
    expect(toMeasure(p, route, T0 + REMEASURE_DAYS * DAY)).not.toContain("pct");
  });
  it("cada medición de cada ruta es corta", () => {
    for (const r of RUTAS) {
      const ids = toMeasure(emptyProgress(T0), r.ids, T0);
      for (let k = 0; k < ids.length; k += SITTING) expect(sittingMinutes(ids.slice(k, k + SITTING).map(L)), `${r.id} ${k}`).toBeLessThanOrEqual(8);
    }
    expect(sittingMinutes(toMeasure(emptyProgress(T0), RUTA_BY_ID.entrevista.ids, T0).slice(0, SITTING).map(L))).toBeLessThanOrEqual(5);
  });
  it("la lección corta es más corta en todas", () => {
    for (const l of LESSONS) expect(shortMinutes(l.minutes), l.id).toBeLessThan(l.minutes);
  });
});

describe("guardar el veredicto", () => {
  it("una técnica ya aprendida no cambia en nada", () => {
    const base = emptyProgress(T0);
    const p: Progress = { ...base, lessons: { pct: { completedAt: T0 - DAY, bestBoss: 9 } }, items: { "s:pct": reviewSkill(newItem(T0), { ...ok(3000), at: T0 }, 6000) } };
    for (const v of ["sabida", "corta", "aprender"] as Verdict[]) expect(give(p, "pct", T0 + DAY, v)).toBe(p);
  });
  it("solo agrega: lo que había queda idéntico y el original no se muta", () => {
    const p: Progress = { ...emptyProgress(T0), lessons: { x5: { completedAt: T0, bestBoss: 10 } }, items: { "f:7x8": newItem(T0), "s:x5": newItem(T0) } };
    const copy = structuredClone(p);
    const q = ["pct", "div", "comp"].reduce((s, id) => give(s, id), p);
    expect(p).toEqual(copy);
    expect(q.lessons.x5).toEqual(copy.lessons.x5);
    expect(q.items["f:7x8"]).toEqual(copy.items["f:7x8"]);
    expect(q.items["s:x5"]).toEqual(copy.items["s:x5"]);
    expect(q.settings).toEqual(copy.settings);
  });
  it("sabida cuenta como aprendida, con el primer día de los 3; corta y aprender no", () => {
    const p = give(give(give(emptyProgress(T0), "pct"), "div", T0, "aprender"), "comp", T0, "corta");
    // una corta de verdad: dos bien, lentas
    expect(Object.keys(p.lessons)).toEqual(["pct"]);
    expect(isGiven(p.lessons.pct)).toBe(true);
    expect(lessonLadder(p, L("pct"), T0).stage).toBe("aprendida");
    expect(okDaysOf(p.items["s:pct"])).toBe(1);
    expect(measuredOf(p.log)).toEqual({ pct: { verdict: "sabida", at: T0 }, div: { verdict: "aprender", at: T0 }, comp: { verdict: "corta", at: T0 } });
    expect(isShort(p, "comp")).toBe(true);
    expect(isShort(p, "div")).toBe(false);
    expect(isShort({ ...p, lessons: { ...p.lessons, comp: { completedAt: T0, bestBoss: 8 } } }, "comp")).toBe(false);
    expect(p.log.every(isVerdictEntry)).toBe(true);
    expect(isVerdictEntry({ key: "dg:pct:12%50" })).toBe(false);
  });
  it("entran al repaso de a 2 por día, desde pasado mañana", () => {
    let p = emptyProgress(T0);
    for (const id of RUTA_BY_ID.entrevista.ids.slice(0, 7)) p = give(p, id);
    const days = Object.values(p.items).map((s) => (s.due - T0) / DAY);
    expect(days).toEqual([2, 2, 3, 3, 4, 4, 5]);
    expect(skillsDue(p, LESSONS, T0 + DAY)).toEqual([]);
  });
  it("no ocupan lugar entre las que se están fijando", () => {
    let p = emptyProgress(T0);
    for (const id of ["pct", "div", "comp", "dist"]) p = give(p, id);
    const pace = lessonPacing(p, LESSONS, T0, routeIds("entrevista"));
    expect(pace.fixing).toEqual([]);
    expect(pace.ready).toBe(true);
    expect(pace.next?.id).toBe("bloques");
    expect(unconfirmed(p)).toHaveLength(4);
  });
  it("sobrevive a guardar, cargar y respaldar sin cambiar de versión", () => {
    const p = give(give(emptyProgress(T0), "pct"), "comp", T0, "corta");
    const back = migrate(JSON.parse(JSON.stringify(p)), T0);
    expect(back).toEqual(p);
    const file = parseBackup(toBackup(p, T0), T0);
    if (!file.ok) throw new Error(file.error);
    const merged = mergeProgress(emptyProgress(T0), file.progress);
    expect(isGiven(merged.lessons.pct)).toBe(true);
    expect(isShort(merged, "comp")).toBe(true);
    // en el otro teléfono sí jugó el jefe: manda el jefe
    const real = { ...emptyProgress(T0), lessons: { pct: { completedAt: T0, bestBoss: 9 } } };
    expect(isGiven(mergeProgress(p, real).lessons.pct)).toBe(false);
  });
});

describe("confirmarla en las sesiones", () => {
  const p0 = give(emptyProgress(T0), "pct");
  const play = (p: Progress, marks: boolean[], at = T0 + 2 * DAY, retry: boolean[] = []) => {
    const before = p.items;
    const rs: AnswerLike[] = [];
    let q = p;
    marks.forEach((m, k) => { rs.push(answer("pct", m, retry[k])); q = recordAnswer(q, rs[rs.length - 1], at + k, 6000, { before, results: [...rs] }); });
    return q;
  };
  it("bien 2 días más y queda Fijada", () => {
    let p = play(p0, [true, true, true]);
    expect(unconfirmed(p)).toEqual(["pct"]);
    p = play(p, [true, true, true], T0 + 5 * DAY);
    expect(lessonLadder(p, L("pct"), T0 + 5 * DAY).level).toBeGreaterThanOrEqual(2);
    expect(unconfirmed(p)).toEqual([]);
  });
  it("un error es un error: sigue aprendida", () => expect(play(p0, [true, false, true]).lessons.pct).toBeTruthy());
  it("dos errores la devuelven a la ruta, con su historial", () => {
    const p = play(p0, [false, true, false]);
    expect(p.lessons.pct).toBeUndefined();
    expect(p.items["s:pct"].history).toHaveLength(2);
    expect(lessonPacing({ ...p, lessons: { a2: { completedAt: T0, bestBoss: 9 }, ...p.lessons } }, LESSONS, T0 + 2 * DAY, routeIds("entrevista")).next?.id).toBe("pct");
    expect(isShort(p, "pct")).toBe(false);
  });
  it("los reintentos no cuentan como segundo error", () => {
    expect(play(p0, [false, true, true, false], undefined, [false, false, false, true]).lessons.pct).toBeTruthy();
  });
  it("con jefe aprobado o ya Fijada, nada la saca", () => {
    const real = { ...p0, lessons: { pct: { completedAt: T0, bestBoss: 8 } } };
    expect(play(real, [false, false, false]).lessons.pct).toEqual(real.lessons.pct);
    const fixed = play(play(p0, [true]), [true], T0 + 5 * DAY);
    expect(okDaysOf(fixed.items["s:pct"])).toBe(FIX_DAYS);
    expect(play(fixed, [false, false, false], T0 + 9 * DAY).lessons.pct).toBeTruthy();
    expect(goesBack(undefined, {}, "s:pct", [])).toBe(false);
  });
});

/** Seguir Hoy todos los días, después de una medición donde ya sabía `known` técnicas del comienzo de la ruta. */
function follow(goal: RouteGoal, known: number, seed: number) {
  let s = seed;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let p = emptyProgress(T0);
  for (const f of factsOfTier("A1")) p.items[f.id] = review(newItem(T0), { ok: true, ms: 2500, at: T0 }, 1500);
  const ids = RUTA_BY_ID[goal].ids;
  for (const id of toMeasure(p, ids, T0).slice(0, known)) p = give(p, id);
  let left = 0, most = 0, d = 0;
  for (; d < 400; d++) {
    const now = T0 + d * DAY;
    left = Math.max(left, skillsDue(p, LESSONS, now).length - skillSlots(p.settings.sessionLength));
    const good: Record<string, boolean> = {};
    for (const q of buildDaily(p, LESSONS, now, now + seed, CONFUSES)) if (!q.bonus) good[q.key] = (good[q.key] ?? true) && rand() < 0.95;
    for (const [k, g] of Object.entries(good)) {
      const l = LESSONS.find((x) => skillKey(x.id) === k);
      const goalMs = l ? l.targetMs : tierOf(FACT_BY_ID[k].tier).targetMs;
      p.items[k] = (l ? reviewSkill : review)(p.items[k] ?? newItem(now), { ok: g, ms: goalMs * (0.8 + 0.8 * rand()), at: now }, goalMs);
    }
    const pace = lessonPacing(p, LESSONS, now, ids);
    most = Math.max(most, pace.fixing.length);
    if (!ids.some((id) => !p.lessons[id])) break;
    if (!pace.ready || !pace.next) continue;
    p.lessons[pace.next.id] = { completedAt: now, bestBoss: 9 };
    p.items[skillKey(pace.next.id)] = reviewSkill(newItem(now), { ok: true, ms: pace.next.targetMs, at: now }, pace.next.targetMs);
  }
  return { days: d, most, left };
}

describe("cuánto acorta la ruta, simulado con el repaso real", () => {
  it("cada técnica sabida ahorra más de un día y no junta repasos", () => {
    for (const seed of [7, 77]) {
      const none = follow("entrevista", 0, seed), six = follow("entrevista", 6, seed), all = follow("entrevista", 12, seed);
      expect(none.days - six.days).toBeGreaterThan(6);
      expect(none.days - all.days).toBeGreaterThan(12);
      expect(all.most).toBeLessThanOrEqual(FIX_AT_ONCE);
      expect(all.left).toBeLessThanOrEqual(none.left + 1);
    }
  });
});
