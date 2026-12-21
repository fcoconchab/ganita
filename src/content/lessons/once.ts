import type { Lesson } from "./types";

// Hito 6·2, Verificar. Las cuentas de los textos se verifican en tests/lessons.test.ts y tests/verificar.test.ts.
export const onceLesson: Lesson = {
  id: "once",
  techniqueId: "ver.prueba-del-11",
  path: "estimador",
  icon: "11",
  title: "Prueba del 11",
  subtitle: "Atrapa las cifras cambiadas de lugar",
  minutes: 8,
  targetMs: 10000,
  steps: [
    {
      type: "hook",
      title: "¿42 × 38 es 1.596 o 1.569?",
      body: "La prueba del 9 no distingue: los dos suman 21. La del 11 sí. Desde la derecha, resta y suma: 6 − 9 + 5 − 1 = 1 y 9 − 6 + 5 − 1 = 7. Los factores dejan 1: el bueno es 1.596.",
      visual: "once-hook",
    },
    {
      type: "why",
      title: "Por qué se alterna",
      body: "10 = 11 − 1, 100 = 99 + 1 y 1.000 = 1.001 − 1. Al sacar los grupos de 11, las unidades suman, las decenas restan, las centenas suman. Si cambias dos cifras vecinas, la que sumaba pasa a restar y el resultado se mueve.",
      visual: "once-why",
    },
    {
      type: "rule",
      title: "Si queda negativo, suma 11",
      body: "En 42 × 38: 42 es 2 − 4, dos bajo cero, y con 11 queda 9. 38 es 8 − 3 = 5. Multiplica: 9 × 5 = 45, y 5 − 4 = 1. Junto con la del 9, de cada 99 errores al azar se escapa solo 1.",
      visual: "once-rule",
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
      targetMs: 14000,
    },
  ],
};
