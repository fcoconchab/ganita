import { describe, expect, it } from "vitest";
import { FACTS, POWER_TIERS, factLabel, factStrategy, factsOfTier, strategyResult } from "../src/core/facts";
import { CUBES, CUBE_ROOT_END, FIFTHS, cubeRoot, fifthRoot, problemId, rootParts, rootSteps } from "../src/core/generators";
import { buildSession, rng, sessionTiers, unlockedPowerTiers, type Items } from "../src/core/session";
import { newItem, review } from "../src/core/srs";
import { chainValues } from "./expr";

const T0 = Date.UTC(2026, 11, 16);
const fluent = () => [900, 800, 700].reduce((s, ms, k) => review(s, { ok: true, ms, at: T0 + k }, 3000), newItem(T0));

describe("potencias del Arsenal", () => {
  it("cubos y quintas del 2 al 9, con su respuesta y su etiqueta", () => {
    expect(factsOfTier("P3").map((f) => f.answer)).toEqual([8, 27, 64, 125, 216, 343, 512, 729]);
    expect(factsOfTier("P5").map((f) => f.answer)).toEqual([32, 243, 1024, 3125, 7776, 16807, 32768, 59049]);
    expect(factLabel(factsOfTier("P3")[5])).toBe("7³");
    expect(factLabel(factsOfTier("P5")[5])).toBe("7⁵");
    expect(POWER_TIERS.map((t) => t.id)).toEqual(["P3", "P5"]);
  });

  it("cada respaldo de una potencia llega al resultado y sus igualdades son ciertas", () => {
    let checked = 0;
    for (const f of FACTS.filter((x) => x.pow)) {
      const s = factStrategy(f);
      expect(strategyResult(s), `${f.id}: ${s.steps.join(" ")}`).toBe(f.answer);
      for (const line of s.steps.slice(0, -1)) {
        const vals = chainValues(line);
        if (!vals) continue;
        vals.forEach((v) => expect(v, `${f.id}: ${line}`).toBe(vals[0]));
        checked++;
      }
      // la cuenta del penúltimo paso da el resultado
      const lhs = s.steps[s.steps.length - 2].split(" = ")[0];
      expect(chainValues(`${lhs} = ${s.steps[s.steps.length - 1].slice(2)}`), `${f.id}`).toEqual([f.answer, f.answer]);
    }
    expect(checked).toBeGreaterThanOrEqual(24);
  });

  it("cubos siempre abiertos; quintas con el 80% de los cubos", () => {
    expect(unlockedPowerTiers({})).toEqual(["P3"]);
    const items: Items = {};
    factsOfTier("P3").slice(0, 6).forEach((f) => (items[f.id] = fluent()));
    expect(unlockedPowerTiers(items)).toEqual(["P3"]);
    factsOfTier("P3").slice(0, 7).forEach((f) => (items[f.id] = fluent()));
    expect(unlockedPowerTiers(items)).toEqual(["P3", "P5"]);
  });

  it("las potencias entran a la sesión solo cuando se empiezan", () => {
    expect(sessionTiers({})).toEqual(["A1"]);
    const none = buildSession({}, { length: 40, now: T0, seed: 3 });
    expect(none.some((q) => q.key.includes("^"))).toBe(false);
    const items: Items = { "f:7^3": fluent() };
    expect(sessionTiers(items)).toEqual(["A1", "P3"]);
    const qs = buildSession(items, { length: 60, now: T0 + 30 * 86_400_000, seed: 3 });
    const pw = qs.filter((q) => q.key.includes("^"));
    expect(pw.length).toBeGreaterThan(0);
    pw.forEach((q) => { expect(q.op).toBe("^"); expect(q.answer).toBe(q.a ** q.b); });
  });
});

describe("raíces de potencias perfectas", () => {
  it("las terminaciones de los cubos son únicas y solo se cruzan 2↔8 y 3↔7", () => {
    const ends = CUBES.map((c) => c % 10);
    expect(new Set(ends).size).toBe(10);
    ends.forEach((e, d) => expect(CUBE_ROOT_END[e]).toBe(d));
    expect(ends.map((e, d) => (e === d ? null : `${d}${e}`)).filter(Boolean)).toEqual(["28", "37", "73", "82"]);
    // la quinta termina igual que el número
    for (let d = 0; d <= 9; d++) expect(d ** 5 % 10).toBe(d);
    expect(CUBES).toEqual(Array.from({ length: 10 }, (_, d) => d ** 3));
    expect(FIFTHS).toEqual(Array.from({ length: 10 }, (_, d) => d ** 5));
  });

  it("el método da la raíz para cada raíz de 10 a 99 (cúbica y quinta)", () => {
    for (let r = 10; r <= 99; r++) {
      for (const e of [3, 5] as const) {
        const p = rootParts(r ** e, e);
        expect(p.root, `${r}^${e}`).toBe(r);
        expect(p.lo <= p.lead && p.lead < p.hi, `${r}^${e}`).toBe(true);
        const steps = rootSteps(r ** e, e);
        expect(steps[steps.length - 1]).toBe(`= ${r}`);
      }
    }
  });

  it("ejemplos de los textos", () => {
    expect([67 ** 3, 34 ** 3, 37 ** 5]).toEqual([300763, 39304, 69343957]);
    expect(rootSteps(300763, 3)).toEqual(["termina en 3 → 7", "tapa 3 cifras: queda 300", "300 entre 216 y 343 → 6", "= 67"]);
    expect(rootSteps(69343957, 5)).toEqual(["termina en 7 → 7", "tapa 5 cifras: queda 693", "693 entre 243 y 1.024 → 3", "= 37"]);
    expect(rootSteps(39304, 3)).toEqual(["termina en 4 → 4", "tapa 3 cifras: queda 39", "39 entre 27 y 64 → 3", "= 34"]);
  });

  it("generadores: rangos del truco y de la regla, sin raíces terminadas en 0", () => {
    const r = rng(11);
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      for (const hard of [false, true]) {
        const c = cubeRoot(r, { hard });
        expect(c.answer ** 3).toBe(c.a);
        expect(c.answer % 10).not.toBe(0);
        expect(String(c.a).length).toBe(hard ? (c.a < 10000 ? 4 : 5) : 6);
        const f = fifthRoot(r, { hard });
        expect(f.answer ** 5).toBe(f.a);
        expect(f.answer % 10).not.toBe(0);
        expect(hard ? f.answer > 50 : f.answer < 50).toBe(true);
        seen.add(problemId(c));
        seen.add(problemId(f));
      }
    }
    expect(seen.size).toBeGreaterThan(120);
  });
});

describe("lecciones de shows: lo que dicen las palabras y los visuales", () => {
  it("raíz cúbica", () => {
    expect([7 ** 3, 6 ** 3, Math.floor(300763 / 1000), 67 ** 3]).toEqual([343, 216, 300, 300763]);
    expect(CUBES.filter((c) => c % 10 === 3)).toEqual([343]); // el único cubo (0 a 9) que termina en 3
    expect([60 ** 3, 70 ** 3]).toEqual([216000, 343000]);
    expect(60 ** 3 < 67 ** 3 && 67 ** 3 < 70 ** 3).toBe(true);
    expect([Math.floor(39304 / 1000), 3 ** 3, 4 ** 3, 34 ** 3]).toEqual([39, 27, 64, 39304]);
    expect([Math.floor(1331 / 1000), 1 ** 3, 11 ** 3]).toEqual([1, 1, 1331]);
    expect(rootParts(1331, 3).root).toBe(11);
  });

  it("raíz quinta", () => {
    expect([Math.floor(69343957 / 1e5), 3 ** 5, 4 ** 5, 37 ** 5]).toEqual([693, 243, 1024, 69343957]);
    expect([2 ** 5, 3 ** 5, 7 ** 5]).toEqual([32, 243, 16807]);
    expect([30 ** 5, 40 ** 5]).toEqual([243e5, 1024e5]);
    expect(FIFTHS.slice(2)).toEqual([32, 243, 1024, 3125, 7776, 16807, 32768, 59049]);
    expect([73 ** 5, Math.floor(2073071593 / 1e5)]).toEqual([2073071593, 20730]);
    expect(16807 < 20730 && 20730 < 32768).toBe(true);
    // "de 1.024 en adelante bastan los miles: 1, 3, 8, 17, 33 y 59" (para raíces que no terminan en 0)
    const miles = [1, 3, 8, 17, 33, 59].map((m) => m * 1000);
    expect(FIFTHS.slice(4).map((v) => Math.round(v / 1000) * 1000)).toEqual(miles);
    const rounded = [0, 1, 32, 243, ...miles];
    for (let r = 11; r <= 99; r++) {
      if (r % 10 === 0) continue;
      const lead = Math.floor(r ** 5 / 1e5);
      let t = 0;
      while (t < 9 && rounded[t + 1] <= lead) t++;
      expect(t, `${r}`).toBe(Math.floor(r / 10));
    }
  });

  it("los ejemplos de los visuales son los de los textos", async () => {
    const { SHOW_EXAMPLES } = await import("../src/content/lessons/visualsShows");
    expect(SHOW_EXAMPLES).toEqual({ cubeHook: 67, cubeRule: 34, fifthHook: 37, fifthRule: 73 });
  });
});

describe("shows: elección del público y récords", () => {
  it("el espectador elige de 10 a 99; al azar nunca termina en 0", async () => {
    const { randomPick, validPick } = await import("../src/core/shows");
    expect([validPick(9), validPick(10), validPick(99), validPick(100), validPick(45.5)]).toEqual([false, true, true, false, false]);
    const r = rng(7);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) {
      const n = randomPick(r);
      expect(validPick(n) && n % 10 !== 0).toBe(true);
      seen.add(n);
    }
    expect(seen.size).toBe(81);
  });

  it("récord: el acierto más rápido y la mediana de los últimos 5, solo del ensayo de ese show", async () => {
    const { showRecord, showKey } = await import("../src/core/shows");
    const e = (id: "cubica" | "quinta", ms: number, ok = true, extra = {}) => ({ at: T0, key: showKey(id, "1√3"), a: 1, b: 3, ms, ok, mode: "show" as const, ...extra });
    const log = [e("cubica", 4000), e("cubica", 2500), e("cubica", 9000, false), e("quinta", 1000), e("cubica", 3000, true, { retry: true }),
      { at: T0, key: "l:cubica:1√3", a: 1, b: 3, ms: 500, ok: true, mode: "boss" as const }, e("cubica", 3500), e("cubica", 6000), e("cubica", 5000), e("cubica", 2000)];
    const r = showRecord(log, "cubica");
    expect(r).toEqual({ answers: 7, correct: 6, best: 2000, recent: 3500 });
    expect(showRecord([], "quinta")).toEqual({ answers: 0, correct: 0, best: null, recent: null });
  });
});
