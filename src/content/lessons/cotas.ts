import type { Lesson } from "./types";

// Hito 6·1, Estimar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/estimar.test.ts.
export const cotasLesson: Lesson = {
  id: "cotas",
  techniqueId: "est.medio-entre-dos-cotas",
  path: "estimador",
  icon: "1·0",
  title: "Entre dos cotas",
  subtitle: "Un piso, un techo y el medio contando ceros",
  minutes: 6,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "No sabes cuántos son, pero sabes entre qué",
      body: "Di un número que seguro es menos y otro que seguro es más: entre 100 y 10.000. Cuenta los ceros: 2 y 4. El medio tiene 3 ceros: 1.000. Esa es tu mejor apuesta, no el promedio de 5.050.",
      visual: "cotas-hook",
    },
    {
      type: "why",
      title: "Por qué los ceros y no el promedio",
      body: "Desde 1.000 el piso y el techo están igual de lejos: a 10 veces cada uno. Desde 5.050, el techo está a 2 veces, pero el piso está a 50. El promedio casi ignora el piso.",
      visual: "cotas-why",
    },
    {
      type: "rule",
      title: "Promedia cifras y ceros por separado",
      body: "Entre 2.000 y 400.000: las cifras 2 y 4 dan 3, los ceros 3 y 5 dan 4, y queda 30.000. Si los ceros suman impar, saca uno y multiplica por 3. Entre 2.000 y 40.000: 3.000 × 3 = 9.000.",
      visual: "cotas-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra los ceros de cada cota. Escribe el número del medio y toca Listo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho pares de cotas sin reloj. Vale todo lo que quede a 10% o menos del medio exacto.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez pares con reloj, a 10% o menos. Necesitas 9 para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 11000,
    },
  ],
};
