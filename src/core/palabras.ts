// Números y enunciados en palabras, en español de Chile (hito 4·1, modo De oído).
// La voz del teléfono no lee "4.380.000" ni "15%" igual en todos los idiomas: la app le pasa la frase ya escrita.
import { fmt } from "./facts";
import type { Display, Op, PromptPart } from "./generators";

const UNITS = [
  "cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
  "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve",
  "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve",
];
const TENS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const HUNDREDS = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];

/** "uno" → "un" y "veintiuno" → "veintiún" delante de un sustantivo (mil, millones, pesos). */
const apocope = (w: string) => w.replace(/veintiuno$/, "veintiún").replace(/(^|\s)uno$/, "$1un");

/** 0 a 999. */
function under1000(n: number): string {
  if (n < 30) return UNITS[n];
  if (n < 100) {
    const t = Math.floor(n / 10), u = n % 10;
    return u ? `${TENS[t]} y ${UNITS[u]}` : TENS[t];
  }
  if (n === 100) return "cien";
  const h = Math.floor(n / 100), r = n % 100;
  return r ? `${HUNDREDS[h]} ${under1000(r)}` : HUNDREDS[h];
}

/** 0 a 999.999: "mil", "veintiún mil", "ciento un mil quinientos". */
function under1e6(n: number): string {
  const th = Math.floor(n / 1000), r = n % 1000;
  if (!th) return under1000(r);
  const head = th === 1 ? "mil" : `${apocope(under1000(th))} mil`;
  return r ? `${head} ${under1000(r)}` : head;
}

/**
 * Un entero en palabras, hasta 999 billones. `noun` = va delante de un sustantivo ("un millón de pesos",
 * "veintiún dólares"): usa "un" y "veintiún".
 */
export function intWords(n: number, noun = false): string {
  if (!Number.isFinite(n)) return "";
  if (n < 0) return `menos ${intWords(-n, noun)}`;
  n = Math.round(n);
  const BIL = 1e12, MIL = 1e6;
  const parts: string[] = [];
  const b = Math.floor(n / BIL);
  const m = Math.floor((n % BIL) / MIL);
  const r = n % MIL;
  if (b) parts.push(b === 1 ? "un billón" : `${apocope(under1e6(b))} billones`);
  if (m) parts.push(m === 1 ? "un millón" : `${apocope(under1e6(m))} millones`);
  if (r || !parts.length) parts.push(under1e6(r));
  const out = parts.join(" ");
  return noun ? apocope(out) : out;
}

/**
 * Un número con coma decimal: "12,5" → "doce coma cinco", "0,05" → "cero coma cero cinco".
 * Acepta el número o su texto con punto de miles y coma ("4.380.000", "1,5").
 */
export function numberWords(x: number | string, noun = false): string {
  const s = typeof x === "number" ? fmt(x) : x.trim();
  const neg = /^[−-]/.test(s);
  const body = s.replace(/^[−-]/, "");
  const [int, dec] = body.split(",");
  const iw = intWords(Number(int.replace(/\./g, "")), noun && !dec);
  let out = iw;
  if (dec) {
    const zeros = dec.match(/^0*/)![0].length;
    const rest = dec.slice(zeros);
    out += " coma" + " cero".repeat(zeros) + (rest ? ` ${intWords(Number(rest))}` : "");
  }
  return neg ? `menos ${out}` : out;
}

const FRAC_NAME: Record<number, [string, string]> = {
  2: ["medio", "medios"], 3: ["tercio", "tercios"], 4: ["cuarto", "cuartos"], 5: ["quinto", "quintos"],
  6: ["sexto", "sextos"], 7: ["séptimo", "séptimos"], 8: ["octavo", "octavos"], 9: ["noveno", "novenos"],
  10: ["décimo", "décimos"], 100: ["centésimo", "centésimos"],
};

/** 3/8 → "tres octavos" · 1/6 → "un sexto" · 27/50 → "veintisiete sobre cincuenta". */
export function fractionWords(num: string, den: string): string {
  const n = Number(num.replace(/\./g, "")), d = Number(den.replace(/\./g, ""));
  const name = FRAC_NAME[d];
  if (!name) return `${numberWords(num)} sobre ${numberWords(den)}`;
  return `${intWords(n, true)} ${n === 1 ? name[0] : name[1]}`;
}

/** Palabras de escala que siguen a un número y piden "un"/"veintiún": "61 millones" → "sesenta y un millones". */
const SCALE_WORD = /^(mil|mill[oó]n|millones|bill[oó]n|billones)\b/i;
/** Sustantivos femeninos que siguen a una cifra: "cuatro mil doscientas unidades", "veintiuna personas". */
const FEM_WORD = /^(unidades|personas|cuotas|tazas|horas|semanas|acciones|tiendas|empresas|cuentas|cajas|botellas|llamadas|visitas)\b/i;

/** Pasa al femenino una cantidad dicha (antes de un sustantivo femenino): "doscientos un" → "doscientas una". */
export const feminine = (w: string) =>
  /mill|bill/.test(w) ? w : w.replace(/ientos\b/g, "ientas").replace(/\bveintiún$/, "veintiuna").replace(/\b(un|uno)$/, "una");

/** Una hora: "21:40" → "veintiuna cuarenta"; "13:05" → "trece cero cinco". */
const CLOCK_RE = /(\d{1,2}):(\d\d)/g;
const clockWords = (h: number, m: number) => `${feminine(intWords(h, true))} ${m < 10 ? "cero " : ""}${intWords(m)}`;

// Un número dentro de un texto: prefijo de moneda o signo, cifras con punto de miles, coma y sufijo (% o x).
const NUM_RE = /(US\$\s?|\$)?([+−-])?(×)?(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(\s?%|x\b)?/g;

/**
 * Un texto con números y signos, en palabras: "$83.200" → "ochenta y tres mil doscientos pesos",
 * "15%" → "quince por ciento", "×1,5" y "1,5x" → "uno coma cinco veces", "US$ 225" → "doscientos veinticinco dólares".
 * `millions`: los montos ya están en millones (no se dice "pesos").
 */
export function spokenText(text: string, millions = false): string {
  const replaced = text.replace(CLOCK_RE, (_, h: string, m: string) => ` ${clockWords(Number(h), Number(m))} `).replace(NUM_RE, (m, cur: string | undefined, sign: string | undefined, times: string | undefined, int: string, dec: string | undefined, suf: string | undefined, offset: number, whole: string) => {
    const after = whole.slice(offset + m.length).trimStart();
    const beforeScale = SCALE_WORD.test(after);
    const fem = !cur && !dec && FEM_WORD.test(after);
    const noun = !!cur || beforeScale || fem;
    let w = numberWords(int + (dec ?? ""), noun);
    if (fem) w = feminine(w);
    if (sign === "+") w = `más ${w}`;
    else if (sign) w = `menos ${w}`;
    const pct = suf?.trim() === "%";
    if (pct) w += " por ciento";
    if (times || suf === "x") w += " veces";
    if (cur?.startsWith("US")) w += Number(int.replace(/\./g, "")) === 1 && !dec ? " dólar" : " dólares";
    else if (cur && !millions && !beforeScale) w += Number(int.replace(/\./g, "")) === 1 && !dec ? " peso" : " pesos";
    return ` ${w} `;
  });
  return tidy(
    replaced
      .replace(/\bP\/E\b/g, "pe e")
      .replace(/m²/g, "metros cuadrados")
      .replace(/\ben %/gi, "en porcentaje")
      .replace(/%/g, " por ciento")
      .replace(/×/g, " por ")
      .replace(/÷/g, " dividido por ")
      .replace(/→/g, " a ")
      .replace(/\s\+\s/g, " más ")
      .replace(/\s[−-]\s/g, " menos ")
      .replace(/·/g, ","),
  );
}

/** Espacios y signos de puntuación prolijos. */
const tidy = (s: string) =>
  s.replace(/\s+/g, " ").replace(/\s+([,.?:])/g, "$1").replace(/([¿])\s+/g, "$1").replace(/,\s*,/g, ",").trim();

const OP_WORD: Partial<Record<Op | string, string>> = { "×": "por", "+": "más", "−": "menos", "÷": "dividido por", "/": "sobre", "→": "a" };

const ROOT_WORD: Record<number, string> = { 2: "raíz cuadrada de", 3: "raíz cúbica de", 4: "raíz cuarta de", 5: "raíz quinta de" };

const powWords = (a: number, b: number) => `${numberWords(a)} ${b === 2 ? "al cuadrado" : b === 3 ? "al cubo" : b === 5 ? "a la quinta" : `elevado a ${intWords(b)}`}`;

/** Una pieza del enunciado en palabras (un número seguido de "mil" o "millones" lo resuelve `phraseOf`). */
function partWords(p: PromptPart, millions: boolean): string {
  if (typeof p === "string") return spokenText(p, millions);
  if ("op" in p) return OP_WORD[p.op] ?? spokenText(p.op);
  if ("w" in p) return p.w === "→" ? "," : p.w === "US$" ? "en dólares," : spokenText(p.w, millions);
  if ("br" in p) return ",";
  if ("board" in p) return ""; // la grilla no se dice: la lección no entra a De oído
  if ("rad" in p) return `${ROOT_WORD[p.n] ?? `raíz de índice ${intWords(p.n)} de`} ${numberWords(p.rad)}`;
  if ("pow" in p) return powWords(Number(p.pow[0]), Number(p.pow[1]));
  return fractionWords(p.frac[0], p.frac[1]);
}

/**
 * "por" de multiplicar. Delante de "cien" o "ciento" se dice "multiplicado por": "38 por ciento veinticinco"
 * se confunde con un porcentaje.
 */
const timesWord = (op: Op | string, right: string) =>
  op === "×" && /^cien(to)?\b/.test(right) ? "multiplicado por" : OP_WORD[op] ?? "por";

/** Lo mínimo de un problema que hace falta para decirlo. */
export interface Speakable {
  a: number;
  b: number;
  op?: Op;
  display?: Display;
}

/**
 * El enunciado completo, como se dice: contexto, enunciado y pregunta.
 * "Precio neto. Ochenta y tres mil doscientos pesos más IVA. ¿Total con IVA?"
 */
export function phraseOf(q: Speakable): string {
  const d = q.display;
  if (!d) {
    if (q.op === "²") return `${numberWords(q.a)} al cuadrado`;
    if (q.op === "^") return powWords(q.a, q.b);
    if (q.op === "√") return `${ROOT_WORD[q.b] ?? "raíz de"} ${numberWords(q.a)}`;
    const right = numberWords(q.b);
    return `${numberWords(q.a)} ${timesWord(q.op ?? "×", right)} ${right}`;
  }
  const millions = /en millones/i.test(d.lead ?? "") || d.unit === "millones";
  const words: string[] = [];
  d.parts.forEach((p, k) => {
    const nx = d.parts[k + 1];
    // "$12.500 precio" se dice "precio, doce mil quinientos pesos"
    if (typeof p === "string" && nx && typeof nx !== "string" && "w" in nx && LABEL_AFTER.has(nx.w)) {
      words.push(`${nx.w} ${partWords(p, millions)}`);
      return;
    }
    if (typeof p !== "string" && "w" in p && LABEL_AFTER.has(p.w) && typeof d.parts[k - 1] === "string") return;
    // "61" seguido de {w: "millones"}: el número va con "un"
    if (typeof p === "string") {
      const scale = !!nx && typeof nx !== "string" && "w" in nx && SCALE_WORD.test(nx.w);
      // "200" seguido de {w: "llamadas"}: doscientas
      const fem = /^[\d.]+$/.test(p) && !!nx && typeof nx !== "string" && "w" in nx && FEM_WORD.test(nx.w);
      words.push(scale ? spokenScaled(p, millions) : fem ? feminine(numberWords(p, true)) : partWords(p, millions));
    } else if ("op" in p && p.op === "×" && typeof nx === "string") {
      words.push(timesWord("×", spokenText(nx, millions)));
    } else words.push(partWords(p, millions));
  });
  const body = capital(tidy(words.join(" ")).replace(/^,\s*/, ""));
  const lead = d.lead ? `${capital(spokenText(d.lead, millions))}. ` : "";
  const askText = d.ask ? capital(spokenText(d.ask, millions)) : "";
  const ask = askText ? ` ${askText}${/[?.!]$/.test(askText) ? "" : "."}` : "";
  const unit = d.unit === "millones" && !/millones/i.test(`${d.ask ?? ""} ${d.lead ?? ""}`) ? " En millones." : "";
  return tidy(`${lead}${body}.${ask}${unit}`).replace(/\.\./g, ".").replace(/\?\./g, "?");
}

/** Un número que precede a "mil" o "millones": con "un" y "veintiún". */
const spokenScaled = (p: string, millions: boolean) => {
  const m = /^(US\$\s?|\$)?(\d[\d.]*)(,\d+)?$/.exec(p.trim());
  if (!m) return spokenText(p, millions);
  return numberWords(m[2] + (m[3] ?? ""), true);
};

/** Rótulos que en pantalla van después del número y se dicen antes: "$12.500 precio" → "precio doce mil quinientos pesos". */
const LABEL_AFTER = new Set(["precio", "costo", "margen"]);

const capital = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** El número para Guarda de oído: solo la cifra, como se dice ("cuatro mil trescientos ochenta"). */
export const sayNumber = (n: number) => numberWords(n);
