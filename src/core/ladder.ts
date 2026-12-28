// Escalera del dominio de una técnica (hito D). Ver docs/ARQUITECTURA.md §6.
// Se calcula del historial de repaso de la habilidad: no guarda nada nuevo.
import { isFading, median } from "./mastery";
import { DAY, review, type Attempt, type ItemState } from "./srs";
import { skillKey } from "./daily";
import { caseOkFor } from "./casos";
import { routeOkFor } from "./route";
import { routeOrder } from "./ruta";
import { tierProgress } from "./session";
import { dayKey, type Progress } from "./storage";

export type Stage = "nueva" | "aprendida" | "fijada" | "fluida" | "automatica" | "maquina";

export const STAGES: Stage[] = ["nueva", "aprendida", "fijada", "fluida", "automatica", "maquina"];

export const STAGE_LABEL: Record<Stage, string> = {
  nueva: "Por aprender",
  aprendida: "Aprendida",
  fijada: "Fijada",
  fluida: "Fluida",
  automatica: "Automática",
  maquina: "Máquina",
};

/** Lo que pide cada peldaño, en una línea (la ficha de técnica). */
export const STAGE_RULE: Record<Exclude<Stage, "nueva">, string> = {
  aprendida: "Jefe aprobado",
  fijada: "Bien en 3 días distintos, contando el del jefe",
  fluida: "Mediana de los últimos 3 repasos bajo 2× la meta, sin errores",
  automatica: "Mediana bajo la meta en los repasos mezclados de Hoy",
  maquina: "Automática, con repaso cada 21 días o más, su ruta elegida bien 3 veces seguidas y, si la técnica sale en un mini caso, uno aprobado",
};

/** Días distintos con un repaso bien para quedar Fijada. */
export const FIX_DAYS = 3;
/** Mientras se fija, el repaso vuelve a 1 día y después a 3, aunque la respuesta haya sido rápida. */
export const FIX_INTERVALS = [1, 3];
/** Intervalo (días) desde el que una técnica Automática cuenta como Máquina. */
export const MACHINE_INTERVAL = 21;

/**
 * Repaso de una técnica. Igual que el de un hecho, salvo que hasta quedar Fijada el intervalo tiene tope:
 * sin él, responder rápido la mandaba a 2 y 4 días, se fijaba más tarde y atrasaba lo nuevo.
 */
export function reviewSkill(state: ItemState, attempt: Attempt, targetMs: number): ItemState {
  const next = review(state, attempt, targetMs);
  const okDays = okDaysOf(next);
  if (!attempt.ok || okDays >= FIX_DAYS) return next;
  const interval = Math.min(next.interval, FIX_INTERVALS[Math.max(0, okDays - 1)]);
  return { ...next, interval, due: attempt.at + interval * DAY };
}

export interface LadderState {
  stage: Stage;
  /** 0 a 5: cuántos segmentos del anillo se pintan */
  level: number;
  /** días distintos con un repaso bien (para Fijada) */
  okDays: number;
  /** mediana de los últimos 3 intentos (NaN sin historial) */
  medianMs: number;
  /** vencida hace más de 2 días: se muestra apagada */
  fading: boolean;
  /** lo que falta para el peldaño siguiente, en una frase; null en Máquina */
  next: string | null;
}

const sec = (ms: number) => (ms / 1000).toFixed(1).replace(".", ",");

/** Días locales distintos con al menos un intento bien. */
export const okDaysOf = (st: ItemState | undefined) =>
  new Set((st?.history ?? []).filter((a) => a.ok).map((a) => dayKey(a.at))).size;

/**
 * Peldaño de una técnica.
 * - Fijada queda ganada aunque después haya un error (el error se ve en Fluida y Automática).
 * - Fluida, Automática y Máquina miran los últimos 3 intentos: un error baja a Fijada hasta recuperarse.
 */
export function ladderOf(learned: boolean, st: ItemState | undefined, targetMs: number, now: number, caseOk?: boolean, routeOk?: boolean): LadderState {
  const hist = st?.history ?? [];
  const last = hist.slice(-3);
  const med = median(last.map((a) => a.ms));
  const okDays = okDaysOf(st);
  const fading = learned && isFading(st, now);
  const base = { okDays, medianMs: med, fading };

  if (!learned) return { ...base, stage: "nueva", level: 0, next: "Aprobar el jefe de la lección" };
  if (okDays < FIX_DAYS) {
    const left = FIX_DAYS - okDays;
    return { ...base, stage: "aprendida", level: 1, next: `Repasarla bien ${left === 1 ? "1 día más" : `${left} días más`}` };
  }
  const clean = last.length >= 3 && last.every((a) => a.ok);
  if (!clean || med > 2 * targetMs) {
    const why = !clean ? "3 repasos seguidos sin error" : `bajar la mediana de ${sec(med)} s a ${sec(2 * targetMs)} s`;
    return { ...base, stage: "fijada", level: 2, next: `Para Fluida: ${why}` };
  }
  if (med > targetMs) {
    return { ...base, stage: "fluida", level: 3, next: `Para Automática: bajar la mediana de ${sec(med)} s a ${sec(targetMs)} s` };
  }
  if ((st?.interval ?? 0) < MACHINE_INTERVAL) {
    const days = Math.max(1, Math.ceil(MACHINE_INTERVAL - (st?.interval ?? 0)));
    return { ...base, stage: "automatica", level: 4, next: `Para Máquina: seguir así hasta que el repaso quede cada ${MACHINE_INTERVAL} días (faltan unos ${days})` };
  }
  // desde el 3b·2: si la técnica entra a Elige la ruta, Máquina pide elegirla bien 3 veces seguidas
  if (routeOk === false) {
    return { ...base, stage: "automatica", level: 4, next: "Para Máquina: elegir bien su ruta 3 veces seguidas en Elige la ruta" };
  }
  // desde el 3b·1: si la técnica sale en un mini caso, Máquina pide además haber aprobado uno
  if (caseOk === false) {
    return { ...base, stage: "automatica", level: 4, next: "Para Máquina: aprobar un mini caso que la use" };
  }
  return { ...base, stage: "maquina", level: 5, next: null };
}

export const atLeastStage = (s: Stage, min: Stage) => STAGES.indexOf(s) >= STAGES.indexOf(min);

/** Días hasta el próximo repaso (0 = toca hoy o ya venció). */
export const daysUntilDue = (st: ItemState | undefined, now: number) =>
  !st ? 0 : Math.max(0, Math.ceil((st.due - now) / DAY));

// ---------------------------------------------------------------- lo nuevo, hasta dos a la vez

/** Cuántas técnicas se pueden estar fijando a la vez antes de que Hoy espere (elegido por Francisco el 23-12; antes, 1). */
export const FIX_AT_ONCE = 2;

export interface PacingLesson {
  id: string;
  targetMs: number;
}

export interface Pacing<L> {
  /** la próxima técnica por aprender, en el orden de la ruta (null si no queda ninguna) */
  next: L | null;
  /** aprendidas que todavía no están Fijadas, en el orden de la ruta */
  fixing: L[];
  /** true si Hoy recomienda empezar la nueva ya */
  ready: boolean;
}

/**
 * Hoy sugiere una técnica nueva mientras haya menos de FIX_AT_ONCE fijándose.
 * Aprender no se bloquea nunca: esto es una recomendación.
 */
export function pacing<L extends PacingLesson>(
  lessons: L[],
  learned: (id: string) => boolean,
  item: (id: string) => ItemState | undefined,
  now: number,
  /** dadas por sabidas en la medición: se confirman en las sesiones sin ocupar un lugar */
  given: (id: string) => boolean = () => false,
): Pacing<L> {
  const next = lessons.find((l) => !learned(l.id)) ?? null;
  const fixing = lessons.filter((l) => learned(l.id) && !given(l.id) && ladderOf(true, item(l.id), l.targetMs, now).stage === "aprendida");
  return { next, fixing, ready: fixing.length < FIX_AT_ONCE };
}

/** Peldaño de una lección según el progreso guardado. */
export const lessonLadder = (p: Progress, l: PacingLesson, now: number) =>
  ladderOf(!!p.lessons[l.id], p.items[skillKey(l.id)], l.targetMs, now, caseOkFor(p.log, l.id), routeOkFor(p.log, l.id));

/** Lecciones que usan las tablas del 2 al 9 en cada paso: con menos de la mitad consolidada, no se sugieren primero. */
export const NEEDS_TABLES = ["a2"];
export const TABLES_SHARE = 0.5;

/**
 * Ritmo de lo nuevo según el progreso guardado, en el orden de la ruta elegida (`route`) y, detrás, el de `lessons`.
 * Si las tablas del 2 al 9 todavía están verdes, las lecciones que se apoyan en ellas esperan su turno
 * detrás de las demás (no se bloquean: en Aprender siguen en su lugar).
 */
export const lessonPacing = <L extends PacingLesson>(p: Progress, lessons: L[], now: number, route: readonly string[] | null = null) => {
  const all = routeOrder(lessons, route);
  const wait = tierProgress(p.items, "A1").share < TABLES_SHARE;
  const order = wait ? [...all.filter((l) => !NEEDS_TABLES.includes(l.id)), ...all.filter((l) => NEEDS_TABLES.includes(l.id))] : all;
  return pacing(order, (id) => !!p.lessons[id], (id) => p.items[skillKey(id)], now, (id) => p.lessons[id]?.bestBoss === 0);
};

/**
 * Pizarra que se borra (hito M): los parciales se apagan según el peldaño.
 * Aprendida = a la vista · Fijada = se borran · Fluida = no se escriben · Automática o más = solo el total (null).
 */
export function pizarraLevel(stage: Stage): 1 | 2 | 3 | null {
  if (stage === "nueva" || stage === "aprendida") return 1;
  if (stage === "fijada") return 2;
  if (stage === "fluida") return 3;
  return null;
}
