// Valores del día en Chile (hito 3): UF y dólar observado.
// Se bajan de mindicador.cl (datos del Banco Central y el SII) y se guardan aparte del progreso,
// en `ganita:indicadores`. Sin conexión se usa el último valor guardado, con su fecha.
// Los generadores de Mundo real leen el valor vigente con `currentRates()`.

export interface Quote {
  value: number;
  /** día del valor, "2026-12-16" */
  date: string;
}

export interface Rates {
  uf: Quote;
  dolar: Quote;
  /** dólar de los últimos días, del más antiguo al más nuevo (para la curva) */
  serie?: Quote[];
  /** cuándo se bajaron (ms); 0 = nunca */
  fetchedAt: number;
  /** "vivo" = bajado de la red · "guardado" = último bajado · "ejemplo" = el que trae la app */
  source: "vivo" | "guardado" | "ejemplo";
}

/** Los que trae la app si nunca hubo conexión: UF del SII y dólar observado del 16-12-2026. */
export const DEFAULT_RATES: Rates = {
  uf: { value: 41558.04, date: "2026-12-16" },
  dolar: { value: 1023.86, date: "2026-12-16" },
  fetchedAt: 0,
  source: "ejemplo",
};

export const RATES_KEY = "ganita:indicadores";
export const MINDICADOR_URL = "https://mindicador.cl/api";
export const MINDICADOR_DOLAR_URL = "https://mindicador.cl/api/dolar";

/** Rango en que los generadores y sus pasos están probados (tests/chile.test.ts). */
export const UF_RANGE = [35000, 50000] as const;
export const DOLAR_RANGE = [700, 1300] as const;

const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x > 0;
const day = (iso: unknown) => (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : null);

/**
 * mindicador entrega la fecha como la medianoche de Chile escrita en UTC ("2026-12-16T03:00:00.000Z").
 * Sumando 4 horas se cae dentro de ese mismo día en UTC, en verano (UTC−3) y en invierno (UTC−4).
 */
export const chileDay = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? new Date(t + 4 * 3600_000).toISOString().slice(0, 10) : iso.slice(0, 10);
};

const quoteOf = (x: unknown): Quote | null => {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const v = o.valor ?? o.value;
  const f = o.fecha ?? o.date;
  if (!isNum(v) || !day(f)) return null;
  return { value: v, date: typeof o.fecha === "string" ? chileDay(o.fecha) : day(f)! };
};

/** Lee la respuesta de mindicador.cl/api ({ uf: { valor, fecha }, dolar: { valor, fecha } }). null si no sirve. */
export function parseMindicador(json: unknown, now: number): Rates | null {
  if (!json || typeof json !== "object") return null;
  const o = json as Record<string, unknown>;
  const uf = quoteOf(o.uf);
  const dolar = quoteOf(o.dolar);
  if (!uf || !dolar || !inRange(uf.value, UF_RANGE) || !inRange(dolar.value, DOLAR_RANGE)) return null;
  return { uf, dolar, fetchedAt: now, source: "vivo" };
}

/** Lee la serie de mindicador.cl/api/dolar ({ serie: [{ fecha, valor }] }, del más nuevo al más antiguo). */
export function parseSerie(json: unknown, max = 30): Quote[] {
  if (!json || typeof json !== "object") return [];
  const s = (json as Record<string, unknown>).serie;
  if (!Array.isArray(s)) return [];
  return s.map(quoteOf).filter((q): q is Quote => !!q && inRange(q.value, DOLAR_RANGE)).slice(0, max).reverse();
}

const inRange = (v: number, [lo, hi]: readonly [number, number]) => v >= lo && v <= hi;

/** Valida lo guardado. Si algo no calza, null (y se usan los de la app). */
export function parseStored(raw: string | null): Rates | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    const uf = quoteOf(o.uf);
    const dolar = quoteOf(o.dolar);
    if (!uf || !dolar || !inRange(uf.value, UF_RANGE) || !inRange(dolar.value, DOLAR_RANGE)) return null;
    const serie = Array.isArray(o.serie) ? o.serie.map(quoteOf).filter((q): q is Quote => !!q) : undefined;
    return { uf, dolar, ...(serie?.length ? { serie } : {}), fetchedAt: isNum(o.fetchedAt) ? o.fetchedAt : 0, source: "guardado" };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- valor vigente

let current: Rates = DEFAULT_RATES;

/** El valor que usan los generadores. La app lo fija al abrir y cada vez que baja uno nuevo. */
export const currentRates = () => current;
export const setRates = (r: Rates) => { current = r; };

// ---------------------------------------------------------------- anclas para calcular hoy

/** Ancla de la UF: la centena más cercana. 41.558 → 41.600 = 40.000 + 1.600. */
export function ufAnchor(uf: number) {
  const anchor = Math.round(uf / 100) * 100;
  const base = Math.floor(anchor / 10000) * 10000;
  return { anchor, base, rest: anchor - base };
}

/** Ancla del dólar: centena más cercana y un resto múltiplo de 5. 1.023,86 → 1.025 = 1.000 + 25 (2,5%). */
export function dolarAnchor(d: number) {
  const anchor = Math.round(d / 5) * 5;
  const base = Math.round(anchor / 100) * 100;
  const rest = anchor - base;
  return { anchor, base, rest, pct: Math.round((rest / base) * 10000) / 100 };
}

/** Dólares por UF, a un decimal: 41.558,04 ÷ 1.023,86 = 40,6. */
export const ufInDollars = (r: Pick<Rates, "uf" | "dolar">) => Math.round((r.uf.value / r.dolar.value) * 10) / 10;

// ---------------------------------------------------------------- cómo se dice la fecha

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];

/** "2026-12-16" → "16 dic" */
export const shortDate = (d: string) => `${Number(d.slice(8, 10))} ${MESES[Number(d.slice(5, 7)) - 1]}`;

/** Día local "2026-12-16" de un instante. */
export const localDay = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/**
 * Estado en una línea: "Al día · bajados hoy a las 9:12" · "Sin conexión · valores del 14 dic" ·
 * "Valores de ejemplo del 16 dic". `stale` es true si el dólar tiene más de 4 días (un fin de semana largo no llega).
 */
export function ratesStatus(r: Rates, now: number, failed = false): { label: string; stale: boolean } {
  const today = localDay(now);
  const ageDays = (Date.parse(today) - Date.parse(r.dolar.date)) / 86_400_000;
  const stale = ageDays > 4;
  if (r.fetchedAt === 0) return { label: `Valores de ejemplo del ${shortDate(r.dolar.date)} · se actualizan con conexión`, stale };
  if (localDay(r.fetchedAt) === today) {
    const d = new Date(r.fetchedAt);
    return { label: `Al día · bajados hoy a las ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`, stale };
  }
  return { label: `${failed ? "Sin conexión" : "Guardados"} · valores del ${shortDate(r.dolar.date)}`, stale };
}

/** ¿Vale la pena bajar de nuevo? Si nunca se bajó o la última vez no fue hoy (día local). */
export const shouldRefresh = (r: Rates, now: number) => r.fetchedAt === 0 || localDay(r.fetchedAt) !== localDay(now);
