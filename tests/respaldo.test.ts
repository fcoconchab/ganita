import { describe, expect, it } from "vitest";
import { FACTS, FACT_BY_ID, factStrategy } from "../src/core/facts";
import { FACT_DRILL, STRATEGY_WHY, factDrill, factDrillKey, factPicture, factSiblings, nearSiblings, type Tone } from "../src/core/respaldo";
import { rng } from "../src/core/session";
import { newItem, review } from "../src/core/srs";
import { isCalibrationEntry } from "../src/core/timing";
import { LESSON_OF_BACKUP } from "../src/content/learn";
import { LESSONS } from "../src/content/lessons";

const value = (expr: string) => {
  const [l, r] = expr.replace(/\./g, "").replace(/^(quedan|se quitan) /, "").split(" = ");
  if (!r || /^la mitad/.test(l)) return null;
  const js = l.replace(/×/g, "*").replace(/(\d+)²/g, "($1*$1)");
  return { left: Function(`return ${js}`)() as number, right: Number(r) };
};

describe("ficha de un hecho", () => {
  it("todo hecho tiene su porqué", () => {
    for (const f of FACTS) expect(STRATEGY_WHY[factStrategy(f).name], f.id).toBeTruthy();
  });

  it("el dibujo tiene tantas casillas como el resultado, sin encimarse ni salirse", () => {
    for (const f of FACTS.filter((x) => !x.pow)) {
      const p = factPicture(f)!;
      expect(p, f.id).not.toBeNull();
      const area = (...t: Tone[]) => p.blocks.filter((b) => t.includes(b.tone)).reduce((n, b) => n + b.w * b.h, 0);
      expect(area("base", "add"), f.id).toBe(f.answer);
      const seen = new Set<string>();
      for (const b of p.blocks) {
        expect(b.w > 0 && b.h > 0, f.id).toBe(true);
        for (let x = b.x; x < b.x + b.w; x++) for (let y = b.y; y < b.y + b.h; y++) {
          expect(x < p.cols && y < p.rows && !seen.has(`${x},${y}`), `${f.id} ${x},${y}`).toBe(true);
          seen.add(`${x},${y}`);
        }
      }
      expect(new Set(p.legend.map((l) => l.tone))).toEqual(new Set(p.blocks.map((b) => b.tone)));
    }
  });

  it("las cuentas de la leyenda son ciertas", () => {
    let n = 0;
    for (const f of FACTS.filter((x) => !x.pow)) for (const l of factPicture(f)!.legend) {
      const v = value(l.text);
      if (!v) continue;
      n++;
      expect(v.left, `${f.id}: ${l.text}`).toBe(v.right);
    }
    expect(n).toBeGreaterThan(200);
    // la mitad de ×10: 5 × 7 es la mitad de 70
    expect(factPicture(FACT_BY_ID["f:5x7"])!.legend[0].text).toBe("la mitad de 70 = 35");
  });

  it("las potencias no llevan dibujo", () => expect(factPicture(FACT_BY_ID["f:7^3"])).toBeNull());

  it("los hermanos comparten respaldo y nivel", () => {
    expect(factSiblings(FACT_BY_ID["f:4x8"]).map((f) => f.id)).toEqual(["f:3x4", "f:4x4", "f:4x6", "f:4x7"]);
    expect(factSiblings(FACT_BY_ID["f:7x7"])).toEqual([]);
    // en los niveles grandes se muestran los más parecidos, no los primeros de la tabla
    expect(nearSiblings(FACT_BY_ID["f:7x14"], 4).map((f) => f.id)).toEqual(["f:7x13", "f:6x14", "f:8x14", "f:7x15"]);
  });

  it("la práctica corta pregunta el hecho 3 veces, nunca seguidas, con otros 3 distintos del nivel", () => {
    for (const f of FACTS) for (const seed of [1, 7, 99]) {
      const qs = factDrill(f.id, {}, rng(seed));
      expect(qs, f.id).toHaveLength(FACT_DRILL);
      expect(qs.filter((q) => q.id === f.id)).toHaveLength(3);
      expect(new Set(qs.map((q) => q.id)).size).toBe(4);
      qs.forEach((q, k) => {
        expect(q.answer).toBe(q.op === "^" ? q.a ** q.b : q.a * q.b);
        expect(FACT_BY_ID[q.id].tier).toBe(f.tier);
        if (k) expect(q.id).not.toBe(qs[k - 1].id);
      });
    }
  });

  it("entre los hermanos elige primero los más flojos", () => {
    const at = 1_000_000;
    let good = newItem(at);
    for (let k = 0; k < 3; k++) good = review(good, { ok: true, ms: 900, at: at + k }, 1500);
    const items = { "f:3x4": good, "f:4x4": good };
    for (const seed of [1, 2, 3, 4]) {
      const ids = factDrill("f:4x8", items, rng(seed)).map((q) => q.id);
      expect(ids).toContain("f:4x6");
      expect(ids).toContain("f:4x7");
    }
  });

  it("la práctica corta no mueve el repaso ni entra a la calibración", () => {
    const key = factDrillKey("f:5x7");
    expect(key.startsWith("f:")).toBe(false);
    expect(FACT_BY_ID[key]).toBeUndefined();
    expect(isCalibrationEntry({ at: 0, key, a: 5, b: 7, ms: 900, ok: true, mode: "review" })).toBe(false);
  });

  it("los respaldos con lección apuntan a una que existe", () => {
    const names = new Set(FACTS.map((f) => factStrategy(f).name));
    for (const [name, id] of Object.entries(LESSON_OF_BACKUP)) {
      expect(names.has(name), name).toBe(true);
      expect(LESSONS.some((l) => l.id === id), id).toBe(true);
    }
  });
});
