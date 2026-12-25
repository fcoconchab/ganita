// Cómo se ordena Aprender (hito D): tramos de la ruta, metas, árboles "¿Qué técnica uso?"
// y la comparación de rutas de cada lección. Todo son datos: cada ejemplo se verifica en tests/learn.test.ts.
import { fmt, type TierId } from "../core/facts";
import type { RouteGoal } from "../core/storage";
import { DEFAULT_RATES } from "../core/indicadores";
import { ivaAddSteps, ivaOutSteps, rateSteps, realSteps, ufToPesosSteps, usdToPesosSteps } from "../core/chile";
import { beUnitsSteps, cagrSteps, moicSteps, r72Steps } from "../core/finanzas";
import { elastVolSteps, metaSteps, mixSteps, totHardSteps, veAndSteps } from "../core/decidir";
import { evSteps, paybackSteps, pvSteps } from "../core/valorar";
import { crossSteps, sq2Steps, sq3Steps, sq4Steps } from "../core/grandes";
import { anyYearSteps, dateSteps, pegLine, weekday } from "../core/memoria";
import { ajuste2Steps, casiSteps, cotasSteps, dosSteps } from "../core/estimar";
import { escondidoSteps, filtroSteps, nueveSteps, onceSteps } from "../core/verificar";
import { cellSteps } from "../core/magico";
import { baseSumSteps, cancelSteps, casixSteps, div35Steps, div5Steps, doblarSteps, izqSteps, listaSteps, suma10Steps, x15Steps } from "../core/cuentas";
import { base50Steps, cua100Steps, cua50Steps, diviSteps, factoresSteps, mismaSteps, raiz2Steps, septSteps } from "../core/forma";
import { anclaSteps, binomSteps, dosdiezSteps, interpSteps, pot2Steps, recipSteps, ufusdSteps } from "../core/anclas";
import { arribaSteps, comparaSteps, fermiSteps, pbSteps, pctpctSteps, percapSteps, sentidoSteps, velmedSteps } from "../core/diarias";
import { gordonSteps, linealSteps, peSteps, precioSteps, puntosSteps, raizapSteps, sucesivosSteps, volverSteps, vueltaSteps } from "../core/cortas";
import {
  compSteps, complementSteps, diffSquaresSteps, distSteps, factorDivSteps, fracSteps, magMulSteps,
  blocksSteps, nikhilamSteps, teensSteps, pctSteps, rootSteps, shortDivSteps, soltarSteps, sq5Steps, varSteps, x11Steps, x5Steps, x99Steps,
} from "../core/generators";

export type Goal = Exclude<RouteGoal, "todo">;
export type OpId = "suma" | "mult" | "div" | "pct" | "mag" | "raiz" | "plata" | "fin" | "dec" | "memo" | "est" | "ver";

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
  { id: "plata", icon: "$", label: "Plata en Chile" },
  { id: "fin", icon: "72", label: "Crecer y valorar" },
  { id: "dec", icon: "Σ%", label: "Márgenes y decisiones" },
  { id: "memo", icon: "31", label: "Memoria y fechas" },
  { id: "est", icon: "≈", label: "Estimar" },
  { id: "ver", icon: "✓", label: "Verificar" },
];

/** Tramo de las lecciones de Mundo real · Chile (hito 3): van aparte de la ruta, como los shows. */
export const MUNDO = 8;

export interface LessonMeta {
  tramo: number; // 1 a 7; 0 = Shows (aparte); 8 = Mundo real (aparte)
  op: OpId;
  goals: Goal[];
  /** de dónde viene: la escuela va en la ficha, no ordena la ruta */
  origin: string;
  /** técnicas con las que se confunde (ids de lección) */
  confuses: string[];
}

export const META: Record<string, LessonMeta> = {
  a2: { tramo: 1, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: decena + unidades, y desde 20", confuses: [] },
  x11: { tramo: 1, op: "mult", goals: ["diario", "shows"], origin: "Trachtenberg", confuses: ["x9"] },
  x5: { tramo: 1, op: "mult", goals: ["diario", "entrevista"], origin: "Clásico: ×25 es ÷4 y ×100", confuses: ["div", "x15", "div5", "ancla"] },
  x9: { tramo: 1, op: "mult", goals: ["diario"], origin: "Trachtenberg", confuses: ["x11", "casix"] },
  sq5: { tramo: 1, op: "mult", goals: ["diario", "shows"], origin: "Védico, sutra Ekādhikena (uno más que el anterior)", confuses: ["dsq", "sq2", "suma10"] },
  x15: { tramo: 1, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: 15 es 10 y su mitad", confuses: ["x5", "doblar", "ancla"] },
  izq: { tramo: 2, op: "suma", goals: ["diario", "entrevista", "finanzas"], origin: "Benjamin: de izquierda a derecha", confuses: ["comp", "arriba"] },
  lista: { tramo: 2, op: "suma", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: cambiar el orden", confuses: ["base"] },
  base: { tramo: 2, op: "suma", goals: ["diario", "entrevista", "finanzas"], origin: "Estadística: el promedio con una base supuesta", confuses: ["lista", "mezcla", "velmed"] },
  div5: { tramo: 2, op: "div", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: el espejo de ×5, ×25 y ×125", confuses: ["x5", "div35"] },
  div35: { tramo: 2, op: "div", goals: ["entrevista", "finanzas"], origin: "Clásico: doblar los dos", confuses: ["div5", "div", "doblar"] },
  cancela: { tramo: 2, op: "div", goals: ["entrevista", "finanzas"], origin: "Clásico: simplificar antes de multiplicar", confuses: ["div", "compara", "divi"] },
  doblar: { tramo: 2, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Egipto antiguo: multiplicar doblando", confuses: ["x15", "div35", "casix", "factores", "ancla", "pot2"] },
  casix: { tramo: 2, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Benjamin: el método de la resta", confuses: ["doblar", "dist", "x9"] },
  suma10: { tramo: 4, op: "mult", goals: ["diario", "shows"], origin: "Védico, sutra Ekādhikena (uno más que el anterior)", confuses: ["sq5", "dsq", "misma"] },
  comp: { tramo: 2, op: "suma", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico", confuses: ["complemento", "izq", "arriba"] },
  complemento: { tramo: 2, op: "suma", goals: ["diario", "finanzas"], origin: "Védico, sutra Nikhilam (todos de 9, el último de 10)", confuses: ["comp", "arriba"] },
  dist: { tramo: 2, op: "mult", goals: ["diario", "entrevista", "finanzas", "shows"], origin: "Benjamin (de izquierda a derecha)", confuses: ["nik", "soltar", "cruz", "casix", "factores"] },
  soltar: { tramo: 2, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Benjamin (decir los parciales en voz alta)", confuses: ["dist"] },
  div: { tramo: 2, op: "div", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico", confuses: ["frac", "x5", "mag", "propina", "be", "casi", "div35", "cancela", "septimos"] },
  frac: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Banquero", confuses: ["pct", "div", "compara", "septimos", "recip"] },
  pct: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Banquero", confuses: ["var", "frac", "tot", "mezcla", "vuelta", "pctpct", "pb"] },
  var: { tramo: 3, op: "pct", goals: ["entrevista", "finanzas"], origin: "Banquero", confuses: ["pct", "meta", "sucesivos", "puntos"] },
  bloques: { tramo: 3, op: "mag", goals: ["diario", "entrevista", "finanzas"], origin: "Memoria: agrupar de a 3 (como un teléfono)", confuses: ["mag"] },
  mag: { tramo: 3, op: "mag", goals: ["entrevista", "finanzas"], origin: "Banquero", confuses: ["div", "bloques", "percap"] },
  nik: { tramo: 4, op: "mult", goals: ["diario", "entrevista", "shows"], origin: "Védico, sutra Nikhilam", confuses: ["dsq", "dist", "base50", "cua100"] },
  dsq: { tramo: 4, op: "mult", goals: ["diario", "entrevista", "shows"], origin: "Álgebra: (c − d)(c + d) = c² − d²", confuses: ["nik", "sq5", "suma10", "base50", "misma"] },
  sq2: { tramo: 4, op: "mult", goals: ["diario", "entrevista", "shows"], origin: "Benjamin: arriba-abajo, (n + d)(n − d) + d²", confuses: ["sq5", "sq3", "cua50"] },
  sq3: { tramo: 7, op: "mult", goals: ["shows", "entrevista"], origin: "Benjamin: arriba-abajo a la centena", confuses: ["sq2", "sq4", "cua100"] },
  sq4: { tramo: 7, op: "mult", goals: ["shows"], origin: "Benjamin: al mil más cercano, un cuadrado adentro de otro", confuses: ["sq3"] },
  cruz: { tramo: 7, op: "mult", goals: ["shows", "entrevista"], origin: "Védico, sutra Urdhva Tiryagbhyam (vertical y en cruz)", confuses: ["dist"] },
  fon: { tramo: 7, op: "memo", goals: ["shows", "entrevista"], origin: "Benjamin: código fonético (Major System), versión en español", confuses: [] },
  cal: { tramo: 7, op: "memo", goals: ["diario", "shows"], origin: "Conway: Doomsday, las fechas ancla", confuses: ["calano"] },
  calano: { tramo: 7, op: "memo", goals: ["shows"], origin: "Conway: Doomsday + «impar suma 11» (Fong y Walters)", confuses: ["cal"] },
  vuelta: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: multiplicar no tiene orden", confuses: ["pct"] },
  puntos: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Prensa y bancos centrales: puntos porcentuales", confuses: ["var", "sucesivos", "pb"] },
  sucesivos: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Álgebra: (1 + a)(1 + b) = 1 + a + b + ab", confuses: ["var", "volver", "lineal", "puntos", "pctpct"] },
  volver: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: de un cuarto a un quinto", confuses: ["sucesivos", "markup"] },
  markup: { tramo: 6, op: "dec", goals: ["diario", "entrevista", "finanzas"], origin: "Comercio: recargo sobre el costo o margen sobre el precio", confuses: ["volver", "tot", "be"] },
  pe: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "Bolsa: el inverso del múltiplo (Graham lo comparaba con los bonos)", confuses: ["gordon", "payback"] },
  gordon: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "Gordon y Shapiro, 1956: flujo ÷ (tasa − crecimiento)", confuses: ["pe", "presente"] },
  raizap: { tramo: 5, op: "est", goals: ["entrevista", "finanzas"], origin: "Herón de Alejandría: un paso de su método para raíces", confuses: ["ajuste", "raiz2", "interp"] },
  lineal: { tramo: 5, op: "est", goals: ["diario", "entrevista", "finanzas"], origin: "Newton: los primeros términos del binomio", confuses: ["r72", "sucesivos", "binom"] },
  arriba: { tramo: 2, op: "suma", goals: ["diario", "entrevista"], origin: "Clásico de los cajeros: dar el vuelto contando", confuses: ["complemento", "izq", "comp"] },
  pctpct: { tramo: 3, op: "pct", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: la fracción de una fracción", confuses: ["pct", "ve", "sucesivos"] },
  pb: { tramo: 3, op: "pct", goals: ["entrevista", "finanzas"], origin: "Mercados de renta fija: 1 punto base es 0,01%", confuses: ["puntos", "pct"] },
  percap: { tramo: 3, op: "mag", goals: ["diario", "entrevista", "finanzas"], origin: "Consultoría: llevar el total a algo que se pueda imaginar", confuses: ["mag", "fermi"] },
  velmed: { tramo: 3, op: "div", goals: ["diario", "entrevista"], origin: "Escuela pitagórica: la media armónica", confuses: ["base", "mezcla"] },
  compara: { tramo: 3, op: "div", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: productos cruzados", confuses: ["frac", "cancela"] },
  sentido: { tramo: 5, op: "est", goals: ["diario", "entrevista", "finanzas"], origin: "Nugmanov: redondear en sentidos opuestos", confuses: ["dos", "ajuste"] },
  fermi: { tramo: 5, op: "est", goals: ["entrevista", "finanzas"], origin: "Enrico Fermi: ¿cuántos afinadores de piano hay en Chicago?", confuses: ["cotas", "percap"] },
  factores: { tramo: 2, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Benjamin y Nugmanov: multiplicar en cadena", confuses: ["dist", "doblar", "divi"] },
  base50: { tramo: 4, op: "mult", goals: ["shows", "entrevista"], origin: "Védico y Handley: el Nikhilam con cualquier redondo", confuses: ["nik", "misma", "dsq"] },
  misma: { tramo: 4, op: "mult", goals: ["diario", "entrevista", "shows"], origin: "Nugmanov: la regla del 11 al 19, para cualquier decena", confuses: ["suma10", "base50", "dsq"] },
  cua50: { tramo: 4, op: "mult", goals: ["shows"], origin: "Védico: (50 + d)² = 2.500 + 100d + d²", confuses: ["sq2", "cua100"] },
  cua100: { tramo: 4, op: "mult", goals: ["shows"], origin: "Védico, sutra Yavadunam: lo que falte, quítalo otra vez", confuses: ["nik", "cua50", "sq3"] },
  raiz2: { tramo: 0, op: "raiz", goals: ["shows", "entrevista"], origin: "Shows", confuses: ["raizap", "cubica"] },
  divi: { tramo: 2, op: "div", goals: ["diario", "entrevista"], origin: "Clásico; la del 7, de Nugmanov", confuses: ["cancela", "factores"] },
  septimos: { tramo: 3, op: "div", goals: ["shows", "entrevista", "finanzas"], origin: "Clásico: el número cíclico 142857", confuses: ["frac", "div", "recip"] },
  ancla: { tramo: 1, op: "mult", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: 75 es tres cuartos de 100 y 12 son 10 y 2", confuses: ["x15", "x5", "doblar"] },
  recip: { tramo: 3, op: "div", goals: ["entrevista", "finanzas"], origin: "Clásico: la tabla de recíprocos de los banqueros", confuses: ["frac", "septimos"] },
  pot2: { tramo: 4, op: "mult", goals: ["entrevista", "shows"], origin: "La leyenda del ajedrez: un grano que se dobla en cada casilla", confuses: ["dosdiez", "doblar"] },
  dosdiez: { tramo: 5, op: "est", goals: ["entrevista", "finanzas"], origin: "Informática: el kilo de 1.024", confuses: ["pot2", "r72"] },
  interp: { tramo: 5, op: "est", goals: ["entrevista", "finanzas"], origin: "Tablas antiguas: leer entre dos renglones", confuses: ["raizap"] },
  binom: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "Newton y Nugmanov: los tres primeros términos del binomio", confuses: ["lineal", "r72", "cagr"] },
  ufusd: { tramo: MUNDO, op: "plata", goals: ["diario", "finanzas"], origin: "Chile: el cociente entre la UF y el dólar del día", confuses: ["uf", "dolar"] },
  dos: { tramo: 5, op: "est", goals: ["diario", "entrevista", "finanzas"], origin: "Clásico: dos cifras significativas", confuses: ["ajuste", "sentido"] },
  ajuste: { tramo: 5, op: "est", goals: ["entrevista", "finanzas"], origin: "Clásico: el error medido contra el número redondo", confuses: ["dos", "casi", "raizap", "sentido"] },
  casi: { tramo: 5, op: "est", goals: ["entrevista", "finanzas", "diario"], origin: "Clásico: si el divisor baja, el resultado sube", confuses: ["ajuste", "div"] },
  cotas: { tramo: 5, op: "est", goals: ["entrevista", "finanzas"], origin: "Física de servilleta: Weinstein y Mahajan, la media geométrica de dos cotas", confuses: ["fermi"] },
  filtro: { tramo: 5, op: "ver", goals: ["entrevista", "diario", "finanzas"], origin: "Clásico de las pruebas con alternativas: magnitud y último dígito", confuses: [] },
  nueve: { tramo: 5, op: "ver", goals: ["finanzas", "diario", "entrevista", "shows"], origin: "India y mundo árabe, siglo X: sacar los nueves", confuses: ["once", "escondido"] },
  once: { tramo: 5, op: "ver", goals: ["finanzas", "diario"], origin: "Nugmanov: suma alternada desde la derecha", confuses: ["nueve"] },
  escondido: { tramo: 5, op: "ver", goals: ["shows"], origin: "Show clásico con la prueba del 9", confuses: ["nueve"] },
  r72: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista", "diario"], origin: "Luca Pacioli ya la usaba en 1494; 72 por sus divisores", confuses: ["cagr", "presente", "lineal", "dosdiez", "binom"] },
  cagr: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "La regla del 72 leída al revés", confuses: ["r72", "moic", "binom"] },
  moic: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "Private equity: múltiplo del capital (MOIC) y su TIR", confuses: ["cagr", "evpat"] },
  be: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "Contabilidad de costos: margen de contribución", confuses: ["div", "elast", "payback", "markup"] },
  tot: { tramo: 6, op: "dec", goals: ["entrevista", "finanzas", "diario"], origin: "Regla de tres, dicha en dos pasos", confuses: ["pct", "meta", "markup"] },
  meta: { tramo: 6, op: "dec", goals: ["entrevista", "finanzas"], origin: "Consultoría: comparar contra el umbral, sin dividir", confuses: ["var", "tot"] },
  mezcla: { tramo: 6, op: "dec", goals: ["entrevista", "finanzas"], origin: "Promedio ponderado: partir del menor", confuses: ["pct", "ve", "base", "velmed"] },
  elast: { tramo: 6, op: "dec", goals: ["entrevista", "finanzas"], origin: "Microeconomía: elasticidad precio de la demanda", confuses: ["be"] },
  payback: { tramo: 6, op: "fin", goals: ["entrevista", "finanzas"], origin: "Presupuesto de capital; LTV/CAC de las empresas por suscripción", confuses: ["be", "pe"] },
  presente: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "Valor del dinero en el tiempo: 1 ÷ 1,1ⁿ", confuses: ["r72", "gordon"] },
  evpat: { tramo: 6, op: "fin", goals: ["finanzas", "entrevista"], origin: "Finanzas corporativas: del valor de la empresa al del accionista", confuses: ["moic"] },
  ve: { tramo: 6, op: "dec", goals: ["entrevista", "finanzas"], origin: "Probabilidad: valor esperado (Pascal y Fermat, 1654)", confuses: ["mezcla", "pctpct"] },
  cubica: { tramo: 0, op: "raiz", goals: ["shows"], origin: "Shows", confuses: ["quinta", "raiz2"] },
  quinta: { tramo: 0, op: "raiz", goals: ["shows"], origin: "Shows", confuses: ["cubica"] },
  magico: { tramo: 0, op: "memo", goals: ["shows"], origin: "El cuadrado del templo de Parshvanatha, en Khajuraho (India)", confuses: [] },
  iva: { tramo: MUNDO, op: "plata", goals: ["diario", "finanzas"], origin: "Chile: IVA de 19% (desde octubre de 2003)", confuses: ["siniva"] },
  siniva: { tramo: MUNDO, op: "plata", goals: ["diario", "finanzas"], origin: "Chile: el neto son 100 de cada 119", confuses: ["iva"] },
  propina: { tramo: MUNDO, op: "plata", goals: ["diario"], origin: "Chile: el 10% sugerido de la mesa", confuses: ["div"] },
  uf: { tramo: MUNDO, op: "plata", goals: ["diario", "finanzas"], origin: "Chile: UF diaria del SII", confuses: ["dolar", "ufusd"] },
  dolar: { tramo: MUNDO, op: "plata", goals: ["diario", "finanzas"], origin: "Banco Central: dólar observado", confuses: ["uf", "ufusd"] },
  tasa: { tramo: MUNDO, op: "plata", goals: ["finanzas", "entrevista"], origin: "Interés compuesto: 66 pares de meses", confuses: ["real"] },
  real: { tramo: MUNDO, op: "plata", goals: ["finanzas", "entrevista"], origin: "Irving Fisher (1930)", confuses: ["tasa"] },
};

/** "tramo 3", "shows" o "mundo real": dónde va una lección. */
export const tramoLabel = (m: LessonMeta) => (m.tramo === 0 ? "shows" : m.tramo === MUNDO ? "mundo real" : `tramo ${m.tramo}`);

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
  { n: 4, title: "Atajos de multiplicación", subtitle: "Cuando los números tienen forma", soon: [] },
  { n: 5, title: "Estimar y verificar", subtitle: "Saber si el resultado tiene sentido", soon: [] },
  { n: 6, title: "Finanzas y casos", subtitle: "Lo que se pregunta en una entrevista", soon: [] },
  { n: 7, title: "Grandes ligas", subtitle: "Para cuando todo lo anterior es automático", soon: [] },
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
    { q: "¿Algo se dobla varias veces seguidas?", lesson: "pot2", ex: "1.024 × 8 = 8.192" },
    { q: "¿Uno es 5, 25 o 125?", lesson: "x5", ex: "48 × 25 = 1.200" },
    { q: "¿Uno es 9 o 99?", lesson: "x9", ex: "72 × 99 = 7.128" },
    { q: "¿Uno es 11?", lesson: "x11", ex: "72 × 11 = 792" },
    { q: "¿Uno es del 11 al 19 y el otro de una cifra?", lesson: "a2", ex: "17 × 8 = 136" },
    { q: "¿Uno es 15 o 1,5?", lesson: "x15", ex: "46 × 15 = 690" },
    { q: "¿Es un cuadrado terminado en 5?", lesson: "sq5", ex: "65² = 4.225" },
    { q: "¿Los dos están cerca de 100?", lesson: "nik", ex: "97 × 96 = 9.312" },
    { q: "¿Mismas decenas y unidades que suman 10?", lesson: "suma10", ex: "43 × 47 = 2.021" },
    { q: "¿Están a la misma distancia de un redondo?", lesson: "dsq", ex: "47 × 53 = 2.491" },
    { q: "¿Uno es 12 o 75?", lesson: "ancla", ex: "24 × 75 = 1.800" },
    { q: "¿Uno termina en 5 y el otro es par?", lesson: "doblar", ex: "35 × 14 = 490" },
    { q: "¿Los dos cerca de 50, 200, 300, 500 o 1.000?", lesson: "base50", ex: "48 × 47 = 2.256" },
    { q: "¿Mismas decenas?", lesson: "misma", ex: "61 × 68 = 4.148" },
    { q: "¿Un cuadrado cerca de 50 o de 500?", lesson: "cua50", ex: "53² = 2.809" },
    { q: "¿Un cuadrado cerca de 100 o de 1.000?", lesson: "cua100", ex: "97² = 9.409" },
    { q: "¿Un cuadrado de 2 cifras?", lesson: "sq2", ex: "73² = 5.329" },
    { q: "¿Un cuadrado de 3 cifras?", lesson: "sq3", ex: "297² = 88.209" },
    { q: "¿Un cuadrado de 4 cifras?", lesson: "sq4", ex: "4.013² = 16.104.169" },
    { q: "¿Uno termina en 8 o 9, o es un precio en 990?", lesson: "casix", ex: "37 × 89 = 3.293" },
    { q: "¿3 cifras por 3 cifras?", lesson: "cruz", ex: "847 × 326 = 276.122" },
    { q: "¿Uno tiene 3 o 4 cifras y el otro 1?", lesson: "soltar", ex: "347 × 6 = 2.082" },
    { q: "¿Uno sale de las tablas (21, 24, 36, 72)?", lesson: "factores", ex: "43 × 21 = 903" },
    { q: "¿Nada calza? Red de seguridad", lesson: "dist", ex: "67 × 43 = 2.881" },
  ],
  suma: [
    { q: "¿Restas de 1.000 o 10.000 (el vuelto)?", lesson: "complemento", ex: "1.000 − 384 = 616" },
    { q: "¿Uno está cerca de una centena?", lesson: "comp", ex: "543 + 386 = 929" },
    { q: "¿Una resta que pide prestado, un vuelto u horas?", lesson: "arriba", ex: "832 − 467 = 365" },
    { q: "¿Una lista con parejas que cierran en redondo?", lesson: "lista", ex: "37 + 18 + 63 + 82 = 200" },
    { q: "¿Una lista de números parecidos, o su promedio?", lesson: "base", ex: "48 + 52 + 47 + 53 + 54 = 254" },
    { q: "¿Nada calza? Red de seguridad", lesson: "izq", ex: "564 + 283 = 847" },
  ],
  div: [
    { q: "¿Solo quieres saber si divide justo?", lesson: "divi", ex: "711 ÷ 9 = 79" },
    { q: "¿Algo dividido por 7, con decimales?", lesson: "septimos", ex: "3/7 = 42,86%" },
    { q: "¿Una fracción con 11 a 19 abajo?", lesson: "recip", ex: "1/16 = 6,25%" },
    { q: "¿Es una fracción que quieres en %?", lesson: "frac", ex: "3/8 = 37,5%" },
    { q: "¿Cuál de dos fracciones es mayor?", lesson: "compara", ex: "11 × 9 = 99" },
    { q: "¿Ida y vuelta, o dos que trabajan juntos?", lesson: "velmed", ex: "240 ÷ 5 = 48" },
    { q: "¿Hay un × y un ÷ juntos?", lesson: "cancela", ex: "48 × 35 ÷ 12 = 140" },
    { q: "¿Divides por 5, 25 o 125?", lesson: "div5", ex: "632 ÷ 5 = 126,4" },
    { q: "¿El divisor termina en 5?", lesson: "div35", ex: "315 ÷ 35 = 9" },
    { q: "¿El divisor se parte en dos de una cifra?", lesson: "div", name: "Por factores", ex: "784 ÷ 56 = 14" },
    { q: "¿Nada calza? División corta", lesson: "div", ex: "1.794 ÷ 6 = 299" },
  ],
  pct: [
    { q: "¿Un % de 25, de 50 o de 75?", lesson: "vuelta", ex: "16% de 25 = 4" },
    { q: "¿Un % de otro %?", lesson: "pctpct", ex: "30% × 40% = 12%" },
    { q: "¿Puntos base?", lesson: "pb", ex: "2.000 ÷ 100 ÷ 4 = 5" },
    { q: "¿Un % de algo?", lesson: "pct", ex: "15% de 240 = 36" },
    { q: "¿De un % a otro %?", lesson: "puntos", ex: "de 20% a 25% = 25%" },
    { q: "¿Dos cambios seguidos?", lesson: "sucesivos", ex: "20 + 10 + 2 = 32" },
    { q: "¿Volver a como estaba antes del cambio?", lesson: "volver", ex: "25 ÷ 125 = 20%" },
    { q: "¿Cuánto cambió de A a B?", lesson: "var", ex: "de 80 a 100 = 25%" },
    { q: "¿Una fracción que quieres en %?", lesson: "frac", ex: "3/8 = 37,5%" },
  ],
  mag: [
    { q: "¿Te dicen un número grande en palabras?", lesson: "bloques", ex: "12 millones 40 mil 5 = 12.040.005" },
    { q: "¿Un total grande que quieres por persona?", lesson: "percap", ex: "3.600 ÷ 20 = 180" },
    { q: "¿Millones, miles de millones, muchos ceros?", lesson: "mag", ex: "3,2 millones × 4.500 = 14.400 millones" },
  ],
  raiz: [
    { q: "¿Raíz cuadrada de un cuadrado exacto?", lesson: "raiz2", ex: "√5.329 = 73" },
    { q: "¿Raíz cúbica de un cubo de 4 a 6 cifras?", lesson: "cubica", ex: "∛300.763 = 67" },
    { q: "¿Raíz quinta?", lesson: "quinta", ex: "⁵√69.343.957 = 37" },
  ],
  plata: [
    { q: "¿Precio neto y quieres el total?", lesson: "iva", ex: "50.000 + 10.000 − 500 = 59.500" },
    { q: "¿Total con IVA y quieres el neto?", lesson: "siniva", ex: "35.700 ÷ 119 × 100 = 30.000" },
    { q: "¿Una cuenta con propina entre varios?", lesson: "propina", ex: "84.000 ÷ 4 + 2.100 = 23.100" },
    { q: "¿UF a pesos o al revés?", lesson: "uf", ex: "35 × 40.000 + 35 × 1.600 = 1.456.000" },
    { q: "¿UF a dólares o al revés?", lesson: "ufusd", ex: "35 × 40 + 35 × 0,6 = 1.421" },
    { q: "¿Dólares a pesos o al revés?", lesson: "dolar", ex: "1.200 × 1.000 + 1.200 × 25 = 1.230.000" },
    { q: "¿Una tasa mensual que quieres al año?", lesson: "tasa", ex: "12 × 1% + 0,66% = 12,66%" },
    { q: "¿Inflación de por medio, o UF + x?", lesson: "real", ex: "4% + 3,5% + 0,14% = 7,64%" },
  ],
  fin: [
    { q: "¿Cuántos años para duplicar o triplicar?", lesson: "r72", ex: "72 ÷ 8 = 9" },
    { q: "¿Un % que se repite y quieres el total?", lesson: "binom", ex: "50 + 11,25 + 1,5 = 62,75" },
    { q: "¿Creció ×2 o ×3 y quieres el % anual?", lesson: "cagr", ex: "72 ÷ 6 = 12" },
    { q: "¿Retorno alto en 3 a 5 años (MOIC)?", lesson: "moic", ex: "3x en 3 años = 44,2%" },
    { q: "¿Cuánto hay que vender para no perder?", lesson: "be", ex: "12 millones ÷ 2.000 = 6.000" },
    { q: "¿En cuántos años se recupera lo invertido?", lesson: "payback", ex: "600 ÷ 150 = 4 años" },
    { q: "¿Plata que llega en unos años y quieres su valor hoy?", lesson: "presente", ex: "1.000 × 0,62 = 620" },
    { q: "¿Un flujo que llega todos los años, para siempre?", lesson: "gordon", ex: "100 × 20 = 2.000" },
    { q: "¿Un múltiplo de utilidades (P/E)?", lesson: "pe", ex: "100 ÷ 20 = 5" },
    { q: "¿Del valor de la empresa al de la acción?", lesson: "evpat", ex: "8 × 50 − 120 + 20 = 300" },
  ],
  dec: [
    { q: "¿Te dan una parte y su %, y quieres el total?", lesson: "tot", ex: "35% son 42 = 120" },
    { q: "¿Ganancia sobre el costo o sobre el precio?", lesson: "markup", ex: "25 ÷ 125 = 20%" },
    { q: "¿Hay que ver si cumple una meta?", lesson: "meta", ex: "840 con meta 12% = 940,8" },
    { q: "¿Varias líneas con distinto margen?", lesson: "mezcla", ex: "70% al 30% y 30% al 10% = 24%" },
    { q: "¿Un descuento o un cambio de precio?", lesson: "elast", ex: "margen 50% y descuento 10% = 25%" },
    { q: "¿Hay probabilidades de por medio?", lesson: "ve", ex: "60% × 50% de 800 = 240" },
  ],
  memo: [
    { q: "¿Hay que guardar un número mientras calculas?", lesson: "fon", ex: "Lima Jefe = 5.388" },
    { q: "¿Qué día cae una fecha de este año?", lesson: "cal", ex: "18 de septiembre de 2026 = viernes" },
    { q: "¿Una fecha de otro año?", lesson: "calano", ex: "20 de julio de 1969 = domingo" },
    { q: "¿Un cuadrado donde todo sume el número que te digan?", lesson: "magico", ex: "20 + 25 + 14 + 28 = 87" },
  ],
  est: [
    { q: "¿No sabes el número, solo entre qué está?", lesson: "cotas", ex: "entre 100 y 10.000 = 1.000" },
    { q: "¿El tamaño de un mercado?", lesson: "fermi", ex: "4 × 60 = 240" },
    { q: "¿Muchos dobles, y basta con el tamaño?", lesson: "dosdiez", ex: "1.024 × 1.024 = 1.048.576" },
    { q: "¿Un valor entre dos que conoces?", lesson: "interp", ex: "4,6 + 0,6 × 2 ÷ 5 = 4,84" },
    { q: "¿Una raíz cuadrada que no es exacta?", lesson: "raizap", ex: "6 + 3 ÷ 12 = 6,25" },
    { q: "¿Un % chico que se repite varios años?", lesson: "lineal", ex: "5 × 2 = 10" },
    { q: "¿Divides por algo casi redondo?", lesson: "casi", ex: "4.500 ÷ 48 = 93,75" },
    { q: "¿Un factor es casi redondo y quieres quedar a 1%?", lesson: "ajuste", ex: "48 × 73 = 3.504" },
    { q: "¿Los dos quedan a mitad de camino entre redondos?", lesson: "sentido", ex: "65 × 46 = 2.990" },
    { q: "¿Basta con el tamaño?", lesson: "dos", ex: "160 × 370 = 59.200" },
  ],
  ver: [
    { q: "¿Hay alternativas para elegir?", lesson: "filtro", ex: "387 × 42 = 16.254" },
    { q: "¿Te esconden una cifra del resultado?", lesson: "escondido", ex: "47 × 83 = 3.901" },
    { q: "¿Pudiste cambiar dos cifras de lugar al copiar?", lesson: "once", ex: "42 × 38 = 1.596" },
    { q: "¿Quieres revisar una multiplicación o una división?", lesson: "nueve", ex: "263 × 546 = 143.598" },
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
  /** adonde llega la ruta nueva cuando es una estimación: se muestra "≈ 59.200" y el exacto al lado */
  approx?: number;
  /** las dos rutas una sobre otra: sus pasos son cuentas largas que no caben en media pantalla */
  stack?: boolean;
  /** respuesta con botones (un día, una palabra): así se dice; `answer` es su posición */
  answerWord?: string;
  /** ejemplo de la ficha, si el problema y su respuesta no se leen como una cuenta */
  example?: string;
}

const LONG = "Distributiva";

export const COMPARE: Record<string, Compare> = {
  a2: {
    prompt: "19 × 7", answer: 133,
    fast: { title: "Desde 20", steps: teensSteps(19, 7) },
    slow: { title: LONG, steps: distSteps(19, 7) },
    verdict: "Con 19, lo que falta es 1 × 7: restas 7 de 140 en vez de buscar 9 × 7 y sumar 70 + 63.",
  },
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

// Mundo real: con los valores del 16-12-2026 (los de los textos de las lecciones), no con los del día.
const UF0 = DEFAULT_RATES.uf.value;
const USD0 = DEFAULT_RATES.dolar.value;

Object.assign(COMPARE, {
  iva: {
    prompt: "37.800 × 1,19", answer: 44982,
    fast: { title: "+ 20% − 1%", steps: ivaAddSteps(37800) },
    slow: { title: "Multiplicar por 1,19", steps: ["37.800 × 1 = 37.800", "37.800 × 0,19 = 7.182", "37.800 + 7.182", "= 44.982"] },
    verdict: "× 0,19 es la cuenta difícil. El 20% es dividir por 5 y el 1% es correr la coma.",
  },
  siniva: {
    prompt: "59.500 ÷ 1,19", answer: 50000,
    fast: { title: "119 partes → 100", steps: ivaOutSteps(59500) },
    slow: { title: "Probar netos", steps: ["¿45.000? 45.000 × 1,19 = 53.550, corto", "¿50.000? 50.000 × 1,19 = 59.500", "= 50.000"] },
    verdict: "Si el total es un múltiplo de 119, el neto sale solo. Si no, resta el 16% y listo: sin probar.",
  },
  propina: {
    prompt: "84.000 × 1,1 ÷ 4", answer: 23100,
    fast: { title: "Dividir primero", steps: ["84.000 ÷ 4 = 21.000", "10% de 21.000 = 2.100", "21.000 + 2.100", "= 23.100"] },
    slow: { title: "Propina y después dividir", steps: ["10% de 84.000 = 8.400", "84.000 + 8.400 = 92.400", "4 × 23.000 = 92.000, sobran 400", "= 23.100"] },
    verdict: "Llegan igual, pero dividiendo primero los números son más chicos: 21.000 y su 10%.",
  },
  uf: {
    prompt: "25 × 41.558,04", answer: 25 * UF0,
    fast: { title: "Ancla 41.600", steps: ufToPesosSteps(25, UF0) },
    slow: { title: "Con la UF exacta", steps: ["41.558,04 × 20 = 831.160,8", "41.558,04 × 5 = 207.790,2", "831.160,8 + 207.790,2", "= 1.038.951"] },
    verdict: "Con el ancla quedas a 0,1% con dos productos redondos. La UF exacta obliga a cargar decimales que nadie te pide.",
  },
  dolar: {
    prompt: "1.200 × 1.023,86", answer: 1200 * USD0,
    fast: { title: "1.000 + 25", steps: usdToPesosSteps(1200, USD0) },
    slow: { title: "Con el dólar exacto", steps: ["1.000 × 1.023,86 = 1.023.860", "200 × 1.023,86 = 204.772", "1.023.860 + 204.772", "= 1.228.632"] },
    verdict: "Multiplicar por 1.000 y por 25 es correr ceros y sacar un cuarto; con 1.023,86 hay que sumar números de 7 cifras.",
  },
  tasa: {
    prompt: "1% mensual", answer: 12.68, unit: "%",
    fast: { title: "12m + 66m²", steps: rateSteps(1) },
    slow: { title: "Mes a mes", steps: ["mes 1: 100 → 101", "mes 2: 101 → 102,01", "mes 3: 102,01 → 103,0301", "y así 12 veces", "= 12,68%"] },
    verdict: "Multiplicar 12 veces por 1,01 de cabeza no se hace. 12 × 1 y 66 × 1 × 1 sí.",
  },
  real: {
    prompt: "8% con inflación de 4%", answer: 3.85, unit: "%",
    fast: { title: "Resta y un poco menos", steps: realSteps(8, 4) },
    slow: { title: "Dividir 1,08 ÷ 1,04", steps: ["104 × 1,04 = 108,16, se pasa", "104 × 1,038 = 107,952, casi", "probar con más decimales…", "= 3,85%"] },
    verdict: "La resta da el número en un paso; la corrección es una tabla: 4 × 4 = 16 centésimas.",
  },
} satisfies Record<string, Compare>);

// Finanzas y casos (hito 3b·1). Los pasos terminan con la unidad ("= 9,01 años"): en la comparación se saca.
const noUnit = (steps: string[]) => steps.map((x) => x.replace(/ (años|unidades|millones|más volumen)$/, ""));

Object.assign(COMPARE, {
  r72: {
    prompt: "8% para duplicar", answer: 9.01, unit: " años",
    fast: { title: "72 ÷ tasa", steps: noUnit(r72Steps(8, 2)) },
    slow: { title: "Año por año", steps: ["100 × 1,08 = 108", "108 × 1,08 = 116,64", "y así hasta pasar 200", "año 9: 199,9 · año 10: 215,9", "= 9,01"] },
    verdict: "Multiplicar nueve veces por 1,08 de cabeza no se hace. 72 ÷ 8 sí, y queda a una centésima.",
  },
  cagr: {
    prompt: "×2 en 6 años", answer: 12.25, unit: "%",
    fast: { title: "72 ÷ años", steps: cagrSteps(2, 6) },
    slow: { title: "Probar tasas", steps: ["¿10%? 1,1 elevado a 6 ≈ 1,77, corto", "¿12%? 1,12 elevado a 6 ≈ 1,97, casi", "¿13%? 1,13 elevado a 6 ≈ 2,08, se pasa", "= 12,25%"] },
    verdict: "Probar obliga a elevar a la sexta tres veces. La regla lo da en una división chica.",
  },
  moic: {
    prompt: "3x en 3 años", answer: 44.2, unit: "%",
    fast: { title: "La grilla", steps: moicSteps(3, 3) },
    slow: { title: "Probar tasas", steps: ["¿40%? 1,4 elevado a 3 ≈ 2,74, corto", "¿45%? 1,45 elevado a 3 ≈ 3,05, se pasa", "¿44%? 1,44 elevado a 3 ≈ 2,99, casi", "= 44,2%"] },
    verdict: "La regla del 114 diría 38%, seis puntos abajo. La grilla ya tiene la respuesta: 44.",
  },
  be: {
    prompt: "12 millones ÷ 2.000", answer: 6000,
    fast: { title: "Fijos ÷ margen unitario", steps: noUnit(beUnitsSteps(12, 5000, 3000)) },
    slow: { title: "Probar unidades", steps: ["5.000 × 2.000 = 10 millones, corto", "7.000 × 2.000 = 14 millones, se pasa", "6.000 × 2.000 = 12 millones", "= 6.000"] },
    verdict: "Probar es multiplicar hasta acertar. Dividir los fijos por lo que deja cada unidad lo da de una.",
  },
} satisfies Record<string, Compare>);

Object.assign(COMPARE, {
  tot: {
    prompt: "35% son 42", answer: 120,
    fast: { title: "Pasar por el 1%", steps: totHardSteps(35, 42) },
    slow: { title: "Regla de tres", steps: ["35 es a 42 como 100 es a x", "x = 42 × 100 ÷ 35", "4.200 ÷ 35 = 120", "= 120"] },
    verdict: "Es la misma regla de tres, pero en dos pasos chicos: 42 ÷ 35 y × 100. No cargas 4.200 en la cabeza.",
  },
  meta: {
    prompt: "840 con meta 12%", answer: 940.8,
    fast: { title: "La meta en pesos", steps: metaSteps(840, 12, 950) },
    slow: { title: "Calcular el crecimiento", steps: ["950 − 840 = 110", "110 ÷ 840 ≈ 0,131", "13,1% contra 12%: cumple", "y la meta era 840 + 100,8 = 940,8", "= 940,8"] },
    verdict: "Dividir 110 ÷ 840 es la cuenta difícil. Armar la meta es multiplicar por un % que ya sabes, y responde lo que te preguntaron: si cumple.",
  },
  mezcla: {
    prompt: "70% al 30% y 30% al 10%", answer: 24, unit: "%",
    fast: { title: "Partir del menor", steps: mixSteps(70, 30, 10) },
    slow: { title: "Línea por línea", steps: ["de cada 100: 70 al 30% y 30 al 10%", "70 × 0,3 = 21", "30 × 0,1 = 3", "21 + 3 = 24 de cada 100", "= 24%"] },
    verdict: "Las dos llegan, pero partir del menor deja una sola multiplicación: 70% de 20.",
  },
  elast: {
    prompt: "margen 50% y descuento 10%", answer: 25, unit: "%",
    fast: { title: "Descuento ÷ lo que queda", steps: noUnit(elastVolSteps(50, 10)) },
    slow: { title: "Probar volúmenes", steps: ["utilidad hoy: 100 × 50 = 5.000", "con 110: 110 × 40 = 4.400, corto", "con 125: 125 × 40 = 5.000, empata", "= 25%"] },
    verdict: "Probar volúmenes es adivinar. 10 ÷ 40 te dice de una cuánto tiene que crecer la venta.",
  },
  ve: {
    prompt: "60% × 50% de 800", answer: 240,
    fast: { title: "\"Y\" multiplica", steps: noUnit(veAndSteps(60, 50, 800)) },
    slow: { title: "100 intentos", steps: ["de 100: 60 llegan a la final", "y ganas la mitad: 30", "30 × 800 = 24.000", "24.000 ÷ 100 = 240", "= 240"] },
    verdict: "Imaginar 100 intentos sirve para entender; multiplicar las probabilidades es más corto.",
  },
} satisfies Record<string, Compare>);

Object.assign(COMPARE, {
  payback: {
    prompt: "600 ÷ 150", answer: 4, unit: " años",
    fast: { title: "Dividir", steps: noUnit(paybackSteps(600, 150)) },
    slow: { title: "Sumar año a año", steps: ["año 1: 150", "año 2: 150 + 150 = 300", "año 3: 300 + 150 = 450", "año 4: 450 + 150 = 600, se pagó", "= 4"] },
    verdict: "Sumar sirve si el flujo cambia cada año. Si es parejo, una división lo da de una.",
  },
  presente: {
    prompt: "1.000 en 5 años al 10%", answer: 620.92,
    fast: { title: "Factor ancla", steps: pvSteps(1000, 5) },
    slow: { title: "Dividir por 1,1 cada año", steps: ["1.000 ÷ 1,1 ≈ 909,09", "909,09 ÷ 1,1 ≈ 826,45", "826,45 ÷ 1,1 ≈ 751,31", "751,31 ÷ 1,1 ≈ 683,01", "683,01 ÷ 1,1 ≈ 620,92", "= 620,92"] },
    verdict: "Cinco divisiones por 1,1 con decimales. El ancla 0,62 es una multiplicación y queda a 0,15% del exacto.",
  },
  evpat: {
    prompt: "8 × 50 − 120 + 20", answer: 300,
    fast: { title: "El puente", steps: evSteps(8, 50, 120, 20) },
    slow: { title: "Deuda neta primero", steps: ["deuda neta: 120 − 20 = 100", "EV: 8 × 50 = 400", "400 − 100 = 300", "= 300"] },
    verdict: "Las dos llegan. Lo que importa es el signo: la deuda resta y la caja suma, o se resta la deuda neta.",
  },
} satisfies Record<string, Compare>);

// Grandes ligas (hito 5·1): las rutas largas son la distributiva escrita para esos números.
Object.assign(COMPARE, {
  sq2: {
    prompt: "47²", answer: 2209,
    fast: { title: "Arriba-abajo", steps: sq2Steps(47) },
    slow: { title: LONG, steps: distSteps(47, 47) },
    verdict: "50 × 44 son tablas con ceros y 3² es nada. 47 × 40 + 47 × 7 obliga a sumar 1.880 + 329.",
  },
  sq3: {
    prompt: "314²", answer: 98596,
    fast: { title: "A la centena", steps: sq3Steps(314) },
    slow: { title: LONG, steps: ["314 × 300 = 94.200", "314 × 14 = 4.396", "94.200 + 4.396", "= 98.596"] },
    verdict: "La distributiva esconde una multiplicación difícil: 314 × 14. Con la centena, la cuenta grande es 3 × 328 y la otra es 14², una tabla.",
  },
  sq4: {
    prompt: "2.347²", answer: 5508409,
    fast: { title: "Al mil", steps: sq4Steps(2347) },
    slow: { title: LONG, steps: ["2.347 × 2.000 = 4.694.000", "2.347 × 300 = 704.100", "2.347 × 47 = 110.309", "4.694.000 + 704.100 + 110.309", "= 5.508.409"] },
    verdict: "La distributiva pide 2.347 × 47 y sumar tres números de 6 y 7 cifras. Al mil solo hay una multiplicación de una cifra y cuadrados que ya sabes.",
    stack: true,
  },
  cruz: {
    prompt: "847 × 326", answer: 276122,
    fast: { title: "En cruz", steps: crossSteps(847, 326) },
    slow: { title: "En dos bloques", steps: ["800 × 326 = 260.800", "47 × 326 = 15.322", "260.800 + 15.322", "= 276.122"] },
    verdict: "En bloques guardas 260.800 mientras haces otra multiplicación de 2 × 3 cifras. En cruz cada columna es una suma de tablas y llevas un solo número.",
    stack: true,
  },
  fon: {
    prompt: "Lima Jefe", answer: 5388,
    fast: { title: "Dos palabras", steps: [pegLine("Lima"), pegLine("Jefe"), "= 5.388"] },
    slow: { title: "Cifra por cifra", steps: ["5, 3, 8, 8 en voz baja", "mientras calculas 347²", "¿era 5.388 o 5.288?", "= 5.388"] },
    verdict: "Repetir cifras compite con las cifras de la cuenta. Una imagen, el jefe de Lima, se guarda en otro lado y no se pisa.",
  },
  cal: {
    prompt: "18 de septiembre de 2026", answer: weekday(2026, 9, 18), answerWord: "viernes",
    fast: { title: "Fecha ancla", steps: dateSteps(2026, 9, 18) },
    slow: { title: "Desde el 1 de enero", steps: ["1 de enero: jueves", "hasta el 18/9 van 260 días", "260 = 37 × 7 + 1", "jueves y 1 día", "= viernes"] },
    verdict: "Contar desde enero pide sumar el largo de ocho meses. El ancla de cada mes queda a 3 días o menos de cualquier fecha.",
  },
  calano: {
    prompt: "20 de julio de 1969", answer: weekday(1969, 7, 20), answerWord: "domingo",
    fast: { title: "Impar suma 11", steps: anyYearSteps(1969, 7, 20) },
    slow: { title: "Método de códigos", steps: ["Julio: código 6", "69 y sus 17 bisiestos: 86, deja 2", "Siglo 1900: código 0", "20 + 6 + 2 + 0 = 28", "28 deja 0: domingo", "= domingo"] },
    verdict: "Los códigos piden memorizar uno por mes y sumar cuatro números. Con el ancla, el mes ya lo sabes y el año sale con dos mitades.",
    stack: true,
  },
} satisfies Record<string, Compare>);

// Estimar (hito 6·1): la nueva llega a `approx`; el exacto va al lado, igual que al responder.
Object.assign(COMPARE, {
  dos: {
    prompt: "158 × 371", answer: 58618, approx: 59200, stack: true,
    fast: { title: "Dos cifras", steps: dosSteps(158, 371) },
    slow: { title: LONG, steps: ["158 × 300 = 47.400", "158 × 70 = 11.060", "158 × 1 = 158", "47.400 + 11.060 + 158", "= 58.618"] },
    verdict: "Una multiplicación de 2 cifras contra tres y una suma larga. Llegas a 59.200, a 1% del exacto: para decidir, casi siempre basta.",
  },
  ajuste: {
    prompt: "196 × 485", answer: 95060, approx: 95000,
    fast: { title: "Redondear y corregir", steps: ajuste2Steps({ n: 196, round: 200, pct: -2 }, { n: 485, round: 500, pct: -3 }) },
    slow: { title: LONG, steps: ["196 × 400 = 78.400", "196 × 80 = 15.680", "196 × 5 = 980", "78.400 + 15.680 + 980", "= 95.060"] },
    verdict: "200 × 500 es regalado y el 5% de 100.000 también. Quedas a menos de 0,1%.",
    stack: true,
  },
  casi: {
    prompt: "4.500 ÷ 48", answer: 93.75, approx: 93.6,
    fast: { title: "Entre 50, más 4%", steps: casiSteps(4500, { n: 48, round: 50, pct: -4 }) },
    slow: { title: "División larga", steps: ["48 × 90 = 4.320, sobran 180", "48 × 3 = 144, sobran 36", "36 ÷ 48 = 0,75", "90 + 3 + 0,75", "= 93,75"] },
    verdict: "La larga pide tres divisiones por 48. Entre 50 es una, y el 4% de 90 sale solo: 93,6, a 0,2% del exacto.",
    stack: true,
  },
  cotas: {
    prompt: "entre 2.000 y 400.000", answer: 28284, approx: 30000, stack: true,
    fast: { title: "Cifras y ceros", steps: cotasSteps({ c: 2, z: 3 }, { c: 4, z: 5 }) },
    slow: { title: "Con la raíz", steps: ["2.000 × 400.000 = 800 millones", "28.000² = 784 millones, corto", "29.000² = 841 millones, se pasa", "= 28.284"] },
    verdict: "Sacar la raíz de 800 millones es probar cuadrados. Promediar cifras y ceros da 30.000: a 6%, y para un dato que no sabías sobra.",
  },
} satisfies Record<string, Compare>);

// Finanzas cortas y estimación (hito C·2).
Object.assign(COMPARE, {
  vuelta: {
    prompt: "16% de 25", answer: 4,
    fast: { title: "Dar vuelta", steps: vueltaSteps(16, 25) },
    slow: { title: "Bloques de 10% y 1%", steps: ["10% de 25 = 2,5", "6% de 25 = 1,5", "2,5 + 1,5", "= 4"] },
    verdict: "Un cuarto de 16 lo ves de inmediato. Los bloques llegan igual, pero con dos decimales en la cabeza.",
    stack: true,
  },
  puntos: {
    prompt: "de 20% a 25%", answer: 25, unit: "%",
    fast: { title: "Resta y divide por la partida", steps: puntosSteps(20, 25, true) },
    slow: { title: "Con 1.000 clientes", steps: ["20% de 1.000 = 200", "25% de 1.000 = 250", "250 − 200 = 50", "50 ÷ 200 = 0,25", "= 25%"] },
    verdict: "Inventar un total sirve para convencerse, pero el total se cancela: basta con 5 ÷ 20.",
    stack: true,
  },
  sucesivos: {
    prompt: "+30% y luego −20%", answer: 4, unit: "%", example: "+30% y luego −20% → +4%",
    fast: { title: "Suma y producto", steps: sucesivosSteps(30, -20) },
    slow: { title: "Desde 100", steps: ["100 + 30 = 130", "20% de 130 = 26", "130 − 26 = 104", "= 4%"] },
    verdict: "Partir de 100 es seguro. Con la suma y el producto te saltas el 20% de 130 y el signo sale solo.",
    stack: true,
  },
  volver: {
    prompt: "cae 20%: ¿cuánto sube para volver?", answer: 25, unit: "%", stack: true, example: "cae 20% → sube 25%",
    fast: { title: "Sobre lo que quedó", steps: volverSteps(-20) },
    slow: { title: "Probando", steps: ["20% de 80 = 16, llega a 96", "30% de 80 = 24, llega a 104", "25% de 80 = 20, llega a 100", "= 25%"] },
    verdict: "Probar funciona, pero son tres porcentajes. Dividir lo que falta por lo que quedó es una sola cuenta.",
  },
  markup: {
    prompt: "costo 6.000, margen de 40%", answer: 10000, stack: true, example: "6.000 ÷ 0,6 = 10.000",
    fast: { title: "Dividir por lo que es el costo", steps: precioSteps(6000, 40) },
    slow: { title: "Probando precios", steps: ["9.000 − 6.000 = 3.000", "3.000 ÷ 9.000 ≈ 0,333, falta", "10.000 − 6.000 = 4.000", "4.000 ÷ 10.000 = 0,4, justo", "= 10.000"] },
    verdict: "El precio es el 100% y el costo ya sabes cuánto es: 60%. Con eso no hay nada que probar.",
  },
  pe: {
    prompt: "P/E de 12,5", answer: 8, unit: "%", example: "P/E 12,5 → 8%",
    fast: { title: "100 dividido por el múltiplo", steps: peSteps(12.5, true) },
    slow: { title: "Inventar una acción", steps: ["utilidad 200, precio 2.500", "200 ÷ 2.500 = 0,08", "= 8%"] },
    verdict: "Es la misma división, sin inventar precio ni utilidad: el múltiplo ya trae los dos.",
    stack: true,
  },
  gordon: {
    prompt: "100 al año, tasa 8%, crece 3%", answer: 2000, unit: " millones", stack: true, example: "100 ÷ (8% − 3%) = 2.000",
    fast: { title: "Resta y multiplica por las veces", steps: gordonSteps(100, 8, 3) },
    slow: { title: "Año por año", steps: ["año 1: 100 ÷ 1,08 ≈ 92,6", "año 2: 103 ÷ 1,1664 ≈ 88,3", "año 3: 106,09 ÷ 1,2597 ≈ 84,2", "y así cientos de años", "= 2.000 millones"] },
    verdict: "Sumar año por año llega a lo mismo, pero no termina nunca. La resta junta toda la serie en una división.",
  },
  raizap: {
    prompt: "√39", answer: 6.245, approx: 6.25, stack: true,
    fast: { title: "Desde el cuadrado de 6", steps: raizapSteps(39) },
    slow: { title: "Probando decimales", steps: ["6,2 × 6,2 = 38,44, corto", "6,3 × 6,3 = 39,69, se pasa", "6,25 × 6,25 = 39,0625, casi", "= 6,245"] },
    verdict: "Probar pide tres multiplicaciones con decimales. Repartir lo que sobra es una división chica.",
  },
  lineal: {
    prompt: "+3% al año, 5 años", answer: 15.93, unit: "%", approx: 16.1, stack: true,
    fast: { title: "Suma y mitad del cuadrado", steps: linealSteps(3, 5, true) },
    slow: { title: "Año por año", steps: ["1,03 × 1,03 = 1,0609", "1,0609 × 1,03 ≈ 1,0927", "1,0927 × 1,03 ≈ 1,1255", "1,1255 × 1,03 ≈ 1,1593", "= 15,93%"] },
    verdict: "Cuatro multiplicaciones de cinco cifras contra una tabla y una mitad. Te pasas en 0,2 puntos.",
  },
} satisfies Record<string, Compare>);

// Reuniones y vida diaria (hito C·3).
Object.assign(COMPARE, {
  arriba: {
    prompt: "832 − 467", answer: 365,
    fast: { title: "Contar hacia arriba", steps: arribaSteps(832, 467) },
    slow: { title: "Columna por columna", steps: ["12 − 7 = 5, pide 1", "12 − 6 = 6, pide 1", "7 − 4 = 3", "= 365"] },
    verdict: "Pedir prestado dos veces es donde se cae la resta. Contando hacia arriba solo sumas 33 y 332.",
    stack: true,
  },
  pctpct: {
    prompt: "30% del 40%", answer: 12, unit: "%", example: "30% del 40% = 12%",
    fast: { title: "Multiplicar los dieces", steps: pctpctSteps(30, 40) },
    slow: { title: "Con 1.000 personas", steps: ["40% de 1.000 = 400", "30% de 400 = 120", "120 ÷ 1.000 = 0,12", "= 12%"] },
    verdict: "Inventar un total es buena prueba, pero se cancela solo: basta con 3 × 4.",
    stack: true,
  },
  pb: {
    prompt: "25 puntos base de 2.000 millones", answer: 5, unit: " millones", stack: true, example: "25 pb de 2.000 millones = 5 millones",
    fast: { title: "Desde el 1%", steps: pbSteps(25, 2000) },
    slow: { title: "Con la fórmula", steps: ["2.000 × 25 = 50.000", "50.000 ÷ 10.000 = 5", "= 5 millones"] },
    verdict: "La fórmula es corta, pero pide contar ceros y ahí se pierde la gente. El 1% lo ves altiro.",
  },
  percap: {
    prompt: "$3.600 millones entre 20 mil, al mes", answer: 15000, stack: true, example: "3.600 millones ÷ 20 mil ÷ 12 = 15.000",
    fast: { title: "Números y palabras aparte", steps: percapSteps(3600, 20, 0, true) },
    slow: { title: "Con todos los ceros", steps: ["3.600.000.000 ÷ 20.000", "borra 4 ceros: 360.000 ÷ 2 = 180.000", "180.000 ÷ 12 = 15.000", "= 15.000"] },
    verdict: "Las palabras llevan la cuenta de los ceros por ti: millones ÷ mil siempre queda en mil.",
  },
  velmed: {
    prompt: "ida a 60, vuelta a 40", answer: 48, unit: " km/h", stack: true, example: "2 × 60 × 40 ÷ 100 = 48",
    fast: { title: "Inventar el camino", steps: velmedSteps(60, 40) },
    slow: { title: "Con la fórmula", steps: ["2 × 60 × 40 = 4.800", "60 + 40 = 100", "4.800 ÷ 100 = 48", "= 48 km/h"] },
    verdict: "La fórmula también sirve, si la recuerdas. El camino inventado no se olvida y vale para cualquier reparto de tiempo.",
  },
  compara: {
    prompt: "¿7/9 u 11/14?", answer: 1, answerWord: "11/14", stack: true, example: "7/9 y 11/14: gana 11/14",
    fast: { title: "En cruz", steps: comparaSteps([7, 9], [11, 14]) },
    slow: { title: "Con decimales", steps: ["7 ÷ 9 ≈ 0,778", "11 ÷ 14 ≈ 0,786", "0,786 es más", "= 11/14"] },
    verdict: "Acá los decimales recién se separan en la segunda cifra: dos divisiones largas contra dos productos.",
  },
  sentido: {
    prompt: "65 × 46", answer: 2990, approx: 3000, stack: true,
    fast: { title: "Uno sube y otro baja", steps: sentidoSteps([65, 46], [60, 50], "×") },
    slow: { title: LONG, steps: distSteps(65, 46) },
    verdict: "Un solo producto y quedas a menos de 1%. Subiendo los dos te habrías pasado en 17%.",
  },
  fermi: {
    prompt: "19 millones × 20% × 12 × $5.000", answer: 228, unit: " mil millones", approx: 240, stack: true, example: "19 millones × 20% × 12 × 5.000 ≈ 240 mil millones",
    fast: { title: "Quiénes y cuánto gastan", steps: fermiSteps({ people: 19, pct: 20, times: 12, price: 5000 }) },
    slow: { title: "Todo exacto", steps: ["20% de 19.000.000 = 3.800.000", "3.800.000 × 12 = 45.600.000", "45.600.000 × 5.000", "= 228 mil millones"] },
    verdict: "El dato de partida ya es una suposición: 5% de diferencia no cambia ninguna decisión.",
  },
} satisfies Record<string, Compare>);

// Números con forma (hito C·4).
Object.assign(COMPARE, {
  factores: {
    prompt: "43 × 21", answer: 903,
    fast: { title: "En cadena", steps: factoresSteps(43, 21) },
    slow: { title: LONG, steps: distSteps(43, 21) },
    verdict: "La distributiva te hace guardar 860 mientras calculas lo otro. En cadena siempre llevas un solo número.",
  },
  base50: {
    prompt: "48 × 47", answer: 2256, stack: true,
    fast: { title: "Desde el 50", steps: base50Steps(48, 47) },
    slow: { title: LONG, steps: distSteps(48, 47) },
    verdict: "45 × 50 es la mitad de 45 con dos ceros, y lo que falta es 2 × 3. La larga pide 48 × 7 y sumar 1.920 + 336.",
  },
  misma: {
    prompt: "61 × 68", answer: 4148, stack: true,
    fast: { title: "Pasar las unidades", steps: mismaSteps(61, 68) },
    slow: { title: LONG, steps: distSteps(61, 68) },
    verdict: "Un producto por una decena y otro de una cifra. En la larga los dos productos son grandes.",
  },
  cua50: {
    prompt: "53²", answer: 2809,
    fast: { title: "Dos mitades", steps: cua50Steps(53) },
    slow: { title: LONG, steps: distSteps(53, 53) },
    verdict: "25 + 3 y 3 × 3: dos cuentas de una cifra. Arriba-abajo también sirve (50 × 56 + 9), pero acá ni multiplicas.",
  },
  cua100: {
    prompt: "97²", answer: 9409,
    fast: { title: "Quitar lo que falta", steps: cua100Steps(97) },
    slow: { title: LONG, steps: distSteps(97, 97) },
    verdict: "97 − 3 y 3 × 3. La larga pide 97 × 90, 97 × 7 y sumar.",
  },
  raiz2: {
    prompt: "√5.329", answer: 73, stack: true,
    fast: { title: "Decena, final y comparar", steps: raiz2Steps(5329) },
    slow: { title: "Probar", steps: ["70 × 70 = 4.900, corto", "75 × 75 = 5.625, largo", "72 × 72 = 5.184, corto", "73 × 73 = 5.329", "= 73"] },
    verdict: "Probar pide varios cuadrados de 2 cifras. Acá solo usas 7 × 7 y 7 × 8.",
  },
  divi: {
    prompt: "¿711 por 4, 8 o 9?", answer: 2, answerWord: "9", stack: true, example: "711 se divide justo por 9: da 79",
    fast: { title: "Mirar las cifras", steps: diviSteps(711, [4, 8, 9]) },
    slow: { title: "Dividir por los tres", steps: ["711 ÷ 4 = 177,75", "711 ÷ 8 = 88,875", "711 ÷ 9 = 79", "= 9"] },
    verdict: "Tres divisiones contra una mirada al final y una suma de tres cifras.",
  },
  septimos: {
    prompt: "3/7 en %", answer: 42.86, unit: "%", stack: true, example: "3/7 ≈ 42,86%",
    fast: { title: "La rueda", steps: septSteps(3) },
    slow: { title: "Dividir cifra por cifra", steps: ["30 ÷ 7: 4 y sobran 2", "20 ÷ 7: 2 y sobran 6", "60 ÷ 7: 8 y sobran 4", "40 ÷ 7: 5 y sobran 5", "50 ÷ 7: 7", "= 42,86%"] },
    verdict: "Son las mismas cifras: 4, 2, 8, 5, 7. Con la rueda ya las sabes y no arrastras restos.",
  },
} satisfies Record<string, Compare>);

// Anclas y crecimiento (hito C·5).
Object.assign(COMPARE, {
  ancla: {
    prompt: "24 × 75", answer: 1800,
    fast: { title: "Menos un cuarto", steps: anclaSteps(24, 75) },
    slow: { title: LONG, steps: distSteps(24, 75) },
    verdict: "Un cuarto de 24 y una resta de 2 cifras. La larga pide 24 × 70, 24 × 5 y sumarlos.",
  },
  recip: {
    prompt: "5/16 en %", answer: 31.25, unit: "%", stack: true, example: "5/16 = 31,25%",
    fast: { title: "La mitad de 1/8", steps: recipSteps(5, 16) },
    slow: { title: "Dividir cifra por cifra", steps: ["50 ÷ 16: 3 y sobran 2", "20 ÷ 16: 1 y sobran 4", "40 ÷ 16: 2 y sobran 8", "80 ÷ 16: 5", "= 31,25%"] },
    verdict: "Una mitad y un producto de una cifra, en vez de cuatro divisiones por 16.",
  },
  pot2: {
    prompt: "2¹³", answer: 8192, stack: true, example: "2¹³ = 8.192",
    fast: { title: "Diez dobles y tres más", steps: pot2Steps(13) },
    slow: { title: "Doblar uno por uno", steps: ["2, 4, 8, 16, 32, 64, 128, 256", "512, 1.024, 2.048, 4.096", "4.096 × 2 = 8.192", "= 8.192"] },
    verdict: "Son 12 dobles y es fácil perder la cuenta de cuántos van. Con el ancla es un solo producto.",
  },
  dosdiez: {
    prompt: "35 dobles, en miles de millones", answer: 34.36, approx: 32, stack: true,
    fast: { title: "Diez dobles, tres ceros", steps: dosdiezSteps(35) },
    slow: { title: "Exacto", steps: ["1.024 × 1.024 = 1.048.576", "1.048.576 × 1.024 = 1.073.741.824", "1.073.741.824 × 32 = 34.359.738.368", "= 34,36"] },
    verdict: "Si basta con el tamaño, 32 mil millones sale al tiro. La exacta tiene 11 cifras.",
  },
  interp: {
    prompt: "7 años, entre 4,6% a 5 y 5,2% a 10", answer: 4.84, unit: "%", stack: true, example: "5 años 4,6%, 10 años 5,2%: a 7 años, 4,84%",
    fast: { title: "2/5 del camino", steps: interpSteps(5, 4.6, 10, 5.2, 7, "%") },
    slow: { title: "Año por año", steps: ["0,6 ÷ 5 = 0,12 por año", "a 6 años: 4,6 + 0,12 = 4,72", "a 7 años: 4,72 + 0,12 = 4,84", "= 4,84%"] },
    verdict: "Con 2 años da casi lo mismo. Si fueran 18 de 20 años, sumar de a uno no se hace y 9/10 del camino sí.",
  },
  binom: {
    prompt: "5% por 10 años", answer: 62.89, unit: "%", approx: 62.8, stack: true,
    fast: { title: "Años, parejas y tríos", steps: binomSteps(5, 10, true) },
    slow: { title: "Año por año", steps: ["100 × 1,05 = 105", "105 × 1,05 = 110,25", "110,25 × 1,05 = 115,7625", "y así 10 veces", "= 62,89%"] },
    verdict: "Multiplicar 10 veces por 1,05 suma decimales en cada vuelta. Acá son tres productos chicos.",
  },
  ufusd: {
    prompt: "35 UF en dólares", answer: 1420.6, stack: true, example: "35 UF ≈ US$ 1.421",
    fast: { title: "El cociente del día", steps: ufusdSteps(35, UF0, USD0) },
    slow: { title: "Pasar por pesos", steps: ["35 × 41.600 = 1.456.000", "1.456.000 ÷ 1.000 = 1.456", "2,5% de 1.456 = 36,4", "1.456 − 36,4 = 1.419,6", "= 1.420,6"] },
    verdict: "Pasar por pesos son dos conversiones y números de 7 cifras. Con el cociente es una sola.",
  },
} satisfies Record<string, Compare>);

// Verificar (hito 6·2): la ruta larga siempre es rehacer la cuenta.
Object.assign(COMPARE, {
  filtro: {
    prompt: "387 × 42", answer: 16254, stack: true,
    fast: { title: "Tamaño y última cifra", steps: filtroSteps(387, 42, [16258, 1624, 16254, 162544]) },
    slow: { title: LONG, steps: ["387 × 40 = 15.480", "387 × 2 = 774", "15.480 + 774", "= 16.254"] },
    verdict: "Dos tablas en vez de dos multiplicaciones y una suma. Solo sirve cuando hay alternativas: descarta, no calcula.",
  },
  nueve: {
    prompt: "263 × 546 = 148.598", answer: 1, answerWord: "no pasa", stack: true, example: "263 × 546: 148.598 no pasa",
    fast: { title: "Prueba del 9", steps: nueveSteps(263, 546, 148598) },
    slow: { title: "Rehacer la cuenta", steps: ["263 × 500 = 131.500", "263 × 46 = 12.098", "131.500 + 12.098 = 143.598", "= no pasa"] },
    verdict: "Sumar cifras no cansa y es otra ruta: si rehaces la misma cuenta, puedes repetir el mismo error.",
  },
  once: {
    prompt: "263 × 546 = 143.958", answer: 1, answerWord: "no pasa", stack: true, example: "42 × 38: 1.569 no pasa",
    fast: { title: "Prueba del 11", steps: onceSteps(263, 546, 143958) },
    slow: { title: "Rehacer la cuenta", steps: ["263 × 500 = 131.500", "263 × 46 = 12.098", "131.500 + 12.098 = 143.598", "= no pasa"] },
    verdict: "El 5 y el 9 están cambiados. La prueba del 9 lo deja pasar; la del 11 lo ve.",
  },
  escondido: {
    prompt: "263 × 546 = 14?.598", answer: 3, stack: true, example: "263 × 546 = 14?.598: es un 3",
    fast: { title: "Con la prueba del 9", steps: escondidoSteps(263, 546, 2) },
    slow: { title: "Hacer la cuenta", steps: ["263 × 500 = 131.500", "263 × 46 = 12.098", "131.500 + 12.098 = 143.598", "= 3"] },
    verdict: "Nadie espera que multipliques eso en la cabeza, y no lo haces: solo sumas cifras.",
  },
} satisfies Record<string, Compare>);

// Show del cuadrado mágico: una casilla suelta también sale restando, pero solo si ya están las otras tres de la fila.
Object.assign(COMPARE, {
  magico: {
    prompt: "87 en 4 × 4: ¿qué va en la casilla 15?", answer: 29, stack: true, example: "Te dicen 87: 20 + 25 + 14 + 28 = 87",
    fast: { title: "Reparto y recorrido", steps: cellSteps(87, 15) },
    slow: { title: "Cuadrar la fila a mano", steps: ["22 + 19 + 17 = 58", "87 − 58 = 29", "= 29"] },
    verdict: "Restar sirve para una casilla, y solo si ya tienes las otras tres. Con el reparto haces una cuenta y las 16 salen contando.",
  },
} satisfies Record<string, Compare>);

// Cuentas de todos los días (hito C·1).
Object.assign(COMPARE, {
  izq: {
    prompt: "564 + 283", answer: 847,
    fast: { title: "De izquierda a derecha", steps: izqSteps(564, "+", 283) },
    slow: { title: "Columna por columna", steps: ["4 + 3 = 7", "6 + 8 = 14, se lleva 1", "5 + 2 + 1 = 8", "= 847"] },
    verdict: "La columna entrega el resultado al revés: 7, 4, 8. De izquierda a derecha lo dices mientras lo calculas.",
  },
  lista: {
    prompt: "37 + 18 + 63 + 82", answer: 200, stack: true,
    fast: { title: "Parejas", steps: listaSteps([[37, 63], [18, 82]]) },
    slow: { title: "En el orden que vienen", steps: ["37 + 18 = 55", "55 + 63 = 118", "118 + 82 = 200", "= 200"] },
    verdict: "Mirar dos segundos antes de sumar ahorra las tres sumas con llevada.",
  },
  base: {
    prompt: "48 + 52 + 47 + 53 + 54", answer: 254, stack: true,
    fast: { title: "Base 50", steps: baseSumSteps([48, 52, 47, 53, 54], 50) },
    slow: { title: "Uno por uno", steps: ["48 + 52 = 100", "100 + 47 = 147", "147 + 53 = 200", "200 + 54 = 254", "= 254"] },
    verdict: "Con la base sumas 2, 3 y 4 en vez de números de dos cifras. Con más números, la ventaja crece.",
  },
  div5: {
    prompt: "632 ÷ 25", answer: 25.28,
    fast: { title: "×4 y corre la coma", steps: div5Steps(632, 25) },
    slow: { title: "División larga", steps: ["25 × 25 = 625, sobran 7", "7 ÷ 25 = 0,28", "25 + 0,28", "= 25,28"] },
    verdict: "Doblar dos veces siempre se puede. La larga te deja con un 7 ÷ 25 que hay que saber.",
  },
  div35: {
    prompt: "371 ÷ 35", answer: 10.6,
    fast: { title: "El doble de los dos", steps: div35Steps(371, 35) },
    slow: { title: "División larga", steps: ["35 × 10 = 350, sobran 21", "21 ÷ 35 = 0,6", "10 + 0,6", "= 10,6"] },
    verdict: "Dividir por 7 es tabla; dividir por 35 es tantear.",
  },
  cancela: {
    prompt: "36 × 35 ÷ 28", answer: 45,
    fast: { title: "Cancelar primero", steps: cancelSteps(36, 35, 28) },
    slow: { title: "Multiplicar primero", steps: ["36 × 35 = 1.260", "28 × 40 = 1.120, sobran 140", "140 ÷ 28 = 5", "40 + 5", "= 45"] },
    verdict: "Multiplicar primero agranda el número para después achicarlo. Cancelando, el más grande que ves es 45.",
  },
  doblar: {
    prompt: "35 × 24", answer: 840,
    fast: { title: "Doble y mitad", steps: doblarSteps(35, 24) },
    slow: { title: LONG, steps: distSteps(35, 24) },
    verdict: "140 × 6 es una tabla con un cero. La distributiva pide dos productos y sumar 700 + 140.",
  },
  x15: {
    prompt: "46 × 15", answer: 690,
    fast: { title: "×10 y su mitad", steps: x15Steps(46) },
    slow: { title: "Partir el 46", steps: ["40 × 15 = 600", "6 × 15 = 90", "600 + 90", "= 690"] },
    verdict: "Son parecidas, pero con la mitad no hay tabla del 15: solo un cero, una mitad y una suma.",
  },
  casix: {
    prompt: "37 × 89", answer: 3293,
    fast: { title: "Subir a 90", steps: casixSteps(37, 89) },
    slow: { title: LONG, steps: distSteps(37, 89) },
    verdict: "Un producto y una resta, contra dos productos y sumar 2.960 + 333.",
  },
  suma10: {
    prompt: "43 × 47", answer: 2021,
    fast: { title: "Dos tablas y pegar", steps: suma10Steps(43, 47) },
    slow: { title: LONG, steps: distSteps(43, 47) },
    verdict: "4 × 5 y 3 × 7: el resultado se lee pegado, sin sumar 1.720 + 301.",
  },
} satisfies Record<string, Compare>);

/** Ejemplo corto de la ficha: el problema de Compara rutas con su resultado. */
export const exampleOf = (id: string) => {
  const c = COMPARE[id];
  if (!c) return "";
  if (c.example) return c.example;
  if (c.answerWord) return `${c.prompt} = ${c.answerWord}`;
  if (c.approx !== undefined) return `${c.prompt} ≈ ${fmt(c.approx)}`;
  return `${c.prompt.replace(", en %", "").replace(" en %", "")} = ${fmt(c.answer)}${c.unit ?? ""}`;
};

/**
 * Ruta larga para el repaso de Hoy: la distributiva, cuando la técnica es una multiplicación con forma.
 * Sirve para mostrar "también sirve, más larga" sin recalcular la técnica.
 */
export function longRouteOf(id: string, a: number, b: number): Route | null {
  if (["suma10", "doblar", "casix", "x15", "factores", "base50", "misma", "cua50", "cua100"].includes(id) && !(Number.isInteger(b) && a < 100 && b < 100)) return null;
  if (!["x11", "x5", "x9", "sq5", "sq2", "nik", "dsq", "suma10", "doblar", "casix", "x15", "factores", "base50", "misma", "cua50", "cua100"].includes(id) || (b < 10 ? a % 10 === 0 : b % 10 === 0)) return null;
  const s = distSteps(a, b);
  return { title: LONG, steps: s.slice(0, -1) };
}

// ---------------------------------------------------------------- Mapa del catálogo

/** Ícono de cada rama en el mapa de Aprender. */
export const BRANCH_ICON: Record<string, string> = {
  FUN: "7×8", MEM: "000", MAG: "10⁶", SUM: "±", MUL: "×", POT: "x²", DIV: "÷", RAI: "√",
  LOG: "log", CAL: "31", EST: "≈", VER: "✓", FIN: "%", CHI: "UF", PRU: "A·B",
};

/** Lección que enseña a calcular los hechos de un nivel del Arsenal (botón "Ver la técnica" de su tarjeta). */
export const LESSON_OF_TIER: Partial<Record<TierId, string>> = { A2: "a2" };

/** Respaldos del Arsenal que tienen lección completa (enlace en la ficha del hecho). */
export const LESSON_OF_BACKUP: Record<string, string> = { "Decena + unidades": "a2", "Desde 20": "a2", "Arriba-abajo": "sq2" };

/** Técnicas del catálogo que se entrenan como hechos en el Arsenal (nivel que las cubre). */
export const ARSENAL_OF: Record<string, TierId> = {
  "fun.tablas-del-1-al-9": "A1",
  "fun.tablas-del-11-al-19": "A2",
  "fun.cuadrados-del-1-al-32": "A4",
  "fun.cubos-del-1-al-10-y-sus-terminaciones": "P3",
};

/**
 * Técnicas del catálogo que ya se aprenden dentro de la lección de otra: en el Mapa llevan a ella, con una línea que dice
 * dónde está. No cuentan como lección propia.
 */
export const TAUGHT_IN: Record<string, { lesson: string; note: string }> = {
  "fun.complementos-a-10-y-a-100": { lesson: "complemento", note: "El complemento a 100 es el mismo truco con una cifra menos: todas de 9 y la última de 10." },
  "mem.notacion-rapida-de-ceros": { lesson: "mag", note: "Ahí los ceros van con nombre (mil, millones) en vez de letras." },
  "mag.escalera-de-nombres": { lesson: "mag", note: "La escalera completa está en el paso Por qué." },
  "mag.dividir-magnitudes": { lesson: "mag", note: "Está en la regla completa." },
  "mag.anualizar": { lesson: "mag", note: "Está en la regla completa: × 52 y × 365. El × 12 tiene su lección, Por 12 y por 75." },
  "est.notacion-cientifica": { lesson: "mag", note: "Es la misma idea: los números por un lado y los ceros por otro." },
  "pru.fracciones-decimales-con-multiplos": { lesson: "frac", note: "0,375 y 37,5% son lo mismo con la coma corrida." },
  "pru.cancelar-antes-de-multiplicar": { lesson: "cancela", note: "Dividir antes de multiplicar, también en fracciones." },
  "pru.promedio-por-desviaciones": { lesson: "base", note: "Está en la regla completa, con cuatro notas." },
  "fin.ltv-cac": { lesson: "payback", note: "Está en la regla completa." },
  "fin.rentabilidad-anualizada": { lesson: "cagr", note: "Del total al año. Para totales chicos, Crecer poco varios años lo hace en una división." },
  "ver.ultimo-digito": { lesson: "filtro", note: "Es la segunda de las dos pruebas." },
  "ver.cantidad-de-digitos": { lesson: "filtro", note: "Es la prueba del tamaño." },
  "ver.segunda-via": { lesson: "dsq", note: "Cada lección trae Compara rutas: la misma cuenta por dos caminos. Esta es la del ejemplo." },
  "mul.close-together-benjamin": { lesson: "base50", note: "La misma cuenta con 50, 200 o 1.000 de base. Con 100 es Base cercana (Nikhilam)." },
  "pot.3-digitos-terminados-en-5": { lesson: "sq5", note: "Está en la regla completa, hasta 195²." },
  "mul.3-x-3-digitos-con-parciales-guardados": { lesson: "cruz", note: "El mismo producto, en columnas, para guardar menos." },
  "cal.metodo-de-codigos": { lesson: "calano", note: "La misma pregunta por otro camino, con menos códigos de memoria." },
};
