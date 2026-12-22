// Bajo presión (hito 4·1): cada pregunta tiene una barra que se vacía y hay 3 vidas.
// La barra parte en 2× la meta, se acorta 7% con cada acierto y se alarga 10% con cada vida perdida.
// Es práctica: claves pr:… y modo "presion" en el registro; no mueve repasos ni la calibración.
import type { Fact } from "./facts";
import type { Display, Op, Problem, Tol } from "./generators";
import type { LogEntry } from "./storage";

export const PRESSURE_LIVES = 3;
/** la primera barra dura 2× la meta */
export const START_FACTOR = 2;
/** cada acierto la acorta 7% */
export const SHRINK = 0.93;
/** cada vida perdida la alarga 10% */
export const RELIEF = 1.1;
/** nunca baja de 0,7× la meta ni sube de 2,5× */
export const FLOOR = 0.7;
export const CEIL = 2.5;
/** preguntas recientes que no se repiten */
const RECENT = 6;

export type PressureSet = "tablas" | "todo";

export const PRESSURE_SETS: { id: PressureSet; title: string; body: string }[] = [
  { id: "tablas", title: "Tablas", body: "Los hechos de tus niveles abiertos del Arsenal" },
  { id: "todo", title: "Todo lo aprendido", body: "Hechos y técnicas aprendidas, mezclados" },
];

/** La ronda entera (a = puntaje) y cada pregunta. */
export const pressureKey = (set: PressureSet) => `pr:${set}`;
export const pressureItemKey = (base: string) => `pr:${base}`;

/** La barra siguiente, como múltiplo de la meta. */
export const nextFactor = (f: number, ok: boolean) =>
  ok ? Math.max(FLOOR, f * SHRINK) : Math.min(CEIL, f * RELIEF);

/** Lo que dura la barra de una pregunta. */
export const limitMs = (goalMs: number, f: number) => Math.round(goalMs * f);

export interface PressureItem {
  key: string;
  a: number;
  b: number;
  op: Op;
  answer: number;
  display?: Display;
  comma?: boolean;
  tol?: Tol;
  steps: string[];
  goalMs: number;
}

export interface PressureDeps {
  set: PressureSet;
  facts: Fact[];
  /** meta de un hecho (la de su nivel) */
  factGoal: (f: Fact) => number;
  lessons: string[];
  generate: (lessonId: string, rand: () => number) => Problem;
  lessonGoal: (lessonId: string) => number;
  factSteps: (f: Fact) => string[];
}

/** ¿Se puede jugar este conjunto? Tablas con algún hecho; Todo, además, con alguna técnica aprendida. */
export const pressureReady = (set: PressureSet, facts: number, lessons: number) =>
  set === "tablas" ? facts > 0 : facts > 0 && lessons > 0;

/**
 * Elige la pregunta siguiente sin repetir ninguna de las últimas 6.
 * En "todo", mitad hechos y mitad técnicas (nunca dos seguidas de la misma técnica).
 */
export function pickPressure(deps: PressureDeps, rand: () => number, recent: string[]): PressureItem {
  const useSkill = deps.set === "todo" && deps.lessons.length > 0 && rand() < 0.5;
  const last = recent.slice(-RECENT);
  if (useSkill) {
    const prevLesson = last.length ? last[last.length - 1].split(":")[1] : "";
    const pool = deps.lessons.length > 1 ? deps.lessons.filter((l) => l !== prevLesson) : deps.lessons;
    for (let k = 0; k < 40; k++) {
      const id = pool[Math.floor(rand() * pool.length)];
      const p = deps.generate(id, rand);
      const key = pressureItemKey(`${id}:${p.a}:${p.b}`);
      if (last.includes(key) && k < 39) continue;
      return {
        key, a: p.a, b: p.b, op: p.op, answer: p.answer, steps: p.steps, goalMs: deps.lessonGoal(id),
        ...(p.display ? { display: p.display } : {}), ...(p.comma ? { comma: true } : {}), ...(p.tol ? { tol: p.tol } : {}),
      };
    }
  }
  const fresh = deps.facts.filter((f) => !last.includes(pressureItemKey(f.id)));
  const pool = fresh.length ? fresh : deps.facts;
  const f = pool[Math.floor(rand() * pool.length)];
  const flip = !f.pow && rand() < 0.5;
  return {
    key: pressureItemKey(f.id), a: flip ? f.b : f.a, b: flip ? f.a : f.b, op: f.pow ? "^" : "×",
    answer: f.answer, steps: deps.factSteps(f), goalMs: deps.factGoal(f),
  };
}

/** Una pregunta que se vio y quedó en pausa: vuelve después de `wait` preguntas más. */
export interface Held {
  item: PressureItem;
  wait: number;
}
/** Con 2 entremedio, la pausa no regala tiempo para pensarla ni sirve para esquivarla. */
export const HOLD_FOR = 2;

/** La pregunta siguiente: una que quedó en pausa, si ya le toca, o una nueva. No muta. */
export function nextPressure(deps: PressureDeps, rand: () => number, recent: string[], held: Held[]): { item: PressureItem; held: Held[] } {
  const k = held.findIndex((h) => h.wait <= 0);
  if (k >= 0) return { item: held[k].item, held: held.filter((_, j) => j !== k) };
  return { item: pickPressure(deps, rand, recent), held: held.map((h) => ({ ...h, wait: h.wait - 1 })) };
}

/** Récord de un conjunto (mejor puntaje), o null si nunca se acertó nada. */
export function pressureBest(log: LogEntry[], set: PressureSet): number | null {
  const rounds = log.filter((e) => e.mode === "presion" && e.key === pressureKey(set));
  return Math.max(0, ...rounds.map((e) => e.a)) || null;
}

/** El último puntaje de un conjunto. */
export function pressureLast(log: LogEntry[], set: PressureSet): number | null {
  const rounds = log.filter((e) => e.mode === "presion" && e.key === pressureKey(set));
  return rounds.length ? rounds[rounds.length - 1].a : null;
}

/** El estado de la ronda después de una respuesta: puntaje, vidas, barra y racha. */
export interface PressureState {
  score: number;
  lives: number;
  factor: number;
  streak: number;
  bestStreak: number;
}

export const pressureStart = (): PressureState => ({ score: 0, lives: PRESSURE_LIVES, factor: START_FACTOR, streak: 0, bestStreak: 0 });

export function pressureStep(s: PressureState, ok: boolean): PressureState {
  const streak = ok ? s.streak + 1 : 0;
  return {
    score: s.score + (ok ? 1 : 0),
    lives: s.lives - (ok ? 0 : 1),
    factor: nextFactor(s.factor, ok),
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
  };
}

/** "0,9×" para mostrar el ritmo final contra la meta. */
export const factorText = (f: number) => `${(Math.round(f * 10) / 10).toFixed(1).replace(".", ",")}×`;
