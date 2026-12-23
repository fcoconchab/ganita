import type { Lesson } from "./types";

export const markupLesson: Lesson = {
  id: "markup",
  techniqueId: "fin.margen-vs-markup",
  path: "banquero",
  icon: "÷0,6",
  title: "Markup y margen",
  subtitle: "La misma ganancia, medida contra el costo o el precio",
  minutes: 7,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "Markup de 25%, margen de 20%",
      body: "Compras a 100, le cargas 25 y vendes a 125. El markup mide esa ganancia contra el costo: 25%. El margen la mide contra el precio: 25 ÷ 125 = 0,2, un 20%.",
      visual: "markup-hook",
    },
    {
      type: "why",
      title: "Una ganancia, dos medidas",
      body: "La ganancia es el mismo bloque. Contra los 4 del costo es un cuarto; contra los 5 del precio es un quinto. El margen siempre sale menor que el markup y nunca llega a 100%.",
      visual: "markup-why",
    },
    {
      type: "rule",
      title: "Para poner el precio, divide",
      body: "Costo 6.000 y quieres un margen de 40%: el costo es el 60% del precio, y 6.000 ÷ 0,6 = 10.000. El error típico es sumarle 40% al costo: da 8.400, y el margen queda en 28,6%.",
      visual: "markup-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra contra qué se mide. En los de margen basta con llegar a medio punto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Pregúntate si el 100% es el costo o el precio.",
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
