// Guarda y calcula (hito M): un número aparece 2 s, se esconde y operas con él.
// El nivel (cifras del número) sale del registro: sin cambio de formato del progreso.
import { fmt } from "./facts";
import type { LogEntry } from "./storage";

export const GUARDA_MIN = 3;
export const GUARDA_MAX = 7;
export const GUARDA_ROUNDS = 10;
export const GUARDA_PASS = 7;
export const GUARDA_PEEK_MS = 2000;

/** `ear`: Guarda de oído (hito 4·1), con nivel propio: la cifra se dice y no se ve. */
export const guardaKey = (digits: number, ear = false) => `${ear ? "go" : "g"}:${digits}`;

/** Las últimas `GUARDA_ROUNDS` respuestas de un nivel. */
const lastRounds = (log: LogEntry[], d: number, ear = false) =>
  log.filter((e) => e.mode === (ear ? "oido" : "guarda") && e.key === guardaKey(d, ear)).slice(-GUARDA_ROUNDS);

/** Nivel actual: se sube cuando las últimas 10 respuestas del nivel tienen 7 o más bien. */
export function guardaLevel(log: LogEntry[], ear = false): number {
  let d = GUARDA_MIN;
  while (d < GUARDA_MAX) {
    const last = lastRounds(log, d, ear);
    if (last.length < GUARDA_ROUNDS || last.filter((e) => e.ok).length < GUARDA_PASS) break;
    d++;
  }
  return d;
}

/** Cómo le fue en el nivel actual (últimas 10). */
export function guardaRecent(log: LogEntry[], ear = false) {
  const d = guardaLevel(log, ear);
  const last = lastRounds(log, d, ear);
  return { digits: d, played: last.length, ok: last.filter((e) => e.ok).length };
}

export type GuardaOp = "pct" | "mul" | "div" | "sub";

export interface GuardaRound {
  n: number;
  digits: number;
  op: GuardaOp;
  /** lo que se muestra después de esconder el número: "+ 15%", "× 6", "÷ 4", "− 250" */
  opText: string;
  answer: number;
  steps: string[];
}

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];

/** Un número de `d` cifras que cumple `ok` (sin dos ceros al final, para que haya algo que guardar). */
function numberOf(rand: () => number, d: number, ok: (n: number) => boolean) {
  for (let i = 0; i < 500; i++) {
    const n = int(rand, 10 ** (d - 1), 10 ** d - 1);
    if (n % 100 !== 0 && ok(n)) return n;
  }
  return 10 ** (d - 1) + 20;
}

export function guardaRound(rand: () => number, digits: number): GuardaRound {
  const op = pick(rand, ["pct", "mul", "div", "sub"] as const);
  if (op === "pct") {
    const p = pick(rand, [10, 15, 20]);
    const n = numberOf(rand, digits, (k) => k % 20 === 0);
    const x = (n * p) / 100;
    return {
      n, digits, op, opText: `+ ${p}%`, answer: n + x,
      steps: [`guardaste ${fmt(n)}`, `${p}% de ${fmt(n)} = ${fmt(x)}`, `${fmt(n)} + ${fmt(x)}`, `= ${fmt(n + x)}`],
    };
  }
  if (op === "mul") {
    const k = int(rand, 2, 9);
    const n = numberOf(rand, digits, () => true);
    return { n, digits, op, opText: `× ${k}`, answer: n * k, steps: [`guardaste ${fmt(n)}`, `${fmt(n)} × ${k}`, `= ${fmt(n * k)}`] };
  }
  if (op === "div") {
    const k = pick(rand, [2, 4, 5]);
    const n = numberOf(rand, digits, (x) => x % k === 0);
    return { n, digits, op, opText: `÷ ${k}`, answer: n / k, steps: [`guardaste ${fmt(n)}`, `${fmt(n)} ÷ ${k}`, `= ${fmt(n / k)}`] };
  }
  const r = pick(rand, [1, 2, 5, 25]) * 10 ** Math.max(0, digits - 3);
  const n = numberOf(rand, digits, (x) => x - r >= 10 ** (digits - 1) / 2);
  return { n, digits, op, opText: `− ${fmt(r)}`, answer: n - r, steps: [`guardaste ${fmt(n)}`, `${fmt(n)} − ${fmt(r)}`, `= ${fmt(n - r)}`] };
}

/** El número escondido: las cifras como puntos, con los puntos de miles (4.380 → •.•••). */
export const masked = (n: number) => fmt(n).replace(/\d/g, "•");
