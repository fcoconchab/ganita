import { describe, expect, it } from "vitest";
import { DATO_BY_ID } from "../src/content/datos";
import { ESTIMACIONES, EST_BY_ID, type EstDef } from "../src/content/estimaciones";
import { LESSONS } from "../src/content/lessons";
import { RUTA_BY_ID } from "../src/content/rutas";
import { CASES, CASE_BY_ID } from "../src/core/casos";
import { FACT_BY_ID, factStrategy, factsOfTier } from "../src/core/facts";
import { GENERATORS } from "../src/core/generators";
import type { EarDeps } from "../src/core/oido";
import { rng } from "../src/core/session";
import {
  EST_GOAL_MS, EST_NEAR, SIM_KEY, SIM_ON_TIME_MS, SIM_SPOKEN, buildSim, caseNeeds, casesReady, cleanSim, estChain, estMisses, estOff, estReal, estSteps,
  estTotal, evaluate, judgeEst, loadSim, offText, openSimToday, partOf, pickCase, pickEst, saveSim, simHistory, startPicks, type Sim,
} from "../src/core/simulacro";
import { dayKey, migrate, type KV, type LogEntry } from "../src/core/storage";

const T0 = new Date(2026, 11, 25, 12).getTime();
const good = (e: EstDef) => e.factors.map((f) => f.good);
const combos = (e: EstDef): number[][] => e.factors.reduce<number[][]>((acc, f) => acc.flatMap((p) => f.options.map((_, k) => [...p, k])), [[]]);
/** "7 × 15% ≈ 1,05" → lo que da el lado izquierdo */
const n = (t: string) => { const m = /^([\d.]+(?:,\d+)?)(%| millones)?$/.exec(t.trim())!; return Number(m[1].replace(/\./g, "").replace(",", ".")) * (m[2] === "%" ? 0.01 : m[2] ? 1e6 : 1); };

const deps = (lessons: string[]): EarDeps => ({
  facts: factsOfTier("A1"), lessons, factSteps: (f) => factStrategy(f).steps, title: (id) => id,
  generate: (id, r) => GENERATORS[LESSONS.find((l) => l.id === id)!.techniqueId](r),
});
const has = (ids: string[]) => (id: string) => ids.includes(id);
const ALL = LESSONS.map((l) => l.id);

describe("estimaciones", () => {
  it.each(ESTIMACIONES)("$id: el camino sensato queda cerca del dato real y un supuesto malo se nota", (e) => {
    expect(DATO_BY_ID[e.id]).toBeDefined();
    const g = good(e);
    expect(estOff(e, g)).toBeLessThan(1.25);
    e.factors.forEach((f, k) => {
      expect([1, 3]).toContain(f.options.length);
      expect(f.options.map((o) => o.v)).toEqual([...f.options.map((o) => o.v)].sort((a, b) => a - b));
      f.options.forEach((_, o) => {
        if (o === f.good) return;
        const p = [...g]; p[k] = o;
        expect(estOff(e, p), `${f.label}: ${f.options[o].text}`).toBeGreaterThan(EST_NEAR);
        expect(estMisses(e, p).map((m) => m.f.label)).toEqual([f.label]);
      });
    });
  });

  it.each(ESTIMACIONES)("$id: con cualquier supuesto, la cuenta escrita da el total", (e) => {
    for (const p of combos(e)) {
      const steps = estSteps(e, p);
      for (const s of steps.slice(0, -1)) {
        const [, a, op, b, , r] = /^(\S+) ([×÷]) (.+?) ([=≈]) (.+)$/.exec(s)!;
        const div = /^1 de cada (\d+)$/.exec(b);
        const y = div ? Number(div[1]) : n(b);
        const got = op === "×" ? n(a) * y : n(a) / y;
        expect(Math.abs(got / n(r) - 1), `${e.id} ${s}`).toBeLessThan(0.012);
      }
      const total = estTotal(e, p);
      expect(Math.abs(n(steps[steps.length - 1].slice(2)) / (total * (e.unit ? 1e6 : 1)) - 1), steps.join(" · ")).toBeLessThan(0.006);
      expect(total).toBeGreaterThan(0.05);
      expect(estChain(e, p).every((x) => x.text)).toBe(true);
    }
  });

  it("vale en millones o la cifra entera, y avisa si faltan ceros", () => {
    const e = EST_BY_ID["metro-viajes"], p = good(e);
    expect(estTotal(e, p)).toBe(756);
    expect(estReal(e)).toBe(661);
    expect(estSteps(e, p)).toEqual(["7 × 15% = 1,05", "1,05 × 2 = 2,1", "2,1 × 360 = 756", "= 756 millones"]);
    expect([756, 756e6, 700, 75.6, 400, null].map((x) => judgeEst(e, p, x))).toEqual(["exact", "exact", "close", "zeros", "bad", "skip"]);
    expect(estTotal(EST_BY_ID["aeropuerto-scl"], good(EST_BY_ID["aeropuerto-scl"]))).toBe(25.92);
    expect(estTotal(EST_BY_ID.nacimientos, good(EST_BY_ID.nacimientos))).toBe(144_000);
  });

  it("lo dado viene puesto y lo demás se elige", () => {
    const e = EST_BY_ID["metro-viajes"];
    expect(startPicks(e)).toEqual([null, null, 0, 0]);
    expect(estChain(e, startPicks(e)).map((x) => x.text)).toEqual([null, null, "2", "360"]);
  });

  it("lo que se dice de la distancia", () => {
    expect([1.05, 1.4, 1.9, 2.54, 6.2, 30].map(offText)).toEqual(["Casi clavado", "Muy cerca del real", "En el orden correcto", "A 2,5 veces del real", "A 6 veces del real", "A un cero o más del real"]);
  });

  it("no repite hasta que salieron todas", () => {
    const log: LogEntry[] = [];
    const r = rng(4);
    for (let k = 0; k < ESTIMACIONES.length; k++) log.push({ at: T0 + k, key: `sm:e:${pickEst(log, r)}`, a: 0, b: 0, ms: 1, ok: true, mode: "simulacro" });
    expect(new Set(log.map((e) => e.key)).size).toBe(ESTIMACIONES.length);
    expect(`sm:e:${pickEst(log, r)}`).toBe(log[0].key);
  });
});

describe("armar el simulacro", () => {
  it("siempre se puede hacer, aunque no hayas aprendido nada: 6 tablas y el caso que menos te falta", () => {
    for (let s = 1; s < 30; s++) {
      const p = buildSim(deps([]), () => false, [], rng(s));
      expect(p.spoken).toHaveLength(SIM_SPOKEN);
      expect(p.spoken.every((q) => q.lesson === null)).toBe(true);
      expect(p.casoMissing.length).toBe(Math.min(...CASES.map((c) => caseNeeds(c).length)));
      expect(p.estMissing).toEqual(["mag"]);
    }
  });
  it("con técnicas, 2 tablas y 4 técnicas aprendidas, sin repetir una seguida", () => {
    const ids = ["pct", "div", "mag"];
    for (let s = 1; s < 40; s++) {
      const p = buildSim(deps(ids), has(ids), [], rng(s));
      expect(p.spoken.map((q) => !!q.lesson)).toEqual([false, false, true, true, true, true]);
      p.spoken.forEach((q, k) => { if (q.lesson) { expect(ids).toContain(q.lesson); expect(q.lesson).not.toBe(p.spoken[k - 1].lesson); } });
      expect(p.casoMissing).toEqual([]);
      expect(["cafe", "gym"]).toContain(p.caso);
      expect(p.estMissing).toEqual([]);
      expect(p.spoken.every((q) => q.key.startsWith("sm:o:") && q.phrase)).toBe(true);
    }
    expect(buildSim(deps(["pct"]), has(["pct"]), [], rng(1)).spoken.filter((q) => q.lesson)).toHaveLength(2);
  });
  it("prefiere un caso sin aprobar y no repite el último si hay otro", () => {
    const done: LogEntry = { at: T0, key: "c:cafe", a: 4, b: 4, ms: 9, ok: true, mode: "caso" };
    for (let s = 1; s < 20; s++) expect(pickCase(has(["pct", "div", "mag"]), [done], rng(s), "cafe").id).toBe("gym");
    const every = CASES.map((c): LogEntry => ({ ...done, key: `c:${c.id}` }));
    for (let s = 1; s < 20; s++) expect(pickCase(() => true, every, rng(s), "oferta").id).not.toBe("oferta");
    expect(casesReady(() => true)).toBe(10);
    expect(casesReady(() => false)).toBe(0);
  });
});

/** Un simulacro perfecto, para romperlo de a una pieza. */
function sim(over: Partial<Sim> = {}, plan: Partial<Sim["plan"]> = {}): Sim {
  const ids = ["pct", "div", "mag"];
  const p = { ...buildSim(deps(ids), has(ids), [], rng(7)), est: "metro-viajes", caso: "cafe", ...plan };
  const c = CASE_BY_ID[p.caso];
  return {
    day: dayKey(T0), paper: false, plan: p,
    spoken: p.spoken.map(() => ({ ok: true, ms: 4000, skipped: false })),
    est: { picks: good(EST_BY_ID[p.est]), typed: 756, verdict: "exact", ms: 60_000 },
    caso: { steps: c.make(rng(1)).steps.map((s) => ({ title: s.title, ok: true, ms: 15_000 })), conclusionOk: true, ms: 60_000 },
    ...over,
  };
}
const levels = (s: Sim) => evaluate(s).criteria.map((c) => c.level);

describe("la evaluación", () => {
  it("todo bien y a tiempo: pasas", () => {
    const r = evaluate(sim());
    expect(r).toMatchObject({ ok: 11, counted: 11, onTime: 8, timed: 8, passed: true, ms: 24_000 + 60_000 + 60_000, next: [], spared: [] });
    expect(levels(sim())).toEqual([2, 2, 2]);
  });
  it("lento: baja el ritmo y nada más", () => {
    const s = sim();
    s.spoken = s.spoken!.map((x) => ({ ...x, ms: SIM_ON_TIME_MS + 1 }));
    s.est!.ms = EST_GOAL_MS + 1;
    expect(levels(s)).toEqual([2, 0, 2]);
    expect(evaluate(s).passed).toBe(false);
    expect(evaluate(s).body).toMatch(/salgan antes/);
  });
  it("una respuesta mala y rápida no mejora el ritmo", () => {
    const s = sim();
    s.spoken = s.spoken!.map((x) => ({ ...x, ok: false, ms: 500 }));
    expect(evaluate(s)).toMatchObject({ ok: 5, onTime: 2, timed: 2 });
    expect(levels(s)[1]).toBe(1); // dos buenas a tiempo no alcanzan para Firme
  });
  it("supuestos absurdos o conclusión equivocada: baja el criterio, no el cálculo", () => {
    const s = sim();
    s.est!.picks = [2, 2, 0, 0];
    expect(levels(s)).toEqual([2, 2, 1]);
    expect(evaluate(s).next).toEqual([{ kind: "practicar", id: "fermi" }]);
    s.caso!.conclusionOk = false;
    expect(levels(s)).toEqual([2, 2, 0]);
  });
  it("lo que no has aprendido no resta: se anota para aprenderlo, en el orden de la ruta", () => {
    const order = RUTA_BY_ID.entrevista.ids;
    const s = sim({}, { caso: "tienda", casoMissing: ["mezcla", "tot", "var"], estMissing: ["mag"] });
    s.caso!.steps.forEach((x) => { x.ok = false; });
    s.caso!.conclusionOk = false;
    s.est!.verdict = "bad";
    const r = evaluate(s, order);
    expect(r).toMatchObject({ ok: 6, counted: 6, passed: false, title: "Firme en lo que ya sabes" });
    expect(r.spared.sort()).toEqual(["mag", "mezcla", "tot", "var"]);
    expect(r.next).toEqual([{ kind: "aprender", id: "mag" }, { kind: "aprender", id: "var" }]);
  });
  it("y si sale bien igual, suma", () => {
    const s = sim({}, { casoMissing: ["mag"], estMissing: ["mag"] });
    expect(evaluate(s)).toMatchObject({ ok: 11, counted: 11, passed: true, spared: [] });
  });
  it("lo que falló aprendido manda a su ficha, a su tabla o a repetir el caso: máximo 3 y sin repetir", () => {
    const s = sim();
    s.spoken = s.spoken!.map((x) => ({ ...x, ok: false }));
    s.caso!.steps[0].ok = false;
    const r = evaluate(s);
    expect(r.next).toHaveLength(3);
    expect(new Set(r.next.map((x) => x.kind + x.id)).size).toBe(3);
    for (const x of r.next) expect(x.kind === "tabla" ? FACT_BY_ID[x.id] : LESSONS.find((l) => l.id === x.id)).toBeTruthy();
    const c = sim();
    c.caso!.steps[0].ok = false;
    expect(evaluate(c).next).toEqual([{ kind: "caso", id: "cafe" }]);
  });
  it("todo malo no rompe nada", () => {
    const s = sim();
    s.spoken = s.spoken!.map((x) => ({ ...x, ok: false }));
    s.est = { picks: [0, 0, 0, 0], typed: null, verdict: "skip", ms: 10 };
    s.caso!.steps.forEach((x) => { x.ok = false; });
    s.caso!.conclusionOk = false;
    expect(levels(s)).toEqual([0, 0, 0]);
    expect(evaluate(s, ALL).title).toBe("Ya sabes qué entrenar");
  });
});

describe("a medias y registro", () => {
  const kv = (): KV => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: (k) => { m.delete(k); } }; };
  it("se guarda por partes terminadas y se sigue el mismo día", () => {
    const store = kv();
    const s = sim({ est: null, caso: null });
    expect(partOf(s)).toBe(1);
    saveSim(s, store);
    expect(loadSim(store)).toEqual(s);
    expect(openSimToday(loadSim(store), T0)).toEqual(s);
    expect(openSimToday(s, T0 + 86_400_000)).toBeNull();
    saveSim(null, store);
    expect(loadSim(store)).toBeNull();
  });
  it("lo dañado o ya terminado no se sigue", () => {
    const half = sim({ caso: null });
    expect(cleanSim(half)).toEqual(half);
    expect(cleanSim(sim())).toBeNull();
    expect(cleanSim({ ...half, spoken: null })).toBeNull();
    expect(cleanSim({ ...half, spoken: half.spoken!.slice(1) })).toBeNull();
    expect(cleanSim({ ...half, plan: { ...half.plan, est: "no-existe" } })).toBeNull();
    expect(cleanSim({ ...half, est: { ...half.est!, picks: [9, 0, 0, 0] } })).toBeNull();
    expect(cleanSim("x")).toBeNull();
  });
  it("el historial sobrevive a guardar y cargar", () => {
    const e: LogEntry = { at: T0, key: SIM_KEY, a: 9, b: 6, answer: 11, ms: 300_000, ok: false, mode: "simulacro" };
    const p = migrate({ version: 2, items: {}, lessons: {}, stats: {}, settings: {}, log: [e] });
    expect(simHistory(p.log)).toEqual([{ at: T0, ok: 9, counted: 11, onTime: 6, passed: false, ms: 300_000 }]);
  });
});
