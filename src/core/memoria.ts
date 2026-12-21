// Generadores del hito 5·2: código fonético (Major System en español) y el día de la semana de cualquier fecha
// (Doomsday de Conway, con el atajo "impar suma 11" para el año).
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/memoria.test.ts.
import { fmt } from "./facts";
import type { Generator, HintPart, Problem } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const pad2 = (n: number) => String(n).padStart(2, "0");

// ---------------------------------------------------------------- código fonético

/** Las consonantes de cada cifra, como se enseñan. */
export const SOUNDS = ["s, z", "t, d", "n, ñ", "m", "r", "l", "ch, ll, y", "c, k, q, g", "f, j", "p, b, v"] as const;

/** Las 100 palabras fijas, del 00 al 99. Cada una tiene exactamente las dos consonantes de su número (lo prueba un test). */
export const PEGS: readonly string[] = [
  "Seso", "Seda", "Zona", "Sumo", "Sierra", "Sal", "Silla", "Saco", "Sofá", "Sopa",
  "Taza", "Dado", "Duna", "Dama", "Toro", "Tela", "Ducha", "Taco", "Teja", "Tubo",
  "Nuez", "Nido", "Niña", "Anime", "Noria", "Nilo", "Noche", "Nuca", "Enojo", "Nube",
  "Mesa", "Moto", "Mano", "Momia", "Mar", "Mula", "Mecha", "Mago", "Mafia", "Mapa",
  "Rosa", "Rata", "Rana", "Ramo", "Aurora", "Rulo", "Rayo", "Roca", "Rifa", "Ropa",
  "Lazo", "Lata", "Luna", "Lima", "Loro", "Lila", "Leche", "Lago", "Lija", "Lobo",
  "Choza", "Yate", "Llano", "Yema", "Churro", "Chile", "Yoyó", "Yegua", "Chef", "Llave",
  "Casa", "Gato", "Cuna", "Cama", "Carro", "Cola", "Calle", "Coco", "Café", "Capa",
  "Fosa", "Foto", "Fauno", "Fama", "Faro", "Jaula", "Joya", "Foca", "Jefe", "Jibia",
  "Pez", "Pato", "Pino", "Puma", "Pera", "Pala", "Pollo", "Vaca", "Paja", "Bebé",
];

const VOWELS = "aeiouü";
const PLAIN: Record<string, string> = { s: "0", z: "0", t: "1", d: "1", n: "2", ñ: "2", m: "3", j: "8", f: "8", k: "7", p: "9", b: "9", v: "9" };
const bare = (w: string) => w.toLowerCase().replace(/[áàâ]/g, "a").replace(/[éèê]/g, "e").replace(/[íìî]/g, "i").replace(/[óòô]/g, "o").replace(/[úùû]/g, "u");

/** Un trozo de la palabra: letras que suenan como una cifra (con `digit`) o que no cuentan (vocales, h, u muda). */
export interface Seg {
  text: string;
  digit?: string;
}

/**
 * Parte una palabra en trozos según cómo suena en español: ch, ll e y ante vocal son 6; rr es un solo 4; c y g suaves
 * (ante e, i) son 0 y 8; qu y gu ante e, i llevan la u muda; la h no suena. "Yegua" → Ye·gu·a = 6 7.
 */
export function segments(word: string): Seg[] {
  const src = word;
  const w = bare(word);
  const out: Seg[] = [];
  let i = 0;
  const push = (len: number, digit?: string) => { out.push({ text: src.slice(i, i + len), ...(digit ? { digit } : {}) }); i += len; };
  while (i < w.length) {
    const c = w[i], n = w[i + 1] ?? "", n2 = w[i + 2] ?? "";
    if (VOWELS.includes(c) || c === "h" || c === "w") push(1);
    else if (c === "c") n === "h" ? push(2, "6") : push(1, "ei".includes(n) && n ? "0" : "7");
    else if (c === "l") n === "l" ? push(2, "6") : push(1, "5");
    else if (c === "r") n === "r" ? push(2, "4") : push(1, "4");
    else if (c === "q") n === "u" ? push(2, "7") : push(1, "7");
    else if (c === "g") {
      if (n && "ei".includes(n)) push(1, "8");
      else if (n === "u" && n2 && "ei".includes(n2)) push(2, "7"); // gue, gui: la u no suena
      else push(1, "7");
    } else if (c === "y") n && VOWELS.includes(n) ? push(1, "6") : push(1);
    else if (c === "x") push(1, "70");
    else if (PLAIN[c]) push(1, PLAIN[c]);
    else push(1);
  }
  return out;
}

/** Las cifras que guarda una palabra: "Lima" → "53". */
export const decode = (word: string) => segments(word).map((s) => s.digit ?? "").join("");

/** "Lima: l 5 · m 3" */
export const pegLine = (word: string) =>
  `${word}: ${segments(word).filter((s) => s.digit).map((s) => `${s.text.toLowerCase()} ${s.digit}`).join(" · ")}`;

/** Las letras que cuentan: "Lima" → "l · m" (en la guiada: dice qué letras cuentan, no cuánto valen). */
const consOf = (word: string) => segments(word).filter((s) => s.digit).map((s) => s.text.toLowerCase()).join(" · ");

/** Tres palabras de números parecidos: misma decena, misma unidad o las cifras dadas vuelta. */
export function decoys(n: number, rand: () => number): number[] {
  const t = Math.floor(n / 10), u = n % 10;
  const pool = new Set<number>();
  const rev = u * 10 + t;
  if (rev !== n) pool.add(rev);
  while (pool.size < 3) {
    const k = rand();
    const m = k < 0.4 ? t * 10 + int(rand, 0, 9) : k < 0.8 ? int(rand, 0, 9) * 10 + u : int(rand, 0, 99);
    if (m !== n) pool.add(m);
  }
  return [...pool].slice(0, 3);
}

/** Baraja una copia (Fisher-Yates). */
function shuffle<T>(xs: T[], rand: () => number): T[] {
  const c = [...xs];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}

/** Leer una palabra: "Lima" → 53 (del 10 al 99, así no hay que escribir un cero adelante). */
function readOne(rand: () => number): Problem {
  const n = int(rand, 10, 99), w = PEGS[n];
  return {
    a: n, b: 1, op: "→", answer: n, steps: [pegLine(w), `= ${n}`], hint: ["cuentan", { hl: consOf(w) }],
    display: { parts: [w], ask: "¿Qué número guarda?" },
  };
}

/** Leer dos palabras: "Lima Jefe" → 5.388. La primera del 10 al 99; la segunda puede empezar con cero (Seda = 01). */
function readTwo(rand: () => number): Problem {
  const x = int(rand, 10, 99), y = int(rand, 0, 99);
  const n = x * 100 + y;
  return {
    a: n, b: 2, op: "→", answer: n, steps: [pegLine(PEGS[x]), pegLine(PEGS[y]), `= ${fmt(n)}`],
    hint: ["cuentan", { hl: consOf(PEGS[x]) }, "y", { hl: consOf(PEGS[y]) }],
    display: { parts: [PEGS[x], PEGS[y]], ask: "¿Qué número guardan?" },
  };
}

/** Elegir la palabra de un número entre 4. La respuesta es la posición de la correcta en `keys`. */
function chooseWord(rand: () => number): Problem {
  const n = int(rand, 0, 99);
  const opts = shuffle([n, ...decoys(n, rand)], rand);
  const t = Math.floor(n / 10), u = n % 10;
  return {
    a: n, b: 3, op: "→", answer: opts.indexOf(n), keys: opts.map((k) => PEGS[k]),
    steps: [`${t}: ${SOUNDS[t]} · ${u}: ${SOUNDS[u]}`, `= ${PEGS[n]}`],
    hint: [{ hl: `${t}: ${SOUNDS[t]}` }, "·", { hl: `${u}: ${SOUNDS[u]}` }],
    display: { parts: [pad2(n)], ask: "¿Qué palabra lo guarda?" },
  };
}

/**
 * hard = false: leer una palabra (el truco) · hard = true: leer dos palabras o elegir la palabra de un número.
 * Sin `hard`: 30% una palabra, 35% dos, 35% elegir.
 */
export const fon: Generator = (rand, opts = {}) => {
  if (opts.hard === false) return readOne(rand);
  if (opts.hard === true) return rand() < 0.5 ? readTwo(rand) : chooseWord(rand);
  const k = rand();
  return k < 0.3 ? readOne(rand) : k < 0.65 ? readTwo(rand) : chooseWord(rand);
};

// ---------------------------------------------------------------- calendario

/** Días en el orden del teclado (la semana parte el lunes). La respuesta de una fecha es su posición acá. */
export const WEEK = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
export const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"] as const;
const day = (k: number) => WEEK[((k % 7) + 7) % 7].toLowerCase();

export const isLeap = (y: number) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
export const daysIn = (y: number, m: number) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

/** Día de la semana, 0 = lunes … 6 = domingo. */
export const weekday = (y: number, m: number, d: number) => (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;

/** El día ancla de cada mes: todos caen el mismo día de la semana que el 4/4 de ese año. */
export const anchorOf = (y: number, m: number) => [isLeap(y) ? 4 : 3, isLeap(y) ? 29 : 28, 14, 4, 9, 6, 11, 8, 5, 10, 7, 12][m - 1];

/** El día ancla del año (el día de la semana del 4/4). */
export const doomsday = (y: number) => weekday(y, 4, 4);

/** El ancla de cada siglo: 1900 miércoles, 2000 martes. */
export const CENTURY: Record<number, number> = { 1900: 2, 2000: 1 };

/**
 * "Impar suma 11": si es impar suma 11, saca la mitad, si es impar suma 11, y lo que le falta al resto ÷ 7 para llegar a 7.
 * Eso es lo que se corre el ancla del año desde la del siglo. 69 → 80 → 40 → deja 5 → 2.
 */
export function odd11(yy: number) {
  const first = yy % 2 ? yy + 11 : yy;
  const half = first / 2;
  const t = half % 2 ? half + 11 : half;
  const rest = t % 7;
  return { first, half, t, rest, shift: (7 - rest) % 7 };
}

/** Pasos del año: "69 + 11 = 80, mitad 40" · "40 ÷ 7 deja 5 → 7 − 5 = 2" · "1900: miércoles + 2 = viernes" */
export function yearSteps(y: number): string[] {
  const yy = y % 100, c = y - yy;
  const o = odd11(yy);
  const out = [yy % 2 ? `${yy} + 11 = ${o.first}, mitad ${o.half}` : `${yy} par, mitad ${o.half}`];
  if (o.half % 2) out.push(`${o.half} + 11 = ${o.t}`);
  out.push(o.rest ? `${o.t} ÷ 7 deja ${o.rest} → 7 − ${o.rest} = ${o.shift}` : `${o.t} ÷ 7 deja 0 → 0`);
  out.push(`${c}: ${day(CENTURY[c])} + ${o.shift} = ${day(CENTURY[c] + o.shift)}`);
  return out;
}

/** El día con el mismo día de la semana que el ancla (ancla + 7k) más cercano a `d`; en empate, el de antes. */
export function nearAnchor(y: number, m: number, d: number): number {
  const a = anchorOf(y, m);
  const lo = a + 7 * Math.floor((d - a) / 7), hi = lo + 7;
  return d - lo <= hi - d ? lo : hi;
}

/** Pasos del mes: "Septiembre: el 5" · "5 + 14 = 19: sábado" · "18 = 19 − 1: viernes" */
export function monthSteps(y: number, m: number, d: number): string[] {
  const a = anchorOf(y, m), near = nearAnchor(y, m, d), dd = doomsday(y);
  const name = MONTHS[m - 1][0].toUpperCase() + MONTHS[m - 1].slice(1);
  const out = [near === a ? `${name}: el ${a}, ${day(dd)}` : `${name}: el ${a}`];
  if (near !== a) out.push(`${a} ${near > a ? "+" : "−"} ${Math.abs(near - a)} = ${near}: ${day(dd)}`);
  if (d !== near) out.push(`${d} = ${near} ${d > near ? "+" : "−"} ${Math.abs(d - near)}: ${day(weekday(y, m, d))}`);
  return out;
}

/** Fecha de este año: "Ancla de 2026: sábado" y los pasos del mes. */
export const dateSteps = (y: number, m: number, d: number) => [`Ancla de ${y}: ${day(doomsday(y))}`, ...monthSteps(y, m, d), `= ${day(weekday(y, m, d))}`];

/** Fecha de cualquier año: los pasos del año (impar suma 11) y los del mes. */
export const anyYearSteps = (y: number, m: number, d: number) => [...yearSteps(y), ...monthSteps(y, m, d), `= ${day(weekday(y, m, d))}`];

/** "18 de septiembre de 2026" */
export const dateText = (y: number, m: number, d: number) => `${d} de ${MONTHS[m - 1]} de ${y}`;

const PAIR_MONTHS = [4, 6, 8, 10, 12];
const ODD_MONTHS = [1, 2, 3, 5, 7, 9, 11];

function dateProblem(y: number, m: number, d: number, steps: string[], hint: HintPart[], withYear: boolean): Problem {
  return {
    a: y * 10000 + m * 100 + d, b: 0, op: "→", answer: weekday(y, m, d), keys: [...WEEK], steps, hint,
    display: withYear
      ? { parts: [String(d), { w: `de ${MONTHS[m - 1]}` }, { br: true }, String(y)], ask: "¿Qué día de la semana?" }
      : { parts: [String(d), { w: `de ${MONTHS[m - 1]}` }], ask: `¿Qué día cae en ${y}?` },
  };
}

/**
 * Fechas de un año fijo (la lección usa el año en curso). hard = false: meses pares, donde el ancla es el 4/4, 6/6, 8/8,
 * 10/10 o 12/12 · hard = true: los otros siete meses (9/5, 5/9, 7/11, 11/7, enero, febrero y marzo).
 */
export const calOf = (y: number): Generator => (rand, opts = {}) => {
  const m = opts.hard === undefined ? int(rand, 1, 12) : pick(rand, opts.hard ? ODD_MONTHS : PAIR_MONTHS);
  const d = int(rand, 1, daysIn(y, m));
  return dateProblem(y, m, d, dateSteps(y, m, d), [{ hl: `Ancla de ${y}: ${day(doomsday(y))}` }, "·", `${MONTHS[m - 1]}: el ${anchorOf(y, m)}`], false);
};

/** Fechas de este año, con el reloj del teléfono. */
export const cal: Generator = (rand, opts) => calOf(new Date().getFullYear())(rand, opts);

/** Años del show: hard = false del 2000 al 2029 (siglo martes) · hard = true del 1930 al 1999 (siglo miércoles) · sin `hard`, del 1930 al 2029. */
export const YEAR_RANGE = { easy: [2000, 2029], hard: [1930, 1999], all: [1930, 2029] } as const;

export const calano: Generator = (rand, opts = {}) => {
  const [lo, hi] = opts.hard === undefined ? YEAR_RANGE.all : opts.hard ? YEAR_RANGE.hard : YEAR_RANGE.easy;
  const y = int(rand, lo, hi), m = int(rand, 1, 12), d = int(rand, 1, daysIn(y, m));
  const c = y - (y % 100);
  return dateProblem(y, m, d, anyYearSteps(y, m, d), [{ hl: `${c}: ${day(CENTURY[c])}` }, "·", `${MONTHS[m - 1]}: el ${anchorOf(y, m)}`], true);
};

/** Fecha válida para el modo con público: del 1900 al 2099. */
export const validDate = (y: number, m: number, d: number) =>
  Number.isInteger(y) && Number.isInteger(m) && Number.isInteger(d) && y >= 1900 && y <= 2099 && m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m);

/** Lecciones que se responden con botones (días o palabras): no entran a De oído ni a Bajo presión. */
export const KEYED_LESSONS = ["fon", "cal", "calano"];

export const MEMORIA_GENERATORS: Record<string, Generator> = {
  "mem.codigo-fonetico-major-system": fon,
  "cal.doomsday-conway": cal,
  "cal.codigo-del-ano-odd-11": calano,
};
