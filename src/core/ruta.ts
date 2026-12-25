// Ruta con meta: para qué entrenas decide en qué orden llega lo nuevo. Ver docs/ARQUITECTURA.md §6.
// Lógica pura: el orden de cada ruta y lo que se abre en el camino son datos (src/content/rutas.ts).

/** Lo que se logra al juntar varias técnicas: un mini caso, una escena, un show, la Ronda Chile o el simulacro. */
export interface Opening {
  id: string;
  kind: "caso" | "escena" | "show" | "ronda" | "simulacro";
  title: string;
  icon: string;
  /** lecciones que hacen falta */
  needs: string[];
}

/** Las lecciones de la ruta primero, en su orden; después las demás, en el orden de siempre. Ninguna se pierde. */
export function routeOrder<L extends { id: string }>(lessons: L[], route: readonly string[] | null): L[] {
  if (!route) return lessons;
  const first = route.map((id) => lessons.find((l) => l.id === id)).filter((l): l is L => !!l);
  return [...first, ...lessons.filter((l) => !route.includes(l.id))];
}

/** Los logros que caben enteros en la ruta, cada uno con la posición de la técnica que lo completa. */
export function openingsAt(route: readonly string[], openings: Opening[]): { at: number; opening: Opening }[] {
  return openings
    .filter((o) => o.needs.length > 0 && o.needs.every((id) => route.includes(id)))
    .map((opening) => ({ at: Math.max(...opening.needs.map((id) => route.indexOf(id))), opening }))
    .sort((a, b) => a.at - b.at);
}

export interface NextOpening {
  opening: Opening;
  /** técnicas que faltan, en el orden de la ruta */
  missing: string[];
}

/** El próximo logro de la ruta: el que se completa antes siguiendo el orden. null si ya están todos. */
export function nextOpening(route: readonly string[], openings: Opening[], learned: (id: string) => boolean): NextOpening | null {
  let best: { opening: Opening; last: number; missing: string[] } | null = null;
  for (const { opening } of openingsAt(route, openings)) {
    const missing = route.filter((id) => opening.needs.includes(id) && !learned(id));
    if (!missing.length) continue;
    const last = route.indexOf(missing[missing.length - 1]);
    if (!best || last < best.last) best = { opening, last, missing };
  }
  return best && { opening: best.opening, missing: best.missing };
}

/** Días por técnica con 2 fijándose a la vez y práctica diaria (simulado con el repaso real en tests/ruta-meta.test.ts). */
export const DAYS_PER_LESSON = 2.1;
/** Semanas que faltan, practicando todos los días. */
export const weeksLeft = (left: number) => Math.max(1, Math.round((left * DAYS_PER_LESSON) / 7));
