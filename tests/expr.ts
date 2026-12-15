// Evaluador mínimo para revisar las cuentas escritas en textos y pasos:
// números chilenos (1.234,5), + − × ÷ con precedencia normal.

/** "1.234,5" → 1234.5 · "929." (fin de oración) → 929 */
export const num = (s: string) => Number(s.replace(/\.$/, "").replace(/\./g, "").replace(",", "."));

const NUM = String.raw`\d[\d.]*(?:,\d+)?`;
const EXPR = String.raw`${NUM}(?: [×÷−+] ${NUM})*`;

/** Cadenas "expr = expr = …" dentro de un texto. */
export const CHAIN = new RegExp(String.raw`${EXPR}(?: = ${EXPR})+`, "g");
/** Una expresión completa, sola. */
export const IS_EXPR = new RegExp(String.raw`^${EXPR}$`);

/** Evalúa "64 × 40 + 64 × 2" con × y ÷ antes que + y −. Redondea a 9 decimales. */
export function evalExpr(s: string): number {
  const t = s.trim().replace(/\.$/, "").split(" ");
  if (!IS_EXPR.test(t.join(" "))) return NaN;
  // primero × y ÷
  const terms: number[] = [num(t[0])];
  const ops: string[] = [];
  for (let i = 1; i < t.length; i += 2) {
    const op = t[i], v = num(t[i + 1]);
    if (op === "×") terms[terms.length - 1] *= v;
    else if (op === "÷") terms[terms.length - 1] /= v;
    else { ops.push(op); terms.push(v); }
  }
  let r = terms[0];
  ops.forEach((op, k) => { r = op === "+" ? r + terms[k + 1] : r - terms[k + 1]; });
  return Math.round(r * 1e9) / 1e9;
}

/** Todos los lados de "a = b = c" valen lo mismo. Devuelve los valores (o null si no es una igualdad de cuentas). */
export function chainValues(s: string): number[] | null {
  const sides = s.replace(/\.$/, "").split(" = ");
  if (sides.length < 2 || !sides.every((x) => IS_EXPR.test(x.trim()))) return null;
  return sides.map(evalExpr);
}
