// Shows: hazañas para hacer ante otra persona. Ver docs/ARQUITECTURA.md §2 (pilar Shows).
// Cada show tiene su lección (cómo se hace), un ensayo cronometrado y el modo público.
import type { TierId } from "./facts";
import { rng } from "./session";
import type { LogEntry } from "./storage";

/** Shows de raíces (con potencias del Arsenal). */
export type RootShowId = "cubica" | "quinta";
export type ShowId = RootShowId | "fecha" | "escondido" | "magico";

export interface Show {
  id: RootShowId;
  lessonId: string;
  techniqueId: string;
  /** exponente: 3 (cubo) o 5 (quinta) */
  power: 3 | 5;
  /** nivel del Arsenal con las potencias que el show necesita */
  tier: TierId;
  title: string;
  /** qué ve el público, en una frase */
  pitch: string;
  /** botón del espectador */
  verb: string;
  /** cómo se nombra el resultado al espectador */
  result: string;
}

export const SHOWS: Show[] = [
  {
    id: "cubica", lessonId: "cubica", techniqueId: "rai.raiz-cubica-de-un-cubo-perfecto", power: 3, tier: "P3",
    title: "Raíz cúbica",
    pitch: "Alguien eleva al cubo un número de 2 cifras. Tú escuchas el resultado y dices de qué número viene.",
    verb: "Elevar al cubo", result: "Tu número al cubo",
  },
  {
    id: "quinta", lessonId: "quinta", techniqueId: "rai.raiz-quinta-de-una-potencia-perfecta", power: 5, tier: "P5",
    title: "Raíz quinta",
    pitch: "Lo mismo, con un número de hasta 10 cifras: la quinta potencia de un número de 2 cifras.",
    verb: "Elevar a la quinta", result: "Tu número a la quinta",
  },
];

export const SHOW_BY_ID = Object.fromEntries(SHOWS.map((s) => [s.id, s])) as Record<RootShowId, Show>;

/** Meta de un show de raíces: responder bajo 5 segundos impresiona. */
export const SHOW_GOAL_MS = 5000;

/** El día de cualquier fecha (hito 5·2): el espectador da una fecha y tú dices el día de la semana. */
export const DATE_SHOW = {
  id: "fecha" as const,
  lessonId: "calano",
  techniqueId: "cal.codigo-del-ano-odd-11",
  title: "El día de cualquier fecha",
  pitch: "Alguien te dice su fecha de nacimiento. Tú le dices qué día de la semana nació.",
  /** con 10 segundos ya impresiona: son tres cuentas chicas */
  goalMs: 10000,
};

/** El dígito escondido (hito 6·2): el espectador tapa una cifra de una multiplicación y tú la dices. */
export const HIDDEN_SHOW = {
  id: "escondido" as const,
  lessonId: "escondido",
  techniqueId: "ver.adivinar-el-digito-escondido",
  title: "El dígito escondido",
  pitch: "Alguien multiplica dos números de 3 cifras y tapa una del resultado. Tú le dices cuál es.",
  /** son tres sumas de cifras */
  goalMs: 10000,
};

/** El cuadrado mágico: el público da un número y todas las líneas suman ese número. Se ensaya el cuadrado entero. */
export const MAGIC_SHOW = {
  id: "magico" as const,
  lessonId: "magico",
  techniqueId: "mem.cuadrado-magico-4-x-4",
  title: "Cuadrado mágico",
  pitch: "Alguien te dice un número. Tú llenas una grilla de 4\u00a0×\u00a04 y todo suma ese número: filas, columnas, diagonales y esquinas.",
  /** 16 casillas y una sola cuenta */
  goalMs: 45000,
};

/** Shows sin potencias del Arsenal, con su propio modo con público. */
const OTHER = { fecha: DATE_SHOW, escondido: HIDDEN_SHOW, magico: MAGIC_SHOW };
const isOther = (id: ShowId): id is keyof typeof OTHER => id in OTHER;

/** Meta de cada show. */
export const showGoal = (id: ShowId) => (isOther(id) ? OTHER[id].goalMs : SHOW_GOAL_MS);

/** Título y técnica de un show. */
export const showMeta = (id: ShowId) => (isOther(id) ? OTHER[id] : SHOW_BY_ID[id]);

/** Cómo se nombra cada respuesta de un show: "bajo 10 segundos por fecha". */
export const showUnit = (id: ShowId) => (id === "fecha" ? "fecha" : id === "escondido" ? "dígito" : id === "magico" ? "cuadrado" : "raíz");
/** Preguntas de un ensayo. */
export const REHEARSAL_COUNT = 5;

/** Clave de un ensayo en el registro: "x:cubica:300763√3". */
export const showKey = (id: ShowId, problemId: string) => `x:${id}:${problemId}`;

/** Número que elige el espectador: de 10 a 99. */
export const validPick = (n: number) => Number.isInteger(n) && n >= 10 && n <= 99;

/** Número al azar para el espectador que no quiere elegir: 11 a 99, sin terminar en 0 (se ve menos "redondo"). */
export function randomPick(rand: () => number = rng(Date.now())): number {
  let n = 0;
  while (!validPick(n) || n % 10 === 0) n = 11 + Math.floor(rand() * 89);
  return n;
}

export interface ShowRecord {
  /** respuestas de ensayo */
  answers: number;
  correct: number;
  /** tiempo del acierto más rápido, ms */
  best: number | null;
  /** mediana de los últimos 5 aciertos, ms */
  recent: number | null;
}

/** Récords de un show a partir del registro de tiempos (modo "show", sin reintentos). */
export function showRecord(log: LogEntry[], id: ShowId): ShowRecord {
  const es = log.filter((e) => e.mode === "show" && e.key.startsWith(`x:${id}:`) && !e.retry && !e.skip);
  const ok = es.filter((e) => e.ok).map((e) => e.ms);
  const last = ok.slice(-5).sort((a, b) => a - b);
  const mid = last.length ? (last.length % 2 ? last[last.length >> 1] : (last[last.length / 2 - 1] + last[last.length / 2]) / 2) : null;
  return { answers: es.length, correct: ok.length, best: ok.length ? Math.min(...ok) : null, recent: mid };
}
