import type { Lesson } from "./types";

// Hito 6·1, Estimar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/estimar.test.ts.
export const ajusteLesson: Lesson = {
  id: "ajuste",
  techniqueId: "est.control-del-error",
  path: "estimador",
  icon: "±%",
  title: "Corrige el redondeo",
  subtitle: "Mide cuánto te moviste y devuélvelo",
  minutes: 7,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "48 × 73 sin multiplicar 48 × 73",
      body: "Haz 50 × 73 = 3.650. Pero 48 es 50 menos 4%, así que quita 4%: 4% de 3.650 = 146, y 3.650 − 146 = 3.504. No es aproximado: es el resultado exacto.",
      visual: "ajuste-hook",
    },
    {
      type: "why",
      title: "Por qué sale exacto",
      body: "Imagina 50 bloques de 73. Solo necesitas 48, así que sobran 2 de 50, un 4% del total. La clave es medir contra el número redondo, el 50. Si mides contra 48 te da 4,2% y ya no calza.",
      visual: "ajuste-why",
    },
    {
      type: "rule",
      title: "Si redondeas los dos, suma los %",
      body: "En 48 × 205, 48 es 50 menos 4% y 205 es 200 más 2,5%. Juntos: −1,5%. Entonces 10.000 − 150 = 9.850. El exacto es 9.840: queda a 0,1%.",
      visual: "ajuste-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la cuenta redonda y el % que falta corregir. Escribe el resultado y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuentas sin reloj, con margen de 1%: si no corriges, no alcanza.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez cuentas con reloj, a 1% o menos. Necesitas 9 para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 14000,
    },
  ],
};
