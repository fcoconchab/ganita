// Evaluador mínimo para revisar las cuentas escritas en textos y pasos:
// números chilenos (1.234,5), fracciones (3/8), porcentajes (15%, "15% de 84"),
// magnitudes en palabras (3,2 millones, 14,4 mil millones) y + − × ÷ con precedencia normal.

/** "1.234,5" → 1234.5 · "929." (fin de oración) → 929 */
export const num = (s: string) => Number(s.replace(/\.$/, "").replace(/\./g, "").replace(",", "."));

const NUM = String.raw`\d[\d.]*(?:,\d+)?`;
const UNIT = String.raw`(?:%| mil millones| millones| millón| mil)`;
const TERM = String.raw`${NUM}(?:/${NUM})?${UNIT}?`;
const OP = String.raw` (?:[×÷−+]|de) `;
const EXPR = String.raw`${TERM}(?:${OP}${TERM})*`;

/** Cadenas "expr = expr = …" dentro de un texto (no empiezan pegadas a otra cifra o a una barra). */
export const CHAIN = new RegExp(String.raw`(?<![\d/,.])${EXPR}(?: = ${EXPR})+`, "g");
/** Una expresión completa, sola. */
export const IS_EXPR = new RegExp(String.raw`^${EXPR}$`);

const SCALE: Record<string, number> = { "%": 0.01, " mil millones": 1e9, " millones": 1e6, " millón": 1e6, " mil": 1e3 };

function term(t: string): number {
  const m = t.match(new RegExp(String.raw`^(${NUM})(?:/(${NUM}))?(${UNIT})?$`))!;
  let v = num(m[1]);
  if (m[2]) v /= num(m[2]);
  if (m[3]) v *= SCALE[m[3]];
  return v;
}

/** Evalúa "64 × 40 + 64 × 2" con × ÷ y "de" antes que + y −. */
export function evalExpr(s: string): number {
  const e = s.trim().replace(/\.$/, "");
  if (!IS_EXPR.test(e)) return NaN;
  const terms = e.split(new RegExp(OP)).map(term);
  const ops = [...e.matchAll(new RegExp(OP, "g"))].map((m) => m[0].trim());
  const sums: number[] = [terms[0]];
  const signs: string[] = [];
  ops.forEach((op, k) => {
    const v = terms[k + 1];
    if (op === "×" || op === "de") sums[sums.length - 1] *= v;
    else if (op === "÷") sums[sums.length - 1] /= v;
    else { signs.push(op); sums.push(v); }
  });
  let r = sums[0];
  signs.forEach((op, k) => { r = op === "+" ? r + sums[k + 1] : r - sums[k + 1]; });
  return Number(r.toPrecision(10));
}

/** Todos los lados de "a = b = c" valen lo mismo. Devuelve los valores (o null si no es una igualdad de cuentas). */
export function chainValues(s: string): number[] | null {
  const sides = s.replace(/\.$/, "").split(" = ");
  if (sides.length < 2 || !sides.every((x) => IS_EXPR.test(x.trim()))) return null;
  return sides.map(evalExpr);
}
