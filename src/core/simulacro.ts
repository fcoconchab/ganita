// Simulacro de entrevista (hito E): una sola persona entrevista de principio a fin, en tres partes y con reloj.
//   1. Preguntas habladas: 6 cuentas cortas de lo ya aprendido y de las tablas, sin corrección en el momento.
//   2. Estimación: armas los supuestos, sacas el total y recién ahí ves el dato real.
//   3. Mini caso: uno de los 10, con sus pasos y su conclusión.
// Al final, una evaluación en tres criterios (cálculo, ritmo, criterio). Lo que no has aprendido no resta: si sale mal,
// se anota como lo que conviene aprender. Todo se prueba en tests/simulacro.test.ts.
import { DATO_BY_ID } from "../content/datos";
import { ESTIMACIONES, EST_BY_ID, type EstDef, type EstFactor } from "../content/estimaciones";
import { CASES, CASE_BY_ID, casePassed, type CaseDef } from "./casos";
import { TALK_ON_TIME_MS, judge, verdictOk, type Verdict } from "./conversa";
import { fmt } from "./facts";
import { earRound, type EarDeps, type EarQuestion } from "./oido";
import { SIM_OPEN_KEY, dayKey, store, type KV, type LogEntry } from "./storage";

export const SIM_SPOKEN = 6;
/** Cuántas de las 6 son técnicas aprendidas (el resto, tablas). */
const SIM_SKILLS = 4;
/** "A tiempo" en las habladas: la misma pausa de Conversación. */
export const SIM_ON_TIME_MS = TALK_ON_TIME_MS;
/** Meta de la estimación: elegir supuestos y calcular. */
export const EST_GOAL_MS = 120_000;
/** Margen de la cuenta de la estimación: los supuestos no son más exactos que eso. */
export const EST_TOL = { rel: 0.1 };
/** Un total está en el orden correcto si queda a menos de 2 veces del real. */
export const EST_NEAR = 2;

export const SIM_KEY = "sm";
export const estKey = (id: string) => `sm:e:${id}`;

/** Quién entrevista: calza con la voz elegida. */
export const HOSTS = {
  dora: { name: "Javiera", role: "Socia de una consultora" },
  alex: { name: "Tomás", role: "Socio de una consultora" },
};
export type Host = (typeof HOSTS)["dora"];

/** Lo que dice entre una parte y otra. */
export const LINES = [
  "Gracias por venir. Partamos con cuentas cortas.",
  "Bien. Ahora una estimación.",
  "Gracias. Pasemos al caso.",
  "Eso es todo. Muchas gracias.",
];

// ---------------------------------------------------------------- armar

export interface SimPlan {
  spoken: EarQuestion[];
  est: string;
  caso: string;
  /** lecciones que esa parte usa y que no estaban aprendidas al empezar */
  estMissing: string[];
  casoMissing: string[];
}

/** Lecciones que usa un caso, sin repetir. */
export const caseNeeds = (c: CaseDef) => [...new Set([c.after, ...c.uses])];

/** El caso con menos técnicas por aprender; entre los empatados, primero los nunca aprobados y distintos del último. */
export function pickCase(learned: (id: string) => boolean, log: LogEntry[], rand: () => number, last?: string): { id: string; missing: string[] } {
  const scored = CASES.map((c) => ({
    id: c.id, missing: caseNeeds(c).filter((id) => !learned(id)),
    again: c.id === last ? 1 : 0, passed: casePassed(log, c.id) ? 1 : 0, r: rand(),
  }));
  scored.sort((a, b) => a.missing.length - b.missing.length || a.again - b.again || a.passed - b.passed || a.r - b.r);
  // si el único listo es el que acaba de salir, se repite: trae números nuevos
  return { id: scored[0].id, missing: scored[0].missing };
}

/** Una estimación que no haya salido en los simulacros anteriores; cuando ya salieron todas, la más antigua. */
export function pickEst(log: LogEntry[], rand: () => number): string {
  const seen = new Map<string, number>();
  for (const e of log) if (e.key.startsWith("sm:e:")) seen.set(e.key.slice(5), e.at);
  return ESTIMACIONES.map((e) => ({ id: e.id, at: seen.get(e.id) ?? 0, r: rand() })).sort((a, b) => a.at - b.at || a.r - b.r)[0].id;
}

/** Las habladas: tablas primero, para entrar en calor, y después técnicas aprendidas, sin repetir una seguida. */
export function spokenRound(deps: EarDeps, rand: () => number): EarQuestion[] {
  const round = earRound(deps, rand);
  // con una sola técnica aprendida, dos preguntas de ella bastan
  const skills = round.filter((q) => q.lesson).slice(0, Math.min(SIM_SKILLS, deps.lessons.length * 2));
  const facts = round.filter((q) => !q.lesson);
  return [...facts.slice(0, SIM_SPOKEN - skills.length), ...skills].map((q) => ({ ...q, key: `sm:${q.key}` }));
}

export function buildSim(deps: EarDeps, learned: (id: string) => boolean, log: LogEntry[], rand: () => number): SimPlan {
  const last = [...log].reverse().find((e) => e.mode === "caso" && /^cp?:[^:]+$/.test(e.key))?.key.split(":")[1];
  const caso = pickCase(learned, log, rand, last);
  return {
    spoken: spokenRound(deps, rand), est: pickEst(log, rand), caso: caso.id, casoMissing: caso.missing,
    estMissing: learned("mag") || learned("fermi") ? [] : ["mag"],
  };
}

// ---------------------------------------------------------------- estimación

const clean = (x: number) => Number(x.toPrecision(12));

/** Lo elegido en cada supuesto; los que vienen dados ya están puestos. */
export const startPicks = (e: EstDef): (number | null)[] => e.factors.map((f) => (f.options.length === 1 ? 0 : null));
export const allPicked = (picks: (number | null)[]): picks is number[] => picks.every((p) => p !== null);

const factorText = (f: EstFactor, k: number) => f.options[k].calc ?? f.options[k].text;

/** El total con los supuestos elegidos, en la unidad de la respuesta. */
export const estTotal = (e: EstDef, picks: number[]) =>
  clean(e.factors.reduce((t, f, k) => { const v = f.options[picks[k]].v; return k === 0 ? v : f.op === "×" ? t * v : t / v; }, 0) / (e.ones ? 1e6 : 1));

/** La cuenta escrita: "7 × 15% × 2 × 360". Los factores que valen 1 no se escriben. */
export function estChain(e: EstDef, picks: (number | null)[]): { op: string; text: string | null }[] {
  return e.factors
    .map((f, k) => ({ op: k === 0 ? "" : f.op, text: picks[k] === null ? null : factorText(f, picks[k]!), one: k > 0 && picks[k] !== null && f.options.length === 1 && f.options[0].v === 1 }))
    .filter((x) => !x.one)
    .map(({ op, text }) => ({ op, text }));
}

/** 3 cifras significativas para mostrar un paso que no sale redondo. */
const show = (x: number) => {
  const r = Number(x.toPrecision(3));
  return Math.abs(r - x) < Math.abs(x) * 1e-9 || Number.isInteger(x) ? fmt(clean(x)) : fmt(r);
};

/** El camino, de a dos números: "7 × 15% = 1,05". */
export function estSteps(e: EstDef, picks: number[]): string[] {
  const out: string[] = [];
  let t = e.factors[0].options[picks[0]].v;
  e.factors.forEach((f, k) => {
    if (k === 0) return;
    const v = f.options[picks[k]].v;
    if (v === 1) return;
    const next = clean(f.op === "×" ? t * v : t / v);
    const exact = show(next) === fmt(next);
    out.push(`${show(t)} ${f.op} ${factorText(f, picks[k])} ${exact ? "=" : "≈"} ${show(next)}`);
    t = next;
  });
  out.push(`= ${show(estTotal(e, picks))}${e.unit ? ` ${e.unit}` : ""}`);
  return out;
}

/** El dato real, en la unidad de la respuesta. */
export const estReal = (e: EstDef) => clean(DATO_BY_ID[e.id].value / (e.unit === "millones" ? 1e6 : 1));

/** Cuántas veces del real quedó el total (siempre 1 o más). */
export function estOff(e: EstDef, picks: number[]): number {
  const r = estTotal(e, picks) / estReal(e);
  return r >= 1 ? r : 1 / r;
}

export const judgeEst = (e: EstDef, picks: number[], typed: number | null): Verdict =>
  judge(typed, { answer: estTotal(e, picks), unit: e.unit, ...(e.unit ? { scale: 1e6 } : {}), tol: EST_TOL, text: "", steps: [] });

/** Los supuestos que no son el sensato, con su porqué. */
export const estMisses = (e: EstDef, picks: number[]) => e.factors.map((f, k) => ({ f, k })).filter(({ f, k }) => picks[k] !== f.good);

/** Qué decir del total contra el real. */
export function offText(off: number): string {
  if (off < 1.1) return "Casi clavado";
  if (off <= 1.5) return "Muy cerca del real";
  if (off <= EST_NEAR) return "En el orden correcto";
  if (off < 10) return `A ${fmt(off < 3 ? Math.round(off * 10) / 10 : Math.round(off))} veces del real`;
  return "A un cero o más del real";
}

// ---------------------------------------------------------------- resultados

export interface SpokenResult { ok: boolean; ms: number; skipped: boolean; typed?: number }
export interface EstResult { picks: number[]; typed: number | null; verdict: Verdict; ms: number }
export interface CasoResult { steps: { title: string; ok: boolean; ms: number }[]; conclusionOk: boolean; ms: number }

/** El simulacro en curso o terminado. Las partes se guardan enteras: al volver se sigue en la primera sin resultado. */
export interface Sim {
  day: string;
  paper: boolean;
  plan: SimPlan;
  spoken: SpokenResult[] | null;
  est: EstResult | null;
  caso: CasoResult | null;
}

/** Parte que sigue: 0 habladas, 1 estimación, 2 caso, 3 evaluación. */
export const partOf = (s: Pick<Sim, "spoken" | "est" | "caso">) => (!s.spoken ? 0 : !s.est ? 1 : !s.caso ? 2 : 3);
export const PARTS = ["Preguntas habladas", "Estimación", "Mini caso"];

/** 0 por trabajar · 1 en camino · 2 firme */
export type Level = 0 | 1 | 2;
export const LEVEL_TEXT = ["Por trabajar", "En camino", "Firme"];

export interface Criterion { id: "calculo" | "ritmo" | "criterio"; title: string; level: Level; line: string }

export interface Next {
  kind: "aprender" | "practicar" | "tabla" | "caso";
  /** lección, hecho o caso */
  id: string;
}

export interface Report {
  ok: number;
  counted: number;
  onTime: number;
  timed: number;
  ms: number;
  criteria: Criterion[];
  passed: boolean;
  title: string;
  body: string;
  /** hubo errores en algo que no habías aprendido: no restaron */
  spared: string[];
  next: Next[];
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** La evaluación. Requiere las tres partes. `order` son las lecciones de la ruta, para sugerir primero lo que va antes. */
export function evaluate(s: Sim, order: readonly string[] = []): Report {
  const spoken = s.spoken ?? [], est = s.est!, caso = s.caso!;
  const e = EST_BY_ID[s.plan.est], c = CASE_BY_ID[s.plan.caso];
  const estOk = verdictOk(est.verdict);
  const stepsOk = caso.steps.filter((x) => x.ok).length;
  const casoOk = stepsOk === caso.steps.length;
  // lo no aprendido solo cuenta si salió bien
  const estCounts = estOk || !s.plan.estMissing.length;
  const casoTotal = s.plan.casoMissing.length ? stepsOk : caso.steps.length;
  const spokenOk = spoken.filter((x) => x.ok).length;

  const ok = spokenOk + (estOk ? 1 : 0) + stepsOk;
  const counted = spoken.length + (estCounts ? 1 : 0) + casoTotal;
  // el ritmo mira solo lo que salió bien: un error rápido no es ritmo, y con menos de la mitad buena no alcanza para "Firme"
  const onTime = spoken.filter((x) => x.ok && x.ms <= SIM_ON_TIME_MS).length + (estOk && est.ms <= EST_GOAL_MS ? 1 : 0) + (casoOk && caso.ms <= c.goalMs ? 1 : 0);
  const timed = spokenOk + (estOk ? 1 : 0) + (casoOk ? 1 : 0);

  const off = estOff(e, est.picks);
  const near = off <= EST_NEAR;
  const conclCounts = caso.conclusionOk || !s.plan.casoMissing.length;
  const sense = (near ? 1 : 0) + (caso.conclusionOk ? 1 : 0), senseOf = 1 + (conclCounts ? 1 : 0);

  const share = counted ? ok / counted : 0;
  const pace = timed ? onTime / timed : 0;
  const criteria: Criterion[] = [
    { id: "calculo", title: "Cálculo", level: share >= 0.85 ? 2 : share >= 0.6 ? 1 : 0, line: `${ok} de ${counted} cuentas bien` },
    { id: "ritmo", title: "Ritmo", level: pace >= 0.75 && timed * 2 >= spoken.length + 2 ? 2 : pace >= 0.4 ? 1 : 0, line: timed ? `${onTime} de ${timed} ${plural(timed, "respuesta buena", "respuestas buenas")} a tiempo` : "Sin respuestas buenas que medir" },
    {
      id: "criterio", title: "Criterio", level: sense === senseOf ? 2 : sense > 0 ? 1 : 0,
      line: `${near ? "Estimación en el orden correcto" : "Estimación lejos del real"}${conclCounts ? `, conclusión ${caso.conclusionOk ? "bien" : "equivocada"}` : ""}`,
    },
  ];
  const [calc, rit, crit] = criteria.map((x) => x.level);
  const spared = [...(!estOk ? s.plan.estMissing : []), ...(!casoOk || !caso.conclusionOk ? s.plan.casoMissing : [])].filter((id, k, xs) => xs.indexOf(id) === k);
  const firm = calc === 2 && rit === 2 && crit === 2;
  const passed = firm && !spared.length;

  const weakest = calc <= rit && calc <= crit ? "calculo" : crit <= rit ? "criterio" : "ritmo";
  const advice = {
    calculo: "Primero la exactitud: di cada resultado en voz alta con su unidad antes de escribirlo.",
    ritmo: "Las cuentas salen. Ahora falta que salgan antes de que alguien saque la calculadora.",
    criterio: "Las cuentas salen. Antes de decir un número, pregúntate si tiene sentido.",
  }[weakest];
  const title = passed ? "Pasas a la siguiente ronda" : firm ? "Firme en lo que ya sabes" : calc >= 1 && calc + rit + crit >= 4 ? "Estás muy cerca" : "Ya sabes qué entrenar";
  const body = passed ? "Exacto, a tiempo y con criterio. Repítelo otro día: cambian las preguntas, la estimación y el caso."
    : firm ? "Lo que falló usa técnicas que todavía no aprendes, así que no restó." : advice;

  return { ok, counted, onTime, timed, ms: totalMs(s), criteria, passed, title, body, spared, next: nextSteps(s, spared, order) };
}

const totalMs = (s: Sim) => (s.spoken ?? []).reduce((t, x) => t + x.ms, 0) + (s.est?.ms ?? 0) + (s.caso?.ms ?? 0);

/** Hasta 3 cosas que conviene hacer: aprender lo que faltó, practicar lo que falló y repetir el caso. */
function nextSteps(s: Sim, spared: string[], order: readonly string[]): Next[] {
  const pos = (id: string) => { const k = order.indexOf(id); return k < 0 ? 999 : k; };
  const out: Next[] = [...spared].sort((a, b) => pos(a) - pos(b)).slice(0, 2).map((id) => ({ kind: "aprender", id }));
  s.plan.spoken.forEach((q, k) => {
    if (s.spoken?.[k]?.ok) return;
    out.push(q.lesson ? { kind: "practicar", id: q.lesson } : { kind: "tabla", id: q.key.replace(/^sm:o:/, "") });
  });
  if (s.est && !s.plan.estMissing.length && (!verdictOk(s.est.verdict) || estOff(EST_BY_ID[s.plan.est], s.est.picks) > EST_NEAR)) out.push({ kind: "practicar", id: "fermi" });
  if (s.caso && !s.plan.casoMissing.length && (!s.caso.conclusionOk || s.caso.steps.some((x) => !x.ok))) out.push({ kind: "caso", id: s.plan.caso });
  const seen = new Set<string>();
  return out.filter((n) => !seen.has(n.kind + n.id) && !!seen.add(n.kind + n.id)).slice(0, 3);
}

// ---------------------------------------------------------------- registro

/** Los simulacros terminados, del más antiguo al más nuevo (la entrada "sm" del registro). */
export function simHistory(log: LogEntry[]): { at: number; ok: number; counted: number; onTime: number; passed: boolean; ms: number }[] {
  return log.filter((e) => e.mode === "simulacro" && e.key === SIM_KEY).map((e) => ({ at: e.at, ok: e.a, counted: e.answer ?? 0, onTime: e.b, passed: e.ok, ms: e.ms }));
}

/** De los 10 mini casos, cuántos puedes tomar con todo aprendido. */
export const casesReady = (learned: (id: string) => boolean) => CASES.filter((c) => caseNeeds(c).every(learned)).length;

// ---------------------------------------------------------------- a medias

export const openSimToday = (s: Sim | null, now: number) => (s && s.day === dayKey(now) && partOf(s) > 0 && partOf(s) < 3 ? s : null);

const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const isIds = (x: unknown): x is string[] => Array.isArray(x) && x.every((v) => typeof v === "string");

/** Null si no se puede seguir: dañado, de otra versión del contenido o sin ninguna parte terminada. */
export function cleanSim(x: unknown): Sim | null {
  if (!x || typeof x !== "object") return null;
  const { day, paper, plan, spoken, est, caso } = x as Partial<Sim>;
  if (typeof day !== "string" || typeof paper !== "boolean" || !plan || typeof plan !== "object") return null;
  const e = EST_BY_ID[plan.est];
  if (!e || !CASE_BY_ID[plan.caso] || !isIds(plan.estMissing) || !isIds(plan.casoMissing) || !Array.isArray(plan.spoken)) return null;
  if (!plan.spoken.every((q) => !!q && typeof q.key === "string" && isNum(q.answer) && Array.isArray(q.steps))) return null;
  if (!Array.isArray(spoken) || spoken.length !== plan.spoken.length || !spoken.every((r) => !!r && typeof r.ok === "boolean" && isNum(r.ms))) return null;
  if (est && !(Array.isArray(est.picks) && est.picks.length === e.factors.length && est.picks.every((p, k) => !!e.factors[k].options[p]) && isNum(est.ms) && typeof est.verdict === "string")) return null;
  if (caso) return null; // terminado: ya está en el registro
  return { day, paper, plan, spoken, est: est ?? null, caso: null };
}

export function loadSim(kv: KV | null = store()): Sim | null {
  try {
    const txt = kv?.getItem(SIM_OPEN_KEY);
    return txt ? cleanSim(JSON.parse(txt)) : null;
  } catch {
    return null;
  }
}

export function saveSim(s: Sim | null, kv: KV | null = store()) {
  try {
    if (s) kv?.setItem(SIM_OPEN_KEY, JSON.stringify(s));
    else kv?.removeItem?.(SIM_OPEN_KEY);
  } catch {
    /* sin almacenamiento: no se podrá seguir, pero cada respuesta ya está en el registro */
  }
}
