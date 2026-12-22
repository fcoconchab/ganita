import type { Lesson } from "./types";

// Hito 6·2, Verificar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/verificar.test.ts.
export const escondidoLesson: Lesson = {
  id: "escondido",
  techniqueId: "ver.adivinar-el-digito-escondido",
  path: "estimador",
  icon: "?",
  title: "El dígito escondido",
  subtitle: "Te esconden una cifra del resultado y tú la dices",
  minutes: 7,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "263 × 546 y una cifra tapada",
      body: "Se ve 14?.598. Los factores dejan 2 y 6: 2 × 6 = 12, deja 3. Las cifras a la vista: 1 + 4 + 5 + 9 + 8 = 27, deja 0. De 0 a 3 faltan 3. La cifra tapada es un 3.",
      visual: "escondido-hook",
    },
    {
      type: "why",
      title: "Por qué aparece",
      body: "La prueba del 9 dice cuánto tiene que dejar el resultado completo. Lo que falta para llegar lo pone la cifra tapada. Y como en una suma el orden no importa, te pueden dictar las otras revueltas.",
      visual: "escondido-why",
    },
    {
      type: "rule",
      title: "Si te pasaste, suma 9",
      body: "En 29 × 96 los factores dejan 3, y en 2.?84 se ve 2 + 8 + 4 = 14, que deja 5. Te pasaste: 3 + 9 − 5 = 7. Si no falta nada, es un 9, como en 47 × 83 = 3.901. Por eso pides que no tapen un 0.",
      visual: "escondido-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra lo que dejan los factores. Escribe la cifra que falta.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho resultados con una cifra tapada, sin reloj.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Ocho con reloj. Necesitas 7 correctas para el show.",
      count: 8,
      pass: 7,
      targetMs: 14000,
    },
  ],
};
