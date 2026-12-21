import { describe, expect, it } from "vitest";
import { GENERATORS } from "../src/core/generators";
import {
  CENTURY, KEYED_LESSONS, MONTHS, PEGS, SOUNDS, WEEK, anchorOf, anyYearSteps, calOf, calano, dateSteps, daysIn, decode, decoys,
  doomsday, fon, isLeap, nearAnchor, odd11, pegLine, validDate, weekday, yearSteps,
} from "../src/core/memoria";
import { rng } from "../src/core/session";
import { CHAIN, chainValues } from "./expr";

/** Día de la semana con el calendario de JavaScript, sin pasar por memoria.ts: 0 = lunes. */
const jsDay = (y: number, m: number, d: number) => (new Date(y, m - 1, d).getDay() + 6) % 7;

/** Revisa todas las cuentas "a op b = c" de unos pasos. */
function checkChains(lines: string[]) {
  for (const line of lines) {
    for (const m of line.matchAll(CHAIN)) {
      const v = chainValues(m[0]);
      if (v) v.forEach((x) => expect(x, line).toBeCloseTo(v[0], 9));
    }
  }
}

describe("código fonético", () => {
  it("las 100 palabras guardan su número y no se repiten", () => {
    expect(PEGS.length).toBe(100);
    PEGS.forEach((w, n) => expect(decode(w), `${n} ${w}`).toBe(String(n).padStart(2, "0")));
    expect(new Set(PEGS.map((w) => w.toLowerCase())).size).toBe(100);
  });
  it("lee como suena en español", () => {
    const cases: [string, string][] = [
      ["Lima", "53"], ["Jefe", "88"], ["Churro", "64"], ["Llave", "69"], ["Yegua", "67"], ["Aurora", "44"], ["Chef", "68"],
      ["Cielo", "05"], ["Gente", "821"], ["Guitarra", "714"], ["Queso", "70"], ["Hilo", "5"], ["Rey", "4"], ["Taxi", "170"],
      ["Mano", "32"], ["Luna", "52"], ["Carro", "74"], ["Pingüino", "9272"],
    ];
    for (const [w, d] of cases) expect(decode(w), w).toBe(d);
  });
  it("la línea de pasos dice letra y cifra", () => {
    expect(pegLine("Lima")).toBe("Lima: l 5 · m 3");
    expect(pegLine("Churro")).toBe("Churro: ch 6 · rr 4");
    expect(SOUNDS.length).toBe(10);
  });
  it("las palabras parecidas nunca son la correcta y son distintas", () => {
    const r = rng(3);
    for (let n = 0; n < 100; n++) {
      for (let k = 0; k < 20; k++) {
        const ds = decoys(n, r);
        expect(ds.length).toBe(3);
        expect(ds).not.toContain(n);
        expect(new Set(ds).size).toBe(3);
        ds.forEach((x) => expect(x >= 0 && x <= 99).toBe(true));
      }
    }
  });
  it("el generador: leer una, leer dos y elegir entre 4", () => {
    const r = rng(11);
    for (let i = 0; i < 3000; i++) {
      const p = fon(r, i % 3 === 0 ? { hard: false } : i % 3 === 1 ? { hard: true } : {});
      expect(p.op).toBe("→");
      if (p.b === 1) {
        expect(p.answer).toBeGreaterThanOrEqual(10);
        const w = p.display!.parts[0] as string;
        expect(Number(decode(w))).toBe(p.answer);
        expect(p.keys).toBeUndefined();
      } else if (p.b === 2) {
        expect(p.answer).toBeGreaterThanOrEqual(1000);
        const [x, y] = p.display!.parts as string[];
        expect(Number(decode(x) + decode(y))).toBe(p.answer);
        expect(p.steps[p.steps.length - 1]).toBe(`= ${p.answer.toLocaleString("es-CL")}`);
      } else {
        expect(p.b).toBe(3);
        expect(p.keys!.length).toBe(4);
        expect(Number(decode(p.keys![p.answer]))).toBe(p.a);
        expect(p.keys!.filter((w) => Number(decode(w)) === p.a).length).toBe(1);
        expect(p.display!.parts[0]).toBe(String(p.a).padStart(2, "0"));
      }
      if (i % 3 === 0) expect(p.b).toBe(1);
      if (i % 3 === 1) expect(p.b).not.toBe(1);
    }
  });
});

describe("calendario", () => {
  it("bisiestos y largo de los meses", () => {
    expect([1900, 2000, 2024, 2026, 2100].map(isLeap)).toEqual([false, true, true, false, false]);
    for (let y = 1900; y <= 2099; y++) for (let m = 1; m <= 12; m++) expect(daysIn(y, m)).toBe(new Date(y, m, 0).getDate());
  });
  it("weekday coincide con el calendario de JavaScript", () => {
    for (let y = 1900; y <= 2099; y++) for (let m = 1; m <= 12; m++) for (const d of [1, 13, daysIn(y, m)]) expect(weekday(y, m, d)).toBe(jsDay(y, m, d));
  });
  it("las fechas ancla de cada mes caen el mismo día que el 4/4 (1900 a 2099)", () => {
    for (let y = 1900; y <= 2099; y++) for (let m = 1; m <= 12; m++) expect(jsDay(y, m, anchorOf(y, m)), `${y}-${m}`).toBe(doomsday(y));
  });
  it("impar suma 11 + ancla del siglo da el ancla del año (1900 a 2099)", () => {
    for (let y = 1900; y <= 2099; y++) {
      const c = y - (y % 100);
      expect((CENTURY[c] + odd11(y % 100).shift) % 7, String(y)).toBe(jsDay(y, 4, 4));
    }
  });
  it("el ancla más cercana está a 3 días o menos y es del mismo día de la semana", () => {
    for (const y of [2026, 2028, 1969]) {
      for (let m = 1; m <= 12; m++) {
        for (let d = 1; d <= daysIn(y, m); d++) {
          const n = nearAnchor(y, m, d);
          expect(Math.abs(d - n)).toBeLessThanOrEqual(3);
          expect(Math.abs((n - anchorOf(y, m)) % 7)).toBe(0);
        }
      }
    }
  });
  it("los pasos de todas las fechas terminan en el día correcto y sus cuentas cuadran", () => {
    for (let y = 1900; y <= 2099; y += 7) {
      for (let m = 1; m <= 12; m++) {
        for (let d = 1; d <= daysIn(y, m); d++) {
          const s = anyYearSteps(y, m, d);
          expect(s[s.length - 1]).toBe(`= ${WEEK[jsDay(y, m, d)].toLowerCase()}`);
          checkChains(s);
        }
      }
    }
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn(2026, m); d++) checkChains(dateSteps(2026, m, d));
  });
  it("los ejemplos de la ficha", () => {
    expect(dateSteps(2026, 9, 18)).toEqual(["Ancla de 2026: sábado", "Septiembre: el 5", "5 + 14 = 19: sábado", "18 = 19 − 1: viernes", "= viernes"]);
    expect(yearSteps(1969)).toEqual(["69 + 11 = 80, mitad 40", "40 ÷ 7 deja 5 → 7 − 5 = 2", "1900: miércoles + 2 = viernes"]);
    expect(anyYearSteps(1969, 7, 20).slice(-4)).toEqual(["Julio: el 11", "11 + 7 = 18: viernes", "20 = 18 + 2: domingo", "= domingo"]);
    expect(yearSteps(2026)).toEqual(["26 par, mitad 13", "13 + 11 = 24", "24 ÷ 7 deja 3 → 7 − 3 = 4", "2000: martes + 4 = sábado"]);
    expect(yearSteps(2000)).toEqual(["0 par, mitad 0", "0 ÷ 7 deja 0 → 0", "2000: martes + 0 = martes"]);
    expect(jsDay(2026, 1, 1)).toBe(3); // jueves
    expect((Date.UTC(2026, 8, 18) - Date.UTC(2026, 0, 1)) / 864e5).toBe(260);
    expect(260 % 7).toBe(1);
  });
  it("los generadores: meses del truco y de la regla, años del show, botones de días", () => {
    const r = rng(7);
    const gen2026 = calOf(2026);
    for (let i = 0; i < 2000; i++) {
      const hard = i % 3 === 0 ? false : i % 3 === 1 ? true : undefined;
      const p = gen2026(r, { hard });
      const y = Math.floor(p.a / 10000), m = Math.floor(p.a / 100) % 100, d = p.a % 100;
      expect(y).toBe(2026);
      expect(validDate(y, m, d)).toBe(true);
      expect(p.answer).toBe(jsDay(y, m, d));
      expect(p.keys).toEqual([...WEEK]);
      if (hard === false) expect([4, 6, 8, 10, 12]).toContain(m);
      if (hard === true) expect([4, 6, 8, 10, 12]).not.toContain(m);
      expect(p.display!.parts[1]).toEqual({ w: `de ${MONTHS[m - 1]}` });

      const q = calano(r, { hard });
      const qy = Math.floor(q.a / 10000), qm = Math.floor(q.a / 100) % 100, qd = q.a % 100;
      expect(q.answer).toBe(jsDay(qy, qm, qd));
      expect(qy).toBeGreaterThanOrEqual(hard === false ? 2000 : 1930);
      expect(qy).toBeLessThanOrEqual(hard === true ? 1999 : 2029);
      expect(q.display!.parts[3]).toBe(String(qy));
    }
  });
  it("fechas válidas del modo con público", () => {
    expect(validDate(2024, 2, 29)).toBe(true);
    expect(validDate(2026, 2, 29)).toBe(false);
    expect(validDate(1899, 12, 31)).toBe(false);
    expect(validDate(2099, 12, 31)).toBe(true);
    expect(validDate(2026, 4, 31)).toBe(false);
  });
  it("las lecciones con botones están en GENERATORS", () => {
    expect(KEYED_LESSONS).toEqual(["fon", "cal", "calano"]);
    for (const id of ["mem.codigo-fonetico-major-system", "cal.doomsday-conway", "cal.codigo-del-ano-odd-11"]) expect(GENERATORS[id]).toBeDefined();
  });
});
