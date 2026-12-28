// Volver después de una pausa: todo lo vencido puede salir en la sesión, aunque se haya cerrado un nivel del Arsenal.
import { describe, expect, it } from "vitest";
import { CONFUSES } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { buildDaily, dueKeys, skillKey } from "../src/core/daily";
import { FACT_BY_ID, factsOfTier, tierOf, type TierId } from "../src/core/facts";
import { buildSession, openTiers, unlockedTiers, type Items } from "../src/core/session";
import { DAY, newItem, review } from "../src/core/srs";
import { emptyProgress, type Progress } from "../src/core/storage";

const T0 = new Date(2026, 10, 20, 20).getTime();

/** Niveles practicados 3 días seguidos y después nada. */
const learnedTiers = (tiers: TierId[], n = 99): Items => {
  const items: Items = {};
  for (const t of tiers) for (const f of factsOfTier(t).slice(0, n)) {
    let s = newItem(T0);
    for (let d = 0; d < 3; d++) s = review(s, { ok: true, ms: 2000, at: T0 + d * DAY }, tierOf(t).targetMs);
    items[f.id] = s;
  }
  return items;
};
const BACK = T0 + 32 * DAY;
const forget = (items: Items, tier: TierId, n: number, at = BACK): Items => {
  const out = { ...items };
  for (const f of factsOfTier(tier).slice(0, n)) out[f.id] = review(out[f.id], { ok: false, ms: 4000, at }, 1500);
  return out;
};

describe("un nivel ya empezado no pierde sus repasos", () => {
  const items = forget(learnedTiers(["A1", "A2"]), "A1", 10);
  it("con 10 tablas olvidadas la cadena vuelve al A1, pero el A2 sigue abierto", () => {
    expect(unlockedTiers(items)).toEqual(["A1"]);
    expect(openTiers(items)).toEqual(["A1", "A2"]);
    expect(openTiers({})).toEqual(["A1"]);
  });
  it("todo lo vencido sale repasando día a día", () => {
    let now = BACK;
    let it2: Items = items;
    const shown = new Set<string>();
    for (let d = 0; d < 12; d++, now += DAY) {
      for (const q of buildSession(it2, { now, seed: d + 1 })) {
        shown.add(q.key);
        it2 = { ...it2, [q.key]: review(it2[q.key] ?? newItem(now), { ok: !FACT_BY_ID[q.key].id.startsWith("f:2x"), ms: 2000, at: now }, 3000) };
      }
    }
    // las tablas falladas siguen fallando: el A2 no se reabre y aun así sus 72 vencidos salen
    expect(factsOfTier("A2").filter((f) => !shown.has(f.id))).toEqual([]);
  });
  it("lo nuevo de ese nivel espera a que el anterior vuelva al 80%", () => {
    const half = forget({ ...learnedTiers(["A1"]), ...learnedTiers(["A2"], 40) }, "A1", 10);
    for (let seed = 1; seed < 30; seed++) expect(buildSession(half, { now: BACK, seed }).some((q) => q.isNew)).toBe(false);
    const fine = { ...learnedTiers(["A1"]), ...learnedTiers(["A2"], 40) };
    expect(buildSession(fine, { now: BACK, seed: 3 }).some((q) => q.isNew)).toBe(true);
  });
  it("las quintas empezadas tampoco se pierden si caen los cubos", () => {
    const p = forget({ ...learnedTiers(["P3", "P5"]) }, "P3", 4);
    const keys = new Set(buildSession(p, { now: BACK, seed: 2, length: 60 }).map((q) => q.key));
    expect(factsOfTier("P5").every((f) => keys.has(f.id))).toBe(true);
  });
});

describe("los repasos que cuenta Hoy son los que la sesión puede traer", () => {
  it("una técnica que volvió a la ruta no se cuenta", () => {
    const p: Progress = { ...emptyProgress(T0), items: { ...learnedTiers(["A1"]), [skillKey("pct")]: review(newItem(T0), { ok: false, ms: 9000, at: T0 }, 6000) } };
    expect(dueKeys(p, LESSONS, BACK)).toHaveLength(36);
    expect(dueKeys({ ...p, lessons: { pct: { completedAt: T0, bestBoss: 8 } } }, LESSONS, BACK)).toContain("s:pct");
  });
  it("contados = alcanzables: respondiendo bien, llegan a cero", () => {
    let p: Progress = { ...emptyProgress(T0), items: forget(learnedTiers(["A1", "A2"]), "A1", 10) };
    let days = 0;
    for (let now = BACK; dueKeys(p, LESSONS, now).length > 0 && days < 40; days++, now += DAY) {
      const items = { ...p.items };
      for (const q of buildDaily(p, LESSONS, now, days + 1, CONFUSES)) items[q.key] = review(items[q.key] ?? newItem(now), { ok: true, ms: 1400, at: now }, 3000);
      p = { ...p, items };
    }
    expect(days).toBeLessThan(12);
  });
});
