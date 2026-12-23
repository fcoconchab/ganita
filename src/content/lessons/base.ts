import type { Lesson } from "./types";

export const baseLesson: Lesson = {
  id: "base",
  techniqueId: "sum.base-de-referencia-para-listas",
  path: "banquero",
  icon: "±",
  title: "Sumar con una base",
  subtitle: "Listas parecidas y promedios de cabeza",
  minutes: 7,
  targetMs: 9000,
  steps: [
    {
      type: "hook",
      title: "Cinco números cerca de 50",
      body: "48, 52, 47, 53 y 54 son cinco veces 50, más lo que sobra y menos lo que falta. 5 × 50 = 250, las diferencias suman 4, y el total es 254.",
      visual: "base-hook",
    },
    {
      type: "why",
      title: "Por qué funciona",
      body: "Traza una línea en 50. Lo que pasa por arriba rellena lo que falta abajo. Lo que no se rellena es la diferencia: 4. Por eso solo sumas números chicos.",
      visual: "base-why",
    },
    {
      type: "rule",
      title: "El promedio sale de lo mismo",
      body: "Para el promedio de 62, 58, 66 y 66 usa base 60. Las diferencias suman 12 y se reparten entre los 4: 12 ÷ 4 = 3. El promedio es 60 + 3 = 63. Sirve para notas, ventas por día o precios.",
      visual: "base-rule",
    },
    {
      type: "guided",
      title: "Tu turno, con ayuda",
      body: "La guía muestra la base. Suma solo las diferencias y escribe el resultado.",
      count: 4,
      hard: [false, false, true, true],
    },
    {
      type: "practice",
      title: "Ahora sin ayuda",
      body: "Ocho listas, sin reloj: unas piden la suma y otras el promedio.",
      count: 8,
    },
    {
      type: "boss",
      title: "El jefe",
      body: "Diez problemas con reloj. Necesitas 9 correctos para dominar la técnica.",
      count: 10,
      pass: 9,
      targetMs: 12000,
    },
  ],
};
