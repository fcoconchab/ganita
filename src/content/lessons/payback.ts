import type { Lesson } from "./types";

// Hito 3b·4, Valorar. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const paybackLesson: Lesson = {
  id: "payback",
  techniqueId: "fin.payback",
  path: "banquero",
  icon: "PB",
  title: "Payback y LTV/CAC",
  subtitle: "Lo que cuesta ÷ lo que deja cada año",
  minutes: 6,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "Paneles de $600 que ahorran $150 al año",
      body: "Se pagan en 600 ÷ 150 = 4 años. El payback es eso: cuántas veces cabe lo que deja cada año en lo que cuesta.",
      visual: "payback-hook",
    },
    {
      type: "why",
      title: "Sumar año a año es dividir",
      body: "El año 1 llevas 150, el 2 llevas 300, el 3 llevas 450 y el 4 llegas a 600. Contar cuántas veces sumas 150 es dividir. Si el flujo no es parejo, suma hasta llegar. Ojo: el payback no mira lo que viene después ni cuánto vale esperar.",
      visual: "payback-why",
    },
    {
      type: "rule",
      title: "Con clientes: LTV ÷ CAC",
      body: "Si cada mes se va el 5% de los clientes, uno dura en promedio 100 ÷ 5 = 20 meses. Con margen de 20 mil al mes deja 20 × 20 = 400, o sea $400 mil: ese es el LTV. Si conseguirlo cuesta $100 mil (el CAC), 400 ÷ 100 = 4. Sobre 3 se suele ver como sano. Y el CAC se recupera en 100 ÷ 20 = 5 meses.",
      visual: "payback-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la división. Escribe el resultado y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas sin reloj: payback en años y LTV ÷ CAC en veces.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 9000,
    },
  ],
};
