// Ayudas de texto: que una cuenta o una cifra con su unidad no se corte entre dos líneas.

const NB = "\u00a0";

/** Espacios duros alrededor de los signos (7 × 8 = 56) y entre una cifra y su unidad (4,0 s · 7 min). */
export const keepTogether = (t: string) =>
  t.replace(/ ([×÷−+=|→]) /g, `${NB}$1${NB}`).replace(/(\d×?) (s|min|días|día|veces|la meta)(?![\p{L}])/gu, `$1${NB}$2`);

/** Ancho aproximado de un ícono de texto (14×7, CAGR), en em de la tipografía de números. */
export const iconEm = (icon: string) =>
  [...icon].reduce((n, c) => n + (/[A-Z$%Σ∑]/.test(c) ? 0.8 : /[|’'.,·⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]/.test(c) ? 0.38 : 0.62), 0);

/** Tamaño de letra para que el ícono quepa en `width` px, sin pasar de `max`. */
export const iconFont = (icon: string, width: number, max: number) => Math.round(Math.min(max, width / Math.max(1, iconEm(icon))) * 10) / 10;
