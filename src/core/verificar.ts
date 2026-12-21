// Generadores de Verificar (hito 6·2): descartar por tamaño y última cifra, prueba del 9, prueba del 11 y el dígito escondido.
// Solo importa tipos de generators.ts (que suma estos generadores a GENERATORS). Todo se prueba en tests/verificar.test.ts.
import { fmt } from "./facts";
import type { Generator, Problem } from "./generators";

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];

function shuffle<T>(xs: readonly T[], rand: () => number): T[] {
  const c = [...xs];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}

/** Las cifras de un número, de izquierda a derecha. */
export const digitsOf = (n: number) => String(n).split("").map(Number);
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

// ---------------------------------------------------------------- descartar alternativas

/** Una cifra: 387 → 400 · 42 → 40. */
export function oneFigure(n: number): number {
  const p = 10 ** (String(n).length - 1);
  return Math.round(n / p) * p;
}

/** Con esta distancia al resultado, una alternativa cae por tamaño (la estimación queda a 12% o menos). */
export const FAR = 0.35;

/** 387 × 42 y sus alternativas → qué cae por tamaño, qué cae por la última cifra y qué queda. */
export function filtroSteps(a: number, b: number, options: number[]): string[] {
  const c = a * b, est = oneFigure(a) * oneFigure(b);
  const bySize = options.filter((o) => Math.abs(o / c - 1) > FAR).sort((x, y) => x - y);
  const byEnd = options.filter((o) => !bySize.includes(o) && o % 10 !== c % 10);
  const u = a % 10, v = b % 10, uv = u * v;
  return [
    `${fmt(oneFigure(a))} × ${fmt(oneFigure(b))} = ${fmt(est)}`,
    `por tamaño, fuera ${bySize.map(fmt).join(" y ")}`,
    uv > 9 ? `${u} × ${v} = ${uv}: termina en ${uv % 10}` : `${u} × ${v} = ${uv}`,
    `por la última cifra, fuera ${byEnd.map(fmt).join(" y ")}`,
    `= ${fmt(c)}`,
  ];
}

/**
 * hard = false: dos alternativas están 10 veces más arriba o más abajo · hard = true: todas del mismo porte (la mitad más o
 * menos), así que hay que estimar de verdad. Siempre dos caen solo por tamaño y una solo por la última cifra.
 */
export const filtro: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.6;
  let a = 0, b = 0, c = 0;
  do {
    a = int(rand, 112, 989);
    b = int(rand, 12, 98);
    c = a * b;
  } while (c % 10 === 0 || a % 10 === 0 || b % 10 === 0 || a % 10 === 1 && b % 10 === 1 || Math.abs((oneFigure(a) * oneFigure(b)) / c - 1) > 0.12);
  const end = c % 10;
  const withEnd = (x: number) => Math.floor(x / 10) * 10 + end;
  const far = hard
    ? [withEnd(c * (0.55 + rand() * 0.07)), withEnd(c * (1.45 + rand() * 0.2))]
    : [withEnd(c / 10), withEnd(c * 10)];
  let e = end;
  while (e === end || e === 0) e = int(rand, 1, 9);
  const options = shuffle([c, ...far, c - end + e], rand);
  return {
    a, b, op: "→", answer: options.indexOf(c), keys: options.map(fmt), steps: filtroSteps(a, b, options),
    hint: [{ hl: `≈ ${fmt(oneFigure(a) * oneFigure(b))}` }, "·", `termina en ${end}`],
    display: { parts: [fmt(a), { op: "×" }, fmt(b)], ask: "Descarta sin hacer la cuenta" },
  };
};

// ---------------------------------------------------------------- prueba del 9

export const PASS = ["Pasa", "No pasa"] as const;

/** Lo que deja un número al dividir por 9: la suma de sus cifras, y un 9 vale 0. */
export const cast9 = (n: number) => n % 9;

/** "2 + 6 + 3 = 11 → 2": la suma de las cifras y lo que deja. */
export function sum9(xs: number[]): string {
  const s = sum(xs);
  return `${xs.join(" + ")}${xs.length > 1 ? ` = ${s}` : ""}${s > 8 ? ` → ${s % 9}` : ""}`;
}
/** El número y lo que deja. Desde 5 cifras se escribe solo el total, para que quepa en una línea del teléfono. */
export const line9 = (n: number) => (n < 1e4 ? `${fmt(n)}: ${sum9(digitsOf(n))}` : `${fmt(n)}: suman ${sum(digitsOf(n))}${sum(digitsOf(n)) > 8 ? ` → ${cast9(n)}` : ""}`);
/** "2 × 6 = 12 → 3" */
const mul9 = (x: number, y: number) => `${x} × ${y} = ${x * y}${x * y > 8 ? ` → ${(x * y) % 9}` : ""}`;

/** La prueba completa: a × b = claim, ¿pasa? */
export function nueveSteps(a: number, b: number, claim: number): string[] {
  const need = (a * b) % 9, got = cast9(claim);
  return [line9(a), line9(b), mul9(cast9(a), cast9(b)), line9(claim), need === got ? `${need} y ${got}: calza` : `${need} y ${got}: no calza`, `= ${need === got ? "pasa" : "no pasa"}`];
}

/** Lo que deja un número solo: "143.598: 1 + 4 + … = 30 → 3". */
const root9Steps = (n: number) => [`${sum9(digitsOf(n))}`, `= ${cast9(n)}`];

/** Una cifra mal copiada o una llevada perdida: la prueba del 9 y la del 11 siempre la ven. */
function wrongDigit(c: number, rand: () => number): number {
  const d = digitsOf(c);
  const k = int(rand, 0, d.length - 1);
  let x = d[k];
  while (x === d[k] || (k === 0 && x === 0) || Math.abs(x - d[k]) === 9) x = Math.min(9, Math.max(0, d[k] + pick(rand, [-3, -2, -1, 1, 2, 3])));
  d[k] = x;
  return Number(d.join(""));
}

/** Dos cifras vecinas distintas cambiadas de lugar (sin dejar un cero adelante). null si no hay. */
export function swapped(c: number, rand: () => number): number | null {
  const d = digitsOf(c);
  const ks = d.slice(1).map((_, k) => k).filter((k) => d[k] !== d[k + 1] && !(k === 0 && d[1] === 0));
  if (!ks.length) return null;
  const k = pick(rand, ks);
  [d[k], d[k + 1]] = [d[k + 1], d[k]];
  return Number(d.join(""));
}

const verdict = (a: number, b: number, claim: number, steps: string[], hint: Problem["hint"], pass: boolean): Problem => ({
  a, b, op: "→", answer: pass ? 0 : 1, keys: [...PASS], steps, hint,
  display: { parts: [fmt(a), { op: "×" }, fmt(b), { br: true }, { op: "=" }, fmt(claim)], ask: "¿Pasa la prueba?" },
});

/** hard = false: qué deja un número de 4 a 6 cifras · hard = true: revisar una multiplicación (la mitad está mala). */
export const nueve: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.65;
  if (!hard) {
    const n = int(rand, 1012, rand() < 0.5 ? 9987 : 987654);
    return { a: n, b: 9, op: "→", answer: cast9(n), steps: root9Steps(n), hint: ["suma las cifras;", { hl: "9 vale 0" }], display: { parts: [fmt(n)], ask: "¿Qué deja en la prueba del 9?" } };
  }
  const a = int(rand, 112, 987), b = rand() < 0.5 ? int(rand, 12, 98) : int(rand, 112, 987);
  const c = a * b, ok = rand() < 0.5, claim = ok ? c : wrongDigit(c, rand);
  return verdict(a, b, claim, nueveSteps(a, b, claim), ["los factores dejan", { hl: `${cast9(a)} y ${cast9(b)}` }], ok);
};

// ---------------------------------------------------------------- prueba del 11

export const cast11 = (n: number) => n % 11;

/** La suma alternada desde la derecha: 1.596 → 6 − 9 + 5 − 1 = 1. */
export const alternate = (n: number) => digitsOf(n).reverse().reduce((s, x, k) => (k % 2 ? s - x : s + x), 0);

/** "6 − 9 + 5 − 1 = 1" · "2 − 4 = −2 → 9" */
export function sum11(n: number): string {
  const d = digitsOf(n).reverse(), s = alternate(n);
  const expr = d.map((x, k) => (k ? `${k % 2 ? "−" : "+"} ${x}` : `${x}`)).join(" ");
  const eq = d.length > 1 ? ` = ${s < 0 ? `−${-s}` : s}` : "";
  return `${expr}${eq}${s < 0 || s > 10 ? ` → ${cast11(n)}` : ""}`;
}
export const line11 = (n: number) => `${fmt(n)}: ${sum11(n)}`;
const mul11 = (x: number, y: number) => `${x} × ${y} = ${x * y}${x * y > 10 ? ` → ${(x * y) % 11}` : ""}`;

export function onceSteps(a: number, b: number, claim: number): string[] {
  const need = (a * b) % 11, got = cast11(claim);
  return [line11(a), line11(b), mul11(cast11(a), cast11(b)), line11(claim), need === got ? `${need} y ${got}: calza` : `${need} y ${got}: no calza`, `= ${need === got ? "pasa" : "no pasa"}`];
}

/** hard = false: qué deja un número de 3 a 5 cifras · hard = true: revisar una multiplicación; los errores son sobre todo cifras cambiadas de lugar. */
export const once: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.65;
  if (!hard) {
    const n = int(rand, 112, pick(rand, [987, 9876, 98765]));
    return { a: n, b: 11, op: "→", answer: cast11(n), steps: [sum11(n), `= ${cast11(n)}`], hint: ["desde la derecha:", { hl: "suma, resta, suma" }], display: { parts: [fmt(n)], ask: "¿Qué deja en la prueba del 11?" } };
  }
  const a = rand() < 0.5 ? int(rand, 12, 98) : int(rand, 112, 987), b = int(rand, 12, 98);
  const c = a * b, ok = rand() < 0.5;
  const claim = ok ? c : (rand() < 0.7 ? swapped(c, rand) : null) ?? wrongDigit(c, rand);
  return verdict(a, b, claim, onceSteps(a, b, claim), ["los factores dejan", { hl: `${cast11(a)} y ${cast11(b)}` }], ok);
};

// ---------------------------------------------------------------- el dígito escondido

/** 143.598 con la cifra `k` (desde la izquierda) escondida: "14?.598". */
export function withHole(n: number, k: number): string {
  let seen = -1;
  return fmt(n).replace(/\d/g, (d) => (++seen === k ? "?" : d));
}

/** El dígito que falta: lo que dejan los factores menos lo que dejan las cifras a la vista; si no falta nada, es un 9. */
export function missing(need: number, seen: number): number {
  return ((need - seen + 9) % 9) || 9;
}

export function escondidoSteps(a: number, b: number, k: number): string[] {
  const c = a * b, need = c % 9;
  const vis = digitsOf(c).filter((_, i) => i !== k), got = sum(vis) % 9;
  const x = missing(need, got);
  return [
    line9(a), line9(b), mul9(cast9(a), cast9(b)), `se ven ${sum9(vis)}`,
    need > got ? `de ${got} a ${need} faltan ${x}` : need < got ? `te pasaste: ${need} + 9 − ${got} = ${x}` : "no falta nada: es un 9",
    `= ${x}`,
  ];
}

/** Las cifras que se pueden esconder: todas menos el 0 (0 y 9 dejan lo mismo). */
export const hideable = (n: number) => digitsOf(n).map((d, k) => (d ? k : -1)).filter((k) => k >= 0);

export function hiddenProblem(a: number, b: number, k: number): Problem {
  const c = a * b;
  return {
    a, b, op: "→", answer: digitsOf(c)[k], steps: escondidoSteps(a, b, k), hint: ["los factores dejan", { hl: String(c % 9) }],
    display: { parts: [fmt(a), { op: "×" }, fmt(b), { br: true }, { op: "=" }, withHole(c, k)], ask: "¿Qué dígito falta?" },
  };
}

/** hard = false: 2 cifras × 2 cifras · hard = true: 3 × 3, como en el show. */
export const escondido: Generator = (rand, opts = {}) => {
  const hard = opts.hard ?? rand() < 0.7;
  const a = hard ? int(rand, 112, 987) : int(rand, 23, 98), b = hard ? int(rand, 112, 987) : int(rand, 23, 98);
  return hiddenProblem(a, b, pick(rand, hideable(a * b)));
};

/** Los factores del show: de 3 cifras cada uno. */
export const validFactor = (n: number) => Number.isInteger(n) && n >= 100 && n <= 999;
/** Dos factores al azar para el espectador que no quiere elegir (sin terminar en 0). */
export function randomFactors(rand: () => number): [number, number] {
  const f = () => { let n = 0; while (n % 10 === 0) n = int(rand, 112, 987); return n; };
  return [f(), f()];
}

export const VERIFICAR_GENERATORS: Record<string, Generator> = {
  "pru.descartar-alternativas": filtro,
  "ver.prueba-del-9": nueve,
  "ver.prueba-del-11": once,
  "ver.adivinar-el-digito-escondido": escondido,
};

/** No entran a De oído ni a Bajo presión: se responden con botones o el enunciado hay que verlo. */
export const VERIFICAR_LESSONS = ["filtro", "nueve", "once", "escondido"];
