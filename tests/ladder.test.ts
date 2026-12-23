import { describe, expect, it } from "vitest";
import { FIX_DAYS, MACHINE_INTERVAL, daysUntilDue, ladderOf, okDaysOf, pacing } from "../src/core/ladder";
import { DAY, newItem, review, type Attempt, type ItemState } from "../src/core/srs";

const T0 = new Date(2026, 11, 1, 10).getTime(); // hora local: los días se cuentan en hora local
const TARGET = 5000;

const item = (hist: Attempt[], interval = 3, due = T0 + 10 * DAY): ItemState => ({ interval, ease: 2.5, due, reps: hist.length, lapses: 0, history: hist });
const at = (day: number, ms: number, ok = true, hour = 0): Attempt => ({ ok, ms, at: T0 + day * DAY + hour * 3_600_000 });

describe("escalera del dominio", () => {
  it("sin la lección: por aprender", () => {
    expect(ladderOf(false, undefined, TARGET, T0).stage).toBe("nueva");
  });
  it("jefe aprobado: Aprendida, falta repasarla 2 días más", () => {
    const s = ladderOf(true, item([at(0, 4000)]), TARGET, T0);
    expect(s.stage).toBe("aprendida");
    expect(s.level).toBe(1);
    expect(s.next).toBe("Repasarla bien 2 días más");
  });
  it("3 aciertos el mismo día no la fijan: hacen falta 3 días distintos", () => {
    const s = ladderOf(true, item([at(0, 4000), at(0, 4000, true, 2), at(0, 4000, true, 4)]), TARGET, T0);
    expect(s.okDays).toBe(1);
    expect(s.stage).toBe("aprendida");
  });
  it("bien en 3 días distintos (el del jefe cuenta): Fijada", () => {
    const s = ladderOf(true, item([at(0, 12000), at(2, 12000), at(6, 12000)]), TARGET, T0 + 6 * DAY);
    expect(FIX_DAYS).toBe(3);
    expect(s.stage).toBe("fijada");
    expect(s.next).toBe("Para Fluida: bajar la mediana de 12,0 s a 10,0 s");
  });
  it("un error después de fijarla no la desfija, pero no la deja pasar a Fluida", () => {
    const s = ladderOf(true, item([at(0, 4000), at(2, 4000), at(6, 4000), at(14, 4000, false)]), TARGET, T0 + 14 * DAY);
    expect(s.stage).toBe("fijada");
    expect(s.next).toBe("Para Fluida: 3 repasos seguidos sin error");
  });
  it("mediana bajo 2× la meta: Fluida; bajo la meta: Automática; con intervalo de 21 días: Máquina", () => {
    const h = (ms: number) => [at(0, ms), at(2, ms), at(6, ms)];
    expect(ladderOf(true, item(h(8000)), TARGET, T0).stage).toBe("fluida");
    expect(ladderOf(true, item(h(10000)), TARGET, T0).stage).toBe("fluida"); // 10,0 s = 2× la meta, justo
    expect(ladderOf(true, item(h(5000), 18.8), TARGET, T0).stage).toBe("automatica");
    expect(ladderOf(true, item(h(4000), MACHINE_INTERVAL), TARGET, T0).stage).toBe("maquina");
    expect(ladderOf(true, item(h(4000), MACHINE_INTERVAL), TARGET, T0).next).toBeNull();
  });
  it("siguiendo el repaso real con aciertos rápidos llega a Máquina", () => {
    let st = review(newItem(T0), { ok: true, ms: 4000, at: T0 }, TARGET); // el jefe
    let t = T0;
    const seen: string[] = [];
    for (let k = 0; k < 8; k++) {
      t = st.due;
      st = review(st, { ok: true, ms: 4000, at: t }, TARGET);
      seen.push(ladderOf(true, st, TARGET, t).stage);
    }
    expect(seen[0]).toBe("aprendida"); // 2 días
    expect(seen[1]).toBe("automatica"); // 3 días distintos, mediana bajo la meta
    expect(seen).toContain("maquina");
    expect(seen.indexOf("maquina")).toBeGreaterThan(1);
  });
  it("vencida hace más de 2 días: apagada", () => {
    const st = item([at(0, 4000)], 1, T0 + DAY);
    expect(ladderOf(true, st, TARGET, T0 + 2 * DAY).fading).toBe(false);
    expect(ladderOf(true, st, TARGET, T0 + 4 * DAY).fading).toBe(true);
  });
  it("días hasta el próximo repaso", () => {
    expect(daysUntilDue(item([], 3, T0 + 2.5 * DAY), T0)).toBe(3);
    expect(daysUntilDue(item([], 3, T0 - DAY), T0)).toBe(0);
    expect(okDaysOf(item([at(0, 1, false), at(1, 1)]))).toBe(1);
  });
});

describe("lo nuevo, hasta dos a la vez", () => {
  const L = [{ id: "a", targetMs: TARGET }, { id: "b", targetMs: TARGET }, { id: "c", targetMs: TARGET }];
  it("sin nada aprendido: la primera, lista", () => {
    const p = pacing(L, () => false, () => undefined, T0);
    expect(p.next?.id).toBe("a");
    expect(p.ready).toBe(true);
  });
  it("con una fijándose, ya sugiere la segunda", () => {
    const items: Record<string, ItemState> = { a: item([at(0, 4000)]) };
    const p = pacing(L, (id) => id === "a", (id) => items[id], T0);
    expect(p.next?.id).toBe("b");
    expect(p.ready).toBe(true);
    expect(p.fixing.map((l) => l.id)).toEqual(["a"]);
  });
  it("con dos fijándose: espera y dice cuáles son", () => {
    const items: Record<string, ItemState> = { a: item([at(0, 4000)]), b: item([at(0, 4000)]) };
    const p = pacing(L, (id) => id !== "c", (id) => items[id], T0);
    expect(p.next?.id).toBe("c");
    expect(p.ready).toBe(false);
    expect(p.fixing.map((l) => l.id)).toEqual(["a", "b"]);
  });
  it("cuando se fija, sugiere la siguiente", () => {
    const items: Record<string, ItemState> = { a: item([at(0, 4000), at(2, 4000), at(6, 4000)]) };
    const p = pacing(L, (id) => id === "a", (id) => items[id], T0 + 6 * DAY);
    expect(p.ready).toBe(true);
    expect(p.next?.id).toBe("b");
  });
  it("todas aprendidas: no hay siguiente", () => {
    expect(pacing(L, () => true, () => item([at(0, 1), at(1, 1), at(2, 1)]), T0).next).toBeNull();
  });
});
