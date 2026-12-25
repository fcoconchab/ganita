// Las rutas de Hoy: para cada meta, qué técnicas y en qué orden. Las bases van antes de lo que se apoya en ellas.
// El resto de las lecciones sigue detrás, en el orden de siempre (src/core/ruta.ts).
import { CASES } from "../core/casos";
import { SCENES } from "../core/conversa";
import { caseNeeds } from "../core/simulacro";
import type { Opening } from "../core/ruta";
import { DATE_SHOW, HIDDEN_SHOW, MAGIC_SHOW, SHOWS } from "../core/shows";
import type { RouteGoal } from "../core/storage";
import { LESSONS } from "./lessons";

export interface RutaDef {
  id: RouteGoal;
  label: string;
  icon: string;
  /** en Hoy, al elegir: una línea */
  line: string;
  /** en la pantalla de la ruta */
  pitch: string;
  ids: string[];
}

export const RUTAS: RutaDef[] = [
  {
    id: "diario", label: "Día a día", icon: "$", line: "Propina, IVA, UF y dólar",
    pitch: "La cuenta del restorán, el IVA, un arriendo en UF y una compra en dólares. Después, dar el vuelto, sumar la boleta, descuentos sobre descuentos y atajos para multiplicar, dividir y estimar.",
    ids: ["a2", "pct", "div", "propina", "comp", "complemento", "iva", "siniva", "dist", "uf", "dolar", "izq", "arriba", "casix", "lista", "frac", "vuelta", "x5", "div5", "sucesivos", "pctpct", "x15", "ancla", "base", "velmed", "doblar", "volver", "x9", "x11", "puntos", "compara", "bloques", "percap", "ufusd", "soltar", "factores", "divi", "dos", "sentido", "casi", "tot", "markup", "lineal", "r72", "suma10", "misma", "cal"],
  },
  {
    id: "entrevista", label: "Entrevista", icon: "10⁶", line: "Mini casos de punta a punta",
    pitch: "Porcentajes, magnitudes y márgenes hasta resolver los 10 mini casos y llegar entero al simulacro. Después, el tamaño de un mercado, alzas y bajas seguidas, precio y valor, y estimar con el error controlado.",
    ids: ["a2", "pct", "div", "comp", "dist", "bloques", "mag", "be", "frac", "var", "tot", "mezcla", "meta", "elast", "ve", "dos", "r72", "cagr", "moic", "payback", "presente", "evpat", "percap", "fermi", "vuelta", "pctpct", "sucesivos", "puntos", "volver", "markup", "cancela", "compara", "pe", "gordon", "pb", "velmed", "lineal", "binom", "izq", "arriba", "sentido", "ajuste", "casi", "casix", "div5", "base", "div35", "cotas", "interp", "doblar", "lista", "raizap", "x15", "ancla", "factores", "divi", "septimos", "recip", "pot2", "dosdiez", "misma", "filtro"],
  },
  {
    id: "finanzas", label: "Finanzas", icon: "72", line: "Crecer, valorar y tasas",
    pitch: "Variaciones, crecimiento, tasas y valoración: lo que se pregunta en una reunión de números. Después, puntos base, cifras por persona, múltiplos, renta perpetua y cómo revisar la cuenta.",
    ids: ["a2", "pct", "div", "comp", "dist", "frac", "var", "bloques", "mag", "r72", "cagr", "tasa", "real", "be", "tot", "mezcla", "meta", "payback", "presente", "moic", "evpat", "uf", "dolar", "elast", "ve", "puntos", "pb", "percap", "ufusd", "sucesivos", "pctpct", "volver", "pe", "gordon", "markup", "vuelta", "lineal", "binom", "interp", "base", "dos", "fermi", "sentido", "ajuste", "raizap", "izq", "compara", "cancela", "div5", "lista", "casix", "div35", "nueve", "x15", "ancla", "doblar", "factores", "septimos", "recip", "dosdiez"],
  },
  {
    id: "shows", label: "Shows", icon: "✦", line: "Hazañas para hacer en vivo",
    pitch: "Un show listo cada pocas técnicas, partiendo por el cuadrado mágico. Después, cuadrados y raíces de una mirada. Al final, los cuadrados grandes y el 3 × 3.",
    ids: ["magico", "x11", "cubica", "sq5", "cal", "calano", "nueve", "escondido", "raiz2", "quinta", "septimos", "pot2", "sq2", "cua50", "suma10", "misma", "dsq", "nik", "cua100", "base50", "sq3", "dist", "cruz", "sq4", "fon"],
  },
  {
    id: "todo", label: "Todo", icon: "∞", line: "Todas, en orden",
    pitch: "Las 7 etapas de Aprender, de los cimientos a las grandes ligas, y al final Mundo real.",
    ids: LESSONS.map((l) => l.id),
  },
];

export const RUTA_BY_ID = Object.fromEntries(RUTAS.map((r) => [r.id, r])) as Record<RouteGoal, RutaDef>;

/** Lecciones de la ruta elegida; null si todavía no hay meta (orden de siempre). */
export const routeIds = (goal: RouteGoal | undefined) => (goal ? RUTA_BY_ID[goal].ids : null);

/** Lo que se abre en el camino. */
export const OPENINGS: Opening[] = [
  { id: "chile", kind: "ronda", title: "Ronda Chile", icon: "$", needs: ["propina"] },
  ...CASES.map((c): Opening => ({ id: c.id, kind: "caso", title: c.title, icon: c.icon, needs: [...new Set([c.after, ...c.uses])] })),
  ...SCENES.filter((s) => s.needs?.length).map((s): Opening => ({ id: s.id, kind: "escena", title: s.place, icon: s.who.charAt(0), needs: s.needs! })),
  ...SHOWS.map((s): Opening => ({ id: s.id, kind: "show", title: s.title, icon: s.power === 3 ? "∛" : "⁵√", needs: [s.lessonId] })),
  // el simulacro se puede hacer cuando quieras; acá va donde los 10 mini casos ya tienen todo aprendido
  { id: "simulacro", kind: "simulacro", title: "Simulacro de entrevista", icon: "3", needs: [...new Set(CASES.flatMap(caseNeeds))] },
  { id: "fecha", kind: "show", title: DATE_SHOW.title, icon: "31", needs: ["cal", DATE_SHOW.lessonId] },
  { id: "escondido", kind: "show", title: HIDDEN_SHOW.title, icon: "?", needs: ["nueve", HIDDEN_SHOW.lessonId] },
  { id: "magico", kind: "show", title: MAGIC_SHOW.title, icon: "4×4", needs: [MAGIC_SHOW.lessonId] },
];

export const OPENING_KIND: Record<Opening["kind"], string> = { caso: "Mini caso", escena: "Escena de Conversación", show: "Show", ronda: "Práctica", simulacro: "Final de la ruta" };
