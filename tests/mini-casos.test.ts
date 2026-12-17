import { describe, expect, it } from "vitest";
import {
  CASES, CASE_BY_ID, bestCaseMs, caseKey, caseOfDay, caseOkFor, casePassed, casesUsing, clock, compra, cafe, gimnasio, gradeCase, lanzamiento, latte, licitacion, tienda, fabrica, retencion, oferta,
  ruleTir, twoSig, type CaseRun,
} from "../src/core/casos";
import { fmt } from "../src/core/facts";
import { tirExact } from "../src/core/finanzas";
import { withinTol, zerosOff } from "../src/core/generators";
import { ladderOf, MACHINE_INTERVAL } from "../src/core/ladder";
import { rng } from "../src/core/session";
import { DAY, type Attempt, type ItemState } from "../src/core/srs";
import { cleanLogEntry, type LogEntry } from "../src/core/storage";
import { chainValues } from "./expr";

const RUNS = 300;
const runs = (make: (r: () => number) => CaseRun) => Array.from({ length: RUNS }, (_, k) => make(rng(1000 + k)));

const texts = (run: CaseRun) => [run.brief, ...run.facts.flatMap((f) => [f.label, f.value]), ...run.conclusion.options, ...run.steps.flatMap((s) => [s.title, s.formula, ...s.problem.steps])];

describe("mini casos: forma", () => {
  it("cada caso tiene id único, pasos fijos, conclusión con 3 opciones distintas y textos limpios", () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
    for (const c of CASES) {
      expect(CASE_BY_ID[c.id]).toBe(c);
      for (const run of runs(c.make)) {
        expect(run.steps.length, c.id).toBe(c.stepCount);
        expect(run.conclusion.options.length).toBe(3);
        expect(new Set(run.conclusion.options).size, run.conclusion.options.join(" | ")).toBe(3);
        expect(run.conclusion.correct).toBeGreaterThanOrEqual(0);
        expect(run.conclusion.correct).toBeLessThan(3);
        for (const t of texts(run)) {
          expect(t, t).not.toMatch(/—/);
          expect(t, t).not.toMatch(/\d{4,}/); // miles con punto
          expect(t, t).not.toMatch(/NaN|undefined|Infinity/);
        }
      }
    }
  });

  it("cada paso: las igualdades cuadran, el último paso dice la respuesta y la respuesta pasa su propio margen", () => {
    for (const c of CASES) {
      for (const run of runs(c.make)) {
        for (const s of run.steps) {
          const p = s.problem;
          expect(p.steps[p.steps.length - 1], p.steps.join(" / ")).toContain(`= ${fmt(p.answer)}`);
          expect(withinTol(p.answer, p.answer, p.tol)).toBe(true);
          expect(p.tol, "todo paso se responde con Listo").toBeDefined();
          for (const line of p.steps) {
            const vals = chainValues(line);
            if (vals) for (const v of vals) expect(v, line).toBeCloseTo(vals[0], 6);
          }
        }
      }
    }
  });
});

describe("mini casos: números", () => {
  it("cafetería: los pasos se encadenan y la conclusión correcta es la utilidad por local", () => {
    for (const run of runs(cafe.make)) {
      const [d, y, u, per] = run.steps.map((s) => s.problem.answer);
      const L = Number(run.facts[0].value);
      expect(y).toBeCloseTo(d * 365, 6);
      // la utilidad parte de las ventas redondeadas a 2 cifras, que quedan dentro del margen del paso 2
      const Y = twoSig(y);
      expect(withinTol(Y, y, run.steps[1].problem.tol)).toBe(true);
      expect(per).toBeCloseTo(Math.round((u / L) * 10) / 10, 6);
      expect(withinTol(u / L, per, run.steps[3].problem.tol)).toBe(true);
      const good = run.conclusion.options[run.conclusion.correct];
      expect(good).toContain(fmt(per >= 10 ? Math.round(per) : per));
    }
  });

  it("lanzamiento: margen, equilibrio y participación exactos; la conclusión sigue a la meta", () => {
    for (const run of runs(lanzamiento.make)) {
      const [m, U, s] = run.steps.map((x) => x.problem.answer);
      expect(Number.isInteger(m) && Number.isInteger(U)).toBe(true);
      const meta = Number(run.facts[4].value.replace("%", ""));
      expect(Math.abs(meta - s)).toBeGreaterThanOrEqual(2);
      const good = run.conclusion.options[run.conclusion.correct];
      expect(good.startsWith(s <= meta ? "Conviene" : "No conviene"), good).toBe(true);
      expect(good).toContain(`${fmt(s)}%`);
    }
  });

  it("compra: EV, capital, salida y MOIC cuadran; la grilla queda a 1 punto y no cambia la decisión", () => {
    for (const run of runs(compra.make)) {
      const [ev, eq, exitEq, moic, tir] = run.steps.map((x) => x.problem.answer);
      expect(exitEq / eq).toBeCloseTo(moic, 9);
      expect(eq).toBeLessThan(ev);
      const n = Number(run.steps[4].problem.display?.parts[2]);
      expect(tir).toBeCloseTo(tirExact(moic, n), 9);
      const H = Number(run.facts[5].value.replace("%", ""));
      expect(Math.abs(tir - H)).toBeGreaterThanOrEqual(2); // ni la grilla ni la TIR exacta cambian el veredicto
      const good = run.conclusion.options[run.conclusion.correct];
      expect(good.startsWith(tir >= H ? "Pasa" : "No pasa"), good).toBe(true);
    }
  });

  it("la regla del 72 se equivoca en la compra a 3 años: 3x en 3 años da 38%, la TIR real es 44,2%", () => {
    expect(ruleTir(3, 3)).toBe(38);
    expect(tirExact(3, 3)).toBeCloseTo(44.2, 1);
  });

  it("twoSig redondea a 2 cifras significativas", () => {
    expect(twoSig(10950)).toBe(11000);
    expect(twoSig(7300)).toBe(7300);
    expect(twoSig(1825)).toBe(1800);
  });
});

describe("mini casos del 3b·3: números", () => {
  const good = (run: CaseRun) => run.conclusion.options[run.conclusion.correct];
  const num = (v: string) => Number(v.replace(/[^\d,]/g, "").replace(",", "."));

  it("café más barato: margen, margen con descuento, volumen para empatar y utilidad; conviene si el piloto alcanza", () => {
    for (const run of runs(latte.make)) {
      const [m1, m2, need, profit2] = run.steps.map((s) => s.problem.answer);
      const N = num(run.facts[0].value), P = num(run.facts[1].value), C = num(run.facts[2].value), d = num(run.facts[3].value), v = num(run.facts[4].value);
      expect(m1).toBe(P - C);
      expect(m2).toBeCloseTo(P * (1 - d / 100) - C, 6);
      // d ÷ (m − d) en pesos: lo que se pierde por café ÷ lo que queda, igual que en %
      expect(need).toBeCloseTo(((m1 - m2) / m2) * 100, 6);
      expect(profit2).toBeCloseTo(N * (1 + v / 100) * m2, 6);
      // con el piloto gana más o igual justo cuando el volumen alcanza lo que hacía falta
      expect(profit2 >= N * m1).toBe(v >= need);
      expect(good(run).startsWith(v >= need ? "Conviene" : "No conviene")).toBe(true);
    }
  });

  it("mezcla de una tienda: total desde el %, mezcla antes y después, y los puntos sobre las ventas", () => {
    for (const run of runs(tienda.make)) {
      const [V, m1, m2, extra] = run.steps.map((s) => s.problem.answer);
      const A = num(run.facts[0].value), mA = num(run.facts[2].value), mR = num(run.facts[3].value);
      const [s1, s2] = run.facts[1].value.split(" → ").map(num);
      expect(V).toBeCloseTo((A * 100) / s1, 6);
      expect(m1).toBeCloseTo((s1 * mA + (100 - s1) * mR) / 100, 6);
      expect(m2).toBeCloseTo((s2 * mA + (100 - s2) * mR) / 100, 6);
      expect(extra).toBeCloseTo(((m2 - m1) * V) / 100, 6);
      expect(good(run)).toContain(`unos $${fmt(extra)} millones`);
    }
  });

  it("gimnasios: demanda y oferta quedan a menos de 20% y el mercado anual sale de la demanda", () => {
    for (const run of runs(gimnasio.make)) {
      const [socios, oferta, month, year] = run.steps.map((s) => s.problem.answer);
      const Pm = num(run.facts[0].value), pen = num(run.facts[1].value), G = num(run.facts[2].value), S = num(run.facts[3].value), cuota = num(run.facts[4].value);
      expect(socios * 1000).toBeCloseTo(Pm * 1e6 * (pen / 100), 3);
      expect(oferta * 1000).toBe(G * S);
      expect(Math.abs(oferta - socios) / socios).toBeLessThanOrEqual(0.2);
      expect(month * 1e6).toBeCloseTo(socios * 1000 * cuota * 1000, 0);
      expect(year).toBe(month * 12);
      expect(good(run)).toMatch(/^Cuadran \(/);
    }
  });

  it("licitación: EBITDA por cascada, \"y\" multiplica, valor esperado y veces que cubre el costo", () => {
    for (const run of runs(licitacion.make)) {
      const [E, q, VE, ratio] = run.steps.map((s) => s.problem.answer);
      const [M, dir, gas, p1, p2, c] = run.facts.map((f) => num(f.value));
      expect(E).toBe(M - dir - gas);
      expect(q).toBeCloseTo((p1 * p2) / 100, 6);
      expect(VE).toBeCloseTo((q * E) / 100, 6);
      expect(ratio).toBeCloseTo(VE / c, 6);
      expect(good(run).startsWith(VE >= c ? "Postula" : "No postules")).toBe(true);
    }
  });
});

describe("mini casos del 3b·4: números", () => {
  const good = (run: CaseRun) => run.conclusion.options[run.conclusion.correct];
  const num = (v: string) => Number(v.replace(/[^\d,]/g, "").replace(",", "."));

  it("mover la fábrica: ahorro, payback, valor hoy con 3,79 y lo que sobra o falta; conviene solo si el valor hoy supera el costo", () => {
    let twist = 0;
    for (const run of runs(fabrica.make)) {
      const [S, n, PV, diff] = run.steps.map((s) => s.problem.answer);
      const A = num(run.facts[0].value), C = num(run.facts[1].value), I = num(run.facts[2].value);
      expect(S).toBe(A - C);
      expect(n * S).toBeCloseTo(I, 9);
      expect(PV).toBeCloseTo(S * 3.79, 9);
      // 3,79 queda a menos de 0,03% de la suma exacta de 5 factores al 10%
      let exact = 0;
      for (let t = 1; t <= 5; t++) exact += S / 1.1 ** t;
      expect(Math.abs(PV - exact) / exact).toBeLessThan(0.0003);
      expect(diff).toBeCloseTo(Math.abs(PV - I), 9);
      expect(Math.sign(exact - I)).toBe(Math.sign(PV - I));
      expect(good(run).startsWith(PV > I ? "Mudarse" : "No mudarse")).toBe(true);
      if (PV < I && n < 5) twist++;
    }
    // el giro: a veces se paga antes de 5 años y aun así no conviene
    expect(twist).toBeGreaterThan(20);
  });

  it("retener clientes: LTV con 100 ÷ fuga, lo que gana o pierde cada cliente y el total en millones", () => {
    for (const run of runs(retencion.make)) {
      const [L1, L2, per, total] = run.steps.map((s) => s.problem.answer);
      const N = num(run.facts[0].value), m = num(run.facts[1].value), c1 = num(run.facts[2].value), c2 = num(run.facts[3].value), k = num(run.facts[4].value);
      expect(L1).toBeCloseTo(m / (c1 / 100), 6);
      expect(L2).toBeCloseTo(m / (c2 / 100), 6);
      const net = L2 - L1 - k;
      expect(per).toBeCloseTo(Math.abs(net), 6);
      // miles × miles = millones
      expect(total * 1e6).toBeCloseTo(per * 1e3 * N * 1e3, 0);
      expect(good(run).startsWith(net > 0 ? "Lanzarlo" : "No lanzarlo")).toBe(true);
    }
  });

  it("oferta por acción: EV, patrimonio, por acción y la prima; las otras dos opciones son los errores de signo", () => {
    for (const run of runs(oferta.make)) {
      const [EV, P, px, prem] = run.steps.map((s) => s.problem.answer);
      const E = num(run.facts[0].value), k = num(run.facts[1].value), D = num(run.facts[2].value), C = num(run.facts[3].value), sh = num(run.facts[4].value), mkt = num(run.facts[5].value);
      expect(EV).toBe(k * E);
      expect(P).toBe(EV - D + C);
      expect(px).toBeCloseTo(P / sh, 9);
      expect(prem).toBeCloseTo(((px - mkt) / mkt) * 100, 6);
      expect(good(run)).toBe(`$${fmt(px)} por acción: ${fmt(prem)}% sobre la bolsa`);
      expect(new Set(run.conclusion.options).size).toBe(3);
    }
  });

  it("el enunciado y las preguntas de los pasos no delatan la conclusión", () => {
    for (const c of [fabrica, retencion, oferta]) {
      const shown = (run: CaseRun) => run.steps.map((s) => `${s.title} | ${s.formula} | ${s.problem.display?.ask}`);
      const all = runs(c.make).map(shown);
      for (const x of all) expect(x).toEqual(all[0]);
    }
  });
});

describe("mini casos: calificación y registro", () => {
  it("aprobado = todos los pasos bien y la conclusión correcta; cuenta los ceros mal y la meta", () => {
    const ok = { ok: true, ms: 20_000, answer: 15 };
    expect(gradeCase([ok, ok, ok], true, 75_000)).toMatchObject({ stepsOk: 3, total: 3, ms: 60_000, passed: true, underGoal: true, zeros: 0 });
    expect(gradeCase([ok, ok, ok], false, 75_000).passed).toBe(false);
    expect(gradeCase([ok, ok, { ...ok, ms: 40_000 }], true, 75_000).underGoal).toBe(false);
    const g = gradeCase([ok, { ok: false, ms: 9000, answer: 6000, typed: 600 }, { ok: false, ms: 9000, answer: 6000, typed: 5000 }], true, 75_000);
    expect(g).toMatchObject({ stepsOk: 1, passed: false, zeros: 1 });
  });

  it("dígitos bien, ceros mal: detecta potencias de 10, no otras cifras", () => {
    expect(zerosOff(600, 6000)).toBe(true);
    expect(zerosOff(0.15, 15)).toBe(true);
    expect(zerosOff(6000, 6000)).toBe(false);
    expect(zerosOff(5000, 6000)).toBe(false);
    expect(zerosOff(3.9e3, 4.0, { rel: 0.03 })).toBe(true);
  });

  it("casePassed, bestCaseMs y caseOkFor leen solo los intentos enteros del registro", () => {
    const e = (key: string, ok: boolean, ms: number): LogEntry => ({ at: 1, key, a: 3, b: 3, ms, ok, mode: "caso" });
    const log = [e(caseKey("lanza"), false, 50_000), e("c:lanza:1", true, 3000), e(caseKey("lanza"), true, 80_000), e(caseKey("lanza"), true, 70_000)];
    expect(casePassed(log, "lanza")).toBe(true);
    expect(casePassed(log, "cafe")).toBe(false);
    expect(bestCaseMs(log, "lanza")).toBe(70_000);
    expect(bestCaseMs(log, "compra")).toBeNull();
    expect(caseOkFor(log, "be")).toBe(true);
    expect(caseOkFor(log, "moic")).toBe(false);
    expect(caseOkFor(log, "x11")).toBeUndefined(); // ningún caso la usa: no se exige
    expect(casesUsing("div").map((c) => c.id)).toEqual(["cafe", "lanza", "compra"]);
  });

  it("el registro guarda el modo caso", () => {
    const raw = { at: 5, key: "c:cafe", a: 4, b: 4, ms: 90_000, ok: true, mode: "caso" };
    expect(cleanLogEntry(raw)).toMatchObject(raw);
  });

  it("caso del día: solo con la lección aprendida, primero los no aprobados, rota por día", () => {
    expect(caseOfDay(() => false, [], 0)).toBeNull();
    const all = () => true;
    const seen = new Set([0, 1, 2].map((d) => caseOfDay(all, [], d)!.id));
    expect(seen.size).toBe(3);
    const passedCafe: LogEntry[] = [{ at: 1, key: "c:cafe", a: 4, b: 4, ms: 1, ok: true, mode: "caso" }];
    for (let d = 0; d < 6; d++) expect(caseOfDay(all, passedCafe, d)!.id).not.toBe("cafe");
    expect(caseOfDay((id) => id === "be", [], 7)!.id).toBe("lanza");
    expect(caseOfDay(all, [], -1)).not.toBeNull();
  });

  it("clock dice minutos y segundos", () => {
    expect(clock(95_000)).toBe("1:35");
    expect(clock(5_000)).toBe("0:05");
    expect(clock(120_000)).toBe("2:00");
  });
});

describe("Máquina pide un mini caso aprobado", () => {
  const T0 = new Date(2026, 11, 1, 10).getTime();
  const at = (day: number, ms: number): Attempt => ({ ok: true, ms, at: T0 + day * DAY });
  const st: ItemState = { interval: MACHINE_INTERVAL, ease: 2.5, due: T0 + 30 * DAY, reps: 3, lapses: 0, history: [at(0, 4000), at(2, 4000), at(6, 4000)] };
  it("sin caso aprobado queda en Automática con el próximo paso dicho; con caso o sin caso que la use, Máquina", () => {
    const blocked = ladderOf(true, st, 5000, T0, false);
    expect(blocked.stage).toBe("automatica");
    expect(blocked.next).toBe("Para Máquina: aprobar un mini caso que la use");
    expect(ladderOf(true, st, 5000, T0, true).stage).toBe("maquina");
    expect(ladderOf(true, st, 5000, T0).stage).toBe("maquina");
  });
});
