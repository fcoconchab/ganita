import type { Lesson } from "./types";

// Hito 6·1, Estimar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/estimar.test.ts.
export const dosLesson: Lesson = {
  id: "dos",
  techniqueId: "est.dos-cifras-significativas",
  path: "estimador",
  icon: "≈",
  title: "Dos cifras",
  subtitle: "Redondea a dos cifras, multiplica y pon los ceros",
  minutes: 6,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "158 × 371, más o menos",
      body: "Deja dos cifras en cada número: 160 × 370. Eso es 16 × 37 = 592 y dos ceros: 59.200. El exacto es 58.618: quedaste a 1%. Con una sola cifra, 200 × 400 = 80.000, te vas 36% arriba.",
      visual: "dos-hook",
    },
    {
      type: "why",
      title: "Por qué dos y no una",
      body: "Al redondear a dos cifras, un número se mueve a lo más 5%: el peor caso es 105, que pasa a 110. Con una sola cifra puede moverse 33%, como 150, que pasa a 200. Y si uno sube y el otro baja, los errores se compensan.",
      visual: "dos-why",
    },
    {
      type: "rule",
      title: "Los ceros van aparte",
      body: "En 4.870 × 213 trabaja con 49 × 21 = 1.029 y cuenta los ceros que sacaste: dos de 4.900 y uno de 210. Son tres: 1.029.000. El exacto es 1.037.310, a menos de 1%.",
      visual: "dos-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra las dos cifras de cada número y cuántos ceros sacaste. Escribe tu resultado y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho cuentas sin reloj. Vale todo lo que quede a 5% o menos del exacto.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez cuentas con reloj, a 5% o menos. Necesitas 9 para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 14000,
    },
  ],
};
