import { describe, expect, it } from "vitest";
import { LESSONS } from "../src/content/lessons";
import { FACT_BY_ID } from "../src/core/facts";
import { rng } from "../src/core/session";
import {
  VACIO, addCost, canSolve, cuentaText, effortOf, escribir, leer, mulCost, resolver, strip, subCost, teclear,
  type Cuenta, type CuentaOp, type Pic, type Resultado,
} from "../src/core/tucuenta";
import { evalExpr, num } from "./expr";

const ids = new Set(LESSONS.map((l) => l.id));
const solve = (a: number, op: CuentaOp, b: number) => resolver({ a, op, b })!;
const first = (a: number, op: CuentaOp, b: number) => solve(a, op, b).rutas[0];

/** "2.960 = 3.000" dentro de un paso: los dos lados valen lo mismo (≈: a menos de 1%). Lo que no es una cuenta se salta. */
function badStep(s: string): boolean {
  const t = s.replace(/^(primero |sin [^:]+: |con coma: |al revés: |mitad: |su mitad: |doble y mitad: )/, "");
  const m = t.match(/^([\d.,%×÷+− de]+) (=|≈) ([\d.,]+)(?:$|,? [→y])/);
  if (!m) return false;
  const [l, r] = [evalExpr(m[1]), num(m[3])];
  if (Number.isNaN(l)) return false;
  return m[2] === "=" ? Math.abs(l - r) > 1e-6 * Math.max(1, Math.abs(r)) : Math.abs(l / r - 1) > 0.01;
}

const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
/** Lo que vale el dibujo, sin ceros ni coma, para compararlo con el resultado. null: no representa un número. */
function picValue(p: Pic): number | null {
  if (p.kind === "area") return sum(p.cols.filter((c) => !c.minus).map((c) => c.v)) * sum(p.rows.filter((r) => !r.minus).map((r) => r.v));
  if (p.kind === "cut") return p.w * p.h;
  if (p.kind === "bite") return p.find === "rect" ? p.c ** 2 - p.d ** 2 : p.c ** 2;
  return null;
}
const same = (x: number, y: number) => {
  const c = (n: number) => { const s = n.toPrecision(15).replace(/e.*/, "").replace(".", "").replace(/^0+|0+$/g, ""); return s; };
  return c(x) === c(y);
};

/** Todo lo que se le exige a cualquier respuesta. Devuelve el problema encontrado, o "". */
function check(c: Cuenta, r: Resultado): string {
  const exact = c.op === "+" ? c.a + c.b : c.op === "−" ? c.a - c.b : c.op === "×" ? c.a * c.b : c.op === "÷" ? c.a / c.b : (c.a * c.b) / 100;
  const at = (s: string) => `${cuentaText(c)}: ${s}`;
  if (r.exact ? Math.abs(r.answer - exact) > 1e-9 * Math.max(1, Math.abs(exact)) : Math.abs(r.answer / exact - 1) > 0.006) return at(`da ${r.answer}, es ${exact}`);
  const seen = new Set<string | null>();
  let prev = 0;
  for (const x of r.rutas) {
    const where = (s: string) => at(`[${x.id}] ${s} | ${x.steps.join(" · ")}`);
    const last = x.steps[x.steps.length - 1];
    if (!last.startsWith(r.exact ? "= " : "≈ ")) return where("el último paso no es el resultado");
    if (Math.abs(num(last.slice(2).replace("−", "-")) - r.answer) > 1e-9) return where(`termina en ${last}, no en ${r.answer}`);
    const bad = x.steps.find(badStep);
    if (bad) return where(`paso falso: ${bad}`);
    if (x.steps.some((s) => /NaN|undefined|Infinity|e[+-]\d|(?<![\d.,])\d{4,}(?![\d.]*\d)(?!…)/.test(s))) return where("número mal escrito");
    if ([...x.steps, x.why].some((s) => s.includes("—"))) return where("guion largo");
    if (/NaN|undefined|Infinity/.test(x.why + JSON.stringify(x.pic))) return where(`porqué roto: ${x.why}`);
    if (x.lesson ? !ids.has(x.lesson) : !x.name) return where("sin lección ni nombre");
    if (x.fact && !FACT_BY_ID[x.fact]) return where(`no existe ${x.fact}`);
    if (seen.has(x.lesson)) return where("lección repetida");
    seen.add(x.lesson);
    if (effortOf(x) < prev) return where("desordenada");
    if (!Number.isInteger(effortOf(x)) || x.effort.ops < 0 || x.effort.hold < 0) return where("esfuerzo raro");
    prev = effortOf(x);
    const v = picValue(x.pic);
    if (v !== null && c.op === "×" && !same(v, r.answer)) return where(`el dibujo vale ${v}`);
    if (x.pic.kind === "jumps") {
      const st = x.pic.stops, a0 = Math.abs(st[st.length - 1] - st[0]);
      const ok = x.id === "arriba" || x.id === "complemento" ? same(a0, Math.abs(r.answer)) : same(st[st.length - 1], Math.abs(r.answer));
      if (!ok) return where(`los saltos llegan a ${st.join(" ")}`);
    }
    if (x.pic.kind === "area" && c.op === "÷" && !same(sum(x.pic.cols.map((k) => k.v)), r.answer) && r.exact) return where("los pedazos no suman el cociente");
    if (x.pic.kind === "bar" && c.op === "%" && Math.abs(sum(x.pic.parts.filter((k) => !k.minus).map((k) => num(k.value))) - r.answer) > 1e-6) return where("la barra no suma");
  }
  if (r.ojo) {
    if (Math.abs((r.ojo.value / exact - 1) * 100 - r.ojo.offPct) > 1e-6 || Math.abs(r.ojo.offPct) > 10.25) return at(`a ojo queda a ${r.ojo.offPct}%`);
    if (r.ojo.steps.some(badStep)) return at(`a ojo, paso falso: ${r.ojo.steps.join(" · ")}`);
    if (!ids.has(r.ojo.lesson)) return at("a ojo sin lección");
  } else if (!r.rutas.length) return at("sin ruta ni aproximación");
  return "";
}
const checkAll = (cs: Iterable<Cuenta>) => { const bad: string[] = []; for (const c of cs) { if (!canSolve(c)) continue; const e = check(c, resolver(c)!); if (e) bad.push(e); if (bad.length > 8) break; } return bad; };

describe("tu cuenta: todas las rutas dan el resultado", () => {
  it("2 × 2 cifras y menos, todas", () => {
    expect(checkAll((function* () { for (let a = 0; a < 100; a++) for (let b = 0; b < 100; b++) yield { a, op: "×" as const, b }; })())).toEqual([]);
  });
  it("sumas y restas de hasta 3 cifras", () => {
    expect(checkAll((function* () { for (let a = 0; a < 1000; a += 7) for (let b = 0; b < 1000; b += 9) { yield { a, op: "+" as const, b }; yield { a, op: "−" as const, b }; } })())).toEqual([]);
  });
  it("divisiones por 1 a 99", () => {
    expect(checkAll((function* () { for (let b = 1; b < 100; b++) for (let a = 0; a < 2000; a += 11) yield { a, op: "÷" as const, b }; })())).toEqual([]);
  });
  it("porcentajes de 1% a 120% y con medio", () => {
    expect(checkAll((function* () { for (let p = 0.5; p <= 120; p += 0.5) for (const b of [7, 25, 50, 84, 240, 250, 330, 1250, 7500, 45990, 84000, 1200000, 12.5]) yield { a: p, op: "%" as const, b }; })())).toEqual([]);
  });
  it("potencias de 2 entre sí, × 12, × 75 y × 0,75, y todo lo dividido por 11 a 19", () => {
    expect(checkAll((function* () {
      for (let p = 1; p < 27; p++) for (let q = 1; q < 27; q++) { yield { a: 2 ** p, op: "×" as const, b: 2 ** q }; if (p > q) yield { a: 2 ** p, op: "÷" as const, b: 2 ** q }; }
      for (let a = 1; a < 2000; a++) for (const b of [12, 75, 0.75, 1.2]) yield { a, op: "×" as const, b };
      for (let d = 11; d < 20; d++) for (let c = 1; c < 40; c++) for (const z of [0.01, 0.1, 1, 10, 100, 1000]) yield { a: Number((c * z).toFixed(2)), op: "÷" as const, b: d };
    })())).toEqual([]);
  });
  it("30.000 cuentas al azar, con decimales, ceros y números grandes", () => {
    const rand = rng(7), ops: CuentaOp[] = ["+", "−", "×", "÷", "%"];
    const n = () => {
      const digits = 1 + Math.floor(rand() * 7), dec = rand() < 0.25 ? 1 + Math.floor(rand() * 3) : 0, zeros = rand() < 0.3 ? 10 ** Math.floor(rand() * 4) : 1;
      return Number((Math.max(1, Math.floor(rand() * 10 ** digits)) * (dec || digits > 6 ? 1 : zeros) / 10 ** dec).toFixed(dec));
    };
    expect(checkAll((function* () { for (let k = 0; k < 30000; k++) { const op = ops[k % 5]; yield { a: op === "%" ? Math.round(rand() * 2000) / 10 : n(), op, b: n() }; } })())).toEqual([]);
  });
});

describe("tu cuenta: elige la ruta corta", () => {
  const CASES: [number, CuentaOp, number, string][] = [
    [48, "×", 25, "x5"], [4800, "×", 250, "x5"], [37, "×", 89, "casix"], [6, "×", 4990, "casix"], [72, "×", 99, "x9"], [72, "×", 11, "x11"], [46, "×", 15, "x15"], [84, "×", 1.5, "x15"],
    [63, "×", 67, "suma10"], [97, "×", 96, "nik"], [47, "×", 53, "dsq"], [65, "×", 65, "sq5"], [73, "×", 73, "sq2"], [97, "×", 97, "cua100"], [53, "×", 53, "cua50"], [67, "×", 43, "dist"], [43, "×", 21, "dist"], [17, "×", 8, "a2"], [347, "×", 6, "soltar"],
    [632, "÷", 5, "div5"], [784, "÷", 56, "div"], [315, "÷", 35, "div35"], [100, "÷", 7, "septimos"], [1794, "÷", 6, "div"],
    [1000, "−", 384, "complemento"], [832, "−", 467, "arriba"], [20000, "−", 13450, "arriba"], [12990, "+", 4590, "comp"], [564, "+", 283, "izq"],
    [16, "%", 2500, "vuelta"], [19, "%", 84000, "iva"], [25, "%", 45990, "frac"], [15, "%", 84, "pct"],
    [24, "×", 75, "ancla"], [480, "×", 0.75, "ancla"], [37, "×", 12, "ancla"], [32, "×", 64, "pot2"], [64, "×", 64, "pot2"], [4096, "÷", 64, "pot2"], [5, "÷", 16, "recip"], [100, "÷", 16, "recip"], [3, "÷", 14, "recip"],
  ];
  it.each(CASES)("%d %s %d → %s", (a, op, b, lesson) => expect(first(a, op, b).lesson).toBe(lesson));

  it("7 × 8 es una tabla y enlaza al Arsenal, también con ceros y al dividir", () => {
    expect(first(7, "×", 8)).toMatchObject({ lesson: null, fact: "f:7x8" });
    expect(first(700, "×", 80)).toMatchObject({ fact: "f:7x8" });
    expect(first(56, "÷", 8)).toMatchObject({ fact: "f:7x8" });
  });
  it("los ceros y la coma se sacan y vuelven", () => {
    expect(first(4800, "×", 250).steps).toEqual(["primero 48 × 25", "48 ÷ 4 = 12", "agrega 00", "1.200, y vuelven los 3 ceros", "= 1.200.000"]);
    expect(first(84000, "÷", 12).steps.slice(-2)).toEqual(["7, y vuelven los 3 ceros", "= 7.000"]);
  });
  it("si no conviene de cabeza, queda la aproximación", () => {
    const r = solve(1234, "×", 567);
    expect(r.rutas).toEqual([]);
    expect(r.ojo).toMatchObject({ lesson: "dos", value: 684000 });
    expect(solve(1234567, "÷", 643).ojo!.lesson).toBe("casi");
  });
  it("los montos redondos se piensan en miles o en millones", () => {
    expect(first(1500000, "+", 2750000).steps).toEqual(["en miles: 1.500 + 2.750", "1.500 + 2.000 = 3.500", "3.500 + 700 = 4.200", "4.200 + 50 = 4.250", "4.250 miles", "= 4.250.000"]);
    expect(first(3000000, "−", 4000000).steps).toEqual(["al revés y en millones: 4 − 3", "4 − 3 = 1", "1 millón", "= −1.000.000"]);
  });
  it("12,5 × 8 es 1.000 ÷ 8 al revés", () => expect(first(12.5, "×", 8).lesson).toBe("x5"));
  it("un divisor casi redondo dice cuando el % es aproximado", () => {
    expect(resolver({ a: 371, op: "÷", b: 35 })!.ojo!.steps[0]).toBe("35 es 40 menos unos 12%");
    expect(resolver({ a: 1794, op: "÷", b: 23 })!.ojo!.steps[0]).toBe("23 es 25 menos 8%");
  });
  it("las potencias de 2 suman o restan sus dobles", () => {
    expect(first(32, "×", 64).steps).toEqual(["32 es 2⁵ y 64 es 2⁶", "5 + 6 = 11", "10 dobles son 1.024", "falta 1: × 2", "2 × 1.000 = 2.000", "2 × 24 = 48", "2.000 + 48", "= 2.048"]);
    expect(first(1024, "÷", 32).steps).toEqual(["1.024 es 2¹⁰ y 32 es 2⁵", "10 − 5 = 5", "5 dobles son 32", "= 32"]);
    expect(solve(65536, "×", 32768).ojo).toMatchObject({ lesson: "dosdiez", value: 2e9 });
  });
  it("una división que no termina explica cuando la última cifra sube", () => {
    expect(first(8, "÷", 17).steps.slice(-3)).toEqual(["10 ÷ 17 → 0, sobran 10", "sobra la mitad o más: sube la última cifra", "≈ 0,471"]);
    expect(first(1, "÷", 3).steps.at(-2)).toBe("10 ÷ 3 → 3, sobra 1");
  });
  it("un recíproco redondeado solo es ruta si llega a los mismos decimales; si no, sirve para el tamaño", () => {
    expect(first(5, "÷", 17).steps).toEqual(["17 × 6 = 102", "6 − 2% de 6 = 5,88", "5 × 5,88 = 29,4", "29,4%: corre la coma 2 lugares", "≈ 0,294"]);
    const r = solve(8, "÷", 17);
    expect(r.rutas.some((x) => x.lesson === "recip")).toBe(false);
    expect(r.ojo).toMatchObject({ lesson: "recip", value: 0.4704 });
  });
  it("restar al revés da negativo", () => expect(first(345, "−", 512).steps.at(-1)).toBe("= −167"));
  it("dividir por cero no se puede", () => { expect(canSolve({ a: 5, op: "÷", b: 0 })).toBe(false); expect(resolver({ a: 5, op: "÷", b: 0 })).toBeNull(); });
});

describe("tu cuenta: el esfuerzo", () => {
  it("cuenta cifras, reservas y préstamos", () => {
    expect(mulCost(43, 2)).toBe(2); // 8 y 6
    expect(mulCost(43, 7)).toBe(3); // 28, 21 y una reserva
    expect(addCost(860, 43)).toBe(2); // 6 + 4 y se lleva 1; el 3 se pega
    expect(subCost(97, 4)).toBe(1);
    expect(subCost(832, 467)).toBe(7); // tres restas y dos préstamos
    expect(strip(4800)).toEqual({ core: 48, zeros: 2 });
  });
  it("la compensación en × es la más corta en 1 de cada 6 productos de 2 × 2 cifras", () => {
    let n = 0, wins = 0;
    for (let a = 12; a < 100; a++) for (let b = a; b < 100; b++) { if (a % 10 && b % 10) { n++; if (first(a, "×", b).lesson === "casix") wins++; } }
    expect(wins / n).toBeGreaterThan(0.14);
    expect(wins / n).toBeLessThan(0.18);
  });
});

describe("tu cuenta: escribir", () => {
  const type = (s: string) => s.split(" ").reduce(teclear, VACIO);
  it("cifras, operación y cifras", () => expect(leer(type("3 7 × 8 9"))).toEqual({ a: 37, op: "×", b: 89 }));
  it("coma, 000 y porcentaje", () => expect(leer(type("3 , 5 % 8 4 000"))).toEqual({ a: 3.5, op: "%", b: 84000 }));
  it("al cuadrado escribe el número dos veces", () => expect(cuentaText(leer(type("6 5 ²"))!)).toBe("65²"));
  it("una operación reemplaza a la otra y borrar deshace de a uno", () => {
    expect(leer(type("9 + − 4"))).toEqual({ a: 9, op: "−", b: 4 });
    expect(type("9 + 4 ⌫ ⌫")).toEqual({ a: "9", op: null, b: "" });
  });
  it("no parte con operación ni con 000, no repite la coma ni pasa de 9 cifras", () => {
    expect(type("× 000")).toEqual(VACIO);
    expect(type("1 , , 2 3 4 5").a).toBe("1,234");
    expect(type("1 000 000 000 000").a).toBe("100000000".slice(0, 9));
    expect(type("0 0 7").a).toBe("7");
  });
  it("ida y vuelta", () => expect(leer(escribir({ a: 3.5, op: "×", b: 48 }))).toEqual({ a: 3.5, op: "×", b: 48 }));
});
