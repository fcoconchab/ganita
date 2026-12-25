import type { Lesson } from "./types";

export const factoresLesson: Lesson = {
  id: "factores",
  techniqueId: "mul.factorizacion",
  path: "benjamin",
  icon: "7·3",
  title: "Factorizar",
  subtitle: "43 × 21 es 43 × 7 × 3",
  minutes: 6,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "43 × 21 en dos pasos",
      body: "21 es 7 × 3. Multiplica primero por 7: 43 × 7 = 301. Después por 3: 301 × 3 = 903. No hay nada que sumar ni que guardar.",
      visual: "factores-hook",
    },
    {
      type: "why",
      title: "Tres pisos iguales",
      body: "21 filas de 43 son 3 pisos de 7 filas. Cada piso vale 43 × 7 = 301 y hay tres: 903. Cambiar cómo las agrupas no cambia el total.",
      visual: "factores-why",
    },
    {
      type: "rule",
      title: "Elige bien el orden",
      body: "37 × 24: parte por 6 y queda 222; 222 × 4 = 888 sale solo. Con 225 × 28, parte por 4: 225 × 4 = 900 y 900 × 7 = 6.300. Busca primero lo que deje un número redondo o simple.",
      visual: "factores-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra el orden que conviene. Escribe el resultado final.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Parte el número que sale de las tablas.",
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
