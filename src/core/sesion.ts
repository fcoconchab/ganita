// Lo respondido cuenta al instante: salir con la X, cerrar la app o que el teléfono la bote no pierde nada.
// Ver docs/ARQUITECTURA.md §8 (Salir a medias).
import { aggregateSkills } from "./daily";
import { reviewSkill } from "./ladder";
import { FACT_BY_ID } from "./facts";
import { goesBack } from "./medir";
import { routeKey } from "./route";
import type { Items } from "./session";
import { newItem, relearn, review } from "./srs";
import { OPEN_KEY, appendLog, dayKey, store, type KV, type LogEntry, type LogMode, type Progress } from "./storage";

/** Una respuesta, como la entrega el Drill. */
export interface AnswerLike {
  key: string;
  a: number;
  b: number;
  answer: number;
  ok: boolean;
  ms: number;
  skipped: boolean;
  retry: boolean;
  mode: LogMode;
  bonus?: boolean;
  route?: { lesson: string; ok: boolean; ms: number };
}

/** La ronda en curso: cómo estaban los ítems al empezar y todo lo respondido, incluida la respuesta de ahora. */
export interface Round {
  before: Items;
  results: AnswerLike[];
}

export const withDay = (days: string[], day: string) => (days.includes(day) ? days : [...days, day].slice(-400));

/**
 * Guarda una respuesta: registro de tiempos, repaso y (si es de una ronda) día y contador de respuestas.
 * - Hecho: su repaso se actualiza en cada intento.
 * - Técnica: se califica una vez por ronda con todos sus problemas. Cada respuesta rehace esa única calificación
 *   desde el estado que tenía al empezar, así que da lo mismo terminar o irse: siempre vale lo respondido y nunca dos veces.
 * No muta.
 */
export function recordAnswer(p: Progress, r: AnswerLike, at: number, targetMs: number, round?: Round): Progress {
  let log = appendLog(p.log, {
    at, key: r.key, a: r.a, b: r.b, ms: r.ms, ok: r.ok, mode: r.mode,
    ...(r.key.startsWith("f:") && !FACT_BY_ID[r.key]?.pow ? {} : { answer: r.answer }),
    ...(r.retry ? { retry: true } : {}), ...(r.skipped ? { skip: true } : {}),
  });
  // Elige la ruta: la elección va aparte, por la lección de la ruta correcta (cuenta para Máquina)
  if (r.route) log = appendLog(log, { at, key: routeKey(r.route.lesson), a: 0, b: 0, ms: r.route.ms, ok: r.route.ok, mode: "ruta" });

  const stats = round ? { ...p.stats, days: withDay(p.stats.days, dayKey(at)), answers: p.stats.answers + 1 } : p.stats;
  let items = p.items, lessons = p.lessons;
  if (r.key.startsWith("f:")) {
    const prev = p.items[r.key] ?? newItem(at);
    const attempt = { ok: r.ok, ms: r.ms, at };
    items = { ...p.items, [r.key]: r.retry ? relearn(prev, attempt) : review(prev, attempt, targetMs) };
  } else if (round && r.key.startsWith("s:") && !r.retry && !r.bonus) {
    const agg = aggregateSkills(round.results)[r.key];
    items = { ...p.items, [r.key]: reviewSkill(round.before[r.key] ?? newItem(at), { ok: agg.ok, ms: agg.ms, at }, targetMs) };
    // dada por sabida en la medición y fallada al confirmarla: vuelve a la ruta (su historial queda)
    const id = r.key.slice(2);
    if (goesBack(p.lessons[id], round.before, r.key, round.results)) {
      lessons = { ...p.lessons };
      delete lessons[id];
    }
  }
  return { ...p, log, stats, items, lessons };
}

/**
 * El puntaje de una ronda con entrada propia en el registro (Bajo presión, Conversación), al día con cada respuesta.
 * `prev` es el momento en que se guardó la vez anterior: esa entrada se reemplaza, así la ronda queda una sola vez
 * con lo que se alcanzó a jugar. El día cuenta desde la primera respuesta; la sesión, solo al terminar (`done`). No muta.
 */
export function putRound(p: Progress, e: LogEntry, prev: number | null, done: boolean): Progress {
  const log = prev === null ? p.log : p.log.filter((x) => !(x.at === prev && x.key === e.key));
  return {
    ...p,
    log: appendLog(log, e),
    stats: { ...p.stats, days: withDay(p.stats.days, dayKey(e.at)), sessions: p.stats.sessions + (done ? 1 : 0) },
  };
}

// ---------------------------------------------------------------- sesión a medias

export type SessionMark = "fast" | "ok" | "bad" | "skip";
const MARKS: SessionMark[] = ["fast", "ok", "bad", "skip"];

/**
 * El día ya cuenta para la racha, pero la sesión no está hecha.
 * Es solo para que Hoy diga dónde quedaste: vive en su propia clave, fuera del progreso, y si se pierde no pasa nada.
 */
export interface OpenSession {
  day: string;
  /** cómo salió cada pregunta de la sesión de hoy (sin reintentos); vacío si lo que quedó a medias fue otra práctica */
  marks: SessionMark[];
  /** preguntas de la sesión completa (0 si fue otra práctica) */
  total: number;
}

export const openToday = (o: OpenSession | null, now: number) => (o && o.day === dayKey(now) ? o : null);

/**
 * Cómo queda después de una respuesta. `dayDone`: hoy ya contaba como día antes de esta respuesta.
 * `daily`: la respuesta es de la sesión del día.
 */
export function nextOpen(o: OpenSession | null, today: string, dayDone: boolean, daily?: { marks: SessionMark[]; total: number }): OpenSession | null {
  if (daily) return daily.marks.length < daily.total ? { day: today, ...daily } : null;
  if (o?.day === today) return o;
  return dayDone ? null : { day: today, marks: [], total: 0 };
}

export function cleanOpen(x: unknown): OpenSession | null {
  if (!x || typeof x !== "object") return null;
  const { day, marks, total } = x as Record<string, unknown>;
  if (typeof day !== "string" || !Array.isArray(marks) || !marks.every((m) => MARKS.includes(m))) return null;
  if (typeof total !== "number" || !Number.isInteger(total) || total < marks.length) return null;
  return { day, marks, total };
}

export function loadOpen(kv: KV | null = store()): OpenSession | null {
  try {
    const txt = kv?.getItem(OPEN_KEY);
    return txt ? cleanOpen(JSON.parse(txt)) : null;
  } catch {
    return null;
  }
}

export function saveOpen(o: OpenSession | null, kv: KV | null = store()) {
  try {
    if (o) kv?.setItem(OPEN_KEY, JSON.stringify(o));
    else kv?.removeItem?.(OPEN_KEY);
  } catch {
    /* sin almacenamiento: Hoy simplemente no lo recuerda */
  }
}

// ---------------------------------------------------------------- reloj

/** Nuevo inicio del reloj al volver a la app: el tiempo que estuvo escondida no cuenta. */
export const resumeClock = (t0: number, hiddenAt: number, now: number) => t0 + Math.max(0, now - Math.max(t0, hiddenAt));
