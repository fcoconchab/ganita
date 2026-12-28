// Lo que ya sabes (hito Q): una medición corta de las técnicas que siguen en la ruta, para saltarse o acortar lo que ya sale.
// Lógica pura. Ver docs/ARQUITECTURA.md §6 (Lo que ya sabes).
// No cambia el formato guardado: el veredicto queda en el registro (clave dg:<lección>, modo "diagnostic") y una técnica
// dada por sabida es una lección con bestBoss 0 (el jefe aprobado de verdad siempre deja 5 o más).
import { skillKey } from "./daily";
import { FIX_DAYS, okDaysOf, reviewSkill } from "./ladder";
import { median } from "./mastery";
import type { Items } from "./session";
import { DAY, newItem } from "./srs";
import { appendLog, type LessonRecord, type LogEntry, type Progress } from "./storage";

/** Técnicas por medición: de 4 a 5 minutos. */
export const SITTING = 12;
/** Con menos que esto por medir no se ofrece. */
export const SITTING_MIN = 3;
/** Falladas seguidas en la primera vuelta que terminan la medición: de ahí en adelante es terreno nuevo. */
export const STOP_AFTER = 5;
/** Una técnica medida no se vuelve a ofrecer hasta que pasen estos días. */
export const REMEASURE_DAYS = 30;
/** Problemas mal en un mismo repaso que devuelven a la ruta una técnica dada por sabida. */
export const BACK_MISSES = 2;

/**
 * Lo que no se mide: se responde con botones (adivinar pesa demasiado), pregunta por un código o un método propio
 * (prueba del 9, código fonético) o no tiene una respuesta única (Entre dos cotas).
 */
export const NOT_MEASURED = ["divi", "compara", "filtro", "fon", "cal", "calano", "nueve", "once", "escondido", "magico", "cotas"];

/** sabida: sale de la ruta · corta: sale bien pero lento, lección corta · aprender: queda igual */
export type Verdict = "sabida" | "corta" | "aprender";

export interface Try {
  ok: boolean;
  ms: number;
}

export interface MedirLesson {
  id: string;
  targetMs: number;
}

/**
 * Con un error queda por aprender. Dos bien: bajo la meta, sabida; sobre el doble, corta; entre medio, una tercera decide
 * con la misma vara que Fluida en la escalera (mediana bajo 2× la meta). null: falta otra pregunta.
 */
export function verdictOf(tries: Try[], targetMs: number): Verdict | null {
  if (tries.some((t) => !t.ok)) return "aprender";
  if (tries.length < 2) return null;
  const med = median(tries.map((t) => t.ms));
  if (tries.length === 2) return med <= targetMs ? "sabida" : med > 2 * targetMs ? "corta" : null;
  return med <= 2 * targetMs ? "sabida" : "corta";
}

/** La primera vuelta se corta con STOP_AFTER falladas seguidas. */
export const shouldStop = (results: { ok: boolean }[]) =>
  results.length >= STOP_AFTER && results.slice(-STOP_AFTER).every((r) => !r.ok);

export const medirKey = (lessonId: string) => `dg:${lessonId}`;
/** Clave de cada pregunta de la medición. */
export const medirTryKey = (lessonId: string, problem: string) => `dg:${lessonId}:${problem}`;
/** La entrada resumen de una técnica medida, aquí o en Ponte al día (no es una respuesta suelta). */
export const isVerdictEntry = (e: Pick<LogEntry, "key">) => /^(dg|rm):[^:]+$/.test(e.key);

export interface Measured {
  verdict: Verdict;
  at: number;
}

/** El último veredicto de cada técnica medida. */
export function measuredOf(log: LogEntry[]): Record<string, Measured> {
  const out: Record<string, Measured> = {};
  for (const e of log) if (/^dg:[^:]+$/.test(e.key)) out[e.key.slice(3)] = { verdict: e.ok ? "sabida" : e.a === e.b ? "corta" : "aprender", at: e.at };
  return out;
}

/** Lo que falta por medir de una ruta, en su orden: nada aprendido, nada medido hace poco. */
export function toMeasure(p: Progress, route: readonly string[], now: number): string[] {
  const seen = measuredOf(p.log);
  return route.filter((id) => !p.lessons[id] && !NOT_MEASURED.includes(id) && !(seen[id] && now - seen[id].at < REMEASURE_DAYS * DAY));
}

/** Minutos de una medición: 1,6 preguntas por técnica, 4 s de leer y cambiar, y responder en torno a la meta (estimado, sin tiempos reales). */
export const sittingMinutes = (lessons: MedirLesson[]) =>
  Math.max(1, Math.round(lessons.reduce((t, l) => t + 1.6 * (1.3 * l.targetMs + 4000), 0) / 60_000));

/** Dada por sabida en una medición: el jefe no se ha jugado. */
export const isGiven = (r: LessonRecord | undefined) => !!r && r.bestBoss === 0;

/** Dadas por sabidas que todavía no se confirman (sin quedar Fijadas), de las primeras a las últimas en vencer. */
export const unconfirmed = (p: Progress): string[] =>
  Object.keys(p.lessons)
    .filter((id) => isGiven(p.lessons[id]) && okDaysOf(p.items[skillKey(id)]) < FIX_DAYS)
    .sort((a, b) => (p.items[skillKey(a)]?.due ?? 0) - (p.items[skillKey(b)]?.due ?? 0));

/** La lección va corta: midió bien pero lento y todavía no se aprende. */
export const isShort = (p: Progress, lessonId: string) =>
  !p.lessons[lessonId] && measuredOf(p.log)[lessonId]?.verdict === "corta";

/** Minutos de la lección corta: 10 problemas en vez de 22 (estimado). */
export const shortMinutes = (minutes: number) => Math.max(2, Math.round(minutes * 0.6));

/**
 * Guarda el veredicto de una técnica. Solo agrega: una lección ya aprendida no se toca.
 * Las sabidas entran al repaso de a 2 por día desde pasado mañana, para que no se junten ni atrasen lo que se está fijando. No muta.
 */
export function applyVerdict(p: Progress, lesson: MedirLesson, verdict: Verdict, tries: Try[], at: number): Progress {
  if (p.lessons[lesson.id]) return p;
  const ms = Math.round(median(tries.map((t) => t.ms)));
  const log = appendLog(p.log, { at, key: medirKey(lesson.id), a: tries.filter((t) => t.ok).length, b: tries.length, answer: tries.length, ms, ok: verdict === "sabida", mode: "diagnostic" });
  if (verdict !== "sabida") return { ...p, log };
  const waiting = unconfirmed(p).filter((id) => okDaysOf(p.items[skillKey(id)]) < 2).length;
  const key = skillKey(lesson.id);
  const item = reviewSkill(p.items[key] ?? newItem(at), { ok: true, ms, at }, lesson.targetMs);
  return {
    ...p, log,
    lessons: { ...p.lessons, [lesson.id]: { completedAt: at, bestBoss: 0 } },
    items: { ...p.items, [key]: { ...item, due: at + (2 + Math.floor(waiting / 2)) * DAY } },
  };
}

/**
 * ¿La técnica `key` vuelve a la ruta? Sí, si se dio por sabida, no alcanzó a quedar Fijada y en este repaso
 * falló BACK_MISSES problemas o más. `before`: cómo estaban los ítems al empezar la ronda.
 */
export function goesBack(record: LessonRecord | undefined, before: Items, key: string, results: { key: string; ok: boolean; retry?: boolean; bonus?: boolean }[]): boolean {
  if (!isGiven(record) || okDaysOf(before[key]) >= FIX_DAYS) return false;
  return results.filter((r) => r.key === key && !r.ok && !r.retry && !r.bonus).length >= BACK_MISSES;
}
