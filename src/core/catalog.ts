// Mapa del catálogo dentro de Aprender: agrupa las técnicas por rama, en el orden del catálogo,
// y dentro de cada rama por nivel. Lógica pura: recibe el catálogo, no lo importa.

export interface CatalogTechnique {
  id: string;
  branch: string;
  level: number;
  name: string;
  summary: string;
  example: string;
  schools: string[];
  kind: string;
  show: boolean;
  note?: string;
}

export interface CatalogBranch {
  code: string;
  name: string;
  description: string;
}

export interface Catalog {
  branches: CatalogBranch[];
  techniques: CatalogTechnique[];
}

export const LEVEL_NAME: Record<number, string> = {
  1: "Fundamentos",
  2: "Núcleo",
  3: "Fluido",
  4: "Avanzado",
  5: "Élite",
};

export interface CatalogFilter {
  /** texto libre: nombre, resumen, ejemplo, escuelas o rama; sin importar tildes ni mayúsculas */
  query?: string;
  /** 1 a 5; sin valor = todos */
  level?: number | null;
}

export interface CatalogSection {
  branch: CatalogBranch;
  /** técnicas que pasan el filtro, por nivel y después en el orden del catálogo */
  items: CatalogTechnique[];
  /** total de la rama sin filtro */
  total: number;
  /** cuántas de la rama tienen lección */
  withLesson: number;
}

/** Minúsculas, sin tildes, "×" como "x": "Raíz cúbica" y "raiz cubica" son lo mismo. */
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/×/g, "x")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Cada palabra de la búsqueda tiene que aparecer en algún campo de la técnica o en el nombre de su rama. */
export function matchesQuery(t: CatalogTechnique, branchName: string, query: string): boolean {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  const hay = normalize([t.name, t.summary, t.example, t.schools.join(" "), t.kind, branchName].join(" "));
  return words.every((w) => hay.includes(w));
}

/**
 * Secciones del mapa: una por rama, en el orden del catálogo. Con filtro, solo las ramas con resultados.
 * `hasLesson` dice si una técnica ya tiene lección (para contar).
 */
export function catalogSections(cat: Catalog, hasLesson: (id: string) => boolean, filter: CatalogFilter = {}): CatalogSection[] {
  const q = filter.query ?? "";
  const filtering = normalize(q) !== "" || !!filter.level;
  const out: CatalogSection[] = [];
  for (const b of cat.branches) {
    const all = cat.techniques.filter((t) => t.branch === b.code);
    const items = all
      .map((t, k) => ({ t, k }))
      .filter(({ t }) => (!filter.level || t.level === filter.level) && matchesQuery(t, b.name, q))
      .sort((a, z) => a.t.level - z.t.level || a.k - z.k)
      .map(({ t }) => t);
    if (filtering && !items.length) continue;
    out.push({ branch: b, items, total: all.length, withLesson: all.filter((t) => hasLesson(t.id)).length });
  }
  return out;
}

/** Ejemplo partido en líneas: el catálogo separa ejemplos con salto de línea o con 3 espacios. */
export function exampleLines(example: string): string[] {
  return example
    .split(/\n| {3,}/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Cuántas técnicas hay por nivel (para los chips del filtro). */
export function levelCounts(cat: Catalog): Record<number, number> {
  const out: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const t of cat.techniques) out[t.level] = (out[t.level] ?? 0) + 1;
  return out;
}
