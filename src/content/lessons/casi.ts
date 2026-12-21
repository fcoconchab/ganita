import type { Lesson } from "./types";

// Hito 6·1, Estimar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/estimar.test.ts.
export const casiLesson: Lesson = {
  id: "casi",
  techniqueId: "div.divisor-casi-redondo",
  path: "estimador",
  icon: "÷50",
  title: "Dividir por casi redondo",
  subtitle: "Divide por el redondo y mueve el resultado al revés",
  minutes: 6,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "4.500 ÷ 48 en dos pasos",
      body: "Divide por 50: 4.500 ÷ 50 = 90. Como 48 es 4% más chico que 50, el resultado es 4% más grande: 90 + 3,6 = 93,6. El exacto es 93,75.",
      visual: "casi-hook",
    },
    {
      type: "why",
      title: "Por qué va al revés",
      body: "Reparte 4.500 entre 50 personas: 90 a cada una. Si dos no llegan, sus 180 se reparten entre las otras 48. Menos gente, más para cada uno: por eso el resultado sube cuando el divisor baja.",
      visual: "casi-why",
    },
    {
      type: "rule",
      title: "Si el divisor sube, el resultado baja",
      body: "En 7.000 ÷ 102, haz 7.000 ÷ 100 = 70. Como 102 es 100 más 2%, quita 2%: 70 − 1,4 = 68,6. El exacto es 68,63. Sirve hasta un 6%: más lejos, busca otro redondo.",
      visual: "casi-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra por qué redondo dividir y cuánto mover el resultado. Escríbelo y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho divisiones sin reloj, con margen de 1%: si no corriges, no alcanza.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez divisiones con reloj, a 1% o menos. Necesitas 9 para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 14000,
    },
  ],
};
