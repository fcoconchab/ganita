// Ficha de un hecho del Arsenal ("Para repasar"): por qué funciona su respaldo, su dibujo y una práctica corta.
// Lógica pura: el dibujo son bloques medidos en casillas, y la pantalla solo los pinta.
import { FACTS, FACT_BY_ID, factStrategy, fmt, strategyFor, type Fact } from "./facts";
import { RANK_ORDER, rankOf } from "./mastery";
import type { Items } from "./session";

/** Clave en el registro de la práctica corta: no es "f:…", así no mueve el repaso ni entra a la calibración. */
export const factDrillKey = (id: string) => `p${id}`;

/** Por qué funciona cada respaldo, en una o dos frases. */
export const STRATEGY_WHY: Record<string, string> = {
  "Doble": "Dos grupos iguales: el número más sí mismo.",
  "Mitad de ×10": "5 es la mitad de 10. Por 10 sale gratis (agregas un cero) y después tomas la mitad.",
  "×10 menos uno": "9 es 10 menos 1. Haces la cuenta con 10 y quitas el grupo que sobra.",
  "Doble del doble": "4 es 2 × 2. Doblas una vez y vuelves a doblar.",
  "Doble + uno más": "3 es 2 + 1: el doble y un grupo más.",
  "×5 + uno más": "6 es 5 + 1: la tabla del 5 y un grupo más.",
  "Doblar tres veces": "8 es 2 × 2 × 2. Cada paso es solo un doble.",
  "×5 + ×2": "7 es 5 + 2: dos tablas fáciles que se suman.",
  "Decena + unidades": "El número grande se parte en 10 y lo que sobra. Son dos tablas fáciles que se suman.",
  "Desde 20": "18 y 19 están pegados al 20. Haces la cuenta con 20 y quitas lo que sobra.",
  "Decenas iguales": "Los dos tienen una decena. Las unidades de uno se pasan al otro, se multiplica por 10 y falta solo la esquina: unidades por unidades.",
  "Arriba-abajo": "Mueves uno a la decena exacta y el otro lo mismo hacia el lado contrario. Lo que falta es siempre la distancia al cuadrado.",
  "Decena exacta": "Multiplicas las decenas y agregas los dos ceros.",
  "Cuadrado y una vez más": "El cubo es el cuadrado por el número una vez más.",
  "Cuadrado del cuadrado": "Dos cuadrados seguidos dan la cuarta potencia. Falta multiplicar una vez más.",
};

/**
 * base: lo que se calcula primero · add: lo que se suma (los dos juntos son el resultado)
 * less: sobra y se quita · ghost: la otra mitad, que no se cuenta
 */
export type Tone = "base" | "add" | "less" | "ghost";
export interface Block { x: number; y: number; w: number; h: number; tone: Tone }
export interface Picture {
  cols: number;
  rows: number;
  blocks: Block[];
  /** qué es cada color, en el orden en que se piensa */
  legend: { tone: Tone; text: string }[];
}

/** El respaldo de una multiplicación, dibujado en casillas. Las potencias no tienen dibujo (null). */
export function factPicture(f: Pick<Fact, "a" | "b" | "pow">): Picture | null {
  if (f.pow) return null;
  const [x, y] = f.a <= f.b ? [f.a, f.b] : [f.b, f.a];
  const has = (n: number) => x === n || y === n;
  const other = (n: number) => (x === n ? y : x);
  /** filas de `o` casillas: `top` se calculan primero y `rest` se suman */
  const rows = (o: number, top: number, rest: number, base: string, add: string): Picture => ({
    cols: o, rows: top + rest,
    blocks: [{ x: 0, y: 0, w: o, h: top, tone: "base" }, { x: 0, y: top, w: o, h: rest, tone: "add" }],
    legend: [{ tone: "base", text: base }, { tone: "add", text: add }],
  });
  /** `full` columnas por `d` filas, y las últimas `cut` se quitan */
  const minus = (full: number, cut: number, d: number): Picture => ({
    cols: full, rows: d,
    blocks: [{ x: 0, y: 0, w: full - cut, h: d, tone: "base" }, { x: full - cut, y: 0, w: cut, h: d, tone: "less" }],
    legend: [{ tone: "base", text: `quedan ${full - cut} × ${d} = ${(full - cut) * d}` }, { tone: "less", text: `se quitan ${cut} × ${d} = ${cut * d}` }],
  });

  switch (strategyFor(x, y).name) {
    case "Decena exacta":
      return { cols: x, rows: x, blocks: [{ x: 0, y: 0, w: x, h: x, tone: "base" }], legend: [{ tone: "base", text: `${x} × ${x} = ${fmt(x * x)}` }] };
    case "Arriba-abajo": {
      const base = Math.round(x / 10) * 10, d = Math.abs(x - base), up = 2 * x - base;
      return {
        cols: base + 2 + d, rows: up,
        blocks: [{ x: 0, y: 0, w: base, h: up, tone: "base" }, { x: base + 2, y: up - d, w: d, h: d, tone: "add" }],
        legend: [{ tone: "base", text: `${base} × ${up} = ${fmt(base * up)}` }, { tone: "add", text: `${d}² = ${d * d}` }],
      };
    }
    case "Decenas iguales": {
      const ux = x - 10, uy = y - 10;
      return {
        cols: x, rows: y,
        blocks: [
          { x: 0, y: 0, w: x, h: 10, tone: "base" }, { x: 0, y: 10, w: 10, h: uy, tone: "base" },
          { x: 10, y: 10, w: ux, h: uy, tone: "add" },
        ],
        legend: [{ tone: "base", text: `(${x} + ${uy}) × 10 = ${(x + uy) * 10}` }, { tone: "add", text: `${ux} × ${uy} = ${ux * uy}` }],
      };
    }
    case "Desde 20": return minus(20, 20 - y, x);
    case "Decena + unidades": {
      const u = y - 10;
      return {
        cols: y, rows: x,
        blocks: [{ x: 0, y: 0, w: 10, h: x, tone: "base" }, { x: 10, y: 0, w: u, h: x, tone: "add" }],
        legend: [{ tone: "base", text: `10 × ${x} = ${10 * x}` }, { tone: "add", text: `${u} × ${x} = ${u * x}` }],
      };
    }
    case "Doble": { const o = other(2); return rows(o, 1, 1, `${o}`, `otros ${o}`); }
    case "Mitad de ×10": {
      const o = other(5);
      return {
        cols: 10, rows: o,
        blocks: [{ x: 0, y: 0, w: 5, h: o, tone: "base" }, { x: 5, y: 0, w: 5, h: o, tone: "ghost" }],
        legend: [{ tone: "base", text: `la mitad de ${o * 10} = ${o * 5}` }, { tone: "ghost", text: "la otra mitad" }],
      };
    }
    case "×10 menos uno": return minus(10, 1, other(9));
    case "Doble del doble": { const o = other(4); return rows(o, 2, 2, `2 × ${o} = ${2 * o}`, `otros ${2 * o}`); }
    case "Doble + uno más": { const o = other(3); return rows(o, 2, 1, `2 × ${o} = ${2 * o}`, `${o} más`); }
    case "×5 + uno más": { const o = other(6); return rows(o, 5, 1, `5 × ${o} = ${5 * o}`, `${o} más`); }
    case "Doblar tres veces": { const o = other(8); return rows(o, 4, 4, `4 × ${o} = ${4 * o}`, `otros ${4 * o}`); }
    default: return has(7) ? rows(other(7), 5, 2, `5 × 7 = 35`, `2 × 7 = 14`) : null;
  }
}

/** Hechos del mismo nivel que salen con el mismo respaldo. */
export const factSiblings = (f: Fact): Fact[] => {
  const name = factStrategy(f).name;
  return FACTS.filter((g) => g.id !== f.id && g.tier === f.tier && factStrategy(g).name === name);
};

/** Los `n` hermanos más parecidos al hecho, en el orden de la tabla (para mostrarlos en la ficha). */
export const nearSiblings = (f: Fact, n: number): Fact[] => {
  const far = (g: Fact) => Math.abs(g.a - f.a) + Math.abs(g.b - f.b);
  const all = factSiblings(f);
  const keep = new Set([...all].sort((p, q) => far(p) - far(q)).slice(0, n));
  return all.filter((g) => keep.has(g));
};

/** Preguntas de la práctica corta: el hecho 3 veces, nunca seguidas, y entre medio otros del mismo respaldo. */
export const FACT_DRILL = 6;

export interface FactDrillQ { id: string; a: number; b: number; answer: number; op?: "^" }

export function factDrill(id: string, items: Items, rand: () => number): FactDrillQ[] {
  const f = FACT_BY_ID[id];
  const between = FACT_DRILL / 2;
  /** los más flojos primero; a igual rango, al azar */
  const weakest = (xs: Fact[]) => xs
    .map((g) => ({ g, r: RANK_ORDER.indexOf(rankOf(items[g.id])), k: rand() }))
    .sort((p, q) => p.r - q.r || p.k - q.k)
    .map(({ g }) => g);
  const sib = weakest(factSiblings(f));
  // si el respaldo tiene pocos hechos (7 × 7 está solo), se completa con vecinos que comparten un factor
  const near = weakest(FACTS.filter((g) => g.id !== id && g.tier === f.tier && !sib.includes(g) && (f.pow || [g.a, g.b].some((n) => n === f.a || n === f.b))));
  const rest = weakest(FACTS.filter((g) => g.id !== id && g.tier === f.tier && !sib.includes(g) && !near.includes(g)));
  const others = [...sib, ...near, ...rest].slice(0, between);
  const ask = (g: Fact, flip: boolean): FactDrillQ =>
    g.pow ? { id: g.id, a: g.a, b: g.b, answer: g.answer, op: "^" } : { id: g.id, a: flip ? g.b : g.a, b: flip ? g.a : g.b, answer: g.answer };
  return others.flatMap((g, k) => [ask(f, k % 2 === 1), ask(g, rand() < 0.5)]);
}
