import { describe, expect, it } from "vitest";
import { DAY, INTERVAL_MAX, fairSpacing, gradeFor, newItem, review, type ItemState } from "../src/core/srs";
import { isFading, rankOf } from "../src/core/mastery";
import { migrate } from "../src/core/storage";

const T0 = Date.UTC(2026, 9, 20, 12);

describe("repaso espaciado", () => {
  it("califica por tiempo", () => {
    expect(gradeFor(false, 500, 1500)).toBe("again");
    expect(gradeFor(true, 1200, 1500)).toBe("easy");
    expect(gradeFor(true, 2500, 1500)).toBe("good");
    expect(gradeFor(true, 4000, 1500)).toBe("hard");
  });
  it("los intervalos crecen con aciertos y se reinician con un error", () => {
    let s = newItem(T0);
    s = review(s, { ok: true, ms: 2000, at: T0 }, 1500);
    expect(s.interval).toBe(1);
    s = review(s, { ok: true, ms: 2000, at: T0 + DAY }, 1500);
    expect(s.interval).toBe(3);
    s = review(s, { ok: true, ms: 2000, at: T0 + 4 * DAY }, 1500);
    expect(s.interval).toBe(7.5);
    const before = s.ease;
    s = review(s, { ok: false, ms: 2000, at: T0 + 12 * DAY }, 1500);
    expect(s.interval).toBe(0);
    expect(s.reps).toBe(0);
    expect(s.lapses).toBe(1);
    expect(s.ease).toBeCloseTo(before - 0.2);
    expect(s.due).toBe(T0 + 12 * DAY);
  });
  it("ejemplo de la arquitectura: intervalo 6, facilidad 2,5", () => {
    const s = { ...newItem(T0), interval: 6, reps: 3, ease: 2.5 };
    expect(review(s, { ok: true, ms: 2000, at: T0 }, 1500).interval).toBe(15);
    expect(review(s, { ok: true, ms: 1000, at: T0 }, 1500).interval).toBe(19.5);
    expect(review(s, { ok: true, ms: 5000, at: T0 }, 1500).interval).toBe(7.2);
  });
  it("la facilidad se mantiene entre 1,3 y 2,8", () => {
    let s = newItem(T0);
    for (let i = 0; i < 20; i++) s = review(s, { ok: false, ms: 1, at: T0 }, 1500);
    expect(s.ease).toBe(1.3);
    for (let i = 0; i < 20; i++) s = review(s, { ok: true, ms: 1, at: s.due }, 1500);
    expect(s.ease).toBe(2.8);
  });
  it("guarda como máximo 12 intentos", () => {
    let s = newItem(T0);
    for (let i = 0; i < 30; i++) s = review(s, { ok: true, ms: 1000, at: T0 }, 1500);
    expect(s.history).toHaveLength(12);
  });
});

describe("rangos", () => {
  const withHist = (ms: number[], ok = true, interval = 3) => ({
    ...newItem(T0), interval, history: ms.map((m) => ({ ok, ms: m, at: T0 })),
  });
  it("calcula el rango con los últimos 3 intentos", () => {
    expect(rankOf(undefined)).toBe("nuevo");
    expect(rankOf(withHist([1000, 1000]))).toBe("fluido"); // provisorio
    expect(rankOf(withHist([1000, 1000]), 3000, true)).toBe("aprendiz"); // estricto
    expect(rankOf(withHist([5000]))).toBe("aprendiz");
    expect(rankOf(withHist([1000, 1000, 1000], false))).toBe("aprendiz");
    expect(rankOf(withHist([4000, 4000, 4000]))).toBe("aprendiz");
    expect(rankOf(withHist([2000, 2500, 2900]))).toBe("fluido");
    expect(rankOf(withHist([900, 1000, 1400]))).toBe("automatico");
    expect(rankOf(withHist([900, 1000, 1400], true, 21))).toBe("maquina");
  });
});

describe("reintento después de un error", () => {
  it("acierto: vuelve mañana, sin entrar al historial ni subir la facilidad", async () => {
    const { relearn } = await import("../src/core/srs");
    let s = review(newItem(T0), { ok: true, ms: 1000, at: T0 }, 1500);
    s = review(s, { ok: false, ms: 2500, at: T0 + 2 * DAY }, 1500); // error: intervalo 0
    const lapsed = s;
    const r = relearn(s, { ok: true, ms: 600, at: T0 + 2 * DAY + 60_000 });
    expect(r.interval).toBe(1);
    expect(r.due).toBe(T0 + 3 * DAY + 60_000);
    expect(r.ease).toBe(lapsed.ease);
    expect(r.history).toEqual(lapsed.history);
    expect(r.lapses).toBe(lapsed.lapses);
    // al día siguiente, un acierto normal salta a 3 días (no se queda en 1)
    expect(review(r, { ok: true, ms: 2000, at: T0 + 3 * DAY }, 1500).interval).toBe(3);
  });
  it("antes: un reintento rápido daba 2 días como si se supiera de memoria", () => {
    let s = review(newItem(T0), { ok: false, ms: 2500, at: T0 }, 1500);
    s = review(s, { ok: true, ms: 600, at: T0 + 60_000 }, 1500);
    expect(s.interval).toBe(2); // por eso los reintentos pasan por relearn
  });
  it("error en el reintento: sigue vencido y no castiga dos veces", async () => {
    const { relearn } = await import("../src/core/srs");
    const s = review(newItem(T0), { ok: false, ms: 2500, at: T0 }, 1500);
    const r = relearn(s, { ok: false, ms: 900, at: T0 + 60_000 });
    expect(r.due).toBe(T0 + 60_000);
    expect(r.ease).toBe(s.ease);
    expect(r.lapses).toBe(1);
    expect(r.history).toHaveLength(1);
  });
});

describe("repetir seguido no estira el plazo", () => {
  const ok = (at: number, ms = 1000) => ({ ok: true, ms, at });
  it("muchos aciertos en un día valen como uno; el rango sí los cuenta", () => {
    let s = newItem(T0);
    for (let k = 0; k < 6; k++) s = review(s, ok(T0 + k * 60_000), 1500);
    expect(s.interval).toBe(2); // antes: 703,6 días
    expect(s.reps).toBe(1);
    expect(s.due).toBe(T0 + 5 * 60_000 + 2 * DAY);
    expect(rankOf(s)).toBe("automatico");
  });
  it("adelantarse cuenta por los días que pasaron, nunca más que a tiempo", () => {
    const s: ItemState = { ...newItem(T0), interval: 10, due: T0 + 10 * DAY, reps: 3, history: [ok(T0)] };
    expect(review(s, ok(T0 + 1 * DAY), 1500).interval).toBe(10);
    expect(review(s, ok(T0 + 5 * DAY), 1500).interval).toBe(16.3);
    expect(review(s, ok(T0 + 10 * DAY), 1500).interval).toBe(32.5);
    for (let d = 0; d <= 10; d++) expect(review(s, ok(T0 + d * DAY), 1500).interval).toBeLessThanOrEqual(32.5);
    expect(review(s, { ok: false, ms: 1, at: T0 + DAY }, 1500).interval).toBe(0); // fallar antes sí mueve
  });
  it("una hora antes es a tiempo", () => {
    const s = review(newItem(T0), ok(T0), 1500);
    expect(review(s, ok(T0 + 2 * DAY - 3_600_000), 1500).interval).toBe(4);
  });
  it("a tiempo siempre, ninguno pasa de un trimestre", () => {
    let s = newItem(T0);
    for (let k = 0; k < 12; k++) { s = review(s, ok(s.due), 1500); expect(s.interval).toBeLessThanOrEqual(INTERVAL_MAX); }
    expect(s.interval).toBe(INTERVAL_MAX);
  });
});

describe("corregir los plazos que ya venían inflados", () => {
  const burst = (n: number, gap: number): ItemState => ({
    interval: 193.3, ease: 2.8, due: T0 + 193.3 * DAY, reps: 5, lapses: 0, history: Array.from({ length: n }, (_, k) => ({ ok: true, ms: 1000, at: T0 + k * gap })),
  });
  it("5 aciertos en un día: vuelve a los 2 días, con su rango y su historial", () => {
    const st = burst(5, 60_000), f = fairSpacing(st);
    expect(f.due).toBe(T0 + 4 * 60_000 + 2 * DAY);
    expect(f.history).toEqual(st.history);
    expect(f.reps).toBe(5);
    expect(rankOf(st)).toBe("maquina");
    expect(rankOf(f)).toBe("maquina");
  });
  it("5 días seguidos: a lo más unos días", () => {
    expect((fairSpacing(burst(5, DAY)).due - (T0 + 4 * DAY)) / DAY).toBeLessThan(16);
  });
  it("lo repasado con sus días no se toca, ni lo fallado, ni lo corto", () => {
    let s = newItem(T0);
    for (let k = 0; k < 6; k++) { s = review(s, { ok: true, ms: 1000, at: s.due }, 1500); expect(fairSpacing(s)).toBe(s); }
    const bad = review(burst(5, 60_000), { ok: false, ms: 1, at: T0 + DAY }, 1500);
    expect(fairSpacing(bad)).toBe(bad);
    expect(fairSpacing({ ...burst(5, 60_000), interval: 6 }).interval).toBe(6);
    expect(fairSpacing(newItem(T0))).toEqual(newItem(T0));
  });
  it("al cargar se corrige una sola vez y nada se pierde", () => {
    const old = { version: 2, items: { "f:2x2": burst(5, 60_000) }, lessons: {}, stats: {}, settings: {}, log: [], meta: { createdAt: T0, lastBackupAt: null } };
    const p = migrate(JSON.parse(JSON.stringify(old)), T0 + 9 * DAY);
    expect(isFading(p.items["f:2x2"], T0 + 9 * DAY)).toBe(true);
    // después, un plazo largo ganado se respeta aunque el historial guardado sea reciente
    const later = { ...p, items: { "f:2x2": burst(5, 60_000) } };
    expect(migrate(JSON.parse(JSON.stringify(later)), T0).items["f:2x2"].interval).toBe(193.3);
  });
});
