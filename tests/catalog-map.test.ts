import { describe, expect, it } from "vitest";
import catalog from "../src/content/techniques.json";
import { LESSONS } from "../src/content/lessons";
import { ARSENAL_OF } from "../src/content/learn";
import { ALL_TIERS } from "../src/core/facts";
import { catalogSections, exampleLines, levelCounts, matchesQuery, normalize, type Catalog } from "../src/core/catalog";

const cat = catalog as Catalog;
const lessonTech = new Set(LESSONS.map((l) => l.techniqueId));
const hasLesson = (id: string) => lessonTech.has(id);

describe("mapa del catálogo", () => {
  it("sin filtro: una sección por rama, en el orden del catálogo, con todas las técnicas", () => {
    const s = catalogSections(cat, hasLesson);
    expect(s.map((x) => x.branch.code)).toEqual(cat.branches.map((b) => b.code));
    expect(s.reduce((n, x) => n + x.items.length, 0)).toBe(cat.techniques.length);
    for (const x of s) {
      expect(x.items.length).toBe(x.total);
      const lv = x.items.map((t) => t.level);
      expect(lv).toEqual([...lv].sort((a, b) => a - b));
    }
  });

  it("cuenta las técnicas con lección: cada lección apunta a una técnica del catálogo", () => {
    const s = catalogSections(cat, hasLesson);
    for (const l of LESSONS) expect(cat.techniques.some((t) => t.id === l.techniqueId), l.id).toBe(true);
    expect(s.reduce((n, x) => n + x.withLesson, 0)).toBe(lessonTech.size);
  });

  it("dentro de un nivel respeta el orden del catálogo", () => {
    const mul = catalogSections(cat, hasLesson).find((x) => x.branch.code === "MUL")!;
    const n2 = mul.items.filter((t) => t.level === 2).map((t) => t.id);
    const orig = cat.techniques.filter((t) => t.branch === "MUL" && t.level === 2).map((t) => t.id);
    expect(n2).toEqual(orig);
  });

  it("busca sin tildes ni mayúsculas, por varias palabras y por rama", () => {
    expect(normalize("Raíz Cúbica  ×11")).toBe("raiz cubica x11");
    const s = catalogSections(cat, hasLesson, { query: "raiz cubica" });
    expect(s.map((x) => x.branch.code)).toEqual(["RAI"]);
    expect(s[0].items.some((t) => t.id === "rai.raiz-cubica-de-un-cubo-perfecto")).toBe(true);
    const t = cat.techniques.find((x) => x.id === "mul.x11-y-x101")!;
    expect(matchesQuery(t, "Multiplicación", "multiplicacion 11")).toBe(true);
    expect(matchesQuery(t, "Multiplicación", "x11 vedico calendario")).toBe(false);
    expect(catalogSections(cat, hasLesson, { query: "zzzz" })).toEqual([]);
  });

  it("filtra por nivel y deja fuera las ramas vacías", () => {
    const s = catalogSections(cat, hasLesson, { level: 5 });
    const n5 = cat.techniques.filter((t) => t.level === 5);
    expect(s.reduce((n, x) => n + x.items.length, 0)).toBe(n5.length);
    for (const x of s) {
      expect(x.items.length).toBeGreaterThan(0);
      expect(x.items.every((t) => t.level === 5)).toBe(true);
    }
    const counts = levelCounts(cat);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(cat.techniques.length);
    expect(counts[5]).toBe(n5.length);
  });

  it("parte los ejemplos en líneas", () => {
    expect(exampleLines("7×8 = 56   9×6 = 54")).toEqual(["7×8 = 56", "9×6 = 54"]);
    expect(exampleLines("97² → 94|09 = 9.409\n106² → 112|36 = 11.236")).toEqual(["97² → 94|09 = 9.409", "106² → 112|36 = 11.236"]);
  });

  it("los textos del catálogo usan punto de miles (salvo años y fechas)", () => {
    const plain = /(?<![\d,.\-])\d{4,}(?!\d|[,\-]\d)/g;
    for (const t of cat.techniques) {
      for (const f of [t.name, t.summary, t.example, t.note ?? ""]) {
        for (const m of f.matchAll(plain)) {
          const n = Number(m[0]);
          const year = m[0].length === 4 && n >= 1900 && n <= 2099;
          expect(year, `${t.id}: ${m[0]} en "${f}"`).toBe(true);
        }
      }
    }
  });

  it("los hechos del Arsenal apuntan a técnicas y niveles que existen", () => {
    for (const [id, tier] of Object.entries(ARSENAL_OF)) {
      expect(cat.techniques.some((t) => t.id === id), id).toBe(true);
      expect(ALL_TIERS.some((x) => x.id === tier), tier).toBe(true);
    }
  });
});
