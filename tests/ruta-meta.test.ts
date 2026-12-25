import { describe, expect, it } from "vitest";
import { CONFUSES, META } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { OPENINGS, RUTAS, RUTA_BY_ID, routeIds } from "../src/content/rutas";
import { mergeProgress } from "../src/core/backup";
import { CASES } from "../src/core/casos";
import { buildDaily, skillKey } from "../src/core/daily";
import { FACT_BY_ID, factsOfTier, tierOf } from "../src/core/facts";
import { FIX_AT_ONCE, FIX_DAYS, lessonPacing, okDaysOf, reviewSkill } from "../src/core/ladder";
import { DAYS_PER_LESSON, nextOpening, openingsAt, routeOrder, weeksLeft } from "../src/core/ruta";
import { SHOWS } from "../src/core/shows";
import { DAY, newItem, review } from "../src/core/srs";
import { ROUTE_GOALS, emptyProgress, migrate, type RouteGoal } from "../src/core/storage";

const T0 = new Date(2026, 11, 23, 20).getTime();
const IDS = LESSONS.map((l) => l.id);

/** Lo que cada lección usa por dentro: tiene que venir antes si las dos están en la ruta. */
const BEFORE: [string, string][] = [
  ["div", "propina"], ["dist", "uf"], ["uf", "dolar"], ["iva", "siniva"], ["bloques", "mag"], ["pct", "var"], ["pct", "tot"], ["div", "be"],
  ["r72", "cagr"], ["cagr", "moic"], ["dos", "ajuste"], ["ajuste", "casi"], ["cal", "calano"], ["nueve", "escondido"], ["cubica", "quinta"],
  ["sq2", "sq3"], ["sq3", "sq4"], ["dist", "cruz"], ["sq5", "dsq"], ["tasa", "real"], ["pct", "mezcla"], ["pct", "elast"], ["pct", "propina"],
  ["x5", "div5"], ["div", "div5"], ["div5", "div35"], ["div", "cancela"], ["sq5", "suma10"], ["comp", "casix"],
  ["pct", "vuelta"], ["var", "puntos"], ["pct", "sucesivos"], ["sucesivos", "volver"], ["tot", "markup"], ["presente", "gordon"], ["dos", "raizap"],
  ["comp", "arriba"], ["pct", "pctpct"], ["puntos", "pb"], ["mag", "percap"], ["mag", "fermi"], ["pct", "fermi"], ["dos", "sentido"], ["frac", "compara"], ["div", "velmed"],
  ["dist", "factores"], ["frac", "septimos"], ["div", "divi"], ["suma10", "misma"], ["nik", "cua100"], ["cua50", "cua100"], ["nik", "base50"], ["sq5", "raiz2"],
  ["x15", "ancla"], ["frac", "recip"], ["pot2", "dosdiez"], ["lineal", "binom"], ["uf", "ufusd"], ["dolar", "ufusd"],
];

describe("rutas por meta", () => {
  it("cada meta tiene su ruta, con lecciones que existen, sin repetir y de esa meta", () => {
    expect(RUTAS.map((r) => r.id).sort()).toEqual([...ROUTE_GOALS].sort());
    for (const r of RUTAS) {
      expect(new Set(r.ids).size, r.id).toBe(r.ids.length);
      for (const id of r.ids) {
        expect(IDS, `${r.id}: ${id}`).toContain(id);
        if (r.id !== "todo") expect(META[id].goals, `${r.id}: ${id}`).toContain(r.id);
      }
    }
  });
  it("lo que otra lección usa por dentro va antes", () => {
    for (const r of RUTAS) for (const [a, b] of BEFORE) {
      if (r.id === "todo" || !r.ids.includes(a) || !r.ids.includes(b)) continue;
      expect(r.ids.indexOf(a), `${r.id}: ${a} antes de ${b}`).toBeLessThan(r.ids.indexOf(b));
    }
  });
  it("Entrevista y Finanzas completan los 10 mini casos, Shows todos los shows y Día a día la Ronda Chile", () => {
    const kinds = (g: RouteGoal, k: string) => openingsAt(RUTA_BY_ID[g].ids, OPENINGS).filter((x) => x.opening.kind === k).length;
    expect(CASES.length).toBe(10);
    expect(kinds("entrevista", "caso")).toBe(10);
    expect(kinds("finanzas", "caso")).toBe(10);
    for (const g of ["entrevista", "finanzas"] as const) {
      const at = openingsAt(RUTA_BY_ID[g].ids, OPENINGS);
      const sim = at.find((x) => x.opening.kind === "simulacro")!;
      expect(sim.at).toBe(Math.max(...at.filter((x) => x.opening.kind === "caso").map((x) => x.at)));
    }
    expect(kinds("shows", "show")).toBe(SHOWS.length + 3);
    expect(kinds("diario", "ronda")).toBe(1);
    expect(kinds("todo", "caso") + kinds("todo", "show") + kinds("todo", "ronda") + kinds("todo", "escena") + kinds("todo", "simulacro")).toBe(OPENINGS.length);
  });
  it("después de la ruta siguen todas las demás: ninguna se pierde", () => {
    for (const r of RUTAS) {
      const o = routeOrder(LESSONS, r.ids).map((l) => l.id);
      expect(o.slice(0, r.ids.length)).toEqual(r.ids);
      expect([...o].sort()).toEqual([...IDS].sort());
    }
    expect(routeOrder(LESSONS, routeIds(undefined))).toBe(LESSONS);
  });
});

describe("lo que se abre en el camino", () => {
  const route = RUTA_BY_ID.entrevista.ids;
  it("el primero de Entrevista es un mini caso, y dice qué falta", () => {
    const n = nextOpening(route, OPENINGS, () => false)!;
    expect(n.opening.kind).toBe("caso");
    expect(n.missing).toEqual(["pct", "div", "mag"]);
    expect(nextOpening(route, OPENINGS, (id) => id === "pct" || id === "div")!.missing).toEqual(["mag"]);
  });
  it("con todo aprendido no queda ninguno", () => {
    expect(nextOpening(route, OPENINGS, () => true)).toBeNull();
  });
});

describe("fijar una técnica", () => {
  it("rápida o normal, queda Fijada en los días 0, 1 y 4", () => {
    for (const ms of [3000, 5000, 8000]) {
      let s = newItem(T0), t = T0;
      const days: number[] = [];
      while (okDaysOf(s) < FIX_DAYS) {
        days.push((t - T0) / DAY);
        s = reviewSkill(s, { ok: true, ms, at: t }, 5000);
        t = s.due;
      }
      expect(days, `${ms}`).toEqual([0, 1, 4]);
      expect(s.interval).toBeGreaterThan(3); // ya fijada, el intervalo vuelve a crecer solo
    }
  });
  it("un error vuelve en la misma sesión, como siempre", () => {
    const s = reviewSkill(newItem(T0), { ok: false, ms: 3000, at: T0 }, 5000);
    expect(s).toEqual(review(newItem(T0), { ok: false, ms: 3000, at: T0 }, 5000));
  });
});

/** Un mes tras otro siguiendo solo lo que sugiere Hoy: día en que se aprende cada lección. */
function follow(goal: RouteGoal | undefined, speed: number, seed: number) {
  let s = seed;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const p = emptyProgress(T0);
  for (const f of factsOfTier("A1")) p.items[f.id] = review(newItem(T0), { ok: true, ms: 2500, at: T0 }, 1500);
  const day: Record<string, number> = {};
  let most = 0;
  for (let d = 0; d < 200; d++) {
    const now = T0 + d * DAY;
    const ok: Record<string, boolean> = {};
    for (const q of buildDaily(p, LESSONS, now, now + seed, CONFUSES)) if (!q.bonus) ok[q.key] = (ok[q.key] ?? true) && rand() < 0.95;
    for (const [k, good] of Object.entries(ok)) {
      const l = LESSONS.find((x) => skillKey(x.id) === k);
      const goalMs = l ? l.targetMs : tierOf(FACT_BY_ID[k].tier).targetMs;
      p.items[k] = (l ? reviewSkill : review)(p.items[k] ?? newItem(now), { ok: good, ms: goalMs * speed * (0.6 + 0.8 * rand()), at: now }, goalMs);
    }
    const pace = lessonPacing(p, LESSONS, now, routeIds(goal));
    most = Math.max(most, pace.fixing.length);
    if (!pace.next) break;
    if (!pace.ready) continue;
    day[pace.next.id] = d + 1;
    p.lessons[pace.next.id] = { completedAt: now, bestBoss: 9 };
    p.items[skillKey(pace.next.id)] = reviewSkill(newItem(now), { ok: true, ms: pace.next.targetMs, at: now }, pace.next.targetMs);
  }
  return { day, most };
}

describe("el ritmo de Hoy, simulado con el repaso real", () => {
  const last = (r: ReturnType<typeof follow>, ids: string[]) => Math.max(...ids.map((id) => r.day[id] ?? 999));
  it("los 10 mini casos en menos de 9 semanas y la UF en menos de 4; responder rápido no atrasa", () => {
    const need = [...new Set(CASES.flatMap((c) => [c.after, ...c.uses]))];
    for (const seed of [7, 77]) {
      const slow = follow("entrevista", 1.3, seed), fast = follow("entrevista", 0.7, seed), daily = follow("diario", 1.3, seed);
      expect(last(slow, need)).toBeLessThan(63);
      expect(last(fast, need)).toBeLessThan(63);
      expect(last(daily, ["uf"])).toBeLessThan(28);
      expect(slow.most).toBeLessThanOrEqual(FIX_AT_ONCE);
      const n = RUTA_BY_ID.entrevista.ids.length;
      const perLesson = last(slow, RUTA_BY_ID.entrevista.ids) / n;
      expect(Math.abs(perLesson - DAYS_PER_LESSON), `${perLesson}`).toBeLessThan(0.5);
    }
  });
  it("semanas que faltan", () => {
    expect(weeksLeft(26)).toBe(8);
    expect(weeksLeft(1)).toBe(1);
  });
});

describe("la ruta elegida se guarda", () => {
  it("sobrevive a guardar y cargar; un valor raro queda sin elegir", () => {
    const p = emptyProgress(T0);
    expect(migrate(p, T0).settings.goal).toBeUndefined();
    expect(migrate({ ...p, settings: { ...p.settings, goal: "finanzas" } }, T0).settings.goal).toBe("finanzas");
    expect("goal" in migrate({ ...p, settings: { ...p.settings, goal: "otra" } }, T0).settings).toBe(false);
  });
  it("al importar en una app recién instalada vuelve la ruta del respaldo; si ya hay una, manda la del teléfono", () => {
    const withGoal = (goal?: RouteGoal) => { const p = emptyProgress(T0); return { ...p, settings: { ...p.settings, ...(goal ? { goal } : {}) } }; };
    expect(mergeProgress(withGoal(), withGoal("shows")).settings.goal).toBe("shows");
    expect(mergeProgress(withGoal("diario"), withGoal("shows")).settings.goal).toBe("diario");
  });
});
