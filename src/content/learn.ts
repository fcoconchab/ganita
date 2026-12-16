// Cómo se ordena Aprender (hito D): tramos de la ruta, metas, árboles "¿Qué técnica uso?"
// y la comparación de rutas de cada lección. Todo son datos: cada ejemplo se verifica en tests/learn.test.ts.
import { fmt, type TierId } from "../core/facts";
import {
  compSteps, complementSteps, diffSquaresSteps, distSteps, factorDivSteps, fracSteps, magMulSteps,
  blocksSteps, nikhilamSteps, pctSteps, rootSteps, shortDivSteps, soltarSteps, sq5Steps, varSteps, x11Steps, x5Steps, x99Steps,
} from "../core/generators";

export type Goal = "diario" | "entrevista" | "finanzas" | "shows";
export type OpId = "suma" | "mult" | "div" | "pct" | "mag" | "raiz";

export const GOALS: { id: Goal | "todo"; label: string }[] = [
  { id: "todo", label: "Todo" },
  { id: "diario", label: "Día a día" },
  { id: "entrevista", label: "Entrevista" },
  { id: "finanzas", label: "Finanzas" },
  { id: "shows", label: "Shows" },
];

export const OPS: { id: OpId; icon: string; label: string }[] = [
  { id: "mult", icon: "×", label: "Multiplicar" },
  { id: "suma", icon: "±", label: "Sumar y restar" },
  { id: "div", icon: "÷", label: "Dividir" },
  { id: "pct", icon: "%", label: "Porcentajes" },
  { id: "mag", icon: "10⁶", label: "Magnitudes" },
  { id: "raiz", icon: "∛", label: "Raíces" },
];

export interface LessonMeta {
  tramo: number; // 1 a 7; 0 = Shows (aparte)
  op: OpId;
  goals: Goal[];
  /** de dónde viene: la escuela va en la ficha, no ordena la ruta */
  origin: string;
  /** técnicas con las que se confunde (ids de lección) */
  confuses: string[];
}

export const META: Record<string, LessonMeta> = {
  x11: { tramo: 1, op: "mult", goals: ["diario", "shows"], origin: "Trachtenberg", confuses: ["x9"] },
  x5: { tramo: 1, op: "mult", goals: ["diario", "entrevista"], origin: "Clásico: ×25 es ÷4 y ×100", confuses: ["div"] },
  x9: { tramo: 1, op: "mult", goals: ["diario"], origin: "Trachtenberg", confuses: ["x11"] },
  sq5: { tramo: 1, op: "mult", goals: ["diario", "shows"], origin: "Védico, sutra Ekādhikena (uno más que el anterior)", confuses: ["dsq"] },
  comp: { tramo: 2, op: "suma", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico", confuses: ["complemento"] },
  complemento: { tramo: 2, op: "suma", goals: ["diario", "finanzas"], origin: "Védico, sutra Nikhilam (todos de 9, el último de 10)", confuses: ["comp"] },
  dist: { tramo: 2, op: "mult", goals: ["diario", "entrevista"], origin: "Benjamin (de izquierda a derecha)", confuses: ["nik", "soltar"] },
  soltar: { tramo: 2, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Benjamin (decir los parciales en voz alta)", confuses: ["dist"] },
  div: { tramo: 2, op: "div", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico", confuses: ["frac", "x5", "mag"] },
  frac: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Banquero", confuses: ["pct", "div"] },
  pct: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Banquero", confuses: ["var", "frac"] },
  var: { tramo: 3, op: "pct", goals: ["entrevista", "finanzas"], origin: "Banquero", confuses: ["pct"] },
  bloques: { tramo: 3, op: "mag", goals: ["diario", "entrevista", "finanzas"], origin: "Memoria: agrupar de a 3 (como un teléfono)", confuses: ["mag"] },
  mag: { tramo: 3, op: "mag", goals: ["entrevista", "finanzas"], origin: "Banquero", confuses: ["div", "bloques"] },
  nik: { tramo: 4, op: "mult", goals: ["diario", "entrevista", "shows"], origin: "Védico, sutra Nikhilam", confuses: ["dsq", "dist"] },
  dsq: { tramo: 4, op: "mult", goals: ["diario", "entrevista", "shows"], origin: "Álgebra: (c − d)(c + d) = c² − d²", confuses: ["nik", "sq5"] },
  cubica: { tramo: 0, op: "raiz", goals: ["shows"], origin: "Shows", confuses: ["quinta"] },
  quinta: { tramo: 0, op: "raiz", goals: ["shows"], origin: "Shows", confuses: ["cubica"] },
};

/** Pares confundibles para la sesión de Hoy (simétricos por construcción). */
export const CONFUSES: Record<string, string[]> = Object.fromEntries(Object.entries(META).map(([id, m]) => [id, m.confuses]));

export interface Tramo {
  n: number;
  title: string;
  subtitle: string;
  /** lo que viene en este tramo y todavía no está construido */
  soon: { icon: string; title: string }[];
}

export const TRAMOS: Tramo[] = [
  { n: 1, title: "Cimientos", subtitle: "Tablas y los primeros atajos", soon: [] },
  { n: 2, title: "Métodos generales", subtitle: "Sirven para cualquier número", soon: [] },
  { n: 3, title: "Porcentajes y magnitudes", subtitle: "La base de los casos", soon: [] },
  { n: 4, title: "Atajos de multiplicación", subtitle: "Cuando los números tienen forma", soon: [{ icon: "50", title: "Base 50 y base 1.000" }, { icon: "+10", title: "Mismas decenas, unidades suman 10" }] },
  { n: 5, title: "Estimar y verificar", subtitle: "Saber si el resultado tiene sentido", soon: [{ icon: "≈", title: "Control del error" }, { icon: "2c", title: "Dos cifras significativas" }, { icon: "9", title: "Prueba del 9" }] },
  { n: 6, title: "Finanzas y casos", subtitle: "Lo que se pregunta en una entrevista", soon: [{ icon: "72", title: "Regla del 72" }, { icon: "TIR", title: "MOIC a TIR" }, { icon: "BE", title: "Punto de equilibrio" }] },
  { n: 7, title: "Grandes ligas", subtitle: "Para cuando todo lo anterior es automático", soon: [{ icon: "n²", title: "Cuadrados de 3 cifras" }, { icon: "3×3", title: "3 cifras por 3 cifras" }, { icon: "31", title: "El día de cualquier fecha" }] },
];

// ---------------------------------------------------------------- ¿Qué técnica uso?

export interface TreeRow {
  q: string;
  /** id de la lección; null = todavía no existe */
  lesson: string | null;
  /** nombre de la herramienta en esta fila (si no, el título de la lección) */
  name?: string;
  ex: string;
}

/** Preguntas en orden: la primera que calza es la ruta más corta. La última es la red de seguridad. */
export const TREES: Record<OpId, TreeRow[]> = {
  mult: [
    { q: "¿Uno es 5, 25 o 125?", lesson: "x5", ex: "48 × 25 = 1.200" },
    { q: "¿Uno es 9 o 99?", lesson: "x9", ex: "72 × 99 = 7.128" },
    { q: "¿Uno es 11?", lesson: "x11", ex: "72 × 11 = 792" },
    { q: "¿Es un cuadrado terminado en 5?", lesson: "sq5", ex: "65² = 4.225" },
    { q: "¿Los dos están cerca de 100?", lesson: "nik", ex: "97 × 96 = 9.312" },
    { q: "¿Están a la misma distancia de un redondo?", lesson: "dsq", ex: "47 × 53 = 2.491" },
    { q: "¿Mismas decenas y unidades que suman 10?", lesson: null, name: "Pronto", ex: "47 × 43 = 2.021" },
    { q: "¿Uno tiene 3 o 4 cifras y el otro 1?", lesson: "soltar", ex: "347 × 6 = 2.082" },
    { q: "¿Nada calza? Red de seguridad", lesson: "dist", ex: "64 × 42 = 2.688" },
  ],
  suma: [
    { q: "¿Restas de 1.000 o 10.000 (el vuelto)?", lesson: "complemento", ex: "1.000 − 384 = 616" },
    { q: "¿Uno está cerca de una centena?", lesson: "comp", ex: "543 + 386 = 929" },
  ],
  div: [
    { q: "¿Es una fracción que quieres en %?", lesson: "frac", ex: "3/8 = 37,5%" },
    { q: "¿El divisor se parte en dos de una cifra?", lesson: "div", name: "Por factores", ex: "784 ÷ 56 = 14" },
    { q: "¿Nada calza? División corta", lesson: "div", ex: "1.794 ÷ 6 = 299" },
  ],
  pct: [
    { q: "¿Un % de algo?", lesson: "pct", ex: "15% de 240 = 36" },
    { q: "¿Cuánto cambió de A a B?", lesson: "var", ex: "de 80 a 100 = 25%" },
    { q: "¿Una fracción que quieres en %?", lesson: "frac", ex: "3/8 = 37,5%" },
  ],
  mag: [
    { q: "¿Te dicen un número grande en palabras?", lesson: "bloques", ex: "12 millones 40 mil 5 = 12.040.005" },
    { q: "¿Millones, miles de millones, muchos ceros?", lesson: "mag", ex: "3,2 millones × 4.500 = 14.400 millones" },
  ],
  raiz: [
    { q: "¿Raíz cúbica de un cubo de 4 a 6 cifras?", lesson: "cubica", ex: "∛300.763 = 67" },
    { q: "¿Raíz quinta?", lesson: "quinta", ex: "⁵√69.343.957 = 37" },
  ],
};

// ---------------------------------------------------------------- Compara rutas

export interface Route {
  title: string;
  steps: string[];
}

export interface Compare {
  /** el problema, como se lee */
  prompt: string;
  answer: number;
  /** unidad de la respuesta: "%" o " millones" */
  unit?: string;
  /** con la técnica de la lección (los mismos pasos que muestra al fallar) */
  fast: Route;
  /** con lo que ya sabías */
  slow: Route;
  /** por qué conviene la nueva, en una frase */
  verdict: string;
}

const LONG = "Distributiva";

export const COMPARE: Record<string, Compare> = {
  x11: {
    prompt: "76 × 11", answer: 836,
    fast: { title: "×11", steps: x11Steps(76) },
    slow: { title: LONG, steps: distSteps(76, 11) },
    verdict: "Llegan igual, pero con ×11 solo sumas 7 + 6: no cargas 760 en la cabeza.",
  },
  x5: {
    prompt: "48 × 25", answer: 1200,
    fast: { title: "×25 = ÷4 y ×100", steps: x5Steps(48, 25) },
    slow: { title: LONG, steps: distSteps(48, 25) },
    verdict: "Una división chica en vez de dos productos y una suma de 4 cifras.",
  },
  x9: {
    prompt: "72 × 99", answer: 7128,
    fast: { title: "×99", steps: x99Steps(72) },
    slow: { title: LONG, steps: distSteps(72, 99) },
    verdict: "Restas 1 y miras cuánto le falta a 72 para 100: sin productos de 2 cifras.",
  },
  sq5: {
    prompt: "65²", answer: 4225,
    fast: { title: "Cuadrado en 5", steps: sq5Steps(65) },
    slow: { title: LONG, steps: distSteps(65, 65) },
    verdict: "6 × 7 = 42 y pegas 25: una tabla en vez de 3.900 + 325.",
  },
  comp: {
    prompt: "543 + 386", answer: 929,
    fast: { title: "Compensación", steps: compSteps(543, "+", 386) },
    slow: { title: "Columna por columna", steps: ["3 + 6 = 9", "4 + 8 = 12, se lleva 1", "5 + 3 + 1 = 9", "= 929"] },
    verdict: "Sumar 400 y restar 14 evita las llevadas, que es donde se pierde la cuenta.",
  },
  complemento: {
    prompt: "1.000 − 384", answer: 616,
    fast: { title: "Todos de 9, el último de 10", steps: complementSteps(1000, 384) },
    slow: { title: "Restar por partes", steps: ["1.000 − 300 = 700", "700 − 80 = 620", "620 − 4 = 616", "= 616"] },
    verdict: "Una cifra a la vez y sin préstamos: el resultado sale en orden, listo para decirlo.",
  },
  dist: {
    prompt: "64 × 42", answer: 2688,
    fast: { title: "De izquierda a derecha", steps: distSteps(64, 42) },
    slow: { title: "Cuenta escrita", steps: ["64 × 2 = 128", "64 × 4 = 256, corrido: 2.560", "128 + 2.560", "= 2.688"] },
    verdict: "Los mismos productos, pero sale primero lo grande: si te interrumpen ya sabes que son 2.600 y algo.",
  },
  div: {
    prompt: "784 ÷ 56", answer: 14,
    fast: { title: "Por factores", steps: factorDivSteps(784, 56) },
    slow: { title: "División larga", steps: shortDivSteps(784, 56) },
    verdict: "Dividir por 7 y por 8 es tabla; dividir por 56 es adivinar cuántas veces cabe.",
  },
  soltar: {
    prompt: "347 × 6", answer: 2082,
    fast: { title: "Decir y soltar", steps: soltarSteps(347, 6) },
    slow: { title: "Cuenta escrita, de memoria", steps: ["7 × 6 = 42, llevo 4", "4 × 6 + 4 = 28, llevo 2", "3 × 6 + 2 = 20", "= 2.082"] },
    verdict: "La escrita guarda cifras al revés y llevadas; soltando hay un solo número en la cabeza y desde el primer paso sabes que son unos 2.000.",
  },
  bloques: {
    prompt: "12 millones 40 mil 5", answer: 12040005,
    fast: { title: "Bloques de 3", steps: blocksSteps({ m: 12, k: 40, u: 5 }) },
    slow: { title: "Contar ceros", steps: ["millones: 6 ceros → 12.000.000", "mil: 3 ceros → 40.000", "12.000.000 + 40.000 + 5", "= 12.040.005"] },
    verdict: "Contar ceros obliga a sumar números largos; por bloques solo rellenas cada uno hasta 3 cifras.",
  },
  frac: {
    prompt: "3/8 en %", answer: 37.5, unit: "%",
    fast: { title: "Fracción ancla", steps: fracSteps(3, 8) },
    slow: { title: "División larga", steps: ["30 ÷ 8 → 3, sobran 6", "60 ÷ 8 → 7, sobran 4", "40 ÷ 8 → 5", "= 37,5%"] },
    verdict: "Sabiendo que 1/8 = 12,5%, no divides: multiplicas por 3.",
  },
  pct: {
    prompt: "15% de 240", answer: 36,
    fast: { title: "Bloques de 10% y 5%", steps: pctSteps(15, 240) },
    slow: { title: "Multiplicar y dividir", steps: ["240 × 15 = 3.600", "3.600 ÷ 100 = 36", "= 36"] },
    verdict: "Menos líneas, pero 240 × 15 es la cuenta difícil. Con bloques solo corres la coma y sacas una mitad.",
  },
  var: {
    prompt: "de 80 a 100, en %", answer: 25, unit: "%",
    fast: { title: "Cambio sobre la base", steps: varSteps(80, 100) },
    slow: { title: "Regla de tres", steps: ["80 es 100%", "100 es x", "100 × 100 ÷ 80 = 125 → 125%", "125% − 100%", "= 25%"] },
    verdict: "20 sobre 80 es un cuarto: 25%, sin regla de tres ni restar 100% al final.",
  },
  mag: {
    prompt: "3,2 millones × 4.500", answer: 14400, unit: " millones",
    fast: { title: "Mantisa y potencia", steps: magMulSteps(3.2, 4500) },
    slow: { title: "Contar ceros", steps: ["3.200.000 × 4.500", "32 × 45 = 1.440", "ceros: 5 + 2 = 7", "1.440 y 7 ceros: 14.400.000.000", "= 14.400 millones"] },
    verdict: "Multiplicas 3,2 × 4,5 y nombras la unidad: no escribes 10 ceros en la cabeza.",
  },
  nik: {
    prompt: "98 × 97", answer: 9506,
    fast: { title: "Base cercana", steps: nikhilamSteps(98, 97) },
    slow: { title: LONG, steps: distSteps(98, 97) },
    verdict: "2 × 3 y 98 − 3: cuentas chicas en vez de cargar 8.820 + 686.",
  },
  dsq: {
    prompt: "47 × 53", answer: 2491,
    fast: { title: "Diferencia de cuadrados", steps: diffSquaresSteps(47, 53) },
    slow: { title: LONG, steps: distSteps(47, 53) },
    verdict: "50² lo sabes y 3² también: una resta en vez de 47 × 50 + 47 × 3.",
  },
  cubica: {
    prompt: "∛300.763", answer: 67,
    fast: { title: "Terminación y bloque", steps: rootSteps(300763, 3) },
    slow: { title: "Probar", steps: ["60³ = 216.000, corto", "70³ = 343.000, largo", "65³ = 274.625, corto", "67³ = 300.763", "= 67"] },
    verdict: "Probar exige elevar al cubo números de 2 cifras; el truco solo mira la última cifra y 300.",
  },
  quinta: {
    prompt: "⁵√69.343.957", answer: 37,
    fast: { title: "Terminación y bloque", steps: rootSteps(69343957, 5) },
    slow: { title: "Probar", steps: ["30⁵ = 24.300.000, corto", "40⁵ = 102.400.000, largo", "37⁵ = 69.343.957", "= 37"] },
    verdict: "Probar 37⁵ de cabeza es imposible en un show; la terminación y el bloque de arriba la dan en dos miradas.",
  },
};

/** Ejemplo corto de la ficha: el problema de Compara rutas con su resultado. */
export const exampleOf = (id: string) => {
  const c = COMPARE[id];
  if (!c) return "";
  return `${c.prompt.replace(", en %", "").replace(" en %", "")} = ${fmt(c.answer)}${c.unit ?? ""}`;
};

/**
 * Ruta larga para el repaso de Hoy: la distributiva, cuando la técnica es una multiplicación con forma.
 * Sirve para mostrar "también sirve, más larga" sin recalcular la técnica.
 */
export function longRouteOf(id: string, a: number, b: number): Route | null {
  if (!["x11", "x5", "x9", "sq5", "nik", "dsq"].includes(id) || (b < 10 ? a % 10 === 0 : b % 10 === 0)) return null;
  const s = distSteps(a, b);
  return { title: LONG, steps: s.slice(0, -1) };
}

// ---------------------------------------------------------------- Mapa del catálogo

/** Ícono de cada rama en el mapa de Aprender. */
export const BRANCH_ICON: Record<string, string> = {
  FUN: "7×8", MEM: "000", MAG: "10⁶", SUM: "±", MUL: "×", POT: "x²", DIV: "÷", RAI: "√",
  LOG: "log", CAL: "31", EST: "≈", VER: "✓", FIN: "%", CHI: "UF", PRU: "A·B",
};

/** Técnicas del catálogo que se entrenan como hechos en el Arsenal (nivel que las cubre). */
export const ARSENAL_OF: Record<string, TierId> = {
  "fun.tablas-del-1-al-9": "A1",
  "fun.tablas-del-11-al-19": "A2",
  "fun.cuadrados-del-1-al-32": "A4",
  "fun.cubos-del-1-al-10-y-sus-terminaciones": "P3",
};
