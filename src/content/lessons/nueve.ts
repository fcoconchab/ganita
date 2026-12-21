import type { Lesson } from "./types";

// Hito 6·2, Verificar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/verificar.test.ts.
export const nueveLesson: Lesson = {
  id: "nueve",
  techniqueId: "ver.prueba-del-9",
  path: "estimador",
  icon: "9",
  title: "Prueba del 9",
  subtitle: "Suma las cifras y sabes si una cuenta está mala",
  minutes: 8,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "¿263 × 546 da 148.598?",
      body: "Suma las cifras hasta dejar una. 263: 2 + 6 + 3 = 11, deja 2. 546: 5 + 4 + 6 = 15, deja 6. Multiplica: 2 × 6 = 12, deja 3. El resultado tiene que dejar 3, pero 148.598 deja 8. Está malo.",
      visual: "nueve-hook",
    },
    {
      type: "why",
      title: "Por qué sirve sumar cifras",
      body: "100 = 99 + 1 y 10 = 9 + 1. Al sacar los grupos de 9, cada centena y cada decena deja 1. Por eso 263 deja lo mismo que 2 + 6 + 3 = 11, y 11 deja 2. Una multiplicación buena conserva esos restos.",
      visual: "nueve-why",
    },
    {
      type: "rule",
      title: "Bota los 9 y cuida el punto ciego",
      body: "Un 9 vale 0, y dos cifras que suman 9 también. En 143.598 se van el 9, 4 con 5 y 1 con 8: deja 3. Ojo: no ve cifras cambiadas de lugar ni un cero de más. Pasar no prueba que esté bien; no pasar sí prueba que está mal.",
      visual: "nueve-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "Primero lo que deja un número; después, si una multiplicación pasa la prueba.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho pruebas sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Ocho pruebas con reloj. Necesitas 7 para dominar la técnica.",
      count: 8,
      pass: 7,
      targetMs: 13000,
    },
  ],
};
