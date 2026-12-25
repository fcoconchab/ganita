// Tu cuenta: escribes una cuenta real y la app busca la ruta más corta para hacerla de cabeza.
// Arma todas las rutas que calzan (las mismas de las lecciones), les cuenta el esfuerzo y las ordena.
// Lógica pura: el título y el estado de cada lección los pone la pantalla. Todo se prueba en tests/tucuenta.test.ts.
import { anclaSteps, dosdiezSteps, HALVES, LADDER, NEAR, nearUnit, pot2Steps, POW2_ANCHORS, recipSteps, unit } from "./anclas";
import { fmt, sup } from "./facts";
import {
  diffSquaresSteps, distSteps, nikhilamSteps, nikhilamValid, soltarPieces, soltarSteps, sq5Steps, teensSteps, x11Steps, x5Steps, x9Steps, x99Steps,
  FACTOR_DIVISORS,
} from "./generators";
import { doblarSteps, izqSteps, isSuma10, placeParts, suma10Steps, x15Steps, x1_5Steps } from "./cuentas";
import { base50Steps, baseOf, cua100Steps, cua50Steps, factoresSteps, factorOrder, half, isMisma, mismaSteps, sept7Steps, whole } from "./forma";
import { crossColumns, crossSteps, sq2Steps, sq3Steps, sq4Steps, upDown } from "./grandes";
import { arribaSteps, nextRound } from "./diarias";
import { twoFigures } from "./estimar";

export type CuentaOp = "+" | "−" | "×" | "÷" | "%";
/** a op b. En "%", a% de b. */
export interface Cuenta { a: number; op: CuentaOp; b: number }

// ---------------------------------------------------------------- el dibujo del porqué (datos; lo pinta src/ui/CuentaPic.tsx)

/** Un tramo del ancho o del alto. `minus`: sobra, se descuenta. */
export interface Seg { v: number; minus?: boolean }
export type Pic =
  /** rectángulo ancho × alto partido en pedazos; cada pedazo es un producto */
  | { kind: "area"; cols: Seg[]; rows: Seg[] }
  /** k franjas iguales: `whole` entre todas, `each` cada una, `lit` las que cuentan */
  | { kind: "strips"; k: number; lit: number; whole: string; each: string; total: string }
  /** rectángulo que se corta por la mitad y se pone al lado: w × h → 2w × h/2 */
  | { kind: "cut"; w: number; h: number }
  /** cuadrado de lado `c` = rectángulo (c − d)(c + d) y un cuadrado chico d²; `find` dice cuál es la incógnita */
  | { kind: "bite"; c: number; d: number; find: "rect" | "square" }
  /** saltos en la recta, en orden */
  | { kind: "jumps"; stops: number[] }
  /** barra del 100% con pedazos marcados */
  | { kind: "bar"; parts: { pct: number; label: string; value: string; minus?: boolean }[] }
  /** 2ᵖ y 2ᵠ como cuadritos, de a 10 por fila; con `minus`, los `q` se quitan de los `p` */
  | { kind: "dobles"; p: number; q: number; minus?: boolean }
  /** cadena de operaciones */
  | { kind: "chain"; items: { v: string; by?: string }[] };

/** ops: cuentas de una cifra (con sus reservas) · hold: cifras que hay que guardar mientras haces otra cuenta. */
export interface Effort { ops: number; hold: number }

export interface Ruta {
  id: string;
  /** lección que la enseña; null: una tabla de memoria o solo correr la coma */
  lesson: string | null;
  /** nombre cuando no hay lección */
  name?: string;
  /** hecho del Arsenal ("f:7x8") */
  fact?: string;
  steps: string[];
  effort: Effort;
  why: string;
  pic: Pic;
}

/** Aproximación rápida, cuando basta con el tamaño. */
export interface AOjo { lesson: string; steps: string[]; value: number; offPct: number }

export interface Resultado {
  answer: number;
  /** false: la división no termina y se muestra redondeada */
  exact: boolean;
  /** de la más corta a la más larga, una por lección; vacío si no conviene de cabeza */
  rutas: Ruta[];
  ojo: AOjo | null;
}

export const effortOf = (r: Pick<Ruta, "effort">) => r.effort.ops + r.effort.hold;

// ---------------------------------------------------------------- números

/** Borra el ruido del punto flotante. */
const clean = (x: number) => Number(x.toPrecision(15));
const decimalsOf = (x: number) => (String(x).split(".")[1] ?? "").length;
const digitsOf = (n: number) => String(n).split("").map(Number);
const len = (n: number) => String(n).length;
/** 4.800 → 48 y 2 ceros. */
export function strip(n: number): { core: number; zeros: number } {
  let zeros = 0;
  while (n && n % 10 === 0) { n /= 10; zeros += 1; }
  return { core: n, zeros };
}
/** 3,5 → 35 y −1 · 4.800 → 48 y 2: la cuenta de cabeza se hace sin ceros ni coma. */
function mantissa(x: number): { core: number; shift: number } {
  const d = decimalsOf(x), s = strip(Math.round(x * 10 ** d));
  return { core: s.core, shift: s.zeros - d };
}
const isPow10 = (n: number) => strip(n).core === 1;
/** Cifras distintas de cero. */
const nz = (n: number) => digitsOf(strip(Math.round(n)).core).filter((d) => d > 0).length;
/** Los pasos de las lecciones no siempre ponen el punto de miles en los números que ahí son chicos. */
const dots = (s: string) => s.replace(/(?<![\d.,])\d{4,}(?![\d.]*\d)/g, (m) => fmt(Number(m)));

// ---------------------------------------------------------------- esfuerzo

/** a + b: una cuenta por columna donde los dos tienen cifra, y otra si se lleva. Donde uno tiene 0, solo se pega. */
export function addCost(a: number, b: number): number {
  const x = digitsOf(a).reverse(), y = digitsOf(b).reverse();
  let c = 0, carry = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const p = x[i] ?? 0, q = y[i] ?? 0, s = p + q + carry;
    if (p && q) c += 1;
    carry = s >= 10 ? 1 : 0;
    c += carry;
  }
  return c;
}
/** a − b: una por cada cifra que se resta y dos más si hay que pedir prestado (pedir cuesta más que llevar); si arriba hay un 0, una: es lo que falta para 10. */
export function subCost(a: number, b: number): number {
  const x = digitsOf(a).reverse(), y = digitsOf(b).reverse();
  let c = 0, borrow = 0;
  for (let i = 0; i < x.length; i++) {
    const p = x[i], q = y[i] ?? 0, low = p - q - borrow < 0;
    if (q) c += 1;
    if (low && q) c += p === 0 && !borrow ? 1 : 2;
    borrow = low ? 1 : 0;
  }
  return c;
}
/** a × b sin ceros finales. De una cifra: una cuenta por cifra y otra por cada reserva. De dos o más: el reparto más barato. */
export function mulCost(a: number, b: number): number {
  let x = strip(a).core, y = strip(b).core;
  if (len(x) < len(y)) [x, y] = [y, x];
  if (y === 1) return 0;
  if (y < 10) {
    const ds = digitsOf(x);
    return ds.reduce((c, d, k) => c + (d > 1 ? 1 : 0) + (k > 0 && ds[k - 1] > 0 && d * y >= 10 ? 1 : 0), 0);
  }
  if (x < 20) return 2; // 11 a 19 × 11 a 19: en el Arsenal
  return Math.min(splitCost(x, y), splitCost(y, x));
}
/** a × b repartiendo b por lugares: los parciales se guardan mientras se calcula el que sigue. */
function splitCost(a: number, b: number): number {
  let acc = 0, c = 0;
  for (const t of placeParts(b)) {
    const p = a * t, m = mulCost(a, strip(t).core);
    if (acc) c += (m > 0 && acc !== a * 10 ** (len(acc) - len(a)) ? nz(acc) : 0) + addCost(acc, p);
    c += m;
    acc += p;
  }
  return c;
}
const squareCost = (n: number): number => {
  const c = strip(n).core;
  if (c < 10) return c === 1 ? 0 : 1;
  if (c <= 30) return 2; // en el Arsenal
  if (c % 10 === 5) { const t = (c - 5) / 10; return mulCost(t, t + 1) + 1; }
  return mulCost(c, c);
};

// ---------------------------------------------------------------- multiplicar (sin ceros ni coma)

const area = (cols: number[], rows: number[]): Pic => ({ kind: "area", cols: cols.map((v) => ({ v })), rows: rows.map((v) => ({ v })) });
/** El cuadrado de lado z con lo que le falta a cada número tachado. */
const missing = (a: number, b: number, z: number): Pic => ({ kind: "area", cols: [{ v: a }, { v: z - a, minus: true }], rows: [{ v: b }, { v: z - b, minus: true }] });
const E = (ops: number, hold = 0): Effort => ({ ops, hold });
const times = (n: number) => (n === 1 ? "una vez" : `${fmt(n)} veces`);

const log2 = (n: number) => { const e = Math.round(Math.log2(n)); return 2 ** e === n ? e : null; };
/** Reconocer 2ᵉ: 8, 16, 32, 256 y 1.024 salen solas; otra cuesta una cuenta. */
const seePow = (e: number) => (e <= 5 || POW2_ANCHORS.includes(e) ? 0 : 1);
/** Decir 2ⁿ desde las tres anclas de la lección. */
const pot2Cost = (n: number): number => {
  if (n <= 5 || POW2_ANCHORS.includes(n)) return 0;
  if (n < 10) return n > 8 ? mulCost(256, 2 ** (n - 8)) : mulCost(32, 2 ** (n - 5));
  const m = 2 ** (n - 10);
  return mulCost(24, m) + addCost(m * 1000, m * 24);
};

/** 2ⁿ: las anclas y las cortas de memoria, el resto como en la lección. */
const doubles = (n: number) => (n <= 5 || POW2_ANCHORS.includes(n) ? [`${n === 1 ? "1 doble es" : `${n} dobles son`} ${fmt(2 ** n)}`, `= ${fmt(2 ** n)}`] : pot2Steps(n));

/** Rutas para x × y, enteros sin ceros finales. */
function mulCore(x: number, y: number): Ruta[] {
  const out: Ruta[] = [];
  const ans = x * y;
  const put = (r: Omit<Ruta, "steps"> & { steps: string[] }) => out.push({ ...r, steps: r.steps.map(dots) });

  if (x === 1 || y === 1) {
    put({ id: "ceros", lesson: null, name: "Solo mover la coma", steps: [`= ${fmt(ans)}`], effort: E(0), why: "Multiplicar por 1, 10, 100 o 1.000 no cambia las cifras: solo su lugar.", pic: { kind: "chain", items: [{ v: fmt(x) }, { v: fmt(ans), by: `× ${fmt(y)}` }] } });
    return out;
  }
  if (x < 10 && y < 10) {
    const [p, q] = x <= y ? [x, y] : [y, x];
    put({ id: "tabla", lesson: null, name: "Tabla de memoria", fact: `f:${p}x${q}`, steps: [`${x} × ${y} = ${ans}`, `= ${ans}`], effort: E(1), why: `Es una tabla: ${fmt(x)} filas de ${fmt(y)}. Conviene que salga sola, en menos de 1,5 segundos.`, pic: area([y], [x]) });
    return out;
  }

  // los dos son 2 doblado varias veces: se suman los dobles
  const p2 = log2(x), q2 = log2(y);
  if (p2 && q2 && x > 7 && y > 7 && p2 + q2 <= 20)
    put({ id: "pot2", lesson: "pot2", steps: [x === y ? `${fmt(x)} es 2${sup(p2)}` : `${fmt(x)} es 2${sup(p2)} y ${fmt(y)} es 2${sup(q2)}`, `${p2} + ${q2} = ${p2 + q2}`, ...doubles(p2 + q2)], effort: E(seePow(p2) + (x === y ? 0 : seePow(q2)) + 1 + pot2Cost(p2 + q2)), why: `${x === y ? `${fmt(x)} es doblar ${p2} veces. Dos veces seguidas son` : `${fmt(x)} es doblar ${p2} veces y ${fmt(y)}, ${q2} veces. Una después de la otra son`} ${p2 + q2} dobles${p2 + q2 > 10 ? ", y 10 dobles ya son 1.024" : ""}.`, pic: { kind: "dobles", p: p2, q: q2 } });

  if (x === y) squares(x, put);
  for (const [a, b] of x === y ? [[x, y]] : [[x, y], [y, x]]) {
    // por una cifra
    if (b < 10) {
      if (a >= 11 && a <= 19) put({ id: "a2", lesson: "a2", steps: teensSteps(a, b), effort: E(mulCost(a, b)), why: a >= 18 ? `${a} es 20 menos ${20 - a}: son 20 grupos de ${b}, menos ${times(20 - a)} ${b}.` : `${a} es 10 y ${a - 10}: 10 grupos de ${b} y ${a - 10} más.`, pic: a >= 18 ? { kind: "area", cols: [{ v: a }, { v: 20 - a, minus: true }], rows: [{ v: b }] } : area([10, a - 10], [b]) });
      else if (a < 100) put({ id: "dist", lesson: "dist", steps: distSteps(a, b), effort: E(mulCost(a, b)), why: `${a} es ${a - (a % 10)} y ${a % 10}: multiplicas cada parte por ${b} y juntas. Partir por la grande te da altiro el tamaño del resultado.`, pic: area([a - (a % 10), a % 10], [b]) });
      else {
        const ps = placeParts(a);
        put({ id: "soltar", lesson: "soltar", steps: soltarSteps(a, b), effort: E(mulCost(a, b)), why: `${fmt(a)} es ${ps.map(fmt).join(" + ")}. Cada parte se multiplica por ${b}, se suma a lo que llevas y se suelta: solo guardas un número.`, pic: area(soltarPieces(a, b).map((p) => p.value / b), [b]) });
      }
    }
    // ×5, ×25, ×125
    const q = ({ 5: [10, 2], 25: [100, 4], 125: [1000, 8] } as Record<number, [number, number]>)[b];
    if (q && (a > 9 || (b > 5 && a % q[1] === 0))) {
      const [z, k] = q, exact = a % k === 0;
      put({ id: "x5", lesson: "x5", steps: x5Steps(a, b), effort: E(exact ? divCost(a, k) : halvesCost(a * z, Math.log2(k))), why: `${b} es ${fmt(z)} ÷ ${k}. ${exact ? `Da lo mismo dividir primero: ${fmt(a)} ÷ ${k} y agregas los ceros` : `Agregas los ceros y sacas la mitad ${k === 2 ? "una vez" : `${Math.log2(k)} veces`}`}.`, pic: { kind: "strips", k, lit: 1, whole: `${fmt(a)} × ${fmt(z)} = ${fmt(a * z)}`, each: fmt(ans), total: fmt(ans) } });
    }
    if (b === 9 && a > 9) put({ id: "x9", lesson: "x9", steps: x9Steps(a), effort: E(1 + subCost(a * 10, a)), why: `9 grupos de ${fmt(a)} son 10 grupos menos uno.`, pic: { kind: "area", cols: [{ v: a }], rows: [{ v: 9 }, { v: 1, minus: true }] } });
    if ((b === 99 && a < 100) || (b === 999 && a > 1 && a < 1000)) {
      const z = b + 1, r = String(z - a).padStart(len(b), "0");
      put({ id: "x9", lesson: "x9", steps: b === 99 ? x99Steps(a) : [`${a} − 1 = ${a - 1}`, `${fmt(z)} − ${a} = ${r}`, `pega: ${a - 1} | ${r}`, `= ${fmt(ans)}`], effort: E(1 + nz(z - a)), why: `${b} grupos de ${a} son ${fmt(z)} grupos menos uno: ${fmt(a * z)} − ${a}. Por eso baja 1 a la izquierda y queda lo que falta para ${fmt(z)} a la derecha.`, pic: { kind: "area", cols: [{ v: a }], rows: [{ v: b }, { v: 1, minus: true }] } });
    }
    if (b === 11 && a > 11 && a < 100) put({ id: "x11", lesson: "x11", steps: x11Steps(a), effort: E(addCost(Math.floor(a / 10), a % 10)), why: `${a} × 11 es ${a * 10} + ${a}: al sumar en columnas, la cifra del medio es ${Math.floor(a / 10)} + ${a % 10}.`, pic: area([a], [10, 1]) });
    if (b === 12 && a > 9) put({ id: "ancla", lesson: "ancla", steps: anclaSteps(a, 12), effort: E(mulCost(a, 2) + addCost(10 * a, 2 * a)), why: `12 es 10 y 2: 10 grupos de ${fmt(a)} salen con un cero, y 2 más son el doble.`, pic: area([a], [10, 2]) });
    if (b === 75 && a > 2 && a % 2 === 0) put({ id: "ancla", lesson: "ancla", steps: anclaSteps(a, 75), effort: quarterOff(a), why: `75 es 100 menos un cuarto. Le quitas el cuarto a ${fmt(a)} antes, cuando el número es chico, y después agregas dos ceros.`, pic: { kind: "strips", k: 4, lit: 3, whole: `${fmt(a)} × 100 = ${fmt(a * 100)}`, each: fmt(a * 25), total: fmt(ans) } });
    if (b === 15 && a > 9) put({ id: "x15", lesson: "x15", steps: x15Steps(a), effort: E(halvesCost(10 * a, 1) + addCost(10 * a, 5 * a)), why: `15 es 10 y su mitad: 10 grupos de ${fmt(a)} y 5 más, que son la mitad de lo anterior.`, pic: area([a], [10, 5]) });
    // terminado en 5 por un par
    if (a % 10 === 5 && a !== 25 && a !== 125 && a > 15 && b % 2 === 0 && b > 9 && b < 100) {
      let p = a, h = b, ops = 0;
      while (h % 2 === 0 && h > 9) { ops += mulCost(p, 2) + divCost(h, 2); p *= 2; h /= 2; }
      put({ id: "doblar", lesson: "doblar", steps: doblarSteps(a, b), effort: E(ops + mulCost(p, h)), why: `Si doblas un lado y partes el otro por la mitad, el rectángulo cambia de forma pero no de tamaño. ${a} doblado da ${2 * a}: el 5 desaparece.`, pic: { kind: "cut", w: a, h: b } });
    }
    // casi redondo hacia arriba
    if (b > 10 && x !== y && ![99, 999].includes(b)) for (let z = 10; z <= 10 ** len(b); z *= 10) {
      const r = Math.ceil(b / z) * z, d = r - b;
      if (d <= 0 || d / b > 0.12 || nz(d) > 1 || nz(r) > (a < 10 ? 2 : 1)) continue;
      const small = mulCost(a, d), prod = a * r, fix = a * d;
      put({
        id: "casix", lesson: "casix", steps: [`${fmt(a)} × ${fmt(r)} = ${fmt(prod)}`, ...(d > 1 ? [`${fmt(a)} × ${d} = ${fmt(fix)}`] : []), `${fmt(prod)} − ${fmt(fix)}`, `= ${fmt(ans)}`],
        effort: E(1 + mulCost(a, r) + small + subCost(prod, fix), small > 0 ? nz(prod) : 0),
        why: `${fmt(b)} es ${fmt(r)} menos ${d}: haces ${fmt(r)} grupos de ${fmt(a)} y devuelves ${d === 1 ? "uno" : `los ${d} que sobran`}.`,
        pic: { kind: "area", cols: [{ v: a }], rows: [{ v: b }, { v: d, minus: true }] },
      });
    }
    // factorizar
    if (a > 9 && b >= 12 && b < 100 && factorOrder(a, b)[0] > 0) {
      const [p, s] = factorOrder(a, b);
      put({ id: "factores", lesson: "factores", steps: factoresSteps(a, b), effort: E(1 + mulCost(a, p) + mulCost(a * p, s)), why: `${b} grupos son ${s} tandas de ${p}. Primero una tanda, después ${s} iguales: nunca guardas un parcial.`, pic: { kind: "strips", k: s, lit: s, whole: `${b} = ${p} × ${s}`, each: `${fmt(a)} × ${p} = ${fmt(a * p)}`, total: fmt(ans) } });
    }
    // red de seguridad: repartir el que tiene menos cifras
    if (b > 9 && nz(b) <= 2 && len(b) <= 4 && len(a) <= 4 && (len(b) <= 2 || nz(b) === 2)) {
      const ps = placeParts(b);
      put({
        id: "dist", lesson: "dist", steps: [...ps.map((t) => `${fmt(a)} × ${fmt(t)} = ${fmt(a * t)}`), ps.map((t) => fmt(a * t)).join(" + "), `= ${fmt(ans)}`],
        effort: splitEffort(a, b), why: `${fmt(b)} es ${ps.map(fmt).join(" + ")}: ${ps.map((t, i) => (t === 1 ? "1 más" : i ? `${fmt(t)} más` : `${fmt(t)} grupos de ${fmt(a)}`)).join(" y ")}.`, pic: area([a], ps),
      });
    }
  }
  if (x === y) return best(out);

  // con forma: los dos lados se parecen
  const mid = (x + y) / 2, d = Math.abs(x - y) / 2, big = Math.max(x, y), small = Math.min(x, y);
  if (Number.isInteger(mid) && d <= 20 && (strip(mid).core <= 30 || (mid % 10 === 5 && mid < 1000)) && small > 10)
    put({ id: "dsq", lesson: "dsq", steps: diffSquaresSteps(x, y), effort: E(1 + squareCost(mid) + squareCost(d) + subCost(mid * mid, d * d), squareCost(d) > 1 ? nz(mid * mid) : 0), why: `${small} y ${big} están a ${d} de ${mid}. Del cuadrado de ${mid} cortas una franja de ${d}, la pones al lado y falta justo un cuadradito de ${d} × ${d}.`, pic: { kind: "bite", c: mid, d, find: "rect" } });
  if (isSuma10(x, y) && x < 1000) {
    const t = Math.floor(x / 10);
    put({ id: "suma10", lesson: "suma10", steps: suma10Steps(x, y), effort: E(1 + mulCost(t, t + 1) + 1), why: `Las unidades suman 10, así que las dos franjas de ${10 * t} forman otra decena: ${10 * t} × ${10 * t + 10}. Aparte queda la esquina, ${x % 10} × ${y % 10}.`, pic: area([10 * t, x % 10], [10 * t, y % 10]) });
  }
  if (nikhilamValid(x, y)) {
    const p = Math.abs(x - 100), s = Math.abs(y - 100);
    put({ id: "nik", lesson: "nik", steps: nikhilamSteps(x, y), effort: E(2 + (x < 100 ? subCost(x, s) : addCost(x, s)) + mulCost(p, s)), why: x < 100 ? `A 100 × 100 le quitas ${p} columnas y ${s} filas. La esquina de ${p} × ${s} se quitó dos veces: hay que devolverla una.` : `100 × 100, más ${p} columnas y ${s} filas de 100, más la esquina de ${p} × ${s}.`, pic: x < 100 ? missing(x, y, 100) : area([100, p], [100, s]) });
  } else {
    const z = baseOf(x, y);
    if (z) {
      const p = Math.abs(x - z), s = Math.abs(y - z), m = x + y - z, under = x < z;
      put({ id: "base50", lesson: "base50", steps: base50Steps(x, y), effort: E(1 + (under ? subCost(x, s) : addCost(x, s)) + mulCost(m, z) + mulCost(p, s) + addCost(m * z, p * s), mulCost(p, s) > 1 ? nz(m * z) : 0), why: under ? `A ${fmt(z)} × ${fmt(z)} le quitas ${p} columnas y ${s} filas. La esquina de ${p} × ${s} se quitó dos veces: hay que devolverla una.` : `${fmt(z)} × ${fmt(z)}, más ${p} columnas y ${s} filas, más la esquina de ${p} × ${s}.`, pic: under ? missing(x, y, z) : area([z, p], [z, s]) });
    }
  }
  if (isMisma(x, y)) {
    const t = x - (x % 10), u = x % 10, v = y % 10;
    put({ id: "misma", lesson: "misma", steps: mismaSteps(x, y), effort: E(addCost(x, v) + mulCost(x + v, t) + mulCost(u, v) + addCost((x + v) * t, u * v), 0), why: `Las dos franjas, de ${u} y de ${v}, se ponen juntas al lado de ${t}: queda ${x + v} × ${t}, y sobra la esquina de ${u} × ${v}.`, pic: area([t, u], [t, v]) });
  }
  if (len(x) === 3 && len(y) === 3) {
    const cols = crossColumns(x, y);
    let ops = 0, hold = 0, acc = 0;
    cols.forEach((c) => {
      const ts = c.label.split(" + ").map((s) => s.split(" × ").map(Number)).map(([p, q2]) => p * q2).filter(Boolean);
      ops += ts.length + ts.slice(1).reduce((n, t, k) => n + addCost(ts.slice(0, k + 1).reduce((m, z) => m + z, 0), t), 0) + (acc ? addCost(acc * 10, c.value) : 0);
      hold += ts.length > 1 ? nz(acc) : 0;
      acc = c.total;
    });
    put({ id: "cruz", lesson: "cruz", steps: crossSteps(x, y), effort: E(ops, hold), why: "Cada columna junta los productos del mismo tamaño: centenas con centenas, después lo que da decenas de mil, y así. Se escribe de izquierda a derecha.", pic: area(placeParts(x), placeParts(y)) });
  }
  return best(out);
}

const splitEffort = (a: number, b: number): Effort => {
  const [t, u] = placeParts(b), m = mulCost(a, strip(u).core);
  return E(mulCost(a, strip(t).core) + m + addCost(a * t, a * u), m > 0 && strip(t).core > 1 ? nz(a * t) : 0);
};

/** n menos su cuarto; con un decimal si el cuarto no es entero (18 − 4,5). */
const quarterOff = (n: number) => (n % 4 ? E(divCost(n * 10, 4) + subCost(n * 10, n * 2.5)) : E(divCost(n, 4) + subCost(n, n / 4)));

/** Cuadrados: cada uno por la forma del número. */
function squares(n: number, put: (r: Ruta) => void) {
  if (n % 10 === 5 && n < 1000) {
    const t = (n - 5) / 10;
    put({ id: "sq5", lesson: "sq5", steps: sq5Steps(n), effort: E(1 + mulCost(t, t + 1)), why: `Las dos franjas de 5 forman otra decena: queda ${10 * t} × ${10 * t + 10}. La esquina de 5 × 5 es el 25 del final.`, pic: area([10 * t, 5], [10 * t, 5]) });
  }
  const near = (z: number, id: "cua50" | "cua100", steps: string[]) => {
    const d = Math.abs(n - z), under = n < z;
    put({ id, lesson: id, steps, effort: E(2 + squareCost(d) + (id === "cua100" && d * d >= z ? 1 : 0)), why: under ? `A ${fmt(z)} × ${fmt(z)} le quitas ${d} columnas y ${d} filas; la esquina de ${d} × ${d} se quitó dos veces, así que vuelve una.` : `${fmt(z)} × ${fmt(z)}, más dos franjas de ${d} × ${fmt(z)}, más la esquina de ${d} × ${d}.`, pic: under ? missing(n, n, z) : area([z, d], [z, d]) });
  };
  if (half(n)) near(half(n)!, "cua50", cua50Steps(n));
  if (whole(n)) near(whole(n)!, "cua100", cua100Steps(n));
  if (n > 10 && n < 10000 && n % 10 !== 5) {
    const id = n < 100 ? "sq2" : n < 1000 ? "sq3" : "sq4", u = upDown(n, n < 100 ? 10 : n < 1000 ? 100 : 1000);
    if (u.round > 0) put({ id, lesson: id, steps: id === "sq2" ? sq2Steps(n) : id === "sq3" ? sq3Steps(n) : sq4Steps(n), effort: E(1 + (u.up ? subCost(n, u.d) : addCost(n, u.d)) + mulCost(u.round, u.other) + squareCost(u.d) + addCost(u.prod, u.d2), squareCost(u.d) > 1 ? nz(u.prod) : 0), why: `Mueves una franja de ${u.d}: el cuadrado pasa a ser ${fmt(u.round)} × ${fmt(u.other)}, con un lado redondo, y sobra un cuadradito de ${u.d} × ${u.d}.`, pic: { kind: "bite", c: n, d: u.d, find: "square" } });
  }
}

/** Orden para desempatar: el de los árboles "¿Qué técnica uso?", de lo más específico a la red de seguridad. */
const ORDER = [
  "ceros", "tabla", "x5", "x9", "x11", "a2", "x15", "ancla", "pot2", "sq5", "nik", "suma10", "dsq", "doblar", "base50", "misma", "cua50", "cua100", "sq2", "sq3", "sq4", "casix", "cruz", "soltar", "factores", "dist",
  "complemento", "comp", "arriba", "izq", "septimos", "recip", "div5", "div35", "divf", "div", "vuelta", "frac", "iva", "pct",
];

/** De la más corta a la más larga; de cada lección, su mejor versión. */
function best(rs: Ruta[]): Ruta[] {
  const sorted = [...rs].sort((p, q) => effortOf(p) - effortOf(q) || ORDER.indexOf(p.id) - ORDER.indexOf(q.id));
  return sorted.filter((r, k) => sorted.findIndex((s) => s.lesson === r.lesson) === k);
}

const zerosWord = (k: number) => (k === 1 ? "el cero" : `los ${k} ceros`);
const placesWord = (k: number) => (k === 1 ? "1 lugar" : `${k} lugares`);

/** Envuelve una cuenta hecha sin ceros ni coma: dice qué se sacó y cómo vuelve. */
function restore(r: Ruta, core: string, shift: number, answer: number, exact = true): Ruta {
  if (r.id === "ceros") return { ...r, steps: [`= ${fmt(answer)}`] };
  const back = shift > 0 ? `vuelven ${zerosWord(shift)}`.replace("vuelven el", "vuelve el") : shift < 0 ? `la coma vuelve ${placesWord(-shift)}` : "queda igual: los ceros y la coma se compensan";
  const last = r.steps[r.steps.length - 1].replace(/^[=≈] /, "");
  return { ...r, steps: [`primero ${core}`, ...r.steps.slice(0, -1), `${last}, y ${back}`, `${exact ? "=" : "≈"} ${fmt(answer)}`] };
}

function multiply(a: number, b: number): Resultado {
  const x = mantissa(a), y = mantissa(b), shift = x.shift + y.shift, answer = clean(a * b);
  if (!a || !b) return { answer: 0, exact: true, rutas: [zero()], ojo: null };
  if (x.core * y.core > Number.MAX_SAFE_INTEGER) return { answer, exact: false, rutas: [], ojo: roughMul(a, b) };
  let rutas = mulCore(x.core, y.core);
  if (rutas[0]?.id === "ceros") {
    const [n, p] = x.core === 1 ? [b, a] : [a, b];
    rutas = [{ ...rutas[0], steps: [`= ${fmt(answer)}`], pic: { kind: "chain", items: [{ v: fmt(n) }, { v: fmt(answer), by: `× ${fmt(p)}` }] } }];
  } else if (x.shift || y.shift) rutas = rutas.map((r) => restore(r, `${fmt(x.core)} × ${fmt(y.core)}`, shift, answer));
  // ×1,5 es la mitad y sumar, sin pasar por ×15
  const [n, m] = a === 1.5 ? [b, a] : [a, b];
  if (m === 1.5 && Number.isInteger(n) && n % 2 === 0 && n > 9)
    rutas = best([{ id: "x15", lesson: "x15", steps: x1_5Steps(n), effort: E(halvesCost(n, 1) + addCost(n, n / 2)), why: `1,5 veces ${fmt(n)} es ${fmt(n)} y su mitad.`, pic: { kind: "bar", parts: [{ pct: 100, label: "una vez", value: fmt(n) }, { pct: 50, label: "la mitad", value: fmt(n / 2) }] } }, ...rutas.filter((r) => r.lesson !== "x15")]);
  // × 0,75 es quitar un cuarto, sin pasar por × 75
  const [u, t] = a === 0.75 ? [b, a] : [a, b];
  if (t === 0.75 && Number.isInteger(u) && u % 4 === 0 && u > 9)
    rutas = best([{ id: "ancla", lesson: "ancla", steps: [`${fmt(u)} ÷ 4 = ${fmt(u / 4)}`, `${fmt(u)} − ${fmt(u / 4)}`, `= ${fmt(answer)}`], effort: quarterOff(u), why: `0,75 veces ${fmt(u)} es ${fmt(u)} menos un cuarto.`, pic: { kind: "strips", k: 4, lit: 3, whole: fmt(u), each: fmt(u / 4), total: fmt(answer) } }, ...rutas.filter((r) => r.lesson !== "ancla")]);
  const hard = !rutas.length || effortOf(rutas[0]) >= 9;
  return { answer, exact: true, rutas, ojo: hard ? manyDoubles(x.core, y.core, shift, answer) ?? roughMul(a, b) : null };
}

const zero = (): Ruta => ({ id: "ceros", lesson: null, name: "Por cero", steps: ["= 0"], effort: E(0), why: "Cero grupos de algo, o algo de cero, es cero.", pic: { kind: "chain", items: [{ v: "0" }] } });

/** 2ᵖ × 2ᵠ con más de 20 dobles: cada 10 dobles, tres ceros. */
function manyDoubles(x: number, y: number, shift: number, exact: number): AOjo | null {
  const p = log2(x), q = log2(y), n = (p ?? 0) + (q ?? 0);
  if (!p || !q || n <= 20 || n >= 50 || n % 10 === 0) return null;
  const l = [...LADDER].reverse().find((s) => s.at <= n)!, value = clean(2 ** (n - l.at) * l.value * 10 ** shift);
  return { lesson: "dosdiez", value, offPct: (value / exact - 1) * 100, steps: [x === y ? `${fmt(x)} es 2${sup(p)}` : `${fmt(x)} es 2${sup(p)} y ${fmt(y)} es 2${sup(q)}`, `${p} + ${q} = ${n}`, ...dosdiezSteps(n).slice(0, 2), `≈ ${fmt(value)}`] };
}

/** Dos cifras de cada número y los ceros aparte. */
function roughMul(a: number, b: number, pct = false): AOjo | null {
  const x = mantissa(a), y = mantissa(b);
  const two = (c: number, shift: number) => { const t = c < 10 ? { m: c, zeros: 0 } : twoFigures(c); const s = strip(t.m); return { m: s.core, value: clean(t.m * 10 ** (t.zeros + shift)) }; };
  const p = two(x.core, x.shift), q = two(y.core, y.shift), k = pct ? 100 : 1, value = clean((p.value * q.value) / k), exact = (a * b) / k, u = pct ? "%" : "";
  if (value === clean(exact)) return null;
  return {
    lesson: "dos", value, offPct: (value / exact - 1) * 100,
    steps: [...(p.value !== a ? [`${fmt(a)}${u} → ${fmt(p.value)}${u}`] : []), ...(q.value !== b ? [`${fmt(b)} → ${fmt(q.value)}`] : []), `${p.m} × ${q.m} = ${fmt(p.m * q.m)}`, `con sus ceros: ≈ ${fmt(value)}`],
  };
}

// ---------------------------------------------------------------- dividir

/** n ÷ d corta: una cuenta por cifra del cociente y otra por cada resto que se arrastra. */
export function divCost(n: number, d: number): number {
  let cur = 0, c = 0, started = false;
  const ds = digitsOf(strip(n).core);
  ds.forEach((x, i) => {
    cur = cur * 10 + x;
    if (!started && cur < d && i < ds.length - 1) return;
    if (cur) c += 1;
    started = true;
    cur %= d;
    if (cur) c += 1;
  });
  return c;
}
const halvesCost = (n: number, k: number): number => (k === 0 ? 0 : divCost(n, 2) + halvesCost(n / 2, k - 1));

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Sacar 1/d en %: la mitad de uno que ya sabes, un tercio de 20% o el múltiplo vecino de 100. */
function unitCost(d: number): number {
  if (HALVES.includes(d)) return divCost(Math.round(unit(d / 2) * 100), 2);
  if (d === 15) return divCost(2000, 3) + 1;
  const { k, prod, fix } = nearUnit(d);
  return mulCost(d, k) + 1 + (prod > 100 ? subCost(k * 100, Math.round(fix * 100)) : 0);
}

/** Cuántos decimales mostrar en una división que no termina: 2, o más si el resultado es menor que 1. */
const shownDecimals = (q: number) => (q >= 1 ? 2 : Math.min(9, 2 - Math.floor(Math.log10(q))));
const roundTo = (x: number, d: number) => Math.round((x + Number.EPSILON) * 10 ** d) / 10 ** d;

/**
 * n ÷ d cifra a cifra, sacando decimales si sobra: 17 ÷ 4 → 4, sobra 1 · con coma, 10 ÷ 4 → 2…
 * `parts` son los pedazos del cociente (70 y 8), para el dibujo.
 */
function longDiv(n: number, d: number, decimals: number) {
  const steps: string[] = [], parts: number[] = [];
  const ds = digitsOf(n);
  let cur = 0, ops = 0, hold = 0, started = false, place = ds.length - 1;
  const take = (label: string) => {
    const q = Math.floor(cur / d), r = cur % d;
    steps.push(`${label}${fmt(cur)} ÷ ${d} → ${q}${r ? `, ${r === 1 ? "sobra" : "sobran"} ${r}` : ""}`);
    if (d < 10) ops += 1 + (r ? 1 : 0);
    else { ops += 1 + mulCost(d, Math.max(q, 1)) + subCost(cur, q * d); hold += r ? nz(r) : 0; }
    if (q) parts.push(clean(q * 10 ** place));
    cur = r;
  };
  for (let i = 0; i < ds.length; i++, place--) {
    cur = cur * 10 + ds[i];
    if (!started && cur < d && i < ds.length - 1) continue;
    if (!started && cur < d) break; // cociente menor que 1: parte con la coma
    started = true;
    if (!cur) { steps.push(`0 ÷ ${d} → 0`); continue; }
    take("");
  }
  place = -1;
  let first = true;
  for (let k = 0; cur && k < decimals; k++, place--) {
    cur *= 10;
    take(first ? "con coma: " : "");
    first = false;
  }
  return { steps, parts, effort: E(ops, hold), left: cur };
}

/** ¿n/d termina con a lo más `max` decimales? */
const ends = (n: number, d: number, max = 3) => Math.abs(roundTo(n / d, max) - n / d) < 1e-9;

function divide(a: number, b: number): Resultado {
  if (!a) return { answer: 0, exact: true, rutas: [zero()], ojo: null };
  // sin comas (los dos por lo mismo) y sin los ceros que comparten
  const k = Math.max(decimalsOf(a), decimalsOf(b));
  let n = Math.round(a * 10 ** k), d = Math.round(b * 10 ** k), shift = 0;
  const z = Math.min(strip(n).zeros, strip(d).zeros);
  n /= 10 ** z; d /= 10 ** z;
  const dz = strip(d);
  d = dz.core; shift -= dz.zeros;
  const nzs = strip(n);
  if (nzs.zeros && nzs.core % d === 0) { n = nzs.core; shift += nzs.zeros; }
  const raw = a / b, exact = ends(a, b, 6) && decimalsOf(clean(raw)) <= 4;
  const dec = shownDecimals(raw), answer = exact ? clean(raw) : roundTo(raw, dec);
  const sign = exact ? "=" : "≈", end = `${sign} ${fmt(answer)}`;
  const q = n / d, qText = fmt(exact ? clean(q) : roundTo(q, shownDecimals(q)));
  const changed = n !== a || d !== b;
  const out: Ruta[] = [];
  const put = (r: Ruta) => {
    if (!changed) return void out.push({ ...r, steps: [...r.steps.slice(0, -1), end].map(dots) });
    const intro = k ? `sin comas ni ceros: ${fmt(n)} ÷ ${fmt(d)}` : `sin ceros: ${fmt(n)} ÷ ${fmt(d)}`;
    const back = !shift ? [] : [`${qText}, y ${shift > 0 ? `${shift === 1 ? "vuelve" : "vuelven"} ${zerosWord(shift)}` : `la coma se corre ${placesWord(-shift)}`}`];
    out.push({ ...r, steps: [intro, ...r.steps.slice(0, -1), ...back, end].map(dots) });
  };
  const share = (parts: number): Pic => ({ kind: "strips", k: parts, lit: 1, whole: fmt(n), each: `${exact ? "" : "≈ "}${qText}`, total: `${exact ? "" : "≈ "}${qText}` });

  if (d === 1) {
    out.push({ id: "ceros", lesson: null, name: "Solo mover la coma", steps: [end], effort: E(0), why: "Dividir por 10, 100 o 1.000 no cambia las cifras: solo corre la coma.", pic: { kind: "chain", items: [{ v: fmt(a) }, { v: fmt(answer), by: `÷ ${fmt(b)}` }] } });
    return { answer, exact, rutas: out, ojo: null };
  }
  if (d < 10 && q <= 9 && Number.isInteger(q) && q > 1) {
    const [p, r] = d <= q ? [d, q] : [q, d];
    put({ id: "tabla", lesson: null, name: "Tabla de memoria, al revés", fact: `f:${p}x${r}`, steps: [`${d} × ${q} = ${n}`, end], effort: E(1), why: `Pregúntate al revés: ¿${d} por cuánto da ${n}?`, pic: share(d) });
    return { answer, exact, rutas: out, ojo: null };
  }
  const five = ({ 5: [2, 1], 25: [4, 2], 125: [8, 3] } as Record<number, [number, number]>)[d];
  if (five) {
    const [m, p] = five;
    out.push({
      id: "div5", lesson: "div5", steps: [...(changed ? [`${k ? "sin comas ni ceros" : "sin ceros"}: ${fmt(n)} ÷ ${fmt(d * 10 ** dz.zeros)}`] : []), `${fmt(n)} × ${m} = ${fmt(n * m)}`, `corre la coma ${placesWord(p - shift)}`, end].filter((s) => p - shift > 0 || !s.startsWith("corre")),
      effort: E(mulCost(n, m)), why: `${d} es ${fmt(10 ** p)} ÷ ${m}. Dividir por ${d} es multiplicar por ${m} y correr la coma ${placesWord(p)}: doblar cuesta menos que dividir.`,
      pic: { kind: "chain", items: [{ v: fmt(n) }, { v: fmt(n * m), by: `× ${m}` }, { v: fmt(clean((n * m) / 10 ** p)), by: `÷ ${fmt(10 ** p)}` }] },
    });
  }
  // pocos pedazos de 1/11 a 1/19: 5 ÷ 16 son 5 veces 6,25%
  const c = nzs.core, rec = d > 10 && d < 20 && c < d && gcd(c, d) === 1 ? unit(d) : 0;
  let recOjo: AOjo | null = null;
  if (rec) {
    const pct = clean(c * rec), move = Math.round(Math.log10(raw / (pct / 100))) - 2, value = clean((pct * 10 ** (move + 5)) / 1e5);
    const same = exact ? Math.abs(value - answer) < 1e-9 : roundTo(value, dec) === answer, piece = recipSteps(c, d).slice(0, -1);
    const shiftWord = move ? `${fmt(pct)}%: corre la coma ${placesWord(Math.abs(move))}${move > 0 ? " a la derecha" : ""}` : `${fmt(pct)}%: las cifras quedan igual`;
    if (same) out.push({
      id: "recip", lesson: "recip", steps: [...piece, shiftWord, end], effort: E(unitCost(d) + mulCost(Math.round(rec * 100), c)),
      why: `Partes el 100% en ${d} pedazos de ${fmt(rec)}%${exact ? "" : ", más o menos,"} y tomas ${c === 1 ? "uno" : c}. ${HALVES.includes(d) ? `El pedazo sale altiro: es la mitad de 1/${d / 2}.` : d === 15 ? "El pedazo es un tercio de 20%." : `El pedazo sale de ${d} × ${NEAR[d]}, que casi da 100.`}`,
      pic: { kind: "strips", k: d, lit: c, whole: "100%", each: `${fmt(rec)}%`, total: `${exact ? "" : "≈ "}${fmt(pct)}%` },
    });
    else recOjo = { lesson: "recip", value, offPct: (value / (a / b) - 1) * 100, steps: [...piece, shiftWord, `≈ ${fmt(value)}`] };
  }
  // los dos son 2 doblado varias veces: se restan los dobles
  const pn = log2(n), pd = log2(d);
  if (pn && pd && pn > pd && d > 7 && pn <= 20)
    put({ id: "pot2", lesson: "pot2", steps: [`${fmt(n)} es 2${sup(pn)} y ${fmt(d)} es 2${sup(pd)}`, `${pn} − ${pd} = ${pn - pd}`, ...doubles(pn - pd)], effort: E(seePow(pn) + seePow(pd) + 1 + pot2Cost(pn - pd)), why: `${fmt(n)} es doblar ${pn} veces y dividir por ${fmt(d)} deshace ${pd}. ${pn - pd === 1 ? "Queda 1 doble" : `Quedan ${pn - pd} dobles`}.`, pic: { kind: "dobles", p: pn, q: pd, minus: true } });
  if ([15, 35, 45].includes(d)) {
    const h = d / 5, long = longDiv(2 * n, h, 3);
    put({
      id: "div35", lesson: "div35", steps: [`${fmt(n)} × 2 = ${fmt(2 * n)}`, `${d} × 2 = ${2 * d}`, `${fmt(clean((2 * n) / 10))} ÷ ${h} ${sign} ${qText}`, end],
      effort: E(1 + mulCost(n, 2) + (ends(n, d) ? divCost(2 * n, h) : long.effort.ops)), why: `Si doblas los dos, la división da lo mismo, y ${2 * d} es más fácil que ${d}: queda dividir por ${h} y correr la coma.`,
      pic: { kind: "chain", items: [{ v: `${fmt(n)} ÷ ${d}` }, { v: `${fmt(2 * n)} ÷ ${2 * d}`, by: "× 2 los dos" }, { v: `${exact ? "" : "≈ "}${qText}`, by: "" }] },
    });
  }
  if (FACTOR_DIVISORS[d]) for (const [f, g] of [FACTOR_DIVISORS[d], [...FACTOR_DIVISORS[d]].reverse()]) {
    if (n % f) continue;
    const m = n / f, tail = longDiv(m, g, exact ? 6 : dec);
    put({ id: "divf", lesson: "div", steps: [`${d} = ${f} × ${g}`, `${fmt(n)} ÷ ${f} = ${fmt(m)}`, `${fmt(m)} ÷ ${g} ${sign} ${qText}`, end], effort: E(1 + divCost(n, f) + (Number.isInteger(m / g) ? divCost(m, g) : tail.effort.ops)), why: `Repartir entre ${d} es repartir entre ${f} y después cada parte entre ${g}: dos divisiones de una cifra.`, pic: { kind: "chain", items: [{ v: fmt(n) }, { v: fmt(m), by: `÷ ${f}` }, { v: `${exact ? "" : "≈ "}${qText}`, by: `÷ ${g}` }] } });
  }
  if (d === 7 && n > 7 && n < 700 && n % 7) {
    const whole7 = Math.floor(n / 7), left = n % 7;
    put({ id: "septimos", lesson: "septimos", steps: sept7Steps(n), effort: E(divCost(n, 7) + 1), why: `Los séptimos siempre repiten las mismas cifras, 142857: basta saber con cuál parte ${left}/7.`, pic: { kind: "chain", items: [{ v: fmt(n) }, { v: `${fmt(whole7)} y ${left}/7`, by: "÷ 7" }, { v: `≈ ${qText}`, by: "142857" }] } });
  }
  if (d < 100) {
    const r = longDiv(n, d, exact ? 6 : Math.max(0, dec + shift));
    if (r.steps.length <= 8) put({
      id: "div", lesson: "div", steps: [...r.steps, ...(!exact && r.left * 2 >= d ? ["sobra la mitad o más: sube la última cifra"] : []), end], effort: r.effort,
      why: d < 10 ? `Repartes de izquierda a derecha: primero lo grande, y lo que sobra se junta con la cifra que sigue.` : `Cubres ${fmt(n)} por pedazos de ${d}: primero el más grande que cabe, y lo que sobra se junta con la cifra que sigue.`,
      pic: d < 10 || !r.parts.length || r.parts.length > 4 ? (d < 10 ? share(d) : { kind: "chain", items: [{ v: fmt(n) }, { v: `${exact ? "" : "≈ "}${qText}`, by: `÷ ${d}` }] }) : { kind: "area", cols: r.parts.map((v) => ({ v })), rows: [{ v: d }] },
    });
  }
  const rutas = best(out);
  const hard = !rutas.length || effortOf(rutas[0]) >= 8;
  return { answer, exact, rutas, ojo: hard && rutas[0]?.id !== "recip" ? recOjo ?? roughDiv(a, b) : null };
}

/** Divisores cómodos para estimar. */
const EASY = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10];
const sig = (x: number, k: number) => Number(x.toPrecision(k));

/** Divide por un redondo cercano y mueve el resultado al revés que el divisor. */
function roughDiv(a: number, b: number): AOjo | null {
  const p = 10 ** Math.floor(Math.log10(b));
  const r = clean(EASY.map((e) => e * p).sort((x, y) => Math.abs(x / b - 1) - Math.abs(y / b - 1))[0]);
  const pct = Math.round((b / r - 1) * 100), q = a / r, q3 = sig(q, 3), fix = sig((q3 * Math.abs(pct)) / 100, 2);
  if (r === b) { // el divisor ya es cómodo: se redondea lo que se reparte
    const n = sig(a, 2), value = sig(n / b, 3);
    return n === a ? null : { lesson: "dos", value, offPct: (value / (a / b) - 1) * 100, steps: [`${fmt(a)} → ${fmt(n)}`, `${fmt(n)} ÷ ${fmt(b)} ≈ ${fmt(value)}`, `≈ ${fmt(value)}`] };
  }
  const value = sig(clean(pct < 0 ? q3 + fix : q3 - fix), 3);
  return {
    lesson: "casi", value, offPct: (value / (a / b) - 1) * 100,
    steps: [pct ? `${fmt(b)} es ${fmt(r)} ${pct < 0 ? "menos" : "más"} ${clean((b / r - 1) * 100) === pct ? "" : "unos "}${Math.abs(pct)}%` : `${fmt(b)} es casi ${fmt(r)}`, `${fmt(a)} ÷ ${fmt(r)} ${Math.abs(q - q3) < 1e-9 ? "=" : "≈"} ${fmt(q3)}`, ...(pct ? [`al revés: ${pct < 0 ? "+" : "−"}${Math.abs(pct)}%, unos ${fmt(fix)}`] : []), `≈ ${fmt(value)}`],
  };
}

// ---------------------------------------------------------------- sumar y restar

/** El redondo más cercano de b en cada tamaño, si queda cerca: 38 → 40 − 2 · 12.990 → 13.000 − 10. */
function rounds(b: number): { r: number; d: number }[] {
  const out: { r: number; d: number }[] = [];
  for (let z = 10; z <= 10 ** len(b); z *= 10) {
    const r = Math.round(b / z) * z, d = b - r;
    if (r > 0 && d !== 0 && Math.abs(d) <= 0.2 * z && nz(Math.abs(d)) <= 2) out.push({ r, d });
  }
  return out;
}

function sumCore(a: number, b: number): Ruta[] {
  const out: Ruta[] = [], ans = a + b;
  for (const [x, y] of a === b ? [[a, b]] : [[a, b], [b, a]]) {
    if (nz(y) <= nz(x) || nz(y) <= 3) out.push({ id: "izq", lesson: "izq", steps: izqSteps(x, "+", y), effort: E(addCost(x, y)), why: nz(y) === 1 ? `Es un solo salto de ${fmt(y)}.` : `${fmt(y)} es ${placeParts(y).map(fmt).join(" + ")}. Sumas primero lo más grande: con el primer salto ya sabes el tamaño del total.`, pic: { kind: "jumps", stops: hops(x, placeParts(y)) } });
    for (const { r, d } of rounds(y)) {
      const m = x + r;
      out.push({ id: "comp", lesson: "comp", steps: [`${fmt(y)} = ${fmt(r)} ${d < 0 ? "−" : "+"} ${fmt(Math.abs(d))}`, `${fmt(x)} + ${fmt(r)} = ${fmt(m)}`, `${fmt(m)} ${d < 0 ? "−" : "+"} ${fmt(Math.abs(d))}`, `= ${fmt(ans)}`], effort: E(1 + addCost(x, r) + (d < 0 ? roundBack(m, -d) : addCost(m, d))), why: d < 0 ? `${fmt(y)} está a ${fmt(-d)} de ${fmt(r)}. Saltas al redondo y devuelves ${fmt(-d)}.` : `${fmt(y)} es ${fmt(r)} y un poquito: primero el redondo, después ${fmt(d)}.`, pic: { kind: "jumps", stops: [x, m, ans] } });
    }
  }
  return best(out);
}

/** Devolver un poquito (−14, −10): una cuenta por cifra y una sola más si hay que bajar de decena. */
const roundBack = (m: number, d: number) => { const c = subCost(m, d), n = nz(d); return n + (c > n ? 1 : 0); };
const hops = (from: number, ds: number[]) => ds.reduce((s, d) => [...s, s[s.length - 1] + d], [from]);

function diffCore(a: number, b: number): Ruta[] {
  const out: Ruta[] = [], ans = a - b;
  if (!ans) return [{ ...zero(), name: "Son iguales", why: "Un número menos sí mismo es cero." }];
  if (isPow10(a) && a >= 100) {
    const w = len(a) - 1, ds = digitsOf(b);
    while (ds.length < w) ds.unshift(0);
    let last = ds.length - 1;
    while (last > 0 && ds[last] === 0) last--;
    const zeros = ds.length - 1 - last;
    if (w <= 7) out.push({
      id: "complemento", lesson: "complemento",
      steps: [...ds.slice(0, last + 1).map((d, i) => (i < last ? `9 − ${d} = ${9 - d}` : `10 − ${d} = ${10 - d}`)), ...(zeros ? [zeros === 1 ? "el 0 final queda" : `los ${zeros} ceros finales quedan`] : []), `= ${fmt(ans)}`],
      effort: E(last + 1), why: `${fmt(a)} es ${"9".repeat(last)}(10)${zeros ? ` y ${zeros === 1 ? "un cero" : `${zeros} ceros`}` : ""} repartido en columnas: todas de 9 y la última de 10. Así nunca pides prestado.`,
      pic: { kind: "jumps", stops: [b, nextRound(b, a / 10), a].filter((v, i, s) => s.indexOf(v) === i) },
    });
  }
  out.push({ id: "izq", lesson: "izq", steps: izqSteps(a, "−", b), effort: E(subCost(a, b)), why: nz(b) === 1 ? `Es un solo salto de ${fmt(b)} hacia atrás.` : `${fmt(b)} es ${placeParts(b).map(fmt).join(" + ")}. Restas primero lo más grande y vas bajando.`, pic: { kind: "jumps", stops: hops(a, placeParts(b).map((v) => -v)) } });
  for (const { r, d } of rounds(b)) {
    const m = a - r;
    if (m <= 0) continue;
    out.push({ id: "comp", lesson: "comp", steps: [`${fmt(b)} = ${fmt(r)} ${d < 0 ? "−" : "+"} ${fmt(Math.abs(d))}`, `${fmt(a)} − ${fmt(r)} = ${fmt(m)}`, `${fmt(m)} ${d < 0 ? "+" : "−"} ${fmt(Math.abs(d))}`, `= ${fmt(ans)}`], effort: E(1 + subCost(a, r) + (d < 0 ? addCost(m, -d) : roundBack(m, d))), why: d < 0 ? `Quitaste ${fmt(r)}, que son ${fmt(-d)} de más: los devuelves.` : `${fmt(b)} es ${fmt(r)} y un poquito: quitas el redondo y después ${fmt(d)}.`, pic: { kind: "jumps", stops: [a, m, ans] } });
  }
  for (let unit = 10 ** (len(a) - 1); unit >= 10; unit /= 10) {
    const m = nextRound(b, unit), u = m - b, v = a - m;
    if (!u || v <= 0 || b < 10) continue;
    out.push({ id: "arriba", lesson: "arriba", steps: arribaSteps(a, b, unit), effort: E(nz(u) + subCost(a, m) + addCost(u, v), subCost(a, m) ? nz(u) : 0), why: `La resta es la distancia entre ${fmt(b)} y ${fmt(a)}. Subes hasta un redondo y de ahí al final, como quien da un vuelto.`, pic: { kind: "jumps", stops: [b, m, a] } });
  }
  return best(out);
}

function addSub(a: number, op: "+" | "−", b: number): Resultado {
  const k = Math.max(decimalsOf(a), decimalsOf(b)), s = 10 ** k;
  let x = Math.round(a * s), y = Math.round(b * s);
  const answer = clean((op === "+" ? x + y : x - y) / s);
  if (!x || !y) return { answer, exact: true, rutas: [{ ...zero(), name: "Nada que calcular", steps: [`= ${fmtSigned(answer)}`], why: "Sumar o restar cero no cambia nada.", pic: { kind: "chain", items: [{ v: fmtSigned(answer) }] } }], ojo: null };
  const flip = op === "−" && x < y;
  if (flip) [x, y] = [y, x];
  // 1.500.000 + 2.750.000 se piensa en miles: 1.500 + 2.750
  const g = Math.floor(Math.min(strip(x).zeros, strip(y).zeros) / 3) * 3, unit = k ? "" : ({ 3: "miles", 6: "millones" } as Record<number, string>)[g] ?? "";
  if (unit) { x /= 10 ** g; y /= 10 ** g; }
  const rutas = (op === "+" ? sumCore(x, y) : diffCore(x, y)).map((r): Ruta => {
    if (!k && !flip && !unit) return r;
    const last = r.steps[r.steps.length - 1].slice(2);
    return {
      ...r,
      steps: [
        ...(flip && !unit ? [`al revés: ${fmt(clean(y / s))} es menor, haz ${fmt(clean(x / s))} − ${fmt(clean(y / s))}`] : []),
        ...(k ? [`sin coma: ${fmt(x)} ${op} ${fmt(y)}`] : []), ...(unit ? [`${flip ? "al revés y " : ""}en ${unit}: ${fmt(x)} ${op} ${fmt(y)}`] : []),
        ...r.steps.slice(0, -1), ...(unit ? [`${last} ${last === "1" ? unit.replace("miles", "mil").replace("millones", "millón") : unit}`] : []), ...(k ? [`${last}, y la coma vuelve ${placesWord(k)}`] : []), `= ${fmtSigned(answer)}`,
      ],
    };
  });
  return { answer, exact: true, rutas, ojo: null };
}

/** Con signo menos de verdad: −124. */
export const fmtSigned = (n: number) => (n < 0 ? `−${fmt(-n)}` : fmt(n));

// ---------------------------------------------------------------- porcentajes

/** Porcentajes que son una fracción de una cuenta. */
const FRACTIONS: Record<number, { word: string; k: number; lit: number }> = {
  50: { word: "la mitad", k: 2, lit: 1 }, 25: { word: "un cuarto", k: 4, lit: 1 }, 75: { word: "tres cuartos", k: 4, lit: 3 },
  20: { word: "un quinto", k: 5, lit: 1 }, 12.5: { word: "un octavo", k: 8, lit: 1 },
};
const cost = (n: number) => mantissa(n).core;

/** p% por bloques de 10%, 5%, 1% y 0,5%. */
function blocks(p: number, n: number): Ruta | null {
  const tens = Math.floor(p / 10), rest = clean(p - tens * 10), half5 = rest >= 5 && (rest === 5 || rest === 5.5), ones = clean((half5 ? rest - 5 : rest));
  const u = Math.floor(ones), h = clean(ones - u);
  if (h !== 0 && h !== 0.5) return null;
  const t = clean(n / 10), o = clean(n / 100), pieces: { pct: number; label: string; value: number }[] = [];
  const steps: string[] = [];
  let ops = 0;
  if (tens || half5) steps.push(`10% de ${fmt(n)} = ${fmt(t)}`);
  if (tens) {
    if (tens > 1) { steps.push(`${tens} × ${fmt(t)} = ${fmt(clean(tens * t))}`); ops += mulCost(cost(t), tens); }
    pieces.push({ pct: tens * 10, label: `${tens * 10}%`, value: clean(tens * t) });
  }
  if (half5) { steps.push(`5% = mitad de ${fmt(t)} = ${fmt(clean(t / 2))}`); ops += halvesCost(cost(t) * 10, 1); pieces.push({ pct: 5, label: "5%", value: clean(t / 2) }); }
  if (u || h) steps.push(`1% de ${fmt(n)} = ${fmt(o)}`);
  if (u) {
    if (u > 1) { steps.push(`${u} × ${fmt(o)} = ${fmt(clean(u * o))}`); ops += mulCost(cost(o), u); }
    pieces.push({ pct: u, label: `${u}%`, value: clean(u * o) });
  }
  if (h) { steps.push(`0,5% = mitad de ${fmt(o)} = ${fmt(clean(o / 2))}`); ops += halvesCost(cost(o) * 10, 1); pieces.push({ pct: 0.5, label: "0,5%", value: clean(o / 2) }); }
  if (!pieces.length) return null;
  let hold = 0;
  if (pieces.length > 1) {
    steps.push(pieces.map((x) => fmt(x.value)).join(" + "));
    const s = 10 ** Math.max(...pieces.map((x) => decimalsOf(x.value)));
    let acc = 0;
    pieces.forEach((x, k) => { const v = Math.round(x.value * s); if (k) { ops += addCost(acc, v); hold += nz(acc); } acc += v; });
  }
  steps.push(`= ${fmt(clean((p * n) / 100))}`);
  return {
    id: "pct", lesson: "pct", steps, effort: E(ops, hold),
    why: pieces.length > 1 ? `${fmt(p)}% es ${pieces.map((x) => x.label).join(" + ")}. El 10% y el 1% salen con solo correr la coma; lo demás son dobles y mitades.`
      : `${fmt(p)}% es ${tens ? `${tens} veces el 10%` : half5 ? "la mitad del 10%" : u ? `${u} veces el 1%` : "la mitad del 1%"}, y ${tens || half5 ? "el 10%" : "el 1%"} sale con solo correr la coma.`,
    pic: { kind: "bar", parts: pieces.map((x) => ({ pct: x.pct, label: x.label, value: fmt(x.value) })) },
  };
}

function percent(p: number, n: number): Resultado {
  const answer = clean((p * n) / 100);
  if (!p || !n) return { answer: 0, exact: true, rutas: [zero()], ojo: null };
  const out: Ruta[] = [], end = `= ${fmt(answer)}`;
  if (isPow10(mantissa(p).core) || isPow10(mantissa(n).core)) {
    out.push({ id: "ceros", lesson: null, name: "Solo mover la coma", steps: [end], effort: E(0), why: `${fmt(p)}% de ${fmt(n)}: con un 1 seguido de ceros solo se corre la coma.`, pic: { kind: "chain", items: [{ v: fmt(n) }, { v: fmt(answer), by: `${fmt(p)}%` }] } });
    return { answer, exact: true, rutas: out, ojo: null };
  }
  const f = FRACTIONS[p];
  if (f) {
    const each = clean(n / f.k);
    const viaTen = p === 20, t = clean(n / 10);
    out.push({
      id: "frac", lesson: "frac", steps: viaTen ? [`10% de ${fmt(n)} = ${fmt(t)}`, `2 × ${fmt(t)}`, end] : [`${fmt(p)}% es ${f.word}`, `${fmt(n)} ÷ ${f.k} = ${fmt(each)}`, ...(f.lit > 1 ? [`3 × ${fmt(each)}`] : []), end],
      effort: E(viaTen ? mulCost(cost(n), 2) : divCost(cost(n) * 1000, f.k) + (f.lit > 1 ? mulCost(cost(each), 3) : 0)),
      why: `${fmt(p)}% es ${f.word}${viaTen ? ", y también dos veces el 10%" : ""}.`, pic: { kind: "strips", k: f.k, lit: f.lit, whole: fmt(n), each: fmt(each), total: fmt(answer) },
    });
  }
  const bl = blocks(p, n);
  if (bl && !(p === 20)) out.push(bl);
  // dar vuelta: 16% de 2.500 = 25% de 1.600
  const nc = mantissa(n), quarter = nc.core === 25 ? 25 : nc.core === 5 ? 50 : nc.core === 75 ? 75 : 0;
  if (quarter && !f && p % 10 !== 0 && p < 100) {
    const m = clean((p * n) / quarter), g = FRACTIONS[quarter], each = clean(m / g.k);
    out.push({
      id: "vuelta", lesson: "vuelta", steps: [`${fmt(p)}% de ${fmt(n)} = ${quarter}% de ${fmt(m)}`, `${g.word}: ${fmt(m)} ÷ ${g.k}${g.lit > 1 ? ` × ${g.lit}` : ""} = ${fmt(answer)}`, end],
      effort: E(1 + divCost(cost(m) * 100, g.k) + (g.lit > 1 ? mulCost(cost(each), g.lit) : 0)), why: `Un porcentaje se puede dar vuelta porque multiplicar no tiene orden: ${fmt(p)} × ${fmt(n)} es ${quarter} × ${fmt(m)}. Y ${quarter}% es ${g.word}.`,
      pic: { kind: "strips", k: g.k, lit: g.lit, whole: fmt(m), each: fmt(each), total: fmt(answer) },
    });
  }
  // casi redondo: 19% = 20% − 1%
  const near = p % 10 === 9 ? 1 : p % 10 === 8 && p > 10 ? 2 : 0;
  if (near && p < 100) {
    const r = p + near, big = clean((r * n) / 100), o = clean((near * n) / 100), s = 10 ** Math.max(decimalsOf(big), decimalsOf(o));
    out.push({
      id: p === 19 ? "iva" : "pct", lesson: p === 19 ? "iva" : "pct",
      steps: [`${fmt(r)}% de ${fmt(n)} = ${fmt(big)}`, `${near}% de ${fmt(n)} = ${fmt(o)}`, `${fmt(big)} − ${fmt(o)}`, end],
      effort: E(1 + mulCost(cost(n), r / 10) + mulCost(cost(n), near) + subCost(Math.round(big * s), Math.round(o * s))), why: `${fmt(p)}% es ${r}% menos ${near}%: haces el redondo y devuelves lo que sobra.${p === 19 ? " Es el atajo del IVA." : ""}`,
      pic: { kind: "bar", parts: [{ pct: p, label: `${fmt(p)}%`, value: fmt(answer) }, { pct: near, label: `${near}%`, value: fmt(o), minus: true }] },
    });
  }
  // sobre 50%: el total menos lo que falta
  if (p > 50 && p < 100 && !f) {
    const c = clean(100 - p), part = clean((c * n) / 100), g = c === 20 || c === 10 ? null : blocks(c, n), s = 10 ** Math.max(decimalsOf(n), decimalsOf(part));
    const inner = c === 10 ? 0 : c === 20 ? mulCost(cost(n), 2) : g ? effortOf(g) : Infinity;
    if (Number.isFinite(inner)) out.push({
      id: "pct", lesson: "pct", steps: [`100% − ${fmt(p)}% = ${fmt(c)}%`, ...(g ? g.steps.slice(0, -1) : c === 20 ? [`10% de ${fmt(n)} = ${fmt(clean(n / 10))}`] : []), `${fmt(c)}% de ${fmt(n)} = ${fmt(part)}`, `${fmt(n)} − ${fmt(part)}`, end],
      effort: E(1 + inner + subCost(Math.round(n * s), Math.round(part * s))), why: `Falta poco para el total: sacas el ${fmt(c)}% y se lo quitas a ${fmt(n)}.`,
      pic: { kind: "bar", parts: [{ pct: p, label: `${fmt(p)}%`, value: fmt(answer) }, { pct: c, label: `${fmt(c)}%`, value: fmt(part), minus: true }] },
    });
  }
  // cualquier otro: cuánto vale 1%
  if (!out.length) {
    const o = clean(n / 100), x = mantissa(p), y = mantissa(o);
    const inner = mulCore(x.core, y.core)[0];
    if (inner) out.push({ id: "pct", lesson: "pct", steps: [`1% de ${fmt(n)} = ${fmt(o)}`, `${fmt(p)} × ${fmt(o)}`, end], effort: { ops: inner.effort.ops + 1, hold: inner.effort.hold }, why: `El 1% sale corriendo la coma dos lugares; de ahí son ${fmt(p)} veces eso.`, pic: { kind: "chain", items: [{ v: fmt(n) }, { v: fmt(o), by: "1%" }, { v: fmt(answer), by: `× ${fmt(p)}` }] } });
  }
  const rutas = best(out);
  return { answer, exact: true, rutas, ojo: !rutas.length || effortOf(rutas[0]) >= 9 ? roughMul(p, n, true) : null };
}

// ---------------------------------------------------------------- entrada

/** Cifras que se pueden escribir en cada número. */
export const MAX_DIGITS = 9;
export const MAX_DECIMALS = 3;

/** Dividir por cero no tiene resultado, y uno más chico que una millonésima no se puede mostrar ni sirve de cabeza. */
export const canSolve = ({ a, op, b }: Cuenta) => {
  if (op === "÷" && b === 0) return false;
  const r = op === "÷" ? a / b : op === "%" ? (a * b) / 100 : 1;
  return r === 0 || r >= 1e-6;
};

/** Todas las rutas para una cuenta, de la más corta a la más larga. null: no se puede (`canSolve`). */
export function resolver({ a, op, b }: Cuenta): Resultado | null {
  if (!canSolve({ a, op, b })) return null;
  switch (op) {
    case "×": return multiply(a, b);
    case "÷": return divide(a, b);
    case "%": return percent(a, b);
    default: return addSub(a, op, b);
  }
}

/** Con esfuerzo sobre esto, la app avisa que de cabeza cuesta y ofrece la aproximación primero. */
export const HARD_EFFORT = 24;

/** Cómo se lee la cuenta: "37 × 89", "15% de 84.000", "65²". */
export const cuentaText = ({ a, op, b }: Cuenta) => (op === "%" ? `${fmt(a)}% de ${fmt(b)}` : op === "×" && a === b ? `${fmt(a)}²` : `${fmt(a)} ${op} ${fmt(b)}`);

// ---------------------------------------------------------------- lo que se escribe

/** Lo escrito hasta ahora, con coma decimal y sin puntos: "45990", "3,5". `op` null: todavía va en el primer número. */
export interface Escrito { a: string; op: CuentaOp | null; b: string }
export const VACIO: Escrito = { a: "", op: null, b: "" };

const value = (s: string) => Number(s.replace(",", "."));
const full = (s: string) => s !== "" && s !== ",";

function digit(s: string, k: string): string {
  if (k === ",") return s.includes(",") ? s : `${s || "0"},`;
  const [int, dec] = s.split(",");
  if (dec !== undefined) return dec.length >= MAX_DECIMALS || int.length + dec.length >= MAX_DIGITS ? s : s + k;
  if (int === "0") return k === "0" ? s : k;
  return int.length >= MAX_DIGITS ? s : s + k;
}

/** Una tecla: cifra, coma, "000", operación, "²" o "⌫". Una operación después de otra la reemplaza. */
export function teclear(e: Escrito, k: string): Escrito {
  if (k === "⌫") return e.b ? { ...e, b: e.b.slice(0, -1) } : e.op ? { ...e, op: null } : { ...e, a: e.a.slice(0, -1) };
  if (k === "²") return full(e.a) && !e.op ? { a: e.a, op: "×", b: e.a } : e;
  if (["+", "−", "×", "÷", "%"].includes(k)) return full(e.a) ? { ...e, op: k as CuentaOp } : e;
  const keys = k === "000" ? ["0", "0", "0"] : [k];
  const side = e.op ? "b" : "a";
  if (k === "000" && !e[side]) return e;
  return { ...e, [side]: keys.reduce(digit, e[side]) };
}

/** La cuenta escrita, si está completa. */
export const leer = (e: Escrito): Cuenta | null => (e.op && full(e.a) && full(e.b) ? { a: value(e.a), op: e.op, b: value(e.b) } : null);
export const escribir = (c: Cuenta): Escrito => ({ a: String(c.a).replace(".", ","), op: c.op, b: String(c.b).replace(".", ",") });
