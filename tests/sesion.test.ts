import { describe, expect, it } from "vitest";
import { cleanOpen, loadOpen, nextOpen, openToday, recordAnswer, resumeClock, saveOpen, type AnswerLike } from "../src/core/sesion";
import { skillKey } from "../src/core/daily";
import { reviewSkill } from "../src/core/ladder";
import { DAY, newItem, review } from "../src/core/srs";
import { OPEN_KEY, STORAGE_KEY, dayKey, emptyProgress, load, save, type Progress } from "../src/core/storage";

const T0 = new Date(2026, 11, 22, 12).getTime();
const TARGET = 5000;
const K = skillKey("x11");
const ans = (key: string, ok: boolean, ms: number, more: Partial<AnswerLike> = {}): AnswerLike =>
  ({ key, a: 23, b: 11, answer: 253, ok, ms, skipped: false, retry: false, mode: "review", ...more });

const start = (): Progress => {
  const p = emptyProgress(T0 - 20 * DAY);
  p.items[K] = { interval: 4, ease: 2.5, due: T0 - DAY, reps: 2, lapses: 0, history: [{ ok: true, ms: 3000, at: T0 - 5 * DAY }] };
  p.stats = { days: [], sessions: 3, answers: 100 };
  return p;
};
/** Juega una ronda y devuelve el progreso después de cada respuesta. */
const play = (p0: Progress, rs: AnswerLike[]) => {
  const out: Progress[] = [];
  let p = p0;
  rs.forEach((r, i) => {
    p = recordAnswer(p, r, T0 + i * 1000, TARGET, { before: p0.items, results: rs.slice(0, i + 1) });
    out.push(p);
  });
  return out;
};

describe("cada respuesta cuenta al instante", () => {
  it("salir con 1 de 3 problemas respondidos ya deja la técnica calificada", () => {
    const [p] = play(start(), [ans(K, true, 4000)]);
    expect(p.items[K]).toEqual(reviewSkill(start().items[K], { ok: true, ms: 4000, at: T0 }, TARGET));
    expect(p.items[K].due).toBeGreaterThan(T0);
  });
  it("los 3 problemas son una sola calificación, igual a la de la sesión completa", () => {
    const steps = play(start(), [ans(K, true, 4000), ans(K, true, 9000), ans(K, true, 6000)]);
    const end = steps[2].items[K];
    expect(end).toEqual(reviewSkill(start().items[K], { ok: true, ms: 6000, at: T0 + 2000 }, TARGET));
    steps.forEach((s) => { expect(s.items[K].history).toHaveLength(2); expect(s.items[K].reps).toBe(3); });
  });
  it("un error manda aunque lo demás salga bien, y se cuenta una vez", () => {
    const end = play(start(), [ans(K, true, 4000), ans(K, false, 4000), ans(K, true, 800, { retry: true }), ans(K, true, 4000)])[3].items[K];
    expect(end.lapses).toBe(1);
    expect(end.reps).toBe(0);
    expect(end.history).toHaveLength(2);
    expect(end.due).toBeLessThanOrEqual(T0 + 3000);
  });
  it("reintentos y pares confundibles no califican, pero quedan en el registro", () => {
    const steps = play(start(), [ans(K, true, 4000, { bonus: true }), ans(K, true, 900, { retry: true })]);
    expect(steps[1].items[K]).toEqual(start().items[K]);
    expect(steps[1].log).toHaveLength(2);
  });
  it("sin ronda (lecciones, casos) una clave de técnica no se toca y no suma a las respuestas", () => {
    const p = recordAnswer(start(), ans(K, true, 4000), T0, TARGET);
    expect(p.items[K]).toEqual(start().items[K]);
    expect(p.stats).toEqual(start().stats);
  });
  it("el día cuenta desde la primera respuesta, una vez; las respuestas, de a una; la sesión, no", () => {
    const steps = play(start(), [ans("f:7x8", true, 1200, { a: 7, b: 8, answer: 56 }), ans(K, true, 4000), ans(K, true, 4000)]);
    expect(steps[0].stats).toEqual({ days: [dayKey(T0)], sessions: 3, answers: 101 });
    expect(steps[2].stats).toEqual({ days: [dayKey(T0)], sessions: 3, answers: 103 });
  });
  it("los hechos siguen igual: repaso al primer intento, relearn en el reintento", () => {
    const f = (ok: boolean, retry = false) => ans("f:7x8", ok, 1200, { a: 7, b: 8, answer: 56, retry });
    const steps = play(emptyProgress(T0), [f(false), f(true, true)]);
    expect(steps[0].items["f:7x8"]).toEqual(review(newItem(T0), { ok: false, ms: 1200, at: T0 }, TARGET));
    expect(steps[1].items["f:7x8"].history).toHaveLength(1);
    expect(steps[1].items["f:7x8"].interval).toBe(1);
  });
  it("no muta, y lo guardado se lee idéntico con el formato v2", () => {
    const p0 = start(), copy = structuredClone(p0);
    const [p] = play(p0, [ans(K, true, 4000)]);
    expect(p0).toEqual(copy);
    const m = new Map<string, string>();
    const kv = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    save(p, kv);
    expect(load(kv, T0)).toEqual(p);
  });
});

describe("sesión a medias", () => {
  const today = dayKey(T0);
  it("la sesión del día queda abierta hasta la última pregunta", () => {
    expect(nextOpen(null, today, false, { marks: ["fast", "bad"], total: 3 })).toEqual({ day: today, marks: ["fast", "bad"], total: 3 });
    expect(nextOpen(null, today, false, { marks: ["fast", "bad", "ok"], total: 3 })).toBeNull();
  });
  it("otra práctica dejada a medias suma el día, pero no da la sesión por hecha", () => {
    expect(nextOpen(null, today, false)).toEqual({ day: today, marks: [], total: 0 });
    expect(nextOpen(null, today, true)).toBeNull(); // el día ya estaba hecho
    const open = { day: today, marks: ["ok" as const], total: 15 };
    expect(nextOpen(open, today, true)).toBe(open); // no pisa la sesión abierta
  });
  it("la de ayer no se arrastra", () => {
    const open = { day: dayKey(T0 - DAY), marks: ["ok" as const], total: 15 };
    expect(openToday(open, T0)).toBeNull();
    expect(nextOpen(open, today, true)).toBeNull();
    expect(openToday({ ...open, day: today }, T0)).not.toBeNull();
  });
  it("vive en su propia clave, descarta lo dañado y nunca toca el progreso", () => {
    const m = new Map<string, string>([[STORAGE_KEY, "intacto"]]);
    const kv = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
    const open = { day: today, marks: ["fast" as const, "skip" as const], total: 15 };
    saveOpen(open, kv);
    expect(loadOpen(kv)).toEqual(open);
    saveOpen(null, kv);
    expect(m.has(OPEN_KEY)).toBe(false);
    m.set(OPEN_KEY, "{roto");
    expect(loadOpen(kv)).toBeNull();
    expect(cleanOpen({ day: today, marks: ["otra"], total: 3 })).toBeNull();
    expect(cleanOpen({ day: today, marks: [], total: -1 })).toBeNull();
    expect(m.get(STORAGE_KEY)).toBe("intacto");
  });
});

describe("el reloj se detiene fuera de la app", () => {
  it("descuenta el tiempo afuera", () => {
    expect(12_000 - resumeClock(1000, 3000, 11_000)).toBe(3000); // 2 s antes de salir + 1 s al volver
  });
  it("si la pregunta empezó con la app escondida, corre desde que vuelves", () => {
    expect(resumeClock(5000, 3000, 11_000)).toBe(11_000);
  });
});
