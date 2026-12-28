// Sesión diaria completa: hechos del Arsenal + habilidades aprendidas que toca repasar.
// Hito D: las habilidades se intercalan (nunca dos seguidas de la misma) y, con cada una,
// a veces entra una pregunta de su par confundible, que no se califica.
import { GENERATORS, problemExtras } from "./generators";
import { FACTS } from "./facts";
import { median } from "./mastery";
import { buildSession, rng, type Question } from "./session";
import { isDue } from "./srs";
import type { Progress } from "./storage";

export interface SkillRef {
  id: string; // id de la lección
  techniqueId: string;
}

export const SKILL_PROBLEMS = 3;
/** Mínimo de hechos del Arsenal en la sesión: las técnicas vencidas no los desplazan del todo. */
export const MIN_FACTS = 10;
/** Cuántas técnicas vencidas caben en una sesión de `length` preguntas (al menos 1). */
export const skillSlots = (length: number) => Math.max(1, Math.floor((length - Math.min(MIN_FACTS, Math.floor(length * 0.4))) / SKILL_PROBLEMS));
/** Máximo de preguntas de pares confundibles por sesión. */
export const BONUS_MAX = 2;
export const skillKey = (lessonId: string) => `s:${lessonId}`;

export function skillsDue(p: Progress, lessons: SkillRef[], now: number): SkillRef[] {
  return lessons.filter((l) => {
    if (!p.lessons[l.id] || !GENERATORS[l.techniqueId]) return false;
    const st = p.items[skillKey(l.id)];
    return !st || st.due <= now;
  });
}

/** Todo lo que toca repasar: hechos vencidos y técnicas aprendidas vencidas. Es justo lo que la sesión puede traer. */
export const dueKeys = (p: Progress, lessons: SkillRef[], now: number): string[] => [
  ...FACTS.filter((f) => p.items[f.id]?.history.length && isDue(p.items[f.id], now)).map((f) => f.id),
  ...skillsDue(p, lessons, now).map((l) => skillKey(l.id)),
];

/**
 * Reordena para que nunca queden dos seguidas con la misma clave, si se puede:
 * en cada paso toma la clave con más preguntas pendientes que no sea la anterior.
 * Mantiene el orden relativo de las preguntas de una misma clave.
 */
export function interleave<T extends { key: string }>(qs: T[]): T[] {
  const groups = new Map<string, T[]>();
  for (const q of qs) groups.set(q.key, [...(groups.get(q.key) ?? []), q]);
  const out: T[] = [];
  let prev = "";
  while (out.length < qs.length) {
    let best: string | null = null;
    for (const [k, g] of groups) {
      if (!g.length || k === prev) continue;
      if (best === null || g.length > groups.get(best)!.length) best = k;
    }
    if (best === null) best = prev; // solo queda una clave: no hay cómo separarlas
    out.push(groups.get(best)!.shift()!);
    prev = best;
  }
  return out;
}

/** true si hay dos preguntas seguidas con la misma clave. */
export const hasRepeats = (qs: { key: string }[]) => qs.some((q, i) => i > 0 && qs[i - 1].key === q.key);

function skillQuestion(l: SkillRef, rand: () => number, bonus = false): Question {
  const pr = GENERATORS[l.techniqueId](rand);
  return {
    key: skillKey(l.id), a: pr.a, b: pr.b, answer: pr.answer, op: pr.op, isNew: false, steps: pr.steps,
    ...problemExtras(pr), ...(bonus ? { bonus: true } : {}),
  };
}

/**
 * Preguntas de pares confundibles: para cada técnica vencida, su par aprendido que no vence hoy
 * entra con 1 pregunta (máximo BONUS_MAX por sesión). Obliga a elegir la técnica, no solo a aplicarla.
 */
export function bonusSkills(p: Progress, lessons: SkillRef[], due: SkillRef[], confuses: Record<string, string[]>, allDue: SkillRef[] = due): SkillRef[] {
  const dueIds = new Set(allDue.map((l) => l.id)); // las vencidas que quedaron para otra sesión tampoco entran de par
  const out: SkillRef[] = [];
  for (const d of due) {
    for (const id of confuses[d.id] ?? []) {
      const l = lessons.find((x) => x.id === id);
      if (!l || !p.lessons[id] || !GENERATORS[l.techniqueId] || dueIds.has(id) || out.includes(l)) continue;
      out.push(l);
      break; // un par por técnica vencida
    }
    if (out.length >= BONUS_MAX) break;
  }
  return out;
}

export function buildDaily(
  p: Progress,
  lessons: SkillRef[],
  now: number,
  seed = now,
  confuses: Record<string, string[]> = {},
): Question[] {
  const rand = rng(seed + 17);
  // las más atrasadas primero; las que no caben quedan para la próxima sesión
  const overdue = (l: SkillRef) => p.items[skillKey(l.id)]?.due ?? 0;
  const allDue = skillsDue(p, lessons, now).sort((x, y) => overdue(x) - overdue(y));
  const due = allDue.slice(0, skillSlots(p.settings.sessionLength));
  const graded = due.flatMap((l) => Array.from({ length: SKILL_PROBLEMS }, () => skillQuestion(l, rand)));
  const room = Math.max(0, p.settings.sessionLength - graded.length);
  const bonus = bonusSkills(p, lessons, due, confuses, allDue).slice(0, room).map((l) => skillQuestion(l, rand, true));
  const skillQs = interleave([...graded, ...bonus]);
  const length = Math.max(0, p.settings.sessionLength - skillQs.length);
  const facts = buildSession(p.items, { length, now, seed });
  // repartir las habilidades a lo largo de la sesión, entre los hechos
  const out = [...facts];
  skillQs.forEach((q, k) => {
    const pos = Math.floor(((k + 1) * out.length) / (skillQs.length + 1)) + k;
    out.splice(Math.min(pos, out.length), 0, q);
  });
  return separate(out);
}

/** Arregla dos seguidas con la misma clave: mueve la segunda al primer hueco donde no choque (adelante, o si no, atrás). */
export function separate<T extends { key: string }>(qs: T[]): T[] {
  const out = [...qs];
  const fits = (k: number, key: string) => (k === 0 || out[k - 1].key !== key) && (k === out.length || out[k].key !== key);
  for (let i = 1; i < out.length; i++) {
    if (out[i].key !== out[i - 1].key) continue;
    const [q] = out.splice(i, 1);
    let j = -1;
    for (let k = i; k <= out.length && j < 0; k++) if (fits(k, q.key)) j = k;
    for (let k = 0; k < i && j < 0; k++) if (fits(k, q.key)) j = k;
    out.splice(j < 0 ? i : j, 0, q);
  }
  return out;
}

/** Una habilidad se califica una vez por sesión: ok si todos sus problemas salieron bien. Reintentos y pares no califican. */
export function aggregateSkills(results: { key: string; ok: boolean; ms: number; retry?: boolean; bonus?: boolean }[]) {
  const by: Record<string, { ok: boolean; ms: number[] }> = {};
  for (const r of results) {
    if (!r.key.startsWith("s:") || r.retry || r.bonus) continue;
    by[r.key] ??= { ok: true, ms: [] };
    by[r.key].ok &&= r.ok;
    by[r.key].ms.push(r.ms);
  }
  return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, { ok: v.ok, ms: median(v.ms) }]));
}
