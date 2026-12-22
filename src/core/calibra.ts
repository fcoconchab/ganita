// Juego de calibración (hito 7): das un piso y un techo para un dato que no sabes, con 90% de confianza,
// y la app mide si aciertas tanto como prometes. Lógica pura: escala, rangos, elección de datos y veredictos.
import { DATOS, type Datum, type Topic } from "../content/datos";
import { fmt } from "./facts";
import { rng } from "./session";
import type { LogEntry } from "./storage";

export const CAL_ROUND = 10;
/** la confianza que se promete: 9 de cada 10 */
export const CAL_CONF = 0.9;
export const CAL_PREFIX = "cal:";
export const calKey = (id: string) => CAL_PREFIX + id;
/** el historial mira los últimos rangos, para que se note cuando mejoras */
export const CAL_RECENT = 50;

export interface Bet { id: string; lo: number; hi: number; value: number; ms: number }

const EPS = 1e-9;
/** Semillas vecinas (la hora, en ms) darían sorteos parecidos: se revuelven antes. */
const mixedRng = (seed: number) => rng(Math.imul(seed >>> 0 || 1, 2_654_435_761) >>> 0);
const clean = (n: number) => Number(n.toPrecision(12));
export const inside = (b: Pick<Bet, "lo" | "hi" | "value">) => b.value >= b.lo && b.value <= b.hi;

// ---------------------------------------------------------------- escala de ceros

/** De 10^from a 10^to: cada raya de la escala agrega un cero. */
export interface Scale { from: number; to: number; decimal: boolean }

/** Escala de 5 o 6 ceros que contiene el dato, sin dejarlo siempre al medio (si no, el medio sería la respuesta). */
export function scaleOf(d: Pick<Datum, "value" | "decimal">, seed: number): Scale {
  const rand = mixedRng(seed);
  rand(); rand();
  const at = Math.log10(d.value);
  const min = d.decimal ? -1 : 0;
  const options: Scale[] = [];
  for (const span of [5, 6]) {
    for (let from = Math.max(min, Math.floor(at) - span); from <= at; from++) {
      const pos = (at - from) / span;
      if (pos >= 0.18 && pos <= 0.82) options.push({ from, to: from + span, decimal: !!d.decimal });
    }
  }
  return options[Math.floor(rand() * options.length)];
}

/** Lugar de un valor en la escala: 0 abajo, 1 arriba. */
export const posOf = (s: Scale, v: number) => Math.min(1, Math.max(0, (Math.log10(v) - s.from) / (s.to - s.from)));

/** Números redondos de una década: pasos de 5% a 14%, fáciles de decir. */
const GRID = [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.2, 2.5, 2.8, 3, 3.2, 3.5, 3.8, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5];

/** Todos los valores que puede tomar una punta, de menor a mayor. */
export function stops(s: Scale): number[] {
  const out: number[] = [];
  for (let e = s.from; e < s.to; e++) {
    for (const m of GRID) {
      const v = clean(m * 10 ** e);
      if (s.decimal ? Math.abs(v * 10 - Math.round(v * 10)) < EPS : Number.isInteger(v)) out.push(v);
    }
  }
  out.push(clean(10 ** s.to));
  return out;
}

/** Índice del valor redondo más cercano a un lugar de la escala. */
export function stopAt(list: number[], s: Scale, pos: number): number {
  let best = 0;
  for (let i = 1; i < list.length; i++) if (Math.abs(posOf(s, list[i]) - pos) < Math.abs(posOf(s, list[best]) - pos)) best = i;
  return best;
}

/** El medio de un rango en la escala de ceros: el mismo de "Entre dos cotas" (raíz de piso por techo). */
export const middleOf = (lo: number, hi: number) => Math.sqrt(lo * hi);

// ---------------------------------------------------------------- escribir números

const dec1 = (n: number) => fmt(Math.round(n * 10) / 10);

/** 18480432 → "18.480.432"; 1520000000 → "1.520 millones"; 3·10^13 → "30 billones". */
export function bigText(n: number): string {
  if (n >= 1e12) return `${dec1(n / 1e12)} ${n === 1e12 ? "billón" : "billones"}`;
  const m = n / 1e6;
  if (n >= 1e6 && Math.abs(m * 10 - Math.round(m * 10)) < 1e-6) return `${dec1(m)} ${n === 1e6 ? "millón" : "millones"}`;
  return n < 1000 ? dec1(n) : fmt(Math.round(n));
}

/** Aproximado para leer rápido: dos cifras que importan. */
export const roughText = (n: number) => bigText(n < 10 ? Math.round(n * 10) / 10 : Number(n.toPrecision(2)));

/** Con su unidad: "US$ 107.004 millones", "1.520 millones de llegadas", "149 km". */
export function valueText(d: Pick<Datum, "pre" | "unit">, n: number, text = bigText(n)): string {
  const pre = d.pre ? `${d.pre}${d.pre === "$" ? "" : " "}` : "";
  const unit = d.unit ? `${/(millón|millones|billón|billones)$/.test(text) ? " de" : ""} ${d.unit}` : "";
  return pre + text + unit;
}

/** "3", "2,4", "35": cuántas veces, sin precisión de más. */
export const timesText = (x: number) => (x < 10 ? dec1(x) : roughText(x));

/** Qué tan lejos quedó el dato del rango, en palabras. */
export function missText(b: Pick<Bet, "lo" | "hi" | "value">): string {
  if (inside(b)) return "";
  const pct = (x: number) => (Math.round(x * 100) < 1 ? "menos de un 1%" : `un ${Math.round(x * 100)}%`);
  if (b.value > b.hi) {
    const r = b.value / b.hi;
    return r < 2 ? `Pasó tu techo por ${pct(r - 1)}` : `Es ${timesText(r)} veces tu techo`;
  }
  const r = b.lo / b.value;
  return r < 2 ? `Quedó ${pct(1 - b.value / b.lo)} bajo tu piso` : `Tu piso era ${timesText(r)} veces el dato`;
}

// ---------------------------------------------------------------- elegir los datos

const shuffled = <T,>(xs: T[], rand: () => number): T[] => {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const QUOTA: Record<Topic, number> = { chile: 4, empresas: 2, mundo: 2, ciencia: 2 };

/** Cuándo se vio cada dato por última vez. */
export function seenAt(log: LogEntry[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of log) if (e.mode === "calibra") m.set(e.key.slice(CAL_PREFIX.length), e.at);
  return m;
}

/** Diez datos: primero los nuevos, después los vistos hace más tiempo; temas mezclados y sin dos que se delaten. */
export function buildCalibra(log: LogEntry[], seed: number, count = CAL_ROUND): Datum[] {
  const rand = mixedRng(seed);
  const seen = seenAt(log);
  const mixed = shuffled(DATOS, rand);
  const fresh = mixed.filter((d) => !seen.has(d.id));
  const old = mixed.filter((d) => seen.has(d.id)).sort((x, y) => seen.get(x.id)! - seen.get(y.id)!);
  const picked: Datum[] = [];
  const groups = new Set<string>();
  const n: Record<Topic, number> = { chile: 0, empresas: 0, mundo: 0, ciencia: 0 };
  const take = (list: Datum[], quota: boolean) => {
    for (const d of list) {
      if (picked.length >= count) return;
      if (picked.includes(d) || (d.group && groups.has(d.group)) || (quota && n[d.topic] >= QUOTA[d.topic])) continue;
      picked.push(d);
      n[d.topic]++;
      if (d.group) groups.add(d.group);
    }
  };
  take(fresh, true);
  take(fresh, false);
  take(old, true);
  take(old, false);
  // orden: siempre que se pueda, el tema cambia de una pregunta a la siguiente
  const rest = shuffled(picked, rand);
  const out: Datum[] = [];
  while (rest.length) {
    const left = (t: Topic) => rest.filter((d) => d.topic === t).length;
    const ok = rest.filter((d) => d.topic !== out[out.length - 1]?.topic).sort((x, y) => left(y.topic) - left(x.topic));
    const next = ok[0] ?? rest[0];
    out.push(next);
    rest.splice(rest.indexOf(next), 1);
  }
  return out;
}

// ---------------------------------------------------------------- medir

/** P(X = k) con n rangos bien puestos al 90%. */
function pmf(k: number, n: number): number {
  let logC = 0;
  for (let i = 1; i <= k; i++) logC += Math.log(n - k + i) - Math.log(i);
  return Math.exp(logC + k * Math.log(CAL_CONF) + (n - k) * Math.log(1 - CAL_CONF));
}
const sum = (a: number, b: number, n: number) => { let s = 0; for (let k = a; k <= b; k++) s += pmf(k, n); return s; };
/** Probabilidad de acertar `hits` o menos si de verdad estás seguro al 90%. */
export const atMost = (hits: number, n: number) => sum(0, hits, n);
/** Probabilidad de acertar `hits` o más. */
export const atLeastHits = (hits: number, n: number) => sum(hits, n, n);

export type Verdict = "pocos" | "angosto" | "justo" | "ancho";
/** ¿Los aciertos calzan con el 90%? Solo se afirma algo cuando el azar lo explicaría menos de 1 de cada 10 veces. */
export function judge(hits: number, n: number): Verdict {
  if (n < CAL_ROUND) return "pocos";
  if (atMost(hits, n) < 0.1) return "angosto";
  if (atLeastHits(hits, n) < 0.1) return "ancho";
  return "justo";
}

/** Cuánto habría que abrir cada rango por lado (techo × f, piso ÷ f) para acertar 9 de cada 10. 1 = nada. */
export function openFactor(bets: Bet[]): number {
  if (!bets.length) return 1;
  const need = Math.ceil(CAL_CONF * bets.length - EPS);
  const f = bets.map((b) => Math.max(1, b.value / b.hi, b.lo / b.value)).sort((x, y) => x - y)[need - 1];
  if (f <= 1) return 1;
  return f < 10 ? Math.ceil(f * 10 - EPS) / 10 : Math.ceil(f - EPS);
}
export const hitsWith = (bets: Bet[], f: number) => bets.filter((b) => inside({ ...b, lo: b.lo / f, hi: b.hi * f })).length;

/** Ancho típico: cuántas veces cabe el piso en el techo (mediana). */
export function typicalWidth(bets: Pick<Bet, "lo" | "hi">[]): number {
  const w = bets.map((b) => b.hi / b.lo).sort((x, y) => x - y);
  if (!w.length) return 0;
  const m = w.length >> 1;
  return w.length % 2 ? w[m] : Math.sqrt(w[m - 1] * w[m]);
}

/** Datos sobre el medio de tu rango: si son casi todos (o casi ninguno), tiras siempre para el mismo lado. */
export const aboveMiddle = (bets: Bet[]) => bets.filter((b) => b.value > middleOf(b.lo, b.hi)).length;

export interface CalSummary { n: number; hits: number; width: number; verdict: Verdict; seen: number; bets: Bet[] }

/** Historial: los últimos rangos sobre datos que no habías visto. */
export function calSummary(log: LogEntry[]): CalSummary {
  const all = log.filter((e) => e.mode === "calibra");
  const bets = all.filter((e) => !e.retry).slice(-CAL_RECENT)
    .map((e) => ({ id: e.key.slice(CAL_PREFIX.length), lo: e.a, hi: e.b, value: e.answer ?? NaN, ms: e.ms, ok: e.ok }));
  const hits = bets.filter((b) => b.ok).length;
  return { n: bets.length, hits, width: typicalWidth(bets), verdict: judge(hits, bets.length), seen: new Set(all.map((e) => e.key)).size, bets };
}

/** La entrada del registro para un rango. Un dato ya visto va con `retry`: se juega, pero no cuenta en el historial. */
export const calEntry = (b: Bet, log: LogEntry[], at: number): LogEntry => ({
  at, key: calKey(b.id), a: b.lo, b: b.hi, answer: b.value, ms: b.ms, ok: inside(b), mode: "calibra",
  ...(seenAt(log).has(b.id) ? { retry: true } : {}),
});

// ---------------------------------------------------------------- decirlo

/** Lo que dice el resultado de una ronda: un título corto y qué hacer distinto. */
export function roundVerdict(bets: Bet[]): { title: string; body: string } {
  const n = bets.length;
  const hits = bets.filter(inside).length;
  const v = judge(hits, n);
  if (v === "angosto") {
    const f = openFactor(bets);
    return {
      title: "Prometiste más de lo que sabías",
      body: `Tus rangos quedaron angostos. Multiplicando cada techo por ${timesText(f)} y dividiendo cada piso por ${timesText(f)} habrías acertado ${hitsWith(bets, f)} de ${n}.`,
    };
  }
  if (hits === n) {
    return { title: "Todos adentro", body: `El 90% pide 9, no 10, así que quizás te sobra ancho. También puede ser suerte: a alguien bien calibrado le pasa 1 de cada 3 veces. Si se repite, aprieta un poco.` };
  }
  return hits >= Math.round(CAL_CONF * n)
    ? { title: "Justo lo que prometiste", body: "Dijiste 90% y salió 90%. El siguiente desafío es mantenerlo con rangos más angostos." }
    : { title: "Cerca de lo que prometiste", body: "Un acierto menos que 9 entra dentro del azar. Mira cuáles se te escaparon y por cuánto." };
}

/** Si casi todos los datos cayeron al mismo lado de tu medio, se avisa (8 de 10 o más). */
export function leanText(bets: Bet[]): string {
  const n = bets.length, up = aboveMiddle(bets);
  if (n < CAL_ROUND) return "";
  if (up >= n - 2) return `En ${up} de ${n} el dato estaba sobre el medio de tu rango: tiendes a quedarte corto.`;
  if (n - up >= n - 2) return `En ${n - up} de ${n} el dato estaba bajo el medio de tu rango: tiendes a pasarte.`;
  return "";
}

export function historyText(s: CalSummary): string {
  if (s.verdict === "pocos") return `Con ${CAL_ROUND} rangos la app ya puede decirte algo.`;
  if (s.verdict === "angosto") return "Prometes más de lo que sabes: abre tus rangos.";
  if (s.verdict === "ancho") return "Te sobra ancho: puedes apretar tus rangos.";
  return "Tus aciertos calzan con el 90% que prometes.";
}
