import { describe, expect, it } from "vitest";
import { CONFUSES, META, TREES } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";
import { GENERATORS, decimalSteps, pctHighSteps, varOneSteps } from "../src/core/generators";
import { RXN, RXN_PAIRS, TOL_ANOS, multipleExact, regla72, rxnSteps } from "../src/core/finanzas";
import { withinTol } from "../src/core/generators";
import { ladderOf, MACHINE_INTERVAL } from "../src/core/ladder";
import {
  ROUTED, ROUTE_OPS, ROUTE_ROUND, correctRow, routeKey, routeOkFor, routeQuestion, routeReady, routeRound, routeScore, rowApplies,
  type RouteDeps,
} from "../src/core/route";
import { rng } from "../src/core/session";
import { DAY, type Attempt, type ItemState } from "../src/core/srs";
import { cleanLogEntry, type LogEntry } from "../src/core/storage";
import { chainValues } from "./expr";

const byId = (id: string) => LESSONS.find((l) => l.id === id)!;
const deps: RouteDeps = {
  trees: TREES, opOf: (id) => META[id].op, confuses: CONFUSES, title: (id) => byId(id).title,
  generate: (id, r) => GENERATORS[byId(id).techniqueId](r),
};
const all = () => true;

/** Lo que una técnica puede ceder a otra que va antes en su árbol (y es más corta para ese problema). */
const YIELDS: Record<string, string[]> = {
  dsq: ["nik", "x5", "x9", "x11", "suma10"],
  dist: ["x5", "x9", "x11", "a2", "soltar", "nik", "dsq", "x15", "suma10", "doblar", "casix", "factores", "base50", "misma", "ancla"],
  div: ["div5", "div35"],
  a2: ["x5", "x9", "x11"],
  soltar: ["x5", "x9", "casix"],
  x9: ["x5"],
  x11: ["x5", "x9"],
  nik: ["x5", "x9", "x11"],
  moic: ["cagr"],
  dos: ["ajuste"],
  pct: ["vuelta"],
  var: ["puntos"],
  izq: ["arriba"],
  sentido: ["ajuste", "casi"],
  base50: ["doblar"],
  casix: ["base50", "misma", "ancla"],
  doblar: ["ancla"],
  factores: ["ancla"],
  ancla: ["suma10", "dsq", "x11", "x9"],
  cruz: ["base50"],
  misma: ["doblar", "ancla"],
  sq2: ["cua50", "cua100"],
  sq3: ["cua50", "cua100"],
  sq4: ["cua100"],
  comp: ["complemento", "arriba"],
};

describe("Elige la ruta: árboles", () => {
  it("las lecciones de Elige la ruta son justo las de los árboles de ×, ±, ÷, % y finanzas", () => {
    const fromTrees = new Set(ROUTE_OPS.flatMap((op) => TREES[op].map((r) => r.lesson).filter((l): l is string => !!l)));
    expect(new Set(ROUTED)).toEqual(fromTrees);
  });

  it("todo problema de cada técnica tiene ruta: la suya o una más corta que va antes en su árbol", () => {
    for (const id of ROUTED) {
      const rand = rng(100 + id.length);
      const rows = TREES[META[id].op];
      for (let k = 0; k < 300; k++) {
        const p = deps.generate(id, rand);
        const j = correctRow(rows, p, id, all);
        expect(j, `${id}: ${p.a} ${p.op} ${p.b}`).not.toBeNull();
        const got = rows[j!].lesson!;
        if (got !== id) expect(YIELDS[id] ?? [], `${id} cede a ${got} en ${p.a} ${p.op} ${p.b}`).toContain(got);
        // la fila de la propia técnica siempre calza
        expect(rows.some((r) => r.lesson === id && rowApplies(r, p, id)), `${id} no calza consigo: ${p.a} ${p.op} ${p.b}`).toBe(true);
      }
    }
  });

  it("ejemplos: 48 × 25 por ×25, 98 × 92 por base cercana, 47 × 53 por diferencia de cuadrados, 67 × 43 por distributiva", () => {
    const rows = TREES.mult;
    const lessonOf = (a: number, b: number) => rows[correctRow(rows, { a, b, op: "×", answer: a * b, steps: [], hint: [] }, "dist", all)!].lesson;
    expect(lessonOf(48, 25)).toBe("x5");
    expect(lessonOf(98, 92)).toBe("nik");
    expect(lessonOf(47, 53)).toBe("dsq");
    expect(lessonOf(67, 43)).toBe("dist");
    expect(lessonOf(64, 42)).toBe("factores");
    expect(lessonOf(347, 6)).toBe("soltar");
    // si la más corta no está aprendida, se usa la siguiente
    const with48 = (known: (id: string) => boolean) => rows[correctRow(rows, { a: 48, b: 25, op: "×", answer: 1200, steps: [], hint: [] }, "dist", known)!].lesson;
    expect(with48((id) => id !== "x5")).toBe("doblar");
    expect(with48((id) => !["x5", "doblar", "casix", "factores"].includes(id))).toBe("dist");
  });

  it("cuentas de todos los días: cada número lleva a su atajo", () => {
    const go = (op: "mult" | "suma" | "div", id: string, a: number, b: number) => {
      const sign = op === "mult" ? "×" as const : op === "div" ? "÷" as const : "+" as const;
      return TREES[op][correctRow(TREES[op], { a, b, op: sign, answer: 0, steps: [], hint: [] }, id, all)!].lesson;
    };
    expect([go("mult", "dist", 43, 47), go("mult", "dist", 46, 15), go("mult", "dist", 35, 14), go("mult", "dist", 37, 89), go("mult", "dist", 67, 43)])
      .toEqual(["suma10", "x15", "doblar", "casix", "dist"]);
    expect([go("div", "div", 632, 5), go("div", "div", 430, 25), go("div", "div", 315, 35), go("div", "div", 623, 7)]).toEqual(["div5", "div5", "div35", "div"]);
  });

  it("cada pregunta: 2 o 3 opciones distintas, la correcta calza y las otras no", () => {
    for (let s = 0; s < 40; s++) {
      const rand = rng(500 + s);
      const round = routeRound(all, deps, rand);
      expect(round.length).toBe(ROUTE_ROUND);
      for (let k = 1; k < round.length; k++) expect(round[k].from).not.toBe(round[k - 1].from);
      for (const q of round) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.options.length).toBeLessThanOrEqual(3);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length);
        const right = q.options[q.correct];
        expect(rowApplies((TREES as Record<string, (typeof TREES)["mult"]>)[right.op][right.row], q.problem, q.from)).toBe(true);
        q.options.forEach((o, k) => { if (k !== q.correct) expect(rowApplies((TREES as Record<string, (typeof TREES)["mult"]>)[o.op][o.row], q.problem, q.from), o.label).toBe(false); });
        expect(q.why).toBe((TREES as Record<string, (typeof TREES)["mult"]>)[right.op][right.row].q);
      }
    }
  });

  it("solo con lo aprendido: sin técnicas no hay vuelta, con 4 ya hay", () => {
    expect(routeReady(() => false)).toBe(false);
    const four = (id: string) => ["x5", "x11", "dist", "pct"].includes(id);
    expect(routeReady(four)).toBe(true);
    const round = routeRound(four, deps, rng(9));
    expect(round.length).toBeGreaterThan(0);
    for (const q of round) for (const o of q.options) expect(four(o.lesson)).toBe(true);
  });

  it("una técnica sola en su árbol toma de distractor una con que se confunde", () => {
    const learned = (id: string) => ["be", "div"].includes(id);
    const p = deps.generate("be", rng(3));
    const q = routeQuestion("be", p, learned, deps, rng(4));
    expect(q).not.toBeNull();
    expect(q!.options.map((o) => o.lesson).sort()).toEqual(["be", "div"]);
  });
});

describe("Elige la ruta: registro y Máquina", () => {
  const e = (key: string, ok: boolean): LogEntry => ({ at: 1, key, a: 0, b: 0, ms: 1500, ok, mode: "ruta" });
  it("Máquina pide las últimas 3 elecciones de la técnica bien", () => {
    expect(routeOkFor([], "x5")).toBe(false);
    expect(routeOkFor([e("r:x5", true), e("r:x5", true)], "x5")).toBe(false);
    expect(routeOkFor([e("r:x5", false), e("r:x5", true), e("r:x5", true), e("r:x5", true)], "x5")).toBe(true);
    expect(routeOkFor([e("r:x5", true), e("r:x5", true), e("r:x5", true), e("r:x5", false)], "x5")).toBe(false);
    expect(routeOkFor([], "iva")).toBeUndefined(); // la plata no entra: no se exige
    expect(routeKey("x5")).toBe("r:x5");
    expect(routeScore([e("r:x5", true), e("l:x5:48×25", true), e("r:dist", false)])).toEqual({ ok: 1, total: 2 });
  });
  it("el registro guarda los modos ruta y papel", () => {
    for (const mode of ["ruta", "papel"]) {
      const raw = { at: 5, key: "r:x5", a: 0, b: 0, ms: 900, ok: true, mode };
      expect(cleanLogEntry(raw)).toMatchObject(raw);
    }
  });
  it("sin la ruta queda en Automática con el próximo paso dicho; la ruta va antes que el caso", () => {
    const T0 = new Date(2026, 11, 1, 10).getTime();
    const at = (day: number): Attempt => ({ ok: true, ms: 4000, at: T0 + day * DAY });
    const st: ItemState = { interval: MACHINE_INTERVAL, ease: 2.5, due: T0 + 30 * DAY, reps: 3, lapses: 0, history: [at(0), at(2), at(6)] };
    const s = ladderOf(true, st, 5000, T0, false, false);
    expect(s.stage).toBe("automatica");
    expect(s.next).toBe("Para Máquina: elegir bien su ruta 3 veces seguidas en Elige la ruta");
    expect(ladderOf(true, st, 5000, T0, false, true).next).toBe("Para Máquina: aprobar un mini caso que la use");
    expect(ladderOf(true, st, 5000, T0, true, true).stage).toBe("maquina");
    expect(ladderOf(true, st, 5000, T0, undefined, undefined).stage).toBe("maquina");
  });
});

describe("reglas nuevas del 3b·2", () => {
  it("tabla tasa × años: el múltiplo de la tabla queda a menos de 2,2% del exacto (6% a 10%)", () => {
    for (const [r, n] of RXN_PAIRS) {
      const m = RXN[r * n];
      expect(m, `${r} × ${n}`).toBeDefined();
      expect(Math.abs(m / ((1 + r / 100) ** n) - 1), `${r}% por ${n}`).toBeLessThan(0.022);
      expect(withinTol(m, multipleExact(r, n), TOL_ANOS)).toBe(true);
    }
    expect(rxnSteps(8, 12)).toEqual(["8 × 12 = 96", "96 → ×2,5", "= 2,52x"]);
    expect(multipleExact(10, 2)).toBe(1.21);
    const rand = rng(77);
    let tabla = 0;
    for (let k = 0; k < 400; k++) if (regla72(rand).display?.unit === "x") tabla++;
    expect(tabla).toBeGreaterThan(40);
  });
  it("sobre 50% por complemento, 1% con base redonda y decimales como enteros", () => {
    expect(pctHighSteps(80, 330)).toEqual(["100% − 80% = 20%", "20% de 330 = 66", "330 − 66", "= 264"]);
    expect(varOneSteps(300, 336)).toEqual(["cambio: 336 − 300 = 36", "1% de 300 = 3", "36 ÷ 3 = 12", "= 12%"]);
    expect(decimalSteps(5.6, 3.8)).toEqual(["56 × 38 = 2.128", "2 decimales: corre la coma 2 lugares", "= 21,28"]);
    for (const s of [...pctHighSteps(85, 640), ...varOneSteps(700, 784)]) {
      const v = chainValues(s);
      if (v) for (const x of v) expect(x, s).toBeCloseTo(v[0], 9);
    }
  });
});
