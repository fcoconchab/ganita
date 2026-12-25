// Todas las lecciones, en el orden en que se sugieren.
import { a2Lesson } from "./a2";
import { compLesson } from "./comp";
import { cubicaLesson } from "./cubica";
import { complementLesson } from "./complement";
import { bloquesLesson } from "./bloques";
import { distLesson } from "./dist";
import { divLesson } from "./div";
import { dsqLesson } from "./dsq";
import { fracLesson } from "./frac";
import { magLesson } from "./mag";
import { nikLesson } from "./nik";
import { pctLesson } from "./pct";
import { quintaLesson } from "./quinta";
import { soltarLesson } from "./soltar";
import { sq5Lesson } from "./sq5";
import type { Lesson } from "./types";
import { variationLesson } from "./variation";
import { x11Lesson } from "./x11";
import { x5Lesson } from "./x5";
import { x9Lesson } from "./x9";
import { ivaLesson } from "./iva";
import { sinivaLesson } from "./siniva";
import { propinaLesson } from "./propina";
import { ufLesson } from "./uf";
import { dolarLesson } from "./dolar";
import { tasaLesson } from "./tasa";
import { realLesson } from "./real";
import { r72Lesson } from "./r72";
import { cagrLesson } from "./cagr";
import { moicLesson } from "./moic";
import { beLesson } from "./be";
import { totLesson } from "./tot";
import { metaLesson } from "./meta";
import { mezclaLesson } from "./mezcla";
import { elastLesson } from "./elast";
import { veLesson } from "./ve";
import { paybackLesson } from "./payback";
import { presenteLesson } from "./presente";
import { evpatLesson } from "./evpat";
import { sq2Lesson } from "./sq2";
import { sq3Lesson } from "./sq3";
import { sq4Lesson } from "./sq4";
import { cruzLesson } from "./cruz";
import { fonLesson } from "./fon";
import { calLesson } from "./cal";
import { calanoLesson } from "./calano";
import { dosLesson } from "./dos";
import { ajusteLesson } from "./ajuste";
import { casiLesson } from "./casi";
import { cotasLesson } from "./cotas";
import { filtroLesson } from "./filtro";
import { nueveLesson } from "./nueve";
import { onceLesson } from "./once";
import { escondidoLesson } from "./escondido";
import { magicoLesson } from "./magico";
import { izqLesson } from "./izq";
import { listaLesson } from "./lista";
import { baseLesson } from "./base";
import { div5Lesson } from "./div5";
import { div35Lesson } from "./div35";
import { cancelaLesson } from "./cancela";
import { doblarLesson } from "./doblar";
import { x15Lesson } from "./x15";
import { casixLesson } from "./casix";
import { suma10Lesson } from "./suma10";
import { vueltaLesson } from "./vuelta";
import { sucesivosLesson } from "./sucesivos";
import { volverLesson } from "./volver";
import { puntosLesson } from "./puntos";
import { markupLesson } from "./markup";
import { peLesson } from "./pe";
import { gordonLesson } from "./gordon";
import { raizapLesson } from "./raizap";
import { linealLesson } from "./lineal";
import { arribaLesson } from "./arriba";
import { pctpctLesson } from "./pctpct";
import { pbLesson } from "./pb";
import { percapLesson } from "./percap";
import { velmedLesson } from "./velmed";
import { comparaLesson } from "./compara";
import { sentidoLesson } from "./sentido";
import { fermiLesson } from "./fermi";
import { factoresLesson } from "./factores";
import { base50Lesson } from "./base50";
import { mismaLesson } from "./misma";
import { cua50Lesson } from "./cua50";
import { cua100Lesson } from "./cua100";
import { raiz2Lesson } from "./raiz2";
import { diviLesson } from "./divi";
import { septimosLesson } from "./septimos";
import { anclaLesson } from "./ancla";
import { recipLesson } from "./recip";
import { pot2Lesson } from "./pot2";
import { dosdiezLesson } from "./dosdiez";
import { interpLesson } from "./interp";
import { binomLesson } from "./binom";
import { ufusdLesson } from "./ufusd";

export const LESSONS: Lesson[] = [
  a2Lesson, x11Lesson, x5Lesson, x15Lesson, anclaLesson, x9Lesson, sq5Lesson,
  izqLesson, compLesson, complementLesson, arribaLesson, listaLesson, baseLesson, distLesson, soltarLesson, doblarLesson, casixLesson, factoresLesson,
  divLesson, div5Lesson, div35Lesson, diviLesson, cancelaLesson,
  fracLesson, septimosLesson, recipLesson, comparaLesson, pctLesson, vueltaLesson, pctpctLesson, variationLesson, puntosLesson, pbLesson, sucesivosLesson, volverLesson, bloquesLesson, magLesson, percapLesson, velmedLesson,
  raiz2Lesson, cubicaLesson, quintaLesson, magicoLesson,
  nikLesson, base50Lesson, suma10Lesson, mismaLesson, dsqLesson, sq2Lesson, cua50Lesson, cua100Lesson, pot2Lesson,
  dosLesson, sentidoLesson, ajusteLesson, casiLesson, cotasLesson, fermiLesson, linealLesson, raizapLesson, dosdiezLesson, interpLesson,
  filtroLesson, nueveLesson, onceLesson, escondidoLesson,
  r72Lesson, binomLesson, cagrLesson, moicLesson, beLesson,
  totLesson, markupLesson, metaLesson, mezclaLesson, elastLesson, veLesson,
  paybackLesson, presenteLesson, gordonLesson, peLesson, evpatLesson,
  sq3Lesson, sq4Lesson, cruzLesson, fonLesson, calLesson, calanoLesson,
  ivaLesson, sinivaLesson, propinaLesson, ufLesson, dolarLesson, ufusdLesson, tasaLesson, realLesson,
];

/** Lecciones de Mundo real · Chile (hito 3), en el orden de la pestaña Mundo. */
export const CHILE_GROUPS: { title: string; note: string; icon: string; ids: string[] }[] = [
  { title: "Compras", note: "IVA y la cuenta del restorán", icon: "IVA", ids: ["iva", "siniva", "propina"] },
  { title: "UF y dólar", note: "Con el valor de hoy", icon: "UF", ids: ["uf", "dolar", "ufusd"] },
  { title: "Rentabilidades", note: "Créditos, depósitos e inflación", icon: "%", ids: ["tasa", "real"] },
];
export const CHILE_LESSON_IDS = CHILE_GROUPS.flatMap((g) => g.ids);

/** Lecciones de Finanzas y casos (hito 3b·1), tramo 6 de la ruta. */
export const FINANZAS_LESSON_IDS = ["r72", "cagr", "moic", "be"];

/** Lecciones de Márgenes y decisiones (hito 3b·3), también en el tramo 6. */
export const DECIDIR_LESSON_IDS = ["tot", "meta", "mezcla", "elast", "ve"];
/** Lecciones de Valorar (hito 3b·4). */
export const VALORAR_LESSON_IDS = ["payback", "presente", "evpat"];
/** Lecciones de Grandes ligas (hito 5·1), tramo 7. Cuadrados de 2 cifras va en el tramo 4. */
export const GRANDES_LESSON_IDS = ["sq3", "sq4", "cruz"];
/** Código fonético y calendario (hito 5·2), tramo 7. Se responden con botones. */
export const MEMORIA_LESSON_IDS = ["fon", "cal", "calano"];
/** Lecciones de Estimar (hito 6·1), tramo 5. Se responden con margen. */
export const ESTIMAR_LESSON_IDS = ["dos", "ajuste", "casi", "cotas"];
/** Lecciones de Verificar (hito 6·2), tramo 5. La última es la del show El dígito escondido. */
export const VERIFICAR_LESSON_IDS = ["filtro", "nueve", "once", "escondido"];
/** Cuentas de todos los días (hito C·1): listas, divisiones y atajos de multiplicar. Tramos 1, 2 y 4. */
export const CUENTAS_LESSON_IDS = ["izq", "lista", "base", "div5", "div35", "cancela", "doblar", "x15", "casix", "suma10"];
/** Finanzas cortas y estimación (hito C·2): porcentajes, precio, valor y dos aproximaciones. Tramos 3, 5 y 6. */
export const CORTAS_LESSON_IDS = ["vuelta", "puntos", "sucesivos", "volver", "markup", "pe", "gordon", "raizap", "lineal"];
/** Reuniones y vida diaria (hito C·3): vueltos, puntos base, por persona, mercados y comparaciones. Tramos 2, 3 y 5. */
export const DIARIAS_LESSON_IDS = ["arriba", "pctpct", "pb", "percap", "velmed", "compara", "sentido", "fermi"];
/** Números con forma (hito C·4): atajos de × y de cuadrados, raíz exacta, divisibilidad y séptimos. Tramos 2, 3 y 4, y Shows. */
export const FORMA_LESSON_IDS = ["factores", "base50", "misma", "cua50", "cua100", "raiz2", "divi", "septimos"];
/** Anclas y crecimiento (hito C·5): ×12 y ×75, recíprocos, dobles, interpolar, compuesto y UF a dólares. Tramos 1, 3, 4, 5 y 6, y Mundo real. */
export const ANCLAS_LESSON_IDS = ["ancla", "recip", "pot2", "dosdiez", "interp", "binom", "ufusd"];
