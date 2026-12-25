import type { Lesson } from "./types";

export const binomLesson: Lesson = {
  id: "binom",
  techniqueId: "fin.crecimiento-compuesto-binomial",
  path: "estimador",
  icon: "1+r",
  title: "Crecimiento compuesto",
  subtitle: "5% por 10 años sin calculadora",
  minutes: 8,
  targetMs: 14000,
  steps: [
    {
      type: "hook",
      title: "5% por 10 años no es 50%",
      body: "Los años solos dan 10 × 5 = 50. El interés sobre el interés agrega 45 × 0,25 = 11,25, y otra vuelta más, 1,5. Suma: 62,75%. El real es 62,89%.",
      visual: "binom-hook",
    },
    {
      type: "why",
      title: "Cada pareja de años gana un poco más",
      body: "Con 5 años tienes 5 × 5 = 25. Además, cada par de años se junta una vez: 5% de 5% es 0,25. Hay 10 parejas, así que agregas 2,5 y llegas a 27,5%. El real es 27,63%.",
      visual: "binom-why",
    },
    {
      type: "rule",
      title: "Parejas y tríos",
      body: "Parejas: años × (años menos 1) ÷ 2. Con 10 años, 10 × 9 ÷ 2 = 45. Tríos: 45 × 8 ÷ 3 = 120, y cada uno agrega 5% de 5% de 5%. Si los años solos suman hasta 35%, basta con las parejas; más arriba, agrega los tríos.",
      visual: "binom-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra cada parte. Basta con llegar a medio punto.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Años, parejas y, si el total es grande, tríos.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 16000,
    },
  ],
};
