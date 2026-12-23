import { describe, expect, it } from "vitest";
import { COMPARE, META } from "../src/content/learn";
import { DIARIAS_LESSON_IDS, LESSONS } from "../src/content/lessons";
import { DIARIAS_VISUALS } from "../src/content/lessons/visualsDiarias";
import {
  BILLS, DIARIAS_GENERATORS, DIARIAS_KEYED, SCALES, SPEEDS, TEAMS, arriba, arribaSteps, clock, compara, comparaOk, comparaSteps, embudoSteps, fermi, fermiSteps, firstUp, horaSteps,
  isUp, juntosSteps, meanSpeed, mercado, nextRound, oneFig, pb, pbSteps, pctpct, pctpctSteps, percap, percapSteps, sentido, sentidoSteps, tasaPbSteps, velmed, velmedSteps,
} from "../src/core/diarias";
import { withinTol, type Problem } from "../src/core/generators";
import { phraseOf } from "../src/core/palabras";
import { rng } from "../src/core/session";
import { CHAIN, chainValues } from "./expr";

const N = 3000;
function each(g: (r: () => number, o?: { hard?: boolean }) => Problem, f: (p: Problem, hard: boolean) => void) {
  for (const hard of [false, true]) {
    const r = rng(hard ? 77 : 13);
    for (let k = 0; k < N; k++) f(g(r, { hard }), hard);
  }
}
const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
const num = (s: string) => Number(s.replace(/[$%+]/g, "").replace("−", "-").replace(/\./g, "").replace(",", "."));
/** Las cifras del enunciado, leídas de lo que se ve en pantalla. */
const texts = (p: Problem) => p.display!.parts.filter((x): x is string => typeof x === "string");
const shown = (p: Problem) => texts(p).map(num);
const words = (p: Problem) => p.display!.parts.flatMap((x) => (typeof x !== "string" && "w" in x ? [x.w] : [])).join(" ");
const mins = (t: string) => { const [h, m] = t.split(":").map(Number); return 60 * h + m; };
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;

describe("reuniones y vida diaria: todas", () => {
  it("cada igualdad de los pasos es correcta y el último paso es la respuesta", () => {
    for (const [id, g] of Object.entries(DIARIAS_GENERATORS)) {
      each(g, (p) => {
        for (const s of p.steps) for (const m of s.matchAll(CHAIN)) {
          const v = chainValues(m[0])!;
          for (const x of v) expect(near(x, v[0], Math.abs(v[0]) * 1e-9 + 1e-9), `${id}: ${s}`).toBe(true);
        }
        const end = p.steps[p.steps.length - 1];
        if (p.keys) expect(end, id).toBe(`= ${p.keys[p.answer]}`);
        else {
          const last = num(end.replace(/^= /, "").replace(/ (min|puntos base|millones|mil millones|km\/h|horas)$/, ""));
          expect(near(last, p.answer), `${id}: ${p.steps.join(" · ")} y no ${p.answer}`).toBe(true);
          expect(p.answer, id).toBeGreaterThan(0);
        }
        if (!Number.isInteger(p.answer)) expect(p.comma, id).toBe(true);
        // adonde llega el método siempre se acepta
        if (p.approx !== undefined) expect(withinTol(p.approx, p.answer, p.tol), `${id}: ${p.approx} vs ${p.answer}`).toBe(true);
      });
    }
  });
  it("hay de sobra para un jefe de 10 sin repetir", () => {
    for (const [id, g] of Object.entries(DIARIAS_GENERATORS)) {
      const r = rng(3), seen = new Set<string>();
      for (let k = 0; k < 200; k++) { const p = g(r); seen.add(`${p.a}${p.op}${p.b}`); }
      expect(seen.size, id).toBeGreaterThanOrEqual(40);
    }
  });
  it("dos problemas con la misma clave son el mismo problema", () => {
    for (const [id, g] of Object.entries(DIARIAS_GENERATORS)) {
      const by = new Map<string, number>();
      each(g, (p) => {
        const k = `${p.a}${p.op}${p.b}`;
        if (by.has(k) && id !== "mag.per-capita-y-por-unidad") expect(by.get(k), `${id}: ${k}`).toBe(p.answer);
        by.set(k, p.answer);
      });
    }
  });
  it("las 8 lecciones tienen ficha, comparación y sus tres dibujos", () => {
    expect(DIARIAS_LESSON_IDS.length).toBe(8);
    for (const id of DIARIAS_LESSON_IDS) {
      const l = LESSONS.find((x) => x.id === id)!;
      expect(DIARIAS_GENERATORS[l.techniqueId], id).toBeDefined();
      expect(META[id], id).toBeDefined();
      expect(COMPARE[id], id).toBeDefined();
      for (const k of ["hook", "why", "rule"]) expect(DIARIAS_VISUALS[`${id}-${k}`], `${id}-${k}`).toBeDefined();
    }
    expect(Object.keys(DIARIAS_VISUALS).length).toBe(24);
    expect(DIARIAS_KEYED).toEqual(["compara"]);
  });
});

describe("contar hacia arriba", () => {
  it("restas con reserva, vueltos y horas", () => {
    each(arriba, (p, hard) => {
      if (!hard) {
        const [a, b] = shown(p);
        expect(p.answer).toBe(a - b);
        expect(isUp(a, b)).toBe(true);
        return;
      }
      if (p.display!.unit === "min") {
        const [x, y] = texts(p).map(mins);
        expect(p.answer).toBe(y - x);
        expect([x, y].map(clock)).toEqual(texts(p));
        expect(y).toBeLessThan(24 * 60);
      } else {
        const bill = num(/\$[\d.]+/.exec(p.display!.lead!)![0]);
        expect(BILLS).toContain(bill);
        expect(p.answer).toBe(bill - shown(p)[0]);
      }
    });
    expect(arribaSteps(832, 467)).toEqual(["de 467 a 500: 33", "de 500 a 832: 332", "33 + 332 = 365", "= 365"]);
    expect(arribaSteps(20000, 13640, 1000)).toEqual(["de 13.640 a 14.000: 360", "de 14.000 a 20.000: 6.000", "360 + 6.000 = 6.360", "= 6.360"]);
    expect(horaSteps(mins("9:40"), mins("13:15"))).toEqual(["hasta las 10:00: 20 min", "3 horas hasta las 13:00: 180 min", "hasta las 13:15: 15 min", "20 + 180 + 15 = 215", "= 215 min"]);
    expect([nextRound(467, 100), nextRound(500, 100), clock(605)]).toEqual([500, 500, "10:05"]);
    expect([isUp(832, 467), isUp(867, 432), isUp(1000, 384)]).toEqual([true, false, true]);
  });
  it("las horas se dicen como horas", () => {
    const say = (x: string, y: string) => phraseOf({ a: 0, b: 0, op: "→", display: { parts: [{ w: "de las" }, x, { br: true }, { w: "a las" }, y], ask: "¿Cuántos minutos son?" } });
    expect(say("9:40", "13:05")).toBe("De las nueve cuarenta, a las trece cero cinco. ¿Cuántos minutos son?");
    expect(say("17:20", "21:15")).toBe("De las diecisiete veinte, a las veintiuna quince. ¿Cuántos minutos son?");
    expect(phraseOf({ a: 0, b: 0, op: "→", display: { parts: ["200", { w: "llamadas" }] } })).toMatch(/^Doscientas llamadas/);
  });
});

describe("porcentaje de un porcentaje", () => {
  it("es la parte de la parte, y con personas son personas enteras", () => {
    each(pctpct, (p, hard) => {
      const xs = shown(p);
      if (!hard) return expect(near(p.answer, r2((xs[0] / 100) * xs[1]))).toBe(true);
      const q = num(/(\d+)%/.exec(p.display!.ask!)![1]);
      const first = xs[0] * (xs[1] / 100);
      expect(near(p.answer, first * (q / 100), 1e-6)).toBe(true);
      expect(Number.isInteger(p.answer)).toBe(true);
      expect(Number.isInteger(r2(first)), `${xs} ${q}`).toBe(true);
    });
    expect(pctpctSteps(30, 40)).toEqual(["3 × 4 = 12", "= 12%"]);
    expect(pctpctSteps(25, 60)).toEqual(["25 × 60 = 1.500, sin dos ceros", "= 15%"]);
    expect(embudoSteps(2000, 40, 25)).toEqual(["40% × 25% = 10%", "10% de 2.000 = 200", "= 200"]);
    expect([100 * 0.4, 40 * 0.3]).toEqual([40, 12]); // el embudo del dibujo
  });
});

describe("puntos base", () => {
  it("monto × pb ÷ 10.000, y entre dos tasas la resta por 100", () => {
    each(pb, (p) => {
      const [x, y] = shown(p);
      if (/puntos base/.test(p.display!.ask!)) {
        expect(near(p.answer, Math.abs(y - x) * 100)).toBe(true);
        expect(p.display!.ask).toBe(y > x ? "¿Cuántos puntos base sube?" : "¿Cuántos puntos base baja?");
        expect(Number.isInteger(p.answer)).toBe(true);
      } else expect(near(p.answer, (y * x) / 10000)).toBe(true);
    });
    expect(pbSteps(25, 2000)).toEqual(["100 puntos base son 1%: 20", "25 puntos son 1/4: 20 ÷ 4 = 5", "= 5 millones"]);
    expect(pbSteps(75, 8000)).toEqual(["100 puntos base son 1%: 80", "75 puntos son 0,75 veces: 80 × 0,75 = 60", "= 60 millones"]);
    expect(tasaPbSteps(4.75, 5.25)).toEqual(["5,25 − 4,75 = 0,5", "0,5 × 100 = 50", "= 50 puntos base"]);
  });
});

describe("por persona y al mes", () => {
  it("con todos los ceros da lo mismo", () => {
    const unit = (w: string) => (/mil millones al año/.test(w) ? 1e9 : 1e6), many = (w: string) => (/al año mil /.test(w) ? 1e3 : 1e6);
    each(percap, (p, hard) => {
      const [x, n] = shown(p), w = words(p);
      expect(near(p.answer, (x * unit(w)) / (n * many(w)) / (hard ? 12 : 1), 1e-6), `${x} ${w} ${n}: ${p.answer}`).toBe(true);
      expect(Number.isInteger(p.answer)).toBe(true);
      expect(p.display!.ask).toMatch(hard ? /al mes\?$/ : /en el año\?$/);
    });
    for (const s of SCALES) expect(s.t / s.c).toBe(s.left ? 1000 : 1);
    expect(percapSteps(3600, 20, 0, true)).toEqual(["3.600 ÷ 20 = 180", "millones ÷ mil = mil: 180.000", "180.000 ÷ 12 = 15.000", "= 15.000"]);
    expect([3.6e9 / 2e4, 1e6 / 1e3, 1e9 / 1e6]).toEqual([180000, 1000, 1000]);
  });
});

describe("velocidad media", () => {
  it("distancia total ÷ tiempo total, y dos que trabajan juntos", () => {
    each(velmed, (p, hard) => {
      const [a, b] = shown(p);
      if (hard) expect(near(1 / p.answer, 1 / a + 1 / b)).toBe(true);
      else {
        for (const km of [1, 120]) expect(near(p.answer, (2 * km) / (km / a + km / b))).toBe(true);
        expect(p.answer).toBeLessThan((a + b) / 2);
      }
      expect(Number.isInteger(p.answer)).toBe(true);
    });
    expect(SPEEDS.length).toBeGreaterThan(30);
    expect(TEAMS.length).toBeGreaterThanOrEqual(20);
    expect(velmedSteps(60, 40)).toEqual(["con 120 km: 2 h de ida y 3 h de vuelta", "240 km en 5 h: 240 ÷ 5 = 48", "= 48 km/h"]);
    expect(juntosSteps(6, 3)).toEqual(["en 6 horas hacen 1 y 2", "3 trabajos en 6 horas: 6 ÷ 3 = 2", "= 2 horas"]);
    expect([meanSpeed(60, 40), (60 + 60 + 40 + 40 + 40) / 5]).toEqual([48, 48]);
  });
});

describe("tamaño de un mercado", () => {
  it("la cadena exacta, y a una cifra queda a menos de 10%", () => {
    each(fermi, (p, hard) => {
      const xs = shown(p), [people, pct] = xs, price = xs[xs.length - 1], times = hard ? xs[2] : 1;
      expect(near(p.answer, (people * 1e6 * (pct / 100) * times * price) / 1e9, 1e-6)).toBe(true);
      expect(Number.isInteger(p.answer)).toBe(true);
      const m = mercado({ people, pct, times, price });
      expect(Math.abs(m.approx / p.answer - 1)).toBeLessThan(0.1);
      expect(p.approx ?? p.answer).toBe(m.approx);
    });
    expect(fermiSteps({ people: 19, pct: 20, times: 12, price: 5000 })).toEqual([
      "20% de 19 millones ≈ 4 millones", "12 × 5 mil = 60 mil al año cada una", "4 millones × 60 mil = 240 mil millones", "= 228 mil millones",
    ]);
    expect([3.8, 1.25, 72, 0.45, 1.2].map(oneFig)).toEqual([4, 1.3, 70, 0.5, 1.2]);
    // los dibujos: el mismo mercado con 15, 20 y 25%, y los dos ejemplos de la regla
    expect([15, 20, 25].map((pct) => mercado({ people: 19, pct, times: 12, price: 5000 }).exact)).toEqual([171, 228, 285]);
    expect([Math.round((240 / 228 - 1) * 100), 285 / 228 - 1]).toEqual([5, 0.25]);
    expect(mercado({ people: 8, pct: 40, times: 1, price: 120000 }).approx).toBe(360);
    expect(mercado({ people: 5, pct: 25, times: 24, price: 3000 })).toMatchObject({ w: 1.3, e: 70, approx: 91, exact: 90 });
  });
});

describe("comparar fracciones", () => {
  it("gana la mayor de verdad, son parecidas y ni la posición ni el tamaño de los números delatan", () => {
    const pos = [0, 0];
    let big = 0;
    each(compara, (p) => {
      const f = p.display!.parts.flatMap((x) => (typeof x !== "string" && "frac" in x ? [x.frac.map(Number) as [number, number]] : []));
      const [u, v] = f.map(([a, b]) => a / b);
      expect(p.answer).toBe(u > v ? 0 : 1);
      expect(p.keys).toEqual(f.map(([a, b]) => `${a}/${b}`));
      expect(comparaOk(f[0], f[1]) || comparaOk(f[1], f[0])).toBe(true);
      pos[p.answer]++;
      if (f[p.answer][1] > f[1 - p.answer][1]) big++;
    });
    for (const x of [...pos, big, 2 * N - big]) expect(x).toBeGreaterThan(N * 0.85);
    expect(comparaSteps([7, 9], [11, 14])).toEqual(["7/9: 7 × 14 = 98", "11/14: 11 × 9 = 99", "99 es más", "= 11/14"]);
    expect(comparaSteps([3, 8], [5, 13]).at(-1)).toBe("= 5/13");
    expect([7 * 14, 11 * 9, 9 * 14, 3 * 13, 5 * 8]).toEqual([98, 99, 126, 39, 40]);
    expect([7 / 9, 11 / 14].map((x) => Math.round(x * 1000) / 1000)).toEqual([0.778, 0.786]);
  });
});

describe("redondear parejo", () => {
  it("compensar queda a menos de 3,5%; en ÷ los dos van para el mismo lado", () => {
    let tooMuch = 0, products = 0;
    each(sentido, (p) => {
      const xs = shown(p), op = p.op!;
      const real = op === "+" ? xs.reduce((s, x) => s + x, 0) : op === "×" ? xs[0] * xs[1] : r2(xs[0] / xs[1]);
      expect(near(p.answer, real)).toBe(true);
      const ys = p.steps[0].split(": ")[1].split(" y ").map(num);
      expect(ys.length).toBe(xs.length);
      const ups = ys.map((y, k) => y > xs[k]);
      if (op === "÷") expect(ups[0]).toBe(ups[1]);
      else expect(ups.filter(Boolean).length).toBe(xs.length / 2);
      expect(Math.abs((p.approx ?? p.answer) / p.answer - 1)).toBeLessThan(0.037);
      if (op === "×") {
        products++;
        expect(ups[0]).toBe(firstUp(xs[0], xs[1], 10));
        if (!withinTol(Math.ceil(xs[0] / 10) * Math.ceil(xs[1] / 10) * 100, p.answer, p.tol)) tooMuch++;
      }
    });
    expect(tooMuch).toBe(products); // subir los dos nunca pasa
    expect(sentidoSteps([65, 46], [60, 50], "×")).toEqual(["uno sube y otro baja: 60 y 50", "60 × 50 = 3.000", "= 2.990"]);
    expect(sentidoSteps([868, 84], [900, 90], "÷")).toEqual(["los dos suben: 900 y 90", "900 ÷ 90 = 10", "= 10,33"]);
    expect([firstUp(65, 46, 10), firstUp(45, 35, 10), firstUp(2450, 3480, 1000)]).toEqual([false, false, false]);
    // la franja que se quita y la que se agrega; subir los dos se pasa en 17%
    expect([65 * 46, 5 * 46, 60 * 4, 65 * 46 - 230 + 240]).toEqual([2990, 230, 240, 3000]);
    expect([Math.round((3500 / 2990 - 1) * 100), r1((3000 / 2990 - 1) * 100)]).toEqual([17, 0.3]);
    expect(2450 + 3480).toBe(5930);
  });
});

describe("las fichas de Aprender", () => {
  it("los ejemplos con palabras cuadran", () => {
    expect([COMPARE.pctpct.example, r2(0.3 * 0.4)]).toEqual(["30% del 40% = 12%", 0.12]);
    expect([COMPARE.pb.example, (2000 * 25) / 10000]).toEqual(["25 pb de 2.000 millones = 5 millones", 5]);
    expect([COMPARE.percap.example, 3.6e9 / 2e4 / 12]).toEqual(["3.600 millones ÷ 20 mil ÷ 12 = 15.000", 15000]);
    expect([COMPARE.velmed.example, (2 * 60 * 40) / 100]).toEqual(["2 × 60 × 40 ÷ 100 = 48", 48]);
    expect([COMPARE.compara.example, 11 / 14 > 7 / 9]).toEqual(["7/9 y 11/14: gana 11/14", true]);
    expect([COMPARE.fermi.example, (19e6 * 0.2 * 12 * 5000) / 1e9]).toEqual(["19 millones × 20% × 12 × 5.000 ≈ 240 mil millones", 228]);
  });
});
