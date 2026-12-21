// De oído (hito 4·1): la app dice el problema y no lo muestra. Ronda de 10 con lo que ya sabes y Guarda de oído.
// Es práctica: claves propias (o:…, go:…) y modo "oido" en el registro; no mueve repasos ni la calibración.
import type { Fact } from "./facts";
import type { Display, Op, Problem, Tol } from "./generators";
import { median } from "./mastery";
import type { GuardaRound } from "./guarda";
import { intWords, numberWords, phraseOf, sayNumber } from "./palabras";
import type { LogEntry } from "./storage";

export const EAR_ROUND = 10;
/** Cuántas de las 10 son técnicas, si hay alguna aprendida (el resto, hechos del Arsenal). */
export const EAR_SKILLS = 5;

export const earKey = (base: string) => `o:${base}`;

export interface EarQuestion {
  key: string;
  a: number;
  b: number;
  op: Op;
  answer: number;
  display?: Display;
  comma?: boolean;
  tol?: Tol;
  approx?: number;
  steps: string[];
  stepsTitle: string;
  /** lo que dice la voz */
  phrase: string;
  /** lección de origen (null en un hecho) */
  lesson: string | null;
}

export interface EarDeps {
  /** hechos que puede tocar (los de los niveles abiertos del Arsenal) */
  facts: Fact[];
  /** lecciones aprendidas que se pueden decir */
  lessons: string[];
  generate: (lessonId: string, rand: () => number) => Problem;
  title: (lessonId: string) => string;
  /** pasos de respaldo de un hecho */
  factSteps: (f: Fact) => string[];
}

const shuffle = <T,>(xs: T[], rand: () => number) => {
  const c = [...xs];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};

/**
 * La ronda: hasta 5 técnicas aprendidas (nunca dos seguidas de la misma) y hechos para completar 10,
 * intercalados. Sin repetir un mismo problema.
 */
export function earRound(deps: EarDeps, rand: () => number): EarQuestion[] {
  const nSkills = deps.lessons.length ? Math.min(EAR_SKILLS, EAR_ROUND) : 0;
  const seen = new Set<string>();
  const skills: EarQuestion[] = [];
  let prev = "";
  for (let k = 0; skills.length < nSkills && k < 400; k++) {
    const pool = deps.lessons.length > 1 ? deps.lessons.filter((x) => x !== prev) : deps.lessons;
    const id = pool[Math.floor(rand() * pool.length)];
    const p = deps.generate(id, rand);
    const pid = `${id}:${p.a}:${p.b}:${p.answer}`;
    if (seen.has(pid)) continue;
    seen.add(pid);
    prev = id;
    skills.push({
      key: earKey(id), a: p.a, b: p.b, op: p.op, answer: p.answer,
      ...(p.display ? { display: p.display } : {}), ...(p.comma ? { comma: true } : {}), ...(p.tol ? { tol: p.tol } : {}), ...(p.approx !== undefined && p.approx !== p.answer ? { approx: p.approx } : {}),
      steps: p.steps, stepsTitle: deps.title(id), phrase: phraseOf(p), lesson: id,
    });
  }
  const facts: EarQuestion[] = shuffle(deps.facts, rand).slice(0, EAR_ROUND - skills.length).map((f) => {
    const flip = !f.pow && rand() < 0.5;
    const a = flip ? f.b : f.a, b = flip ? f.a : f.b;
    const op: Op = f.pow ? "^" : "×";
    return { key: earKey(f.id), a, b, op, answer: f.answer, steps: deps.factSteps(f), stepsTitle: "El camino", phrase: phraseOf({ a, b, op }), lesson: null };
  });
  // intercalar: técnicas repartidas entre los hechos
  const out: EarQuestion[] = [];
  const total = skills.length + facts.length;
  let si = 0, fi = 0;
  for (let k = 0; k < total; k++) {
    const wantSkill = si < skills.length && (fi >= facts.length || (k + 1) * skills.length / total > si);
    out.push(wantSkill ? skills[si++] : facts[fi++]);
  }
  return out;
}

/** Guarda de oído: la cifra, una pausa y la operación. "Cuatro mil trescientos ochenta. Más quince por ciento." */
export function guardaPhrase(r: GuardaRound): string {
  const num = sayNumber(r.n);
  const k = Number(r.opText.replace(/[^\d]/g, ""));
  const op = r.op === "pct" ? `más ${intWords(k)} por ciento`
    : r.op === "mul" ? `por ${intWords(k)}`
    : r.op === "div" ? `dividido por ${intWords(k)}`
    : `menos ${numberWords(k)}`;
  return `${num.charAt(0).toUpperCase()}${num.slice(1)}. ${op.charAt(0).toUpperCase()}${op.slice(1)}.`;
}

/**
 * De oído contra leyendo, en los hechos (lo único comparable): mediana de los aciertos de oído y de los
 * repasos escritos de los mismos hechos. null si hay menos de 5 de oído.
 */
export function earVsRead(log: LogEntry[]): { ear: number; read: number; n: number } | null {
  const ear = log.filter((e) => e.mode === "oido" && e.key.startsWith("o:f:") && e.ok).slice(-40);
  if (ear.length < 5) return null;
  const ids = new Set(ear.map((e) => e.key.slice(2)));
  const read = log.filter((e) => e.mode === "review" && ids.has(e.key) && e.ok && !e.retry).slice(-80);
  if (read.length < 5) return null;
  return { ear: median(ear.map((e) => e.ms)), read: median(read.map((e) => e.ms)), n: ear.length };
}

/** La última ronda de oído: aciertos de las últimas 10 respuestas de la ronda (no Guarda de oído). */
export function earRecent(log: LogEntry[]): { ok: number; played: number } {
  const last = log.filter((e) => e.mode === "oido" && e.key.startsWith("o:")).slice(-EAR_ROUND);
  return { ok: last.filter((e) => e.ok).length, played: last.length };
}
