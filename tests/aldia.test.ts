import { describe, expect, it } from "vitest";
import { CONFUSES } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { RUTA_BY_ID } from "../src/content/rutas";
import {
  BACK_PER_DAY, RECALL_MIN, RECALL_REST_DAYS, RUSTY_INTERVAL, applyRecall, catchUp, dimOf, recallMinutes, recallOf, recalledOf, refreshed,
  toRecall, toRefresh, type Recall,
} from "../src/core/aldia";
import { mergeProgress, parseBackup, toBackup } from "../src/core/backup";
import { buildDaily, dueKeys, skillKey } from "../src/core/daily";
import { FACT_BY_ID, factsOfTier, tierOf } from "../src/core/facts";
import { lessonLadder, lessonPacing, reviewSkill } from "../src/core/ladder";
import { NOT_MEASURED, SITTING, isVerdictEntry, measuredOf } from "../src/core/medir";
import { DAY, newItem, review } from "../src/core/srs";
import { dayKey, emptyProgress, migrate, type Progress } from "../src/core/storage";

const T0 = new Date(2026, 10, 20, 20).getTime();
const L = (id: string) => LESSONS.find((l) => l.id === id)!;
const ok = (ms = 3000) => ({ ok: true, ms }), bad = { ok: false, ms: 9000 }, skip = { ok: false, ms: 2000, skipped: true };
const ROUTE = RUTA_BY_ID.entrevista.ids.filter((id) => !NOT_MEASURED.includes(id));

/** n técnicas aprendidas y repasadas bien los días 0, 1 y 4; después, nada. */
const learned = (n: number): Progress => {
  const p = emptyProgress(T0);
  for (const id of ROUTE.slice(0, n)) {
    let s = newItem(T0);
    for (const d of [0, 1, 4]) s = reviewSkill(s, { ok: true, ms: L(id).targetMs, at: T0 + d * DAY }, L(id).targetMs);
    p.lessons[id] = { completedAt: T0, bestBoss: 9 };
    p.items[skillKey(id)] = s;
  }
  return p;
};
const BACK = T0 + 34 * DAY;
const TRIES: Record<Recall, { ok: boolean; ms: number }[]> = { firme: [ok(), ok()], oxidada: [ok(), bad], olvidada: [bad, bad] };
const mark = (p: Progress, id: string, v: Recall, at = BACK) => applyRecall(p, L(id), v, TRIES[v], at);

describe("veredicto", () => {
  const goal = 6000;
  it("dos preguntas, para distinguir un desliz de un olvido", () => {
    expect(recallOf([ok()], goal)).toBeNull();
    expect(recallOf([bad], goal)).toBeNull();
    expect(recallOf([ok(), ok()], goal)).toBe("firme");
    expect(recallOf([ok(), bad], goal)).toBe("oxidada");
    expect(recallOf([bad, ok()], goal)).toBe("oxidada");
    expect(recallOf([bad, bad], goal)).toBe("olvidada");
  });
  it("No sé a la primera decide; a la segunda es un desliz", () => {
    expect(recallOf([skip], goal)).toBe("olvidada");
    expect(recallOf([ok(), skip], goal)).toBe("oxidada");
  });
  it("bien pero sobre el doble de la meta es oxidada", () => {
    expect(recallOf([ok(12_000), ok(12_000)], goal)).toBe("firme");
    expect(recallOf([ok(12_000), ok(12_100)], goal)).toBe("oxidada");
  });
});

describe("qué se mide", () => {
  it("solo lo aprendido, de lo más olvidado a lo más reciente, sin lo que se responde con botones", () => {
    const p = learned(5);
    p.items[skillKey(ROUTE[3])].history.forEach((h) => { h.at -= 9 * DAY; });
    p.lessons.divi = { completedAt: T0, bestBoss: 9 };
    const ids = toRecall(p, LESSONS, BACK);
    expect(ids).toHaveLength(5);
    expect(ids[0]).toBe(ROUTE[3]);
    expect(toRecall(emptyProgress(T0), LESSONS, BACK)).toEqual([]);
  });
  it("no pregunta lo que respondiste esta semana y no vence", () => {
    const p = learned(3);
    const k = skillKey(ROUTE[0]);
    p.items[k] = { ...p.items[k], due: BACK + 20 * DAY, history: [{ ok: true, ms: 1, at: BACK - DAY }] };
    expect(toRecall(p, LESSONS, BACK)).not.toContain(ROUTE[0]);
    expect(toRecall(p, LESSONS, BACK + RECALL_REST_DAYS * DAY)).toContain(ROUTE[0]);
  });
  it("lo medido no se repite en la semana", () => {
    let p = learned(4);
    for (const v of ["firme", "oxidada", "olvidada"] as Recall[]) p = mark(p, ROUTE[["firme", "oxidada", "olvidada"].indexOf(v)], v);
    expect(toRecall(p, LESSONS, BACK)).toEqual([ROUTE[3]]);
  });
  it("una medición completa es corta y se apaga con los días", () => {
    for (let k = 0; k + SITTING <= ROUTE.length; k += SITTING) expect(recallMinutes(ROUTE.slice(k, k + SITTING).map(L))).toBeLessThanOrEqual(8);
    const st = learned(1).items[skillKey(ROUTE[0])];
    expect(dimOf(st, T0 + 4 * DAY)).toBe(0);
    expect(dimOf(st, T0 + 19 * DAY)).toBeCloseTo(0.5);
    expect(dimOf(st, T0 + 400 * DAY)).toBe(1);
  });
});

describe("guardar el veredicto", () => {
  it("nunca quita una lección ni historial, y no muta", () => {
    const p = learned(6), copy = structuredClone(p);
    let q = p;
    (["firme", "oxidada", "olvidada", "olvidada", "oxidada", "firme"] as Recall[]).forEach((v, k) => { q = mark(q, ROUTE[k], v); });
    expect(p).toEqual(copy);
    expect(q.lessons).toEqual(copy.lessons);
    for (const k of Object.keys(copy.items)) expect(q.items[k].history.slice(0, 3)).toEqual(copy.items[k].history);
    expect(q.stats).toEqual(copy.stats);
  });
  it("una no aprendida no cambia", () => {
    const p = learned(1);
    expect(mark(p, ROUTE[5], "olvidada")).toBe(p);
  });
  it("firme y vencida: cuenta como su repaso; firme sin vencer: nada se mueve", () => {
    const p = learned(1), k = skillKey(ROUTE[0]);
    const q = mark(p, ROUTE[0], "firme");
    expect(q.items[k].due).toBeGreaterThan(BACK + 7 * DAY);
    const early = { ...p, items: { [k]: { ...p.items[k], due: BACK + 9 * DAY } } };
    expect(mark(early, ROUTE[0], "firme").items).toBe(early.items);
  });
  it("lo que no salió vuelve de a dos por día desde mañana, también en una segunda medición", () => {
    let p = learned(9);
    ROUTE.slice(0, 5).forEach((id, k) => { p = mark(p, id, k % 2 ? "oxidada" : "olvidada"); });
    ROUTE.slice(5, 9).forEach((id) => { p = mark(p, id, "oxidada", BACK + 3_600_000); });
    const load: Record<string, number> = {};
    for (const id of ROUTE.slice(0, 9)) { const d = dayKey(p.items[skillKey(id)].due); load[d] = (load[d] ?? 0) + 1; expect(p.items[skillKey(id)].interval).toBeLessThanOrEqual(RUSTY_INTERVAL); }
    expect(Object.values(load).every((n) => n <= BACK_PER_DAY)).toBe(true);
    expect(Object.keys(load).sort()[0]).toBe(dayKey(BACK + DAY));
    expect(dueKeys(p, LESSONS, BACK)).toEqual([]);
  });
  it("el peldaño baja si no salió y se mantiene Fijada", () => {
    const p = learned(1);
    expect(lessonLadder(p, L(ROUTE[0]), T0 + 5 * DAY).level).toBeGreaterThanOrEqual(3);
    expect(lessonLadder(mark(p, ROUTE[0], "olvidada"), L(ROUTE[0]), BACK).stage).toBe("fijada");
  });
  it("sobrevive a guardar y respaldar, y no se mezcla con Lo que ya sabes", () => {
    const p = mark(mark(learned(2), ROUTE[0], "olvidada"), ROUTE[1], "oxidada");
    expect(migrate(JSON.parse(JSON.stringify(p)), BACK)).toEqual(p);
    const file = parseBackup(toBackup(p, BACK), BACK);
    if (!file.ok) throw new Error(file.error);
    expect(toRefresh(mergeProgress(emptyProgress(BACK), file.progress))).toEqual([ROUTE[0]]);
    expect(measuredOf(p.log)).toEqual({});
    expect(recalledOf(p.log)[ROUTE[1]]).toEqual({ verdict: "oxidada", at: BACK });
    expect(p.log.every(isVerdictEntry)).toBe(true);
    expect(isVerdictEntry({ key: "rm:pct:12%50" })).toBe(false);
  });
});

describe("refrescar", () => {
  it("aprobar el jefe la saca de la lista y vuelve mañana", () => {
    const p = mark(learned(2), ROUTE[0], "olvidada");
    expect(toRefresh(p)).toEqual([ROUTE[0]]);
    const at = BACK + 600_000;
    const items = refreshed(p, L(ROUTE[0]), 4000, at);
    expect(toRefresh({ ...p, items })).toEqual([]);
    expect(items[skillKey(ROUTE[0])].due).toBe(at + DAY);
  });
  it("también sale de la lista si sale bien en una sesión, no si vuelve a fallar", () => {
    const p = mark(learned(1), ROUTE[0], "olvidada"), k = skillKey(ROUTE[0]);
    const play = (good: boolean) => ({ ...p, items: { [k]: reviewSkill(p.items[k], { ok: good, ms: 4000, at: BACK + DAY }, 6000) } });
    expect(toRefresh(play(false))).toEqual([ROUTE[0]]);
    expect(toRefresh(play(true))).toEqual([]);
  });
  it("repetir cualquier otra lección aprendida no mueve nada", () => {
    const p = mark(learned(2), ROUTE[0], "olvidada");
    expect(refreshed(p, L(ROUTE[1]), 4000, BACK)).toBe(p.items);
  });
});

describe("cuándo lo ofrece Hoy", () => {
  it("después de una pausa sí, al día no, y se va al medir", () => {
    let p = learned(5);
    expect(catchUp(p, LESSONS, T0 + 4 * DAY)).toBeNull();
    expect(catchUp(p, LESSONS, BACK)?.skills).toHaveLength(5);
    ROUTE.slice(0, 5).forEach((id) => { p = mark(p, id, "oxidada"); });
    expect(catchUp(p, LESSONS, BACK)).toBeNull();
    expect(catchUp(learned(RECALL_MIN - 1), LESSONS, BACK)).toBeNull();
  });
  it("las tablas entran con un cuarto apagado", () => {
    const p = emptyProgress(T0);
    const a1 = factsOfTier("A1");
    a1.forEach((f, k) => { p.items[f.id] = { ...review(newItem(T0), { ok: true, ms: 1000, at: T0 }, 1500), due: k < 8 ? T0 : BACK + DAY }; });
    expect(catchUp(p, LESSONS, BACK)).toBeNull();
    p.items[a1[8].id].due = T0;
    expect(catchUp(p, LESSONS, BACK)).toEqual({ tables: 9, skills: [] });
  });
  it("practicando todos los días casi nunca aparece", () => {
    let s = 7;
    const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const p = emptyProgress(T0);
    for (const f of factsOfTier("A1")) p.items[f.id] = review(newItem(T0), { ok: true, ms: 2500, at: T0 }, 1500);
    let shown = 0;
    for (let d = 0; d < 120; d++) {
      const now = T0 + d * DAY;
      if (catchUp(p, LESSONS, now)) shown++;
      const good: Record<string, boolean> = {};
      for (const q of buildDaily(p, LESSONS, now, now + 7, CONFUSES)) if (!q.bonus) good[q.key] = (good[q.key] ?? true) && rand() < 0.95;
      for (const [k, g] of Object.entries(good)) {
        const l = LESSONS.find((x) => skillKey(x.id) === k), goal = l ? l.targetMs : tierOf(FACT_BY_ID[k].tier).targetMs;
        p.items[k] = (l ? reviewSkill : review)(p.items[k] ?? newItem(now), { ok: g, ms: goal * (0.8 + 0.8 * rand()), at: now }, goal);
      }
      const pace = lessonPacing(p, LESSONS, now, RUTA_BY_ID.entrevista.ids);
      if (pace.ready && pace.next) {
        p.lessons[pace.next.id] = { completedAt: now, bestBoss: 9 };
        p.items[skillKey(pace.next.id)] = reviewSkill(newItem(now), { ok: true, ms: pace.next.targetMs, at: now }, pace.next.targetMs);
      }
    }
    expect(shown).toBeLessThan(6);
  });
});
