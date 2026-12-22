// Conversación (hito 4·2): escenas de reunión o entrevista. Una persona habla (con la voz del teléfono) y hace
// 3 preguntas encadenadas; se responde con el teclado y vale una respuesta aproximada. Después de cada respuesta
// la persona reacciona ("Exacto." · "Eran 14,7 millones.") y la pregunta siguiente parte del número correcto,
// así un error no arrastra a los demás. Es práctica: registro con modo "conversa" y claves cv:…, sin repasos.
// Todas las cuentas se prueban en tests/conversa.test.ts.
import { fmt } from "./facts";
import { tirExact } from "./finanzas";
import { withinTol, zerosOff, type Tol } from "./generators";
import { spokenText } from "./palabras";
import { TALK_OPEN_KEY, dayKey, store, type KV, type LogEntry } from "./storage";

/** Escenas por ronda. */
export const TALK_SCENES = 3;
/** Preguntas por escena. */
export const TALK_TURNS = 3;
/** "A tiempo": la pausa que se aguanta en una reunión antes de responder. */
export const TALK_ON_TIME_MS = 10_000;
/** Margen general: ±5%. Las respuestas en % llevan ±1 punto. */
export const TALK_TOL: Tol = { rel: 0.05 };
const PTS: Tol = { abs: 1 };

export const talkKey = (scene: string, k: number) => `cv:${scene}:${k + 1}`;
export const TALK_ROUND_KEY = "cv";

export interface Turn {
  /** lo que dice, escrito con cifras (se muestra después de responder) */
  text: string;
  /** en qué se responde: "millones", "%", "veces", "años" */
  unit?: string;
  /** cuánto vale 1 de la unidad: con "millones" (1e6) también vale escribir la cifra entera */
  scale?: number;
  answer: number;
  tol: Tol;
  /** el camino, en una o dos líneas */
  steps: string[];
}

export interface SceneDef {
  id: string;
  /** quién habla */
  who: string;
  role: string;
  /** dónde: "Reunión comercial" */
  place: string;
  /** lecciones que hacen falta (si no están aprendidas, la escena no sale) */
  needs?: string[];
  make: (rand: () => number) => Turn[];
}

const pick = <T,>(rand: () => number, xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
/** 14.7 → "14,7" · 4375 → "4.375" */
export const num = (x: number) => fmt(r2(x));
const M = 1e6;

// ---------------------------------------------------------------- escenas

const ventas: SceneDef = {
  id: "ventas", who: "Carla", role: "Gerenta comercial", place: "Reunión comercial",
  make(rand) {
    const [u, p] = pick(rand, [[4200, 3500], [2400, 5000], [3200, 4500], [6500, 2000], [1800, 12000], [4800, 2500]] as const);
    const m = pick(rand, [20, 25, 30, 40]);
    const g = pick(rand, [10, 15, 20, 25]);
    const R = r2((u * p) / M);
    const kept = r2((R * m) / 100);
    const next = r2(R * (1 + g / 100));
    return [
      { text: `Este mes vendimos ${fmt(u)} unidades a $${fmt(p)} cada una. ¿Cuánto facturamos, en millones?`, unit: "millones", scale: M, answer: R, tol: TALK_TOL,
        steps: [`${fmt(u)} × ${fmt(p)} = ${fmt(u * p)}`, `= ${num(R)} millones`] },
      { text: `Con un margen de ${m}%, ¿cuánto nos queda, en millones?`, unit: "millones", scale: M, answer: kept, tol: TALK_TOL,
        steps: [`${m}% de ${num(R)} = ${num(kept)}`] },
      { text: `Si el próximo mes vendemos ${g}% más, ¿cuánto facturamos, en millones?`, unit: "millones", scale: M, answer: next, tol: TALK_TOL,
        steps: [`${num(R)} + ${g}% = ${num(R)} + ${num((R * g) / 100)} = ${num(next)}`] },
    ];
  },
};

const presupuesto: SceneDef = {
  id: "presupuesto", who: "Rodrigo", role: "Gerente de finanzas", place: "Comité de presupuesto",
  make(rand) {
    const B = pick(rand, [40, 60, 80, 120, 150, 200]);
    const o = pick(rand, [10, 15, 20, 25]);
    const S = r2(B * (1 + o / 100));
    // el recorte deja el gasto todavía sobre el presupuesto (la tercera pregunta pide cuánto)
    const c = pick(rand, [5, 10, 15].filter((c) => (1 + o / 100) * (1 - c / 100) > 1.01));
    const cut = r2(S * (1 - c / 100));
    const over = r2(cut - B);
    return [
      { text: `El presupuesto del área era de ${B} millones y gastamos ${num(S)} millones. ¿En qué porcentaje nos pasamos?`, unit: "%", answer: o, tol: PTS,
        steps: [`${num(S)} − ${B} = ${num(S - B)}`, `${num(S - B)} ÷ ${B} = ${o}%`] },
      { text: `Si el próximo año recortamos ${c}% de lo que gastamos, ¿cuánto gastaríamos, en millones?`, unit: "millones", scale: M, answer: cut, tol: TALK_TOL,
        steps: [`${num(S)} − ${c}% = ${num(S)} − ${num((S * c) / 100)} = ${num(cut)}`] },
      { text: `¿Y por cuántos millones seguiríamos pasados del presupuesto?`, unit: "millones", scale: M, answer: over, tol: TALK_TOL,
        steps: [`${num(cut)} − ${B} = ${num(over)}`] },
    ];
  },
};

const cafe: SceneDef = {
  id: "cafe", who: "Javiera", role: "Socia", place: "Entrevista de consultoría",
  make(rand) {
    const P = pick(rand, [6, 7, 8]);
    const k = pick(rand, [4, 5, 10]);
    const pr = pick(rand, [2000, 2500, 3000]);
    const cups = r2(P / k); // millones de cafés
    const day = r2(cups * pr); // millones de pesos
    const month = r2(day * 30);
    return [
      { text: `Una ciudad tiene ${P} millones de personas y una de cada ${k} se toma un café fuera de casa cada día. ¿Cuántos cafés son al día, en millones?`, unit: "millones", scale: M, answer: cups, tol: TALK_TOL,
        steps: [`${P} millones ÷ ${k} = ${num(cups)} millones`] },
      { text: `Si cada café cuesta $${fmt(pr)}, ¿cuánto se gasta al día, en millones de pesos?`, unit: "millones", scale: M, answer: day, tol: TALK_TOL,
        steps: [`${num(cups)} millones × ${fmt(pr)} = ${num(day)} millones`] },
      { text: `¿Y en un mes de 30 días, en millones?`, unit: "millones", scale: M, answer: month, tol: TALK_TOL,
        steps: [`${num(day)} × 30 = ${num(day)} × 3 × 10 = ${num(month)}`] },
    ];
  },
};

const fondo: SceneDef = {
  id: "fondo", who: "Tomás", role: "Socio de un fondo", place: "Comité de inversión", needs: ["moic"],
  make(rand) {
    const b = pick(rand, [40, 50, 80, 120]);
    const m = pick(rand, [2, 2.5, 3]);
    const n = pick(rand, [3, 4, 5]);
    const f = pick(rand, [40, 60, 70, 80]);
    const s = b * m;
    const tir = tirExact(m, n);
    const share = r2((s * f) / 100);
    return [
      { text: `Compramos una empresa en ${b} millones de dólares y la vendemos en ${fmt(s)} millones. ¿Qué múltiplo es?`, unit: "veces", answer: m, tol: { abs: 0.1 },
        steps: [`${fmt(s)} ÷ ${b} = ${num(m)} veces`] },
      { text: `La tuvimos ${n} años. ¿Qué TIR aproximada nos da, en %?`, unit: "%", answer: tir, tol: { abs: 2 },
        steps: [`${num(m)}x en ${n} años: grilla ≈ ${Math.round(tir)}%`, `exacto: ${num(m)}^(1/${n}) − 1 = ${num(tir)}%`] },
      { text: `El fondo puso el ${f}% del capital. ¿Cuánto le toca de la venta, en millones de dólares?`, unit: "millones", scale: M, answer: share, tol: TALK_TOL,
        steps: [`${f}% de ${fmt(s)} = ${num(share)}`] },
    ];
  },
};

const directorio: SceneDef = {
  id: "directorio", who: "Isabel", role: "Presidenta del directorio", place: "Directorio", needs: ["r72"],
  make(rand) {
    const v0 = pick(rand, [200, 250, 300, 400, 500]);
    const g = pick(rand, [8, 12, 18, 24]);
    const v1 = (v0 * (100 + g)) / 100;
    const v2 = r2(v1 * (1 + g / 100));
    const yrs = r1(72 / g);
    return [
      { text: `Las ventas pasaron de ${v0} a ${num(v1)} millones en un año. ¿Cuánto crecimos, en %?`, unit: "%", answer: g, tol: PTS,
        steps: [`${num(v1)} − ${v0} = ${num(v1 - v0)}`, `${num(v1 - v0)} ÷ ${v0} = ${g}%`] },
      { text: `Si seguimos a ese ritmo, ¿cuánto venderemos el próximo año, en millones?`, unit: "millones", scale: M, answer: v2, tol: TALK_TOL,
        steps: [`${num(v1)} + ${g}% = ${num(v1)} + ${num((v1 * g) / 100)} = ${num(v2)}`] },
      { text: `Con la regla del 72, ¿en cuántos años duplicamos las ventas?`, unit: "años", answer: yrs, tol: { abs: 0.5 },
        steps: [`72 ÷ ${g} = ${num(yrs)} años`] },
    ];
  },
};

const planilla: SceneDef = {
  id: "planilla", who: "Paula", role: "Jefa de personas", place: "Presupuesto de personas",
  make(rand) {
    const n = pick(rand, [8, 12, 15, 20, 25]);
    const s = pick(rand, [1.2, 1.5, 1.8, 2, 2.4]);
    const r = pick(rand, [3, 4, 5, 6]);
    const month = r2(n * s);
    const raised = r2(month * (1 + r / 100));
    const year = r2(raised * 12);
    return [
      { text: `Somos ${n} personas con un sueldo promedio de ${num(s)} millones. ¿Cuánto es la planilla al mes, en millones?`, unit: "millones", scale: M, answer: month, tol: TALK_TOL,
        steps: [`${n} × ${num(s)} = ${num(month)}`] },
      { text: `Con un reajuste de ${r}%, ¿cuánto queda al mes, en millones?`, unit: "millones", scale: M, answer: raised, tol: TALK_TOL,
        steps: [`${num(month)} + ${r}% = ${num(month)} + ${num((month * r) / 100)} = ${num(raised)}`] },
      { text: `¿Y en el año, en millones?`, unit: "millones", scale: M, answer: year, tol: TALK_TOL,
        steps: [`${num(raised)} × 12 = ${num(raised)} × 10 + ${num(raised)} × 2 = ${num(year)}`] },
    ];
  },
};

const proveedor: SceneDef = {
  id: "proveedor", who: "Matías", role: "Jefe de compras", place: "Compra a un proveedor",
  make(rand) {
    const usd = pick(rand, [8000, 12000, 15000, 24000, 40000]);
    const fx = pick(rand, [900, 950, 1000, 1050]);
    const k = pick(rand, [3, 4, 6]);
    const clp = r2((usd * fx) / M);
    const iva = r2(clp * 1.19);
    const cuota = r2(iva / k);
    return [
      { text: `El proveedor nos cobra US$${fmt(usd)}. Con el dólar a $${fmt(fx)}, ¿cuánto es en millones de pesos?`, unit: "millones", scale: M, answer: clp, tol: TALK_TOL,
        steps: [`${fmt(usd)} × ${fmt(fx)} = ${fmt(usd * fx)}`, `= ${num(clp)} millones`] },
      { text: `Más IVA, ¿cuánto pagamos, en millones?`, unit: "millones", scale: M, answer: iva, tol: TALK_TOL,
        steps: [`${num(clp)} + 19% = ${num(clp)} + ${num(clp * 0.19)} = ${num(iva)}`] },
      { text: `Si lo pagamos en ${k} cuotas iguales, ¿de cuánto es cada una, en millones?`, unit: "millones", scale: M, answer: cuota, tol: TALK_TOL,
        steps: [`${num(iva)} ÷ ${k} = ${num(cuota)}`] },
    ];
  },
};

const negociacion: SceneDef = {
  id: "negociacion", who: "Andrés", role: "Cliente", place: "Negociación",
  make(rand) {
    const L = pick(rand, [40, 60, 80, 120]);
    const d = pick(rand, [10, 15, 20]);
    const cf = pick(rand, [0.6, 0.65, 0.7]);
    const C = r2(L * cf);
    const price = r2(L * (1 - d / 100));
    const gain = r2(price - C);
    const margin = r1((gain / price) * 100);
    return [
      { text: `Tu oferta es de ${L} millones y te pedimos ${d}% de descuento. ¿Cuánto te pagaríamos, en millones?`, unit: "millones", scale: M, answer: price, tol: TALK_TOL,
        steps: [`${L} − ${d}% = ${L} − ${num((L * d) / 100)} = ${num(price)}`] },
      { text: `Si tu costo es de ${num(C)} millones, ¿cuánto ganas con ese precio, en millones?`, unit: "millones", scale: M, answer: gain, tol: TALK_TOL,
        steps: [`${num(price)} − ${num(C)} = ${num(gain)}`] },
      { text: `¿Y qué margen te queda sobre la venta, en %?`, unit: "%", answer: margin, tol: PTS,
        steps: [`${num(gain)} ÷ ${num(price)} = ${num(margin)}%`] },
    ];
  },
};

export const SCENES: SceneDef[] = [ventas, presupuesto, cafe, fondo, directorio, planilla, proveedor, negociacion];
export const SCENE_BY_ID: Record<string, SceneDef> = Object.fromEntries(SCENES.map((s) => [s.id, s]));

/** Las escenas que se pueden jugar con lo aprendido. */
export const scenesFor = (learned: (lessonId: string) => boolean) => SCENES.filter((s) => (s.needs ?? []).every(learned));

export interface PlayedScene {
  scene: SceneDef;
  turns: Turn[];
}

/** Una ronda: 3 escenas distintas, primero las que no salieron en la ronda anterior. */
export function talkRound(available: SceneDef[], rand: () => number, lastIds: string[] = []): PlayedScene[] {
  const fresh = available.filter((s) => !lastIds.includes(s.id));
  const stale = available.filter((s) => lastIds.includes(s.id));
  const shuffle = (xs: SceneDef[]) => xs.map((x) => ({ x, r: rand() })).sort((a, b) => a.r - b.r).map((o) => o.x);
  return [...shuffle(fresh), ...shuffle(stale)].slice(0, TALK_SCENES).map((scene) => ({ scene, turns: scene.make(rand) }));
}

// ---------------------------------------------------------------- respuesta y reacción

/** La respuesta escrita con su unidad: "14,7 millones" · "24,6%" · "2,5 veces" */
export function answerWithUnit(t: Pick<Turn, "answer" | "unit">): string {
  const n = num(t.answer);
  if (!t.unit) return n;
  if (t.unit === "%") return `${n}%`;
  return `${n} ${t.unit}`;
}

export type Verdict = "exact" | "close" | "zeros" | "bad" | "skip";

/** Cómo salió una respuesta. Vale en la unidad pedida o la cifra entera (14,7 o 14.700.000). */
export function judge(typed: number | null, t: Turn): Verdict {
  if (typed === null || !Number.isFinite(typed)) return "skip";
  const candidates = t.scale ? [typed, typed / t.scale] : [typed];
  const near = (x: number) => Math.abs(x - t.answer) <= Math.max(Math.abs(t.answer) * 0.005, (t.tol.abs ?? 0) / 4) + 1e-9;
  if (candidates.some(near)) return "exact";
  if (candidates.some((x) => withinTol(x, t.answer, t.tol))) return "close";
  if (candidates.some((x) => zerosOff(x, t.answer, t.tol))) return "zeros";
  return "bad";
}

export const verdictOk = (v: Verdict) => v === "exact" || v === "close";

const NICE = ["Exacto.", "Perfecto.", "Así es."];

/** A 3 cifras significativas, como se dice en una reunión: 155,25 → 155 · 13,57 → 13,6 · 3,39 → 3,39 */
export const sig3 = (x: number) => {
  if (x === 0) return 0;
  const p = 10 ** (Math.floor(Math.log10(Math.abs(x))) - 2);
  return Math.round(Math.round(x / p) * p * 100) / 100;
};

/** La respuesta como se dice: "unos 155 millones" si se redondeó, "14,7 millones" si no. */
export function sayAnswer(t: Pick<Turn, "answer" | "unit">): string {
  const r = sig3(t.answer);
  const txt = answerWithUnit({ answer: r, unit: t.unit });
  return r === t.answer ? txt : `unos ${txt}`;
}

/** Lo que contesta la persona, escrito. La primera frase depende de cómo te fue; siempre deja el número correcto. */
export function reaction(v: Verdict, t: Turn, k = 0): string {
  const right = sayAnswer(t);
  if (v === "exact") return NICE[k % NICE.length];
  if (v === "close") return `Bien, son ${right}.`;
  if (v === "zeros") return `Ojo con los ceros: son ${right}.`;
  if (v === "bad") return `No, la cuenta da ${right}.`;
  return `La cuenta da ${right}.`;
}

/** Cierre de la escena, después de la última reacción. */
export const CLOSE = ["Gracias, con eso cerramos.", "Listo, muy claro.", "Bien, sigamos con lo demás."];

// ---------------------------------------------------------------- ronda en curso

/** Una pregunta respondida: cómo salió, cuánto tardó y lo que se dijo ("14,7 millones"). */
export interface TalkAnswer {
  scene: string;
  /** pregunta de la escena, desde 0 */
  k: number;
  verdict: Verdict;
  ms: number;
  said: string;
}

export interface Msg {
  from: "them" | "me";
  text: string;
  /** pregunta todavía sin responder: no se ve escrita */
  hidden?: boolean;
  verdict?: Verdict;
  ms?: number;
}

/** Lo ya conversado en la escena `si`: pregunta, respuesta y reacción de cada una. */
export function transcript(p: PlayedScene, answers: TalkAnswer[], si: number): Msg[] {
  return answers.flatMap((r) => {
    const t = p.turns[r.k];
    const reply = reaction(r.verdict, t, si + r.k);
    const last = r.k === p.turns.length - 1;
    return [
      { from: "them", text: t.text },
      { from: "me", text: r.said, verdict: r.verdict, ms: r.ms },
      { from: "them", text: last ? `${reply} ${CLOSE[si % CLOSE.length]}` : reply },
    ] satisfies Msg[];
  });
}

/** Puntaje de lo respondido hasta ahora. */
export function talkScore(answers: TalkAnswer[]): { ok: number; onTime: number; total: number } {
  const ok = answers.filter((r) => verdictOk(r.verdict));
  return { ok: ok.length, onTime: ok.filter((r) => r.ms <= TALK_ON_TIME_MS).length, total: answers.length };
}

/** Escena y pregunta que siguen después de `n` respuestas. */
export const talkAt = (n: number) => ({ si: Math.floor(n / TALK_TURNS), ti: n % TALK_TURNS });

/**
 * Una ronda dejada a medias, con sus cifras: se sigue en la misma pregunta, desde lo ya conversado.
 * Vive en su propia clave, fuera del progreso: el puntaje de lo respondido ya está en el registro.
 */
export interface OpenTalk {
  day: string;
  /** momento de la entrada de la ronda en el registro (al seguir, se reemplaza) */
  at: number;
  /** tiempo jugado, sin las pausas */
  ms: number;
  scenes: { id: string; turns: Turn[] }[];
  results: TalkAnswer[];
}

export const openTalkToday = (o: OpenTalk | null, now: number) => (o && o.day === dayKey(now) ? o : null);

export const playedScenes = (o: OpenTalk): PlayedScene[] => o.scenes.map((s) => ({ scene: SCENE_BY_ID[s.id], turns: s.turns }));

const VERDICTS: Verdict[] = ["exact", "close", "zeros", "bad", "skip"];
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const isTurn = (x: Partial<Turn> | null) =>
  !!x && typeof x.text === "string" && isNum(x.answer) && !!x.tol && typeof x.tol === "object" && Array.isArray(x.steps)
  && (x.unit === undefined || typeof x.unit === "string") && (x.scale === undefined || isNum(x.scale));

/** Null si no se puede seguir: dañada, sin nada respondido o ya completa. */
export function cleanTalk(x: unknown): OpenTalk | null {
  if (!x || typeof x !== "object") return null;
  const { day, at, ms, scenes, results } = x as Partial<OpenTalk>;
  if (typeof day !== "string" || !isNum(at) || !isNum(ms) || !Array.isArray(scenes) || !Array.isArray(results)) return null;
  if (!scenes.length || !scenes.every((s) => !!s && !!SCENE_BY_ID[s.id] && Array.isArray(s.turns) && s.turns.length === TALK_TURNS && s.turns.every(isTurn))) return null;
  if (!results.length || results.length >= scenes.length * TALK_TURNS) return null;
  const inOrder = results.every((r, n) => {
    const { si, ti } = talkAt(n);
    return !!r && r.scene === scenes[si].id && r.k === ti && VERDICTS.includes(r.verdict) && isNum(r.ms) && typeof r.said === "string";
  });
  return inOrder ? { day, at, ms, scenes, results } : null;
}

export function loadTalk(kv: KV | null = store()): OpenTalk | null {
  try {
    const txt = kv?.getItem(TALK_OPEN_KEY);
    return txt ? cleanTalk(JSON.parse(txt)) : null;
  } catch {
    return null;
  }
}

export function saveTalk(o: OpenTalk | null, kv: KV | null = store()) {
  try {
    if (o) kv?.setItem(TALK_OPEN_KEY, JSON.stringify(o));
    else kv?.removeItem?.(TALK_OPEN_KEY);
  } catch {
    /* sin almacenamiento: no se podrá seguir, pero el puntaje ya está en el registro */
  }
}

/** Lo que dice la voz: la reacción a la respuesta anterior (si hay) y la pregunta, en palabras. */
export const spoken = (text: string) => spokenText(text);

// ---------------------------------------------------------------- registro

/** La última ronda: escenas, bien y a tiempo (de la entrada de ronda "cv"). */
export function talkLast(log: LogEntry[]): { ok: number; onTime: number; total: number } | null {
  for (let k = log.length - 1; k >= 0; k--) {
    const e = log[k];
    if (e.mode === "conversa" && e.key === TALK_ROUND_KEY) return { ok: e.a, onTime: e.b, total: e.answer ?? TALK_SCENES * TALK_TURNS };
  }
  return null;
}

/** Escenas de la última ronda, para no repetirlas en la siguiente. */
export function talkLastIds(log: LogEntry[]): string[] {
  const ids: string[] = [];
  let seenRound = false;
  for (let k = log.length - 1; k >= 0 && ids.length < TALK_SCENES; k--) {
    const e = log[k];
    if (e.mode !== "conversa") continue;
    if (e.key === TALK_ROUND_KEY) { if (seenRound) break; seenRound = true; continue; }
    const id = e.key.split(":")[1];
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

/** Mediana de tiempos, en ms. */
export function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
