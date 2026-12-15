import type { Lesson } from "./types";

export const distLesson: Lesson = {
  id: "dist",
  techniqueId: "mul.distributiva-de-izquierda-a-derecha",
  path: "benjamin",
  icon: "→",
  title: "De izquierda a derecha",
  subtitle: "Parte un número y suma los pedazos",
  minutes: 7,
  targetMs: 8000,
  steps: [
    {
      type: "hook",
      title: "86 × 7, lo grande primero",
      body: "Primero las decenas: 80 × 7 = 560. Después las unidades: 6 × 7 = 42. Suma: 560 + 42 = 602. Desde el primer paso ya sabías que eran unos 600.",
      visual: "dist-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Multiplicar es calcular el área de un rectángulo. Si partes el 86 en 80 y 6, el rectángulo queda en dos pedazos y el total es la suma de sus áreas: 86 × 7 = 80 × 7 + 6 × 7.",
      visual: "dist-area",
    },
    {
      type: "rule",
      title: "Con dos cifras en ambos",
      body: "Parte solo uno de los dos: 64 × 42 = 64 × 40 + 64 × 2. Eso es 2.560 + 128 = 2.688. Para 64 × 40, haz 64 × 4 = 256 y agrega el 0.",
      visual: "dist-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra cómo partir. Escribe el resultado completo.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho problemas mezclados, sin reloj. Si fallas, verás el camino.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 10000,
    },
  ],
};
