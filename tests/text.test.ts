import { describe, expect, it } from "vitest";
import { LESSONS } from "../src/content/lessons";
import { CASES } from "../src/core/casos";
import { lessonPacing } from "../src/core/ladder";
import { factsOfTier } from "../src/core/facts";
import { emptyProgress } from "../src/core/storage";
import { iconEm, iconFont, keepTogether } from "../src/ui/text";

const T0 = new Date(2026, 11, 21, 10).getTime();

describe("textos que no se cortan", () => {
  it("la cuenta y la cifra con su unidad van pegadas", () => {
    expect(keepTogether("7 × 8 = 56")).toBe("7\u00a0×\u00a08\u00a0=\u00a056");
    expect(keepTogether("de 6,0 s a 4,0 s")).toBe("de 6,0\u00a0s a 4,0\u00a0s");
    expect(keepTogether("bajo 2× la meta, sin errores")).toBe("bajo 2×\u00a0la meta, sin errores");
    expect(keepTogether("los 3 siguientes")).toBe("los 3 siguientes"); // "s" suelta, no el comienzo de una palabra
  });
  it("todo ícono cabe en su anillo (39 px de 56) y en su caja (42 px de 52)", () => {
    for (const l of LESSONS) {
      expect(iconFont(l.icon, 56 * 0.7, 19) * iconEm(l.icon), l.icon).toBeLessThanOrEqual(39.7);
      expect(iconFont(l.icon, 56 * 0.7, 19), l.icon).toBeGreaterThanOrEqual(11); // y se lee
    }
    for (const c of CASES) expect(17 * iconEm(c.icon), c.icon).toBeLessThanOrEqual(48);
  });
});

describe("lo nuevo con las tablas verdes", () => {
  it("sin las tablas del 2 al 9, la del 11 al 19 espera detrás de las demás", () => {
    const p = emptyProgress(T0);
    expect(LESSONS[0].id).toBe("a2");
    expect(lessonPacing(p, LESSONS, T0).next?.id).toBe(LESSONS[1].id);
    for (const l of LESSONS) if (l.id !== "a2") p.lessons[l.id] = { completedAt: T0, bestBoss: 9 };
    expect(lessonPacing(p, LESSONS, T0).next?.id).toBe("a2"); // no se pierde
  });
  it("con las tablas consolidadas, la ruta va en su orden", () => {
    const p = emptyProgress(T0);
    for (const f of factsOfTier("A1")) p.items[f.id] = { interval: 9, ease: 2.5, due: T0 + 864e5, reps: 3, lapses: 0, history: [1, 2, 3].map((k) => ({ ok: true, ms: 1200, at: T0 - k * 864e5 })) };
    expect(lessonPacing(p, LESSONS, T0).next?.id).toBe("a2");
  });
});
