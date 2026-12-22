import { describe, expect, it } from "vitest";
import catalog from "../src/content/techniques.json";
import { MZ } from "../src/content/lessons/visualsMagico";
import { GENERATORS } from "../src/core/generators";
import {
  BASE, BASE_SUM, LINES, MAGIC_MAX, MAGIC_MIN, PATH, PATTERNS, STARTS, cellSteps, checkSquare, countWays, groupOf, magico, moveTo, planOf, quickSquareOf,
  randomMagic, shownPatterns, squareOf, squareSteps, stepTo, sumOf, validMagic, valueAt,
} from "../src/core/magico";
import { rng } from "../src/core/session";
import { MAGIC_SHOW, showGoal, showKey, showMeta, showRecord, showUnit } from "../src/core/shows";
import { cleanLogEntry, type LogEntry } from "../src/core/storage";
import { chainValues, CHAIN } from "./expr";

describe("la base de Khajuraho", () => {
  it("tiene del 1 al 16 una vez y todas las líneas y bloques suman 34", () => {
    expect([...BASE].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, k) => k + 1));
    expect(LINES).toHaveLength(10);
    for (const p of [...LINES, ...PATTERNS.flatMap((g) => g.patterns)]) expect(sumOf(BASE, p.cells), p.name).toBe(BASE_SUM);
  });
  it("cada línea y cada bloque toca los cuatro grupos una sola vez: por eso funciona", () => {
    for (const p of PATTERNS.flatMap((g) => g.patterns)) expect(p.cells.map((k) => groupOf(BASE[k])).sort(), p.name).toEqual([0, 1, 2, 3]);
  });
  it("el recorrido: cada grupo es caballo, diagonal, caballo", () => {
    expect(PATH.map((k) => BASE[k])).toEqual(Array.from({ length: 16 }, (_, k) => k + 1));
    for (let b = 1; b <= 16; b++) {
      const m = moveTo(b);
      if (m === "parte") { expect(STARTS).toContain(b); continue; }
      const s = stepTo(b), d = [Math.abs(s.dr), Math.abs(s.dc)];
      expect(d, `paso al ${b}`).toEqual(m === "caballo" ? [1, 2] : [1, 1]);
      if (m === "caballo") expect(s.wrap).toBe(false);
    }
    // las dos diagonales que se salen por el borde
    expect([2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15, 16].filter((b) => stepTo(b).wrap)).toEqual([7, 15]);
  });
});

describe("el cuadrado de cualquier número", () => {
  it("del 34 al 999, el truco y el reparto suman siempre, sin repetir números y sin pasar de 3 cifras", () => {
    for (let n = MAGIC_MIN; n <= MAGIC_MAX; n++) {
      for (const sq of [squareOf(n), quickSquareOf(n)]) {
        expect(new Set(sq).size, String(n)).toBe(16);
        expect(Math.min(...sq)).toBeGreaterThan(0);
        expect(Math.max(...sq)).toBeLessThan(1000);
        for (const p of PATTERNS.flatMap((g) => g.patterns)) expect(sumOf(sq, p.cells), `${n} ${p.name}`).toBe(n);
      }
      const p = planOf(n), sq = squareOf(n);
      expect(4 * p.each + p.rest + 34).toBe(n);
      expect(p.rest).toBeLessThan(4);
      // se cuenta de a uno desde el inicio; el único salto es en la casilla 13
      PATH.forEach((k, i) => { if (i) expect(sq[k] - sq[PATH[i - 1]]).toBe(i === 12 ? 1 + p.rest : 1); else expect(sq[k]).toBe(p.start); });
    }
    expect([33, 34, 999, 1000, 87.5].map(validMagic)).toEqual([false, true, true, false, false]);
  });
  it("cuántas formas hay: 86 si no sobra nada, 60 con el truco del 87", () => {
    expect(countWays(BASE, 34)).toBe(86);
    expect(countWays(squareOf(86), 86)).toBe(86); // 52 ÷ 4 = 13, sin resto
    expect(countWays(quickSquareOf(87), 87)).toBeGreaterThanOrEqual(60);
    for (let n = 34; n <= 200; n++) expect(countWays(squareOf(n), n)).toBeGreaterThanOrEqual(60);
  });
  it("lo que dicen la lección y sus dibujos", () => {
    expect(quickSquareOf(MZ.quick).filter((_, k) => BASE[k] > 12).sort()).toEqual([26, 27, 28, 29]);
    expect(planOf(MZ.full)).toEqual({ extra: 53, each: 13, rest: 1, start: 14 });
    expect(PATH.map((k) => squareOf(87)[k])).toEqual([14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 29, 30]);
    expect(squareOf(87).slice(0, 4)).toEqual([20, 25, 14, 28]);
    // Compara rutas: la fila del 15 tiene 22, 19 y 17
    expect(squareOf(87).slice(12)).toEqual([22, 19, 29, 17]);
    expect(cellSteps(87, 15)).toEqual(["87 − 34 = 53", "53 ÷ 4: 13 y sobra 1", "casilla 15: 15 + 13 + 1 = 29", "= 29"]);
    expect(squareSteps(87)).toEqual(["87 − 34 = 53", "53 ÷ 4: 13 y sobra 1", "parto en 14 y sigo el recorrido", "en la casilla 13 salto 1: 27"]);
    expect(squareSteps(86).slice(1)).toEqual(["52 ÷ 4 = 13", "parto en 14 y sigo el recorrido", "sin saltos, del primero al último"]);
  });
});

describe("revisar lo que se llenó", () => {
  it("acepta cualquier cuadrado mágico, no solo el del recorrido", () => {
    const turned = squareOf(87).map((_, k, sq) => sq[(k % 4) * 4 + 3 - Math.floor(k / 4)]);
    expect(turned).not.toEqual(squareOf(87));
    expect(checkSquare(turned, 87).ok).toBe(true);
    const other = [8, 11, 14, 1, 13, 2, 7, 12, 3, 16, 9, 6, 10, 5, 4, 15];
    expect(checkSquare(other, 34)).toEqual({ ok: true, bad: [], suspects: [] });
    // en la revelación solo se encienden grupos que suman
    for (const g of shownPatterns(other, 34)) for (const p of g.patterns) expect(sumOf(other, p.cells)).toBe(34);
  });
  it("un número malo: señala justo esa casilla", () => {
    for (let k = 0; k < 16; k++) {
      const sq = squareOf(143);
      sq[k] += 1;
      const c = checkSquare(sq, 143);
      expect(c.ok).toBe(false);
      expect(c.suspects).toContain(k);
      expect(c.bad.every((b) => b.sum === 144)).toBe(true);
      expect(c.suspects).toEqual([k]);
    }
  });
});

describe("el salto mal hecho", () => {
  it("todas las líneas fallan por lo mismo: apunta a las cuatro últimas, y corregirlas arregla el cuadrado", () => {
    const sq = squareOf(143).map((v, k) => (BASE[k] > 12 ? v + 2 : v));
    const c = checkSquare(sq, 143);
    expect([c.ok, c.off, c.bad.length]).toEqual([false, 2, 10]);
    expect(c.suspects.map((k) => BASE[k])).toEqual([13, 14, 15, 16]);
    expect(checkSquare(sq.map((v, k) => (c.suspects.includes(k) ? v - c.off! : v)), 143).ok).toBe(true);
  });
});

describe("las preguntas", () => {
  it("la respuesta es lo que falta en esa casilla, y los pasos cuadran", () => {
    const r = rng(12);
    for (const hard of [undefined, true, false]) for (let i = 0; i < 1200; i++) {
      const p = magico(r, hard === undefined ? {} : { hard });
      const part = p.display!.parts[2];
      if (typeof part === "string" || !("board" in part)) throw new Error("sin grilla");
      const { board } = part;
      const sq = hard === false ? quickSquareOf(p.a) : squareOf(p.a);
      expect(validMagic(p.a)).toBe(true);
      expect(BASE[board.hole]).toBe(p.b);
      expect(p.answer).toBe(sq[board.hole]);
      expect(board.values[board.hole]).toBeNull();
      board.values.forEach((v, k) => { if (v !== null) expect(v).toBe(sq[k]); });
      expect(board.ghosts).toHaveLength(hard === undefined || hard === false ? 4 : 16);
      expect(p.steps[p.steps.length - 1]).toBe(`= ${p.answer}`);
      for (const s of p.steps) for (const m of s.matchAll(CHAIN)) { const v = chainValues(m[0])!; v.forEach((x) => expect(x, s).toBe(v[0])); }
      const rest = p.steps.join("|").match(/(\d+) ÷ 4: (\d+) y sobran? (\d)/);
      if (rest) expect(4 * Number(rest[2]) + Number(rest[3])).toBe(Number(rest[1]));
    }
  });
  it("el show: meta, nombre, récord y técnica", () => {
    expect([showGoal("magico"), showMeta("magico"), showUnit("magico")]).toEqual([45000, MAGIC_SHOW, "cuadrado"]);
    expect(GENERATORS[MAGIC_SHOW.techniqueId]).toBe(magico);
    expect(catalog.techniques.find((t) => t.id === MAGIC_SHOW.techniqueId)?.show).toBe(true);
    const e = (key: string, ms: number, ok: boolean): LogEntry => ({ at: 1, key, a: 87, b: 16, ms, ok, mode: "show" });
    const log = [e(showKey("magico", "87"), 40000, true), e(showKey("magico", "91"), 30000, false), e("x:recorrido:3", 9000, true)];
    log.forEach((x) => expect(cleanLogEntry(x)).toEqual(x));
    expect(showRecord(log, "magico")).toEqual({ answers: 2, correct: 1, best: 40000, recent: 40000 });
    const r = rng(3);
    for (let i = 0; i < 400; i++) { const n = randomMagic(r); expect(validMagic(n) && n % 10 !== 0 && n < 200).toBe(true); }
    expect(valueAt(999, 16)).toBe(16 + 241 + 1);
  });
});
