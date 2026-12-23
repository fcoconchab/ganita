// La voz propia de Ganita (Dora y Alex) dice cualquier frase uniendo piezas grabadas: números, "por ciento",
// "millones" y los trozos fijos de los enunciados. Aquí se corta una frase en esas piezas; `src/ui/vozpropia.ts`
// las une y las toca. `scripts/voz/` graba exactamente las piezas que nombra esta función (lista en
// scripts/voz/lista.ts), así que la app y la grabación nunca se desalinean.

/** Cómo termina la pieza: "m" sigue la frase · "f" cierra una afirmación · "q" cierra una pregunta. */
export type Tone = "m" | "f" | "q";

export interface Piece {
  /** texto de la pieza y su entonación: "trescientos|m", "doce|f", "pesos más iva|f" */
  key: string;
  /** silencio después de la pieza, en ms */
  gap: number;
}

/** Pausa de una coma y de un punto dentro de la frase, en ms. */
export const COMMA_MS = 170;
export const STOP_MS = 420;
/** Respiro entre el signo y el número que sigue: sin él, "menos setecientos" se oye "menos de cien". */
export const SIGN_MS = 60;
const SIGN = new Set(["más", "menos", "por", "multiplicado por", "dividido por"]);

/** La frase de "Probar". */
export const VOICE_SAMPLE = "Siete por ocho. Quince por ciento de ochenta y cuatro. Cuatro millones trescientos ochenta mil.";
/** Lo que se dice al empezar o seguir una ronda. */
export const VOICE_WORDS = ["Escucha.", "Hola.", "Sigamos."];

const SMALL = [
  "uno", "un", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince",
  "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintiún", "veintiuna", "veintidós", "veintitrés", "veinticuatro",
  "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve",
];
const TENS = ["treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const UNITS = ["uno", "un", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
const HUNDREDS = [
  "cien", "ciento",
  ...["dosc", "tresc", "cuatroc", "quin", "seisc", "setec", "ochoc", "novec"].flatMap((r) => [`${r}ientos`, `${r}ientas`]),
];
const SCALES = ["mil", "millón", "millones", "billón", "billones"];

/** "ochocientos doce" va de una vez: por partes se oía "ochocientos dos". De 16 en adelante se entiende igual. */
const TEENS = new Set(["once", "doce", "trece", "catorce", "quince"]);
const WITH_TEEN = new Set(HUNDREDS.filter((h) => /o$|os$/.test(h)));

/** 1 a 99 en todas sus formas ("veintiuno", "veintiún", "veintiuna", "treinta y un"…). */
export const TWO_DIGITS: string[] = [...SMALL, ...TENS.flatMap((t) => [t, ...UNITS.map((u) => `${t} y ${u}`)])];
const TWO = new Set(TWO_DIGITS);
const NUMBER = new Set([...SMALL, ...TENS, ...HUNDREDS, ...SCALES, "cero"]);
/** "un" y "una" solo son número si van pegadas a otra palabra de número: "un millón", pero "un café". */
const ARTICLE = new Set(["un", "una"]);

/** Números y palabras de cifra que siempre están grabados, en medio y al final de una frase. */
export const NUMBER_PIECES: string[] = [
  ...[...TWO_DIGITS, ...HUNDREDS, ...SCALES, "cero", "por ciento"].flatMap((w) => [`${w}|m`, `${w}|f`]),
  ...[...WITH_TEEN].flatMap((h) => [...TEENS].flatMap((t) => [`${h} ${t}|m`, `${h} ${t}|f`])),
  "coma|m",
  // el final de casi toda tabla: "siete | por ocho"
  ...TWO_DIGITS.filter((w) => !/(^|\s)una?$|veintiuna|veintiún/.test(w)).map((w) => `por ${w}|f`),
];

interface Word { w: string; /** coma, dos puntos o cierre después de la palabra */ end: "" | "," | "." | "?" }

function words(phrase: string): Word[] {
  return phrase
    .replace(/[¿¡()]/g, " ")
    .replace(/[:;]/g, ",")
    .replace(/!/g, ".")
    .replace(/\s+([,.?])/g, "$1")
    .trim()
    .split(/\s+/)
    .map((t) => {
      const m = /^(.*?)([,.?]*)$/.exec(t)!;
      const p = m[2];
      return { w: m[1].toLowerCase(), end: p.includes("?") ? "?" : p.includes(".") ? "." : p.includes(",") ? "," : "" } as Word;
    })
    .filter((x) => x.w !== "");
}

/** Un grupo de 1 a 99 desde `i`: "ochenta y cuatro" ocupa tres palabras. 0 si ahí no hay. */
function twoDigits(ws: Word[], i: number): number {
  if (i + 2 < ws.length && !ws[i].end && !ws[i + 1].end && ws[i + 1].w === "y" && TWO.has(`${ws[i].w} y ${ws[i + 2].w}`)) return 3;
  return TWO.has(ws[i].w) ? 1 : 0;
}

/** Corta la frase en piezas. Un número va en sus partes ("trescientos", "doce", "mil"); el resto, en trozos enteros. */
export function pieces(phrase: string): Piece[] {
  const ws = words(phrase);
  const out: Piece[] = [];
  const push = (from: number, to: number) => {
    const last = ws[to - 1];
    const tone: Tone = last.end === "." || to === ws.length ? (last.end === "?" ? "q" : "f") : last.end === "?" ? "q" : "m";
    const text = ws.slice(from, to).map((x, k) => x.w + (k < to - from - 1 && x.end ? "," : "")).join(" ");
    out.push({ key: `${text}|${tone}`, gap: to === ws.length ? 0 : last.end === "," ? COMMA_MS : last.end ? STOP_MS : SIGN.has(text) ? SIGN_MS : 0 });
  };
  const isNumber = (i: number) => {
    const { w } = ws[i];
    if (!NUMBER.has(w)) return false;
    if (!ARTICLE.has(w)) return true;
    const prev = i > 0 && !ws[i - 1].end ? ws[i - 1].w : "";
    const next = !ws[i].end && i + 1 < ws.length ? ws[i + 1].w : "";
    return SCALES.includes(next) || (prev !== "" && NUMBER.has(prev) && !ARTICLE.has(prev));
  };
  const percent = (i: number) => ws[i]?.w === "por" && !ws[i].end && ws[i + 1]?.w === "ciento" && (ws[i + 1].end !== "" || !ws[i + 2] || !NUMBER.has(ws[i + 2].w) || ARTICLE.has(ws[i + 2].w));

  let start = 0; // desde dónde va el trozo fijo que se está juntando
  let i = 0;
  const flush = (to: number) => { if (to > start) push(start, to); };
  while (i < ws.length) {
    let len = 0;
    if (percent(i)) len = 2;
    else if (ws[i].w === "por" && !ws[i].end && i + 1 < ws.length) {
      // "por ocho." al final de la frase va de una vez
      const n = twoDigits(ws, i + 1);
      if (n && (ws[i + n].end === "." || i + n === ws.length - 1) && ws[i + n].end !== "?" && !/^una?$|veintiuna|veintiún/.test(ws[i + n].w)) len = n + 1;
    } else if (ws[i].w === "coma") len = 1;
    else if (WITH_TEEN.has(ws[i].w) && !ws[i].end && i + 1 < ws.length && TEENS.has(ws[i + 1].w)) len = 2;
    else if (isNumber(i)) len = twoDigits(ws, i) || 1;
    if (len) {
      flush(i);
      push(i, i + len);
      i += len;
      start = i;
      continue;
    }
    i++;
    if (ws[i - 1].end === "." || ws[i - 1].end === "?") { flush(i); start = i; }
  }
  flush(ws.length);
  return out;
}
