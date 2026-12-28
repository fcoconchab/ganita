// Repaso espaciado: variante simple de SM-2 calificada por tiempo de respuesta.
// Ver docs/ARQUITECTURA.md §5.

export type Grade = "again" | "hard" | "good" | "easy";

export interface Attempt {
  ok: boolean;
  ms: number;
  at: number; // epoch ms
}

export interface ItemState {
  interval: number; // días
  ease: number; // multiplicador
  due: number; // epoch ms
  reps: number; // aciertos seguidos
  lapses: number; // errores totales
  history: Attempt[]; // últimos intentos (máx. HISTORY_MAX)
}

export const DAY = 86_400_000;
export const HISTORY_MAX = 12;
export const EASE_MIN = 1.3;
export const EASE_MAX = 2.8;
export const EASE_START = 2.5;
/** Ningún repaso se va más lejos que esto: una vez por trimestre se comprueba que sigue ahí. */
export const INTERVAL_MAX = 90;

export const newItem = (now: number): ItemState => ({
  interval: 0,
  ease: EASE_START,
  due: now,
  reps: 0,
  lapses: 0,
  history: [],
});

/** Convierte un intento en calificación según el tiempo objetivo del ítem. */
export function gradeFor(ok: boolean, ms: number, targetMs: number): Grade {
  if (!ok) return "again";
  if (ms <= targetMs) return "easy";
  if (ms <= targetMs * 2) return "good";
  return "hard";
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/**
 * Reintento: la misma pregunta reaparece en la sesión después de un error,
 * cuando ya viste la respuesta. Sirve para fijar, no para medir:
 * - acierto → vuelve mañana (intervalo 1) y el próximo acierto ya salta a 3 o 4 días;
 * - error → sigue vencido, sin castigar de nuevo la facilidad;
 * - no entra al historial, así no infla el rango ni la mediana.
 */
export function relearn(state: ItemState, attempt: Attempt): ItemState {
  if (!attempt.ok) return { ...state, due: attempt.at };
  return { ...state, interval: 1, reps: Math.max(state.reps, 1), due: attempt.at + DAY };
}

/** Hasta medio día antes de vencer cuenta como repaso a tiempo: no todos los días se practica a la misma hora. */
const EARLY = DAY / 2;

/**
 * Aplica un intento y devuelve el nuevo estado (no muta).
 * Acertar antes de que venza solo prueba que se recuerda después de los días que pasaron de verdad: repetir algo
 * cinco veces en un día no lo manda a seis meses. El plazo crece según esos días, nunca más que con el repaso a tiempo.
 */
export function review(state: ItemState, attempt: Attempt, targetMs: number): ItemState {
  const g = gradeFor(attempt.ok, attempt.ms, targetMs);
  const history = [...state.history, attempt].slice(-HISTORY_MAX);
  let { interval, ease, reps, lapses } = state;

  switch (g) {
    case "again":
      interval = 0;
      reps = 0;
      lapses += 1;
      ease = clamp(ease - 0.2, EASE_MIN, EASE_MAX);
      break;
    case "hard":
      interval = Math.max(1, interval * 1.2);
      reps += 1;
      ease = clamp(ease - 0.15, EASE_MIN, EASE_MAX);
      break;
    case "good":
      interval = reps === 0 ? 1 : reps === 1 ? 3 : interval * ease;
      reps += 1;
      break;
    case "easy":
      interval = reps === 0 ? 2 : reps === 1 ? 4 : interval * ease * 1.3;
      reps += 1;
      ease = clamp(ease + 0.15, EASE_MIN, EASE_MAX);
      break;
  }

  if (g !== "again" && state.interval > 0 && state.due - attempt.at > EARLY && state.history.length) {
    const passed = Math.max(0, attempt.at - state.history[state.history.length - 1].at) / DAY;
    const earned = passed * (g === "hard" ? 1.2 : g === "good" ? state.ease : state.ease * 1.3);
    if (earned <= state.interval) ({ interval, ease, reps } = state); // no hay nada nuevo que probar
    else interval = Math.min(interval, earned);
  }
  interval = Math.min(INTERVAL_MAX, Math.round(interval * 10) / 10);
  // Un error se repite en la misma sesión: vence de inmediato.
  const due = g === "again" ? attempt.at : attempt.at + interval * DAY;
  return { interval, ease, due, reps, lapses, history };
}

/** Desde este intervalo (días) cuenta como Máquina. */
export const MACHINE_DAYS = 21;

/**
 * Corrige una vez los plazos que se inflaron por repetir seguido (antes del 28-12-2026, 5 aciertos en un día daban 193 días).
 * Rehace el plazo desde los intentos guardados, suponiéndolos todos rápidos, y si el que había es más del doble, adelanta el repaso.
 * El historial y el rango quedan iguales: el intervalo no baja del que pide Máquina.
 */
export function fairSpacing(st: ItemState): ItemState {
  const last = st.history[st.history.length - 1];
  if (!last?.ok || st.interval <= 7) return st;
  const fair = st.history.reduce((s, h) => review(s, h, Infinity), newItem(st.history[0].at)).interval;
  if (st.interval <= 2 * fair) return st;
  return { ...st, interval: Math.min(st.interval, Math.max(fair, MACHINE_DAYS)), due: Math.min(st.due, last.at + fair * DAY) };
}

export const isDue = (s: ItemState, now: number) => s.due <= now;

/** Días de atraso (positivo = vencido). */
export const overdueDays = (s: ItemState, now: number) => (now - s.due) / DAY;
