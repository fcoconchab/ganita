// Ponte al día (hito V): volver a medir lo ya aprendido, para saber qué sigue firme y qué se olvidó después de una pausa.
// Lógica pura. Ver docs/ARQUITECTURA.md §6 (Ponte al día).
// Nunca quita una lección ni borra historial. No cambia el formato guardado: el veredicto queda en el registro
// (clave rm:<lección>, modo "diagnostic") y el repaso de la técnica se mueve como en cualquier sesión.
import { skillKey } from "./daily";
import { factsOfTier } from "./facts";
import { reviewSkill } from "./ladder";
import { isFading, median } from "./mastery";
import { NOT_MEASURED, SITTING, type MedirLesson, type Try } from "./medir";
import type { Items } from "./session";
import { DAY, isDue, newItem, type ItemState } from "./srs";
import { appendLog, dayKey, type LogEntry, type Progress } from "./storage";

/** Con menos técnicas que esto por medir no se ofrece. */
export const RECALL_MIN = 3;
/** Días sin responderla para que valga la pena volver a medir una técnica que todavía no vence. */
export const RECALL_REST_DAYS = 7;
/** Parte de las tablas del 2 al 9 "apagadas" desde la que conviene volver a medirlas. */
export const TABLES_FADING = 0.25;
/** Cuántas de las que no salieron vuelven por día. */
export const BACK_PER_DAY = 2;
/** Tope del intervalo de una técnica oxidada: después de volver, el repaso siguiente no se va lejos. */
export const RUSTY_INTERVAL = 3;

/** firme: sale bien y a tiempo · oxidada: un desliz o lenta · olvidada: no salió, conviene refrescarla */
export type Recall = "firme" | "oxidada" | "olvidada";

export interface RecallTry extends Try {
  skipped?: boolean;
}

/**
 * Dos preguntas por técnica, para distinguir un desliz de un olvido. "No sé" en la primera ya decide.
 * A tiempo es la vara de Fluida en la escalera: mediana bajo 2× la meta. null: falta la segunda.
 */
export function recallOf(tries: RecallTry[], targetMs: number): Recall | null {
  if (tries.length === 1 && tries[0].skipped) return "olvidada";
  if (tries.length < 2) return null;
  const good = tries.filter((t) => t.ok).length;
  if (good === 0) return "olvidada";
  return good === tries.length && median(tries.map((t) => t.ms)) <= 2 * targetMs ? "firme" : "oxidada";
}

export const recallKey = (lessonId: string) => `rm:${lessonId}`;
export const recallTryKey = (lessonId: string, problem: string) => `rm:${lessonId}:${problem}`;

export interface Recalled {
  verdict: Recall;
  at: number;
}

/** El último veredicto de cada técnica vuelta a medir. */
export function recalledOf(log: LogEntry[]): Record<string, Recalled> {
  const out: Record<string, Recalled> = {};
  for (const e of log) if (/^rm:[^:]+$/.test(e.key)) out[e.key.slice(3)] = { verdict: e.ok ? "firme" : e.a > 0 ? "oxidada" : "olvidada", at: e.at };
  return out;
}

const lastAt = (st: ItemState | undefined) => st?.history[st.history.length - 1]?.at ?? 0;

/**
 * Lo aprendido que vale la pena medir, de lo que lleva más tiempo sin responderse a lo más reciente:
 * lo vencido, y lo que no vence pero lleva RECALL_REST_DAYS sin verse. No repite lo medido hace menos de eso.
 */
export function toRecall(p: Progress, lessons: { id: string }[], now: number): string[] {
  const seen = recalledOf(p.log);
  const old = (at: number) => now - at >= RECALL_REST_DAYS * DAY;
  return lessons
    .map((l) => l.id)
    .filter((id) => {
      if (!p.lessons[id] || NOT_MEASURED.includes(id) || (seen[id] && !old(seen[id].at))) return false;
      const st = p.items[skillKey(id)];
      return !st || isDue(st, now) || old(lastAt(st));
    })
    .sort((a, b) => lastAt(p.items[skillKey(a)]) - lastAt(p.items[skillKey(b)]));
}

/** Cuánto se ha apagado una técnica: 0 recién vista, 1 desde los 30 días sin responderla. Solo para dibujarla. */
export const dimOf = (st: ItemState | undefined, now: number) => Math.min(1, Math.max(0, (now - lastAt(st)) / (30 * DAY)));

/** Minutos de una medición: 2 preguntas por técnica, 4 s de leer y cambiar, y responder en torno a la meta (estimado). */
export const recallMinutes = (lessons: MedirLesson[]) =>
  Math.max(1, Math.round(lessons.reduce((t, l) => t + 2 * (1.3 * l.targetMs + 4000), 0) / 60_000));

/** Tablas del 2 al 9 que se están olvidando: vencidas hace más de 2 días. */
export const tablesFading = (items: Items, now: number) => factsOfTier("A1").filter((f) => isFading(items[f.id], now)).length;

export interface CatchUp {
  /** tablas del 2 al 9 apagadas (0 si son pocas como para medirlas de nuevo) */
  tables: number;
  /** técnicas a medir ahora (vacío si no hay suficientes apagadas) */
  skills: string[];
}

/**
 * Lo que ofrece Hoy después de una pausa. null si estás al día: aparece solo cuando se apagaron
 * un cuarto de las tablas o RECALL_MIN técnicas, y se va sola al medir o al repasar.
 */
export function catchUp(p: Progress, lessons: { id: string }[], now: number): CatchUp | null {
  const tables = tablesFading(p.items, now);
  const ids = toRecall(p, lessons, now);
  const skills = ids.filter((id) => isFading(p.items[skillKey(id)], now)).length >= RECALL_MIN ? ids.slice(0, SITTING) : [];
  const t = tables >= factsOfTier("A1").length * TABLES_FADING ? tables : 0;
  return t || skills.length ? { tables: t, skills } : null;
}

/** Medidas que no salieron y todavía no se han vuelto a responder. `v`: solo las de ese veredicto. */
const waiting = (p: Progress, v?: Recall): string[] =>
  Object.entries(recalledOf(p.log))
    .filter(([id, r]) => r.verdict !== "firme" && (!v || r.verdict === v) && !!p.lessons[id])
    .filter(([id, r]) => !p.items[skillKey(id)]?.history.some((h) => h.ok && h.at > r.at))
    .sort(([, a], [, b]) => a.at - b.at)
    .map(([id]) => id);

/** Olvidadas por refrescar: se van al aprobar el jefe de nuevo o al salir bien en una sesión. */
export const toRefresh = (p: Progress): string[] => waiting(p, "olvidada");

/** Medianoche local del día `at` + d días. */
const dayStart = (at: number, d: number) => {
  const x = new Date(at);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate() + d).getTime();
};

/** Primer día, desde mañana, con menos de BACK_PER_DAY de las que no salieron. */
function freeDay(p: Progress, id: string, at: number): number {
  const load: Record<string, number> = {};
  for (const w of waiting(p)) {
    if (w === id) continue;
    const k = dayKey(p.items[skillKey(w)]?.due ?? 0);
    load[k] = (load[k] ?? 0) + 1;
  }
  let d = 1;
  while ((load[dayKey(dayStart(at, d))] ?? 0) >= BACK_PER_DAY) d++;
  return d;
}

/**
 * Guarda el veredicto. Una técnica que no está aprendida no cambia; una aprendida nunca deja de estarlo.
 * - Firme: si le tocaba repaso, cuenta como ese repaso; si no le tocaba, nada se mueve.
 * - Oxidada y olvidada: el intento queda en su historial (baja de peldaño) y vuelven de a BACK_PER_DAY por día desde mañana.
 * No muta.
 */
export function applyRecall(p: Progress, lesson: MedirLesson, verdict: Recall, tries: RecallTry[], at: number): Progress {
  if (!p.lessons[lesson.id]) return p;
  const key = skillKey(lesson.id);
  const st = p.items[key] ?? newItem(at);
  const good = tries.filter((t) => t.ok).length;
  const ms = Math.round(median(tries.map((t) => t.ms)));
  const log = appendLog(p.log, { at, key: recallKey(lesson.id), a: good, b: tries.length, answer: tries.length, ms, ok: verdict === "firme", mode: "diagnostic" });
  if (verdict === "firme") return isDue(st, at) ? { ...p, log, items: { ...p.items, [key]: reviewSkill(st, { ok: true, ms, at }, lesson.targetMs) } } : { ...p, log };
  const next = reviewSkill(st, { ok: good === tries.length, ms, at }, lesson.targetMs);
  return { ...p, log, items: { ...p.items, [key]: { ...next, interval: Math.min(next.interval, RUSTY_INTERVAL), due: dayStart(at, freeDay(p, lesson.id, at)) } } };
}

/**
 * Jefe aprobado de nuevo en una técnica olvidada: cuenta como un repaso bien, así deja la lista y vuelve mañana.
 * En cualquier otra ya aprendida, repetir la lección es práctica y no mueve nada. No muta.
 */
export function refreshed(p: Progress, lesson: MedirLesson, medianMs: number, at: number): Items {
  if (!toRefresh(p).includes(lesson.id)) return p.items;
  const key = skillKey(lesson.id);
  const ms = Number.isFinite(medianMs) ? medianMs : lesson.targetMs;
  const next = reviewSkill(p.items[key], { ok: true, ms, at }, lesson.targetMs);
  return { ...p.items, [key]: { ...next, interval: 1, due: at + DAY } };
}
