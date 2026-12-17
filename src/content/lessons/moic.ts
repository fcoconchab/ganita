import type { Lesson } from "./types";

export const moicLesson: Lesson = {
  id: "moic",
  techniqueId: "fin.moic-a-tir",
  path: "banquero",
  icon: "TIR",
  title: "MOIC a TIR",
  subtitle: "Una grilla para 3 a 5 años, donde el 72 falla",
  minutes: 8,
  targetMs: 6000,
  steps: [
    {
      type: "hook",
      title: "3x en 3 años no es 38%",
      body: "Compraste en 100 y vendiste en 300 a los 3 años. La regla del 114 da 38 (114 ÷ 3), pero la TIR real es 44,2%: se queda corta por más de 6 puntos. En private equity eso cambia la conversación.",
      visual: "moic-hook",
    },
    {
      type: "why",
      title: "Por qué falla en plazos cortos",
      body: "La TIR es la tasa que convierte 1 en 3 en 3 años. Las reglas del 72 y del 114 están calibradas cerca de 8%, y el número para duplicar sube con la tasa: al 20% ya es 76 y al 26% es 78. Las TIR de 15% a 45% son justo la zona donde la regla falla.",
      visual: "moic-why",
    },
    {
      type: "rule",
      title: "La grilla de 12 celdas",
      body: "En 3, 4 y 5 años: 2x da 26, 19 y 15%; 3x da 44, 32 y 25%. Después 1,5x (15, 11 y 8%) y 2,5x (36, 26 y 20%). Si el MOIC cae entre dos filas, toma la recta: 1,8x en 4 años está a 0,6 del camino entre 11 y 19, y 11 + 0,6 × 8 da 15,8%. Vale con una entrada y una salida, sin dividendos en el camino.",
      visual: "moic-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la celda o las dos filas vecinas. Escribe la TIR y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas, sin reloj. Se acepta hasta 1 punto de diferencia con el exacto.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 8000,
    },
  ],
};
