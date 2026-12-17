import type { Lesson } from "./types";

// Hito 3b·3, Márgenes y decisiones. Las cuentas de los textos se verifican en tests/lessons.test.ts.
export const totLesson: Lesson = {
  id: "tot",
  techniqueId: "fin.total-desde-porcentaje",
  path: "banquero",
  icon: "%→",
  title: "Total desde un %",
  subtitle: "La parte ÷ su %, y × 100",
  minutes: 6,
  targetMs: 7000,
  steps: [
    {
      type: "hook",
      title: "35% son 42. ¿Cuánto es el total?",
      body: "Si 42 es el 35%, el 1% es 42 ÷ 35 = 1,2 y el total es 1,2 × 100 = 120. Dos pasos chicos, sin dividir por un porcentaje.",
      visual: "tot-hook",
    },
    {
      type: "why",
      title: "Primero el 1%, después el 100%",
      body: "Un porcentaje es una parte de 100. Si 35 partes valen 42, una parte vale 1,2 y las 100 partes valen 120. Es la regla de tres de siempre, dicha en dos pasos que caben en la cabeza.",
      visual: "tot-why",
    },
    {
      type: "rule",
      title: "Con 10, 20, 25, 40 o 50%, multiplica",
      body: "Dividir por un % fácil es multiplicar por su inverso: entre 25% es × 4, entre 20% es × 5 y entre 40% es × 2,5. Si 25% son 42, el total es 42 × 4 = 168. Con cualquier otro %, pasa por el 1%.",
      visual: "tot-rule",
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
      body: "Ocho problemas sin reloj. La respuesta es exacta: si te dan la parte, el total sale justo.",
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
