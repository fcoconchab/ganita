import type { Lesson } from "./types";

// Hito 3b·3, Márgenes y decisiones. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const metaLesson: Lesson = {
  id: "meta",
  techniqueId: "fin.umbral-sin-dividir",
  path: "banquero",
  icon: "≥",
  title: "¿Cumple la meta?",
  subtitle: "La meta en pesos, sin dividir",
  minutes: 7,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "¿Creció más de 12%?",
      body: "Ventas de 840 a 950, con meta de 12%. No calcules cuánto creció: arma la meta. 12% de 840 = 100,8, así que tenía que llegar a 840 + 100,8 = 940,8. Llegó a 950: cumple.",
      visual: "meta-hook",
    },
    {
      type: "why",
      title: "Multiplicar es más fácil que dividir",
      body: "Para saber cuánto creció hay que dividir 110 por 840, con decimales. Para armar la meta solo multiplicas por un % que ya sabes, con bloques de 10% y 1%. Y te preguntaron si cumple, no cuánto creció.",
      visual: "meta-why",
    },
    {
      type: "rule",
      title: "Sirve con cualquier meta",
      body: "Margen de 15% sobre ventas de 2.400: 10% de 2.400 = 240, más la mitad, 120, en total 360 de utilidad mínima. Si la utilidad es 380, cumple. En voz alta: la meta en pesos, y después la comparas.",
      visual: "meta-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el primer paso. Escribe el resultado exacto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas sin reloj. Escribe a cuánto tenía que llegar; al corregir verás si cumplió.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 11000,
    },
  ],
};
